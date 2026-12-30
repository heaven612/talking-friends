// Kokoro voice worker for Talking cartoon friends.
// Runs the Kokoro text-to-speech model (kokoro-js, Apache-2.0) away from the page,
// so the character keeps moving while a sentence is being made.
const KOKORO_URL = 'https://cdn.jsdelivr.net/npm/kokoro-js@1.2.1/dist/kokoro.web.js';
const MODEL = 'onnx-community/Kokoro-82M-v1.0-ONNX';

let tts = null;
let stage = 'start';
let queue = Promise.resolve();
const post = (msg, transfer) => self.postMessage(msg, transfer || []);
const text = (e) => String((e && (e.message || e)) || 'unknown error');

async function load() {
  if (tts) return tts;
  stage = 'engine';
  const { KokoroTTS } = await import(KOKORO_URL);
  stage = 'model';
  tts = await KokoroTTS.from_pretrained(MODEL, {
    dtype: 'q8',
    device: 'wasm',
    progress_callback: (p) => {
      if (p && p.status === 'progress') post({ type: 'progress', file: p.file, loaded: p.loaded, total: p.total });
    },
  });
  stage = 'ready';
  return tts;
}

async function handle(d) {
  try {
    const t = await load();
    if (d.type === 'load') return post({ id: d.id, ok: true });
    stage = 'voice';
    const a = await t.generate(d.text, { voice: d.voice, speed: d.speed });
    const pcm = new Float32Array(a.audio);
    post({ id: d.id, ok: true, audio: pcm, rate: a.sampling_rate }, [pcm.buffer]);
  } catch (e) {
    post({ id: d.id, ok: false, stage, error: text(e) });
  }
}

self.onmessage = (e) => { queue = queue.then(() => handle(e.data)); };
self.addEventListener('unhandledrejection', (e) => post({ type: 'fatal', stage, error: text(e.reason) }));
post({ type: 'alive' });
