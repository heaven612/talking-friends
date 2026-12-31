# Third-party files in this repo

- `tinyasr/`: [TinyASR](https://github.com/dkaraush/tinyasr) by Dmitry Karaush / Telegram: the WebAssembly engine (`tinyasr.wasm`, `tinyasr-relaxed.wasm`) and the Vietnamese (`vi.tzf.gz`) and English (`en-ru-uk.tzf.gz`) models, copied unchanged. Apache License 2.0, see `tinyasr/LICENSE`. The models were trained mainly on YODAS v3 (CC BY 3.0). `tinyasr/silero_vad.onnx.gz` is [Silero VAD](https://github.com/snakers4/silero-vad), MIT License.
- `tinyasr-mic.js`: the microphone resampler, adapted from TinyASR's web demo (Apache License 2.0).
- `piper/`: [ONNX Runtime Web](https://github.com/microsoft/onnxruntime) 1.18.0 (`ort.wasm.min.js`, `ort-wasm-simd.wasm`, `ort-wasm.wasm`), copied unchanged. MIT License, Copyright (c) Microsoft Corporation.

Loaded at run time and not kept in this repo:

- Piper's phonemizer, [@diffusionstudio/piper-wasm](https://www.npmjs.com/package/@diffusionstudio/piper-wasm) 1.0.0 from jsDelivr. It contains espeak-ng, which is GPL-3.0.
- Piper voice models from [diffusionstudio/piper-voices](https://huggingface.co/diffusionstudio/piper-voices) on Hugging Face. Each voice has its own license in its MODEL_CARD there: for example vais1000 (Vietnamese) is CC BY 4.0, and hfc_female and hfc_male (English) are CC BY-NC-SA 4.0, which allows non-commercial use only.
- Kokoro, three.js, pdf.js and the Anthropic SDK, as listed in CLAUDE.md.
