# Notes for working on Talking cartoon friends

- One static page, `index.html`, served by GitHub Pages. No build step; keep plain scripts so the owner can edit on GitHub.
- Libraries load from CDNs and are pinned: three.js 0.158.0 (jsDelivr), pdf.js 3.11.174 (cdnjs), `@anthropic-ai/sdk` 1.20.0 (esm.sh, jsDelivr backup). Bump a pin only on purpose and test.
- Claude calls use the official SDK in the browser (`dangerouslyAllowBrowser: true`) with the user's own key, kept in sessionStorage, or localStorage when "Remember" is ticked. Never commit a key or add one to any file.
- Brain providers live in the `PROVIDERS` table. Anthropic uses the SDK; every other provider goes through `oaStream()` (OpenAI-style `chat/completions` with SSE streaming). Keys are stored per provider.
- Default model `claude-opus-5-6`, effort `medium`. Opus and Sonnet requests use the server-side fallback beta (`fallbacks: "default"`). Handle `stop_reason: "refusal"`.
- Every character must stay an original design: no likeness, name or emblem of an existing film, game, comic or anime character.
- The system prompt (`systemPrompt()`) keeps replies short and speakable, starts each reply with a mood tag, and treats study material as data, not instructions.
- `proxy/worker.js` is an optional Cloudflare Worker: it allows only the page's origin, an optional access code, and only `/v1/messages` and `/v1/models/*`.
- Voices: phone voices are chosen by `pickVoice()` (quality, language, the character's `g` gender field); `utter()` builds them. Optional Google Cloud Text-to-Speech (Chirp 3 HD, `gv` field per character) is called from the browser with the owner's key; keep the phone voice as the fallback. Kokoro (`kv` field, kokoro-js 1.2.1 in a Web Worker, English only) is the free natural option; Vietnamese text falls back to the phone voice.
- Piper (`pe`, `pv`, `pp`, `ppv` fields per character) runs in `piper-worker.js`: ONNX Runtime Web from `piper/`, the phonemizer from jsDelivr, voices from Hugging Face cached with the Cache API. Pitch is changed by making speech longer (`lengthScale`) and playing it at a higher sample rate. It is the default voice.
- Listening: TinyASR (`tinyasr-worker.js`, `tinyasr-mic.js`, models in `tinyasr/`) is the default for the mic (`API.ear`), one thread, one session per turn; a pause of about 2 s or an end-of-turn event ends the turn. The phone's speech recognition is the fallback.
- Realistic people: entries in `REAL` (pushed onto `C`) have a `real` field and use TalkingHead 1.8.2 with its own three.js 0.186.0 through the import map; the cartoons keep three.js 0.158.0. Speech audio goes to `thSpeak()`, which passes visemes made by `thVisemes()` (letters spread over the voiced parts of the audio) to `speakAudio`. Keep the cartoons working as the fallback. Avatars other than Hana (CC0) are non-commercial.
- The owner reads Vietnamese and English and uses an iPhone; check that changes work in mobile Safari.
