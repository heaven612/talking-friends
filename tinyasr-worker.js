// TinyASR (on-device speech recognition, Apache-2.0, github.com/dkaraush/tinyasr) for Talking Friends.
// One thread (GitHub Pages can't turn on the browser's multi-thread mode). The engine and the Vietnamese and English
// models are in this repo (tinyasr/); the browser keeps them after the first download.
// In: {type:'load', file} -> {type:'loaded'}; {type:'start', file, lang}; {type:'audio', x} (16 kHz mono Float32);
// {type:'stop'} -> events then {type:'stopped'}. Out: {type:'events', ev}, {type:'progress', loaded, total},
// {type:'error', text, stage}.
const BASE = new URL('tinyasr/', self.location.href).href;
const CACHE = 'talking-friends-tinyasr-v1';
let x = null, MEM = null, vad = null;
const models = {};
let S = 0;

const mem = () => new Uint8Array(MEM.buffer);
function str(p) { if (!p) return null; const m = mem(); let e = p; while (m[e]) e++; return new TextDecoder().decode(m.slice(p, e)); }
function put(b) { const p = x.tinyasr_alloc(b.length); mem().set(b, p); return [p, b.length]; }
function cstr(s) { return put(new TextEncoder().encode(s + '\0')); }
function free([p, n]) { x.tinyasr_dealloc(p, n); }
function withPcm(a, f) {
  const p = x.tinyasr_alloc(a.length * 4);
  new Float32Array(MEM.buffer, p, a.length).set(a);
  try { return f(p); } finally { x.tinyasr_dealloc(p, a.length * 4); }
}
function fail(msg, stage) { return Object.assign(new Error(String(msg || 'unknown error')), { stage }); }

async function cached(name, progress) {
  const url = BASE + name;
  let c = null;
  try { c = await caches.open(CACHE); const hit = await c.match(url); if (hit) return await hit.arrayBuffer(); } catch { c = null; }
  let r;
  try { r = await fetch(url); } catch (e) { throw fail('download failed: ' + (e && e.message || e), 'download'); }
  if (!r.ok) throw fail(name + ': HTTP ' + r.status, 'download');
  const total = +r.headers.get('content-length') || 0;
  let buf;
  if (progress && r.body && r.body.getReader) {
    const rd = r.body.getReader(), parts = []; let got = 0, last = 0;
    for (;;) {
      const { done, value } = await rd.read(); if (done) break;
      parts.push(value); got += value.length;
      if (got - last > 1e6) { last = got; postMessage({ type: 'progress', loaded: got, total }); }
    }
    buf = await new Blob(parts).arrayBuffer();
  } else buf = await r.arrayBuffer();
  if (c) { try { await c.put(url, new Response(buf.slice(0))); } catch {} }
  return buf;
}
// gzip data unpacked; anything else as it is (a server may already have unpacked it)
async function gunzip(buf) {
  const b = new Uint8Array(buf, 0, Math.min(2, buf.byteLength));
  if (b[0] !== 0x1f || b[1] !== 0x8b) return buf;
  if (typeof DecompressionStream !== 'function') throw fail('this browser cannot unpack the model (update iOS)', 'engine');
  return new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
}

async function boot() {
  if (x) return;
  let wasm = null;
  try { const b = await cached('tinyasr-relaxed.wasm'); if (WebAssembly.validate(b)) wasm = b; } catch {}
  if (!wasm) wasm = await cached('tinyasr.wasm');
  try {
    const now = () => performance.now() / 1000;
    const inst = await WebAssembly.instantiate(wasm, { env: { now } });
    x = inst.instance.exports; MEM = x.memory;
  } catch (e) { throw fail(e && e.message || e, 'engine'); }
  vad = new Uint8Array(await gunzip(await cached('silero_vad.onnx.gz')));
}

async function load(file) {
  await boot();
  if (models[file]) return;
  const buf = await gunzip(await cached(file + '.gz', true));
  const a = put(new Uint8Array(buf)), v = put(vad), err = x.tinyasr_alloc(256);
  mem()[err] = 0;
  const m = x.tinyasr_load(a[0], a[1], v[0], v[1], err, 256);
  free(a); free(v);
  const e = str(err); x.tinyasr_dealloc(err, 256);
  if (!m) throw fail(e || 'could not load ' + file, 'model');
  models[file] = m;
}

function session(file, lang) {
  const l = cstr(lang), err = x.tinyasr_alloc(512);
  mem()[err] = 0;
  const p = x.tinyasr_session_new(models[file], l[0], x.tinyasr_clock(), 1, 0, err, 512), e = str(err);
  free(l); x.tinyasr_dealloc(err, 512);
  if (!p) throw fail(e || 'could not start listening', 'start');
  return p;
}
function stop() {
  if (!S) return;
  postMessage({ type: 'events', ev: JSON.parse(str(x.tinyasr_session_finish(S)) || '[]') });
  x.tinyasr_session_free(S); S = 0;
}

let queue = Promise.resolve();
onmessage = ev => {
  const m = ev.data || {};
  if (m.type === 'audio') {  // audio goes straight in, in order, once a session is running
    if (S) { try { postMessage({ type: 'events', ev: JSON.parse(str(withPcm(m.x, p => x.tinyasr_session_push(S, p, m.x.length))) || '[]') }); } catch (e) { postMessage({ type: 'error', text: String(e && e.message || e), stage: 'listen' }); } }
    return;
  }
  queue = queue.then(async () => {
    try {
      if (m.type === 'load') { await load(m.file); postMessage({ type: 'loaded', file: m.file }); }
      else if (m.type === 'start') { await load(m.file); stop(); S = session(m.file, m.lang); postMessage({ type: 'started' }); }
      else if (m.type === 'stop') { stop(); postMessage({ type: 'stopped' }); }
    } catch (e) {
      postMessage({ type: 'error', text: String(e && e.message || e), stage: e && e.stage || 'load' });
    }
  });
};
postMessage({ type: 'alive' });
