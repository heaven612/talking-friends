// Piper voices (Vietnamese and English) for Talking Friends, made on the phone itself.
// The ONNX engine is in this repo (piper/), the phonemizer comes from jsDelivr; each voice model downloads once from Hugging Face and is kept in
// the browser's cache. Messages in: {id, type:'gen', text, voice, lengthScale, speaker}. Out: {id, ok, audio, rate}
// or {id, ok:false, error, stage}, plus {type:'progress', loaded, total, voice} while a voice downloads.
const BASE = new URL('piper/', self.location.href).href;  // ONNX Runtime Web (MIT), kept in this repo
// Piper's phonemizer (espeak-ng inside it is GPL-3.0), loaded from jsDelivr and not kept in this repo
const PHON_BASE = 'https://cdn.jsdelivr.net/npm/@diffusionstudio/piper-wasm@1.0.0/build/';
const HF = 'https://huggingface.co/diffusionstudio/piper-voices/resolve/main/';
const CACHE = 'talking-friends-piper-v1';
const PATHS = {
  'vi_VN-vais1000-medium': 'vi/vi_VN/vais1000/medium/',
  'vi_VN-25hours_single-low': 'vi/vi_VN/25hours_single/low/',
  'vi_VN-vivos-x_low': 'vi/vi_VN/vivos/x_low/',
  'en_US-hfc_female-medium': 'en/en_US/hfc_female/medium/',
  'en_US-hfc_male-medium': 'en/en_US/hfc_male/medium/',
  'en_US-amy-medium': 'en/en_US/amy/medium/',
  'en_US-lessac-medium': 'en/en_US/lessac/medium/',
  'en_US-ryan-medium': 'en/en_US/ryan/medium/',
  'en_US-kristin-medium': 'en/en_US/kristin/medium/',
  'en_US-joe-medium': 'en/en_US/joe/medium/',
  'en_US-john-medium': 'en/en_US/john/medium/',
  'en_US-norman-medium': 'en/en_US/norman/medium/',
  'en_GB-alba-medium': 'en/en_GB/alba/medium/',
  'en_GB-alan-medium': 'en/en_GB/alan/medium/',
};
let ORT = null, PHON = null;
const sessions = {}, configs = {}, loading = {};

function fail(msg, stage) { return Object.assign(new Error(String(msg || 'unknown error')), { stage }); }

function engine() {
  if (ORT) return;
  try {
    importScripts(BASE + 'ort.wasm.min.js', PHON_BASE + 'piper_phonemize.js');
  } catch (e) { throw fail(e && e.message || e, 'engine'); }
  ORT = self.ort; PHON = self.createPiperPhonemize;
  if (!ORT || !PHON) throw fail('engine files did not load', 'engine');
  ORT.env.wasm.wasmPaths = BASE;
  ORT.env.wasm.numThreads = 1;  // GitHub Pages can't turn on the browser's multi-thread mode
  ORT.env.wasm.proxy = false;
}

async function cached(url, voice, withProgress) {
  let c = null;
  try { c = await caches.open(CACHE); const hit = await c.match(url); if (hit) return await hit.arrayBuffer(); } catch { c = null; }
  let r;
  try { r = await fetch(url, { mode: 'cors' }); } catch (e) { throw fail('download failed: ' + (e && e.message || e), 'download'); }
  if (!r.ok) throw fail('download failed: HTTP ' + r.status, 'download');
  const total = +r.headers.get('content-length') || 0;
  let buf;
  if (withProgress && r.body && r.body.getReader) {
    const rd = r.body.getReader(), parts = []; let got = 0, last = 0;
    for (;;) {
      const { done, value } = await rd.read(); if (done) break;
      parts.push(value); got += value.length;
      if (got - last > 1e6) { last = got; postMessage({ type: 'progress', loaded: got, total, voice }); }
    }
    buf = await new Blob(parts).arrayBuffer();
  } else buf = await r.arrayBuffer();
  if (c) { try { await c.put(url, new Response(buf.slice(0), { headers: { 'content-type': 'application/octet-stream' } })); } catch {} }
  return buf;
}

async function voiceSession(voice) {
  if (sessions[voice]) return sessions[voice];
  if (loading[voice]) return loading[voice];
  const dir = PATHS[voice];
  if (!dir) throw fail('unknown voice ' + voice, 'voice');
  loading[voice] = (async () => {
    engine();
    const cfgBuf = await cached(HF + dir + voice + '.onnx.json', voice, false);
    configs[voice] = JSON.parse(new TextDecoder().decode(cfgBuf));
    const model = await cached(HF + dir + voice + '.onnx', voice, true);
    try {
      sessions[voice] = await ORT.InferenceSession.create(new Uint8Array(model), { executionProviders: ['wasm'], graphOptimizationLevel: 'all' });
    } catch (e) { throw fail(e && e.message || e, 'model'); }
    return sessions[voice];
  })();
  try { return await loading[voice]; } finally { delete loading[voice]; }
}

function phonemeIds(text, espeakVoice) {
  return new Promise(async (ok, no) => {
    let done = false;
    try {
      const m = await PHON({
        print: d => { if (done) return; done = true; try { ok(JSON.parse(d).phoneme_ids); } catch (e) { no(fail(e.message, 'phonemes')); } },
        printErr: () => {},
        locateFile: u => PHON_BASE + u,
      });
      m.callMain(['-l', espeakVoice, '--input', JSON.stringify([{ text }]), '--espeak_data', '/espeak-ng-data']);
      if (!done) setTimeout(() => { if (!done) { done = true; no(fail('no phonemes', 'phonemes')); } }, 10000);
    } catch (e) { if (!done) { done = true; no(fail(e && e.message || e, 'phonemes')); } }
  });
}

async function gen(m) {
  const s = await voiceSession(m.voice), cfg = configs[m.voice];
  const ids = await phonemeIds(m.text.trim(), cfg.espeak && cfg.espeak.voice || 'en-us');
  if (!ids || !ids.length) throw fail('nothing to say', 'phonemes');
  const inf = cfg.inference || {};
  const feeds = {
    input: new ORT.Tensor('int64', BigInt64Array.from(ids.map(BigInt)), [1, ids.length]),
    input_lengths: new ORT.Tensor('int64', BigInt64Array.from([BigInt(ids.length)]), [1]),
    scales: new ORT.Tensor('float32', Float32Array.from([inf.noise_scale ?? 0.667, (inf.length_scale ?? 1) * (m.lengthScale || 1), inf.noise_w ?? 0.8]), [3]),
  };
  if (cfg.num_speakers > 1) feeds.sid = new ORT.Tensor('int64', BigInt64Array.from([BigInt(m.speaker || 0)]), [1]);
  let out;
  try { out = await s.run(feeds); } catch (e) { throw fail(e && e.message || e, 'voice'); }
  const audio = new Float32Array(out.output.data);
  return { audio, rate: cfg.audio && cfg.audio.sample_rate || 22050 };
}

let queue = Promise.resolve();
onmessage = e => {
  const m = e.data || {};
  queue = queue.then(async () => {
    try {
      if (m.type === 'load') { await voiceSession(m.voice); postMessage({ id: m.id, ok: true }); return; }
      const r = await gen(m);
      postMessage({ id: m.id, ok: true, audio: r.audio, rate: r.rate }, [r.audio.buffer]);
    } catch (err) {
      postMessage({ id: m.id, ok: false, error: String(err && err.message || err), stage: err && err.stage || 'voice' });
    }
  });
};
postMessage({ type: 'alive' });
