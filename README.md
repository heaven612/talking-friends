# Talking cartoon friends

A web page where you talk out loud, face to face, with original 3D cartoon characters. Claude (or another AI you choose) is the brain: it listens, answers, and talks back. You can also add study notes or a PDF, and the character explains them and quizzes you.

Everything runs in the browser from one file, `index.html`, so it works on GitHub Pages with no server.

## Tiếng Việt: cách đưa lên GitHub Pages

1. Đăng nhập github.com, bấm **New repository**, đặt tên (ví dụ `talking-friends`), chọn **Public**, rồi bấm **Create repository**.
2. Bấm **Add file → Upload files**, tải lên `index.html` (và thư mục `proxy` nếu muốn), rồi bấm **Commit changes**.
3. Vào **Settings → Pages**. Ở mục **Source**, chọn **Deploy from a branch**, chọn nhánh `main` và thư mục `/ (root)`, rồi bấm **Save**.
4. Đợi khoảng 1–2 phút. Trang của bạn sẽ ở `https://TEN-GITHUB.github.io/talking-friends/`.
5. Mở trang, bấm nút hình quyển sách. Ở mục **AI brain**, chọn hãng AI ở ô **AI provider** (mặc định là Anthropic/Claude), dán API key, rồi bấm **Test connection**.

**Lấy API key:** vào platform.claude.com, đăng nhập hoặc tạo tài khoản Console, mở **API keys** và tạo key mới. Tài khoản API tính tiền riêng, không dùng chung với gói claude.ai.

**An toàn:** đừng bao giờ dán key vào file trong repo. Key chỉ lưu trong trình duyệt của bạn (nếu bạn tick "Remember"). Người khác mở trang của bạn sẽ không thấy key của bạn, họ phải dùng key riêng, trừ khi bạn dựng proxy bên dưới.

## English: put it on GitHub Pages

1. On github.com, click **New repository**, name it (for example `talking-friends`), choose **Public**, and click **Create repository**.
2. Click **Add file → Upload files**, upload `index.html` (and the `proxy` folder if you want it), then **Commit changes**.
3. Open **Settings → Pages**. Under **Source**, pick **Deploy from a branch**, branch `main`, folder `/ (root)`, and **Save**.
4. After a minute or two your page is live at `https://YOUR-NAME.github.io/talking-friends/`.
5. Open it, tap the book button, paste your Claude API key into **Anthropic API key**, and tap **Test connection**.

**Getting a key:** sign in at platform.claude.com (a Claude Console account, separate from claude.ai), open **API keys**, and create one. API use is billed to the Console account, not to a claude.ai plan.

**Keeping the key safe:** never put your key in any file in the repo. The page keeps it only in your browser (in local storage if you tick "Remember the key on this device", otherwise only until you close the tab) and sends it only to Anthropic's API. Anyone else who opens your page needs their own key, unless you set up the proxy below.

## Choosing the AI brain

In settings (book button), under **AI brain**, pick the **AI provider**:

| Provider | Where to get a key | Notes |
|---|---|---|
| Anthropic (Claude) | platform.claude.com → API keys | Default. Pick Opus 5.6, Sonnet 5.6 or Haiku 5.5, and how hard it thinks. Works with the optional proxy. |
| OpenAI | platform.openai.com → API keys | |
| Google Gemini | aistudio.google.com → Get API key | This is a Gemini key. It is not the Google Cloud key used for natural voices. |
| OpenRouter | openrouter.ai → Keys | One key for many models from different companies. |
| Groq | console.groq.com → API Keys | Very fast replies. |
| DeepSeek | platform.deepseek.com → API keys | |
| Other | your provider | Any service with an OpenAI-style `chat/completions` API. Type its API address. |

For every provider except Anthropic, paste the key and the page loads the model list by itself (or tap **Load models**). Pick a model in the list, or type one in **Or type a model name**. For Google Gemini it picks `gemini-flash-latest` for you, which always points to Google's newest Flash model. Some Gemini models have no free use on a free key; if the page says the key has no quota for a model, switch back to `gemini-flash-latest`. Each provider keeps its own key, so you can switch back and forth. Some providers don't allow calls straight from a web page; if one refuses, the page says so, and you can pick another. The character's personality and tutoring rules are the same whichever AI you use, but how well they're followed depends on the model.

## Natural voices

The page has four kinds of voice. Pick them in settings (book button), under **Voice**, where each character also has its own voice to choose and a **Test voice** button.

**Piper natural voice, Vietnamese and English (free, the default).** [Piper](https://github.com/rhasspy/piper) voices run inside your browser, so they need no key and cost nothing. Each character has a Vietnamese and an English voice, and the page picks the one that fits each sentence.

- **Download:** the first time, about 30 MB for the engine plus about 63 MB for each voice you use (one Vietnamese voice, and one English voice for the male or female characters). After that they are saved in the browser. Use Wi-Fi the first time.
- **Speed on iPhone:** each sentence is made on your phone, so there can be a short pause before the character speaks. Piper is lighter than Kokoro, so it is usually quicker.
- **Voices:** Vietnamese uses vais1000 (the clearest Piper Vietnamese voice) with a different pitch for each character. English uses hfc_male for Tuki, Kai, Blaze and Beep, and hfc_female for Bo, Mia, Yumi and Miso. You can pick other voices in the voice list.
- **If it won't load:** the page says why and shows a **Details** line under the voice list, and falls back to the phone voice.

**1. Free voice built into your phone.** The page picks the clearest voice your device has for the language, and a male or female voice to fit each character. On iPhone, the clearest voices are free downloads:
Settings → Accessibility → Read & Speak (on older iOS: Spoken Content) → Voices → pick Vietnamese (Linh) or English → download an **Enhanced** or **Premium** voice. Then reload the page.

**2. Kokoro natural English voice (free).** A small open voice model ([Kokoro](https://www.npmjs.com/package/kokoro-js), Apache-2.0) that runs inside your browser, so it needs no key and costs nothing. It speaks **English only**; when a reply is in Vietnamese, the page uses the phone voice for it. In settings, set **Voice type** to **Kokoro natural English voice** and tap **Test voice**.

- **Download:** the first time, it downloads about 115 MB (the 92 MB voice model plus the engine). After that it is saved in the browser and loads quickly. Use Wi-Fi for the first time.
- **Speed on iPhone:** each sentence is made on your phone, so there can be a short pause before the character starts talking, longer on older phones. GitHub Pages can't turn on the browser's fastest multi-core mode, so it runs on one core. If it is too slow or the page reloads, switch back to another voice type.
- **If it won't load:** the page now says why, and shows a **Details** line under the voice list. Common fixes: use Wi-Fi, turn off content blockers (or Private Relay) for this site, update iOS, and close other tabs to free memory. Send the Details line when asking for help.
- **Voices:** Tuki am_puck, Bo af_nicole, Kai am_michael, Mia af_heart, Blaze am_fenrir, Yumi af_bella, Beep bm_george, Miso bf_emma. You can pick another in the voice list.

**3. Google natural voice (Chirp 3 HD).** Sounds close to a real person, in Vietnamese and English, with a different voice for each character. You need a Google Cloud API key:

1. At console.cloud.google.com, create a project and turn on billing (Google asks for a card even for the free part).
2. Open **APIs & Services → Library**, search for **Cloud Text-to-Speech API**, and click **Enable**.
3. Open **APIs & Services → Credentials → Create credentials → API key**.
4. Click the new key and restrict it: under **Application restrictions** pick **Websites** and add `https://YOUR-NAME.github.io/*`; under **API restrictions** pick **Restrict key** and tick only **Cloud Text-to-Speech API**. Save.
5. In the page, tap the book button and scroll down to **Voice**. Set **Voice type** to **Google natural voice**; a box named **Google Cloud API key** appears under it. Paste the key there, tap **Test voice**, then **Close**.

Cost: Google's price list (checked Dec 2026) gives the first 1 million characters of Chirp 3 HD each month free, then 30 US dollars per million characters. A spoken reply is usually 100 to 300 characters, so the free part covers a few thousand replies a month. If Google can't be reached or the key fails, the page falls back to the phone voice.

Default Google voice for each character: Tuki Puck, Bo Leda, Kai Fenrir, Mia Aoede, Blaze Orus, Yumi Zephyr, Beep Charon, Miso Sulafat.

## Realistic 3D people (TalkingHead)

The picker starts with four realistic 3D people, marked **3D**: Linh, Minh, Mai and Hana, followed by the 8 cartoon friends. The page opens on Linh the first time after this update. They use [TalkingHead](https://github.com/met4citizen/TalkingHead) (MIT), which shows a full 3D person with blinking, head movement and facial expressions. The cartoon friends are still there; tap one to go back.

- **Lip sync:** TalkingHead has no Vietnamese lip sync, so the page makes the mouth shapes itself from the letters of each sentence, spread over the parts of the voice audio where there is sound. This works with Piper, Kokoro and Google voices, in Vietnamese and English. With the phone's own voice the mouth just opens and closes while it talks.
- **Download:** each person downloads once: Linh about 5 MB, Minh about 12 MB, Mai about 14 MB, Hana about 37 MB, plus the 3D engine.
- **iPhone:** the 3D people need a recent iPhone and iOS (WebGL 2). They use more battery and memory than the cartoons. If one can't load, the page says why, and the cartoon friends still work.
- **Avatar licenses:** Linh (Ready Player Me sample, CC BY-NC 4.0), Minh (AvatarSDK sample) and Mai (Avaturn sample) come from the TalkingHead project and are for non-commercial use only; they load from the TalkingHead project on jsDelivr and are not kept in this repo. Hana (MPFB) is CC0, free for any use, and is kept in `avatars/`. If you ever want to sell the app, make your own avatars (TalkingHead's README lists tools for that).

## Listening on your phone (TinyASR)

The mic button uses [TinyASR](https://github.com/dkaraush/tinyasr) (Apache-2.0) by default. It turns your speech into text on your phone itself, in Vietnamese or English, following **Language you speak** in settings. The first time you tap the mic, it downloads its model, about 37 MB, from this repo; after that it is saved in the browser. The page sends what you said when you pause for about two seconds, or when you tap ✓.

To use your phone's own speech recognition instead, open settings and set **How I listen to you** to **Your phone's own speech recognition**. If TinyASR can't start, the page says why and uses the phone's listening the next time you tap the mic.

## Settings in the page

| Setting | What it does |
|---|---|
| Model | Claude Opus 5.6 (default, smartest), Claude Sonnet 5.6 (faster, cheaper) or Claude Haiku 5.5 (fastest, cheapest). |
| How hard it thinks | Quick, Balanced (default) or Deep. Deeper thinking is smarter but makes the character pause longer before talking. |
| Language you speak | Which language the microphone listens for. Pick Tiếng Việt if you talk in Vietnamese. |
| Proxy URL | Optional. Use your own proxy so the key never reaches the browser. |

Claude Opus 5.6 needs your Console organization to use standard 30-day data retention. If your organization uses zero data retention, pick another model.

**Rough cost (estimate):** a normal spoken turn with Opus 5.6 is about one to two US cents. A long study text adds more per turn, but the page asks the API to cache it, which makes repeat turns much cheaper. Check real numbers in the Console's usage page.

## How it works

- **Brain (other providers):** a streaming call to the provider's OpenAI-style `chat/completions` endpoint, with the same system prompt and history.
- **Brain (Claude):** the official Anthropic TypeScript SDK (`@anthropic-ai/sdk` 1.20.0), loaded in the browser from esm.sh (jsDelivr as backup). Each turn sends the character's system prompt, your study material and the whole conversation (last 60 turns) with streaming on. Opus and Sonnet requests turn on the API's server-side fallback, so a declined request can be answered by another model.
- **Voice out:** the phone's own voices, or Google's natural voices if you add a key. The character starts speaking each sentence while the rest of the reply is still arriving. With Google voices, the mouth follows the loudness of the real audio.
- **Voice in:** the browser's speech recognition (Safari on iPhone, Chrome, Edge). Where it isn't available, type, or use the mic on your phone's keyboard.
- **Kokoro voice:** kokoro-js 1.2.1 (jsDelivr) in a Web Worker (`kokoro-worker.js`, falls back to the page itself if the browser can't start it), with the 8-bit model from Hugging Face (`onnx-community/Kokoro-82M-v1.0-ONNX`).
- **3D faces:** three.js 0.158.0 from jsDelivr. If 3D can't run, the page falls back to flat 2D faces.
- **Study files:** `.txt` and `.md` are read directly; PDFs are read with pdf.js 3.11.174 from cdnjs. Scanned PDFs without real text can't be read.

Characters, history, study material and settings are saved in your browser only.

## Optional: a proxy so visitors don't need a key

If you want to share the page and pay for everyone's use yourself, put your key on a small Cloudflare Worker instead of in the browser.

1. At dash.cloudflare.com, open **Workers & Pages → Create → Create Worker**, then **Deploy**.
2. Click **Edit code**, replace everything with the contents of `proxy/worker.js`, and **Deploy** again.
3. In the worker's **Settings → Variables and Secrets**, add:
   - `ANTHROPIC_API_KEY` (type Secret): your key.
   - `ALLOWED_ORIGIN`: your page's origin, for example `https://your-name.github.io` (no path).
   - `ACCESS_CODE` (type Secret, optional but strongly suggested): a code people must type in the page's key box.
4. In the page's settings, paste the worker's address (like `https://talking-proxy.your-name.workers.dev`) into **Proxy URL**, and type the access code into the key box.

The proxy forwards only the two API routes the page uses and only from your page's origin. Anyone who has the access code can spend your credits, so share it with care, and keep an eye on usage in the Console.

## Keep improving it

Everything lives in `index.html`, in these parts, top to bottom:

| Part | What's there |
|---|---|
| `C` list | The 8 characters: name, colours, voice pitch and rate, personality, greeting, and the flat 2D drawing used as a backup. |
| `systemPrompt()` | The instructions Claude gets each turn: how to talk, tutoring rules, study material. |
| `send()` and `liveSpeaker()` | The call to Claude (streaming) and sentence-by-sentence speech. |
| `D3` list and `build3D()` | The 3D look of each character, made from simple shapes. |
| `frame()` | Animation: blinking, mouth, eyes, head movement. |

To try a change, edit `index.html` in GitHub (pencil icon), commit, and reload your Pages address after a minute. Ideas for next steps: more characters, a voice picker, saving chats to a file, or a quiz score board.

All characters are original designs. Don't add copies of characters from films, games or comics.

## Changes

- Dec 31, 2026: the realistic 3D people now come first in the picker, and the page opens on Linh once.
- Dec 31, 2026: add four realistic 3D people (Linh, Minh, Mai, Hana) with TalkingHead, with mouth shapes made from the voice audio, in Vietnamese and English. The cartoon friends stay.
- Dec 31, 2026: add TinyASR on-device listening (Vietnamese and English) for the mic, and Piper natural voices in Vietnamese and English, which are now the default voice. Third-party licenses are listed in THIRD_PARTY.md.
- Dec 31, 2026: when the voice starts more than 1.5 seconds after the text, the page shows how long it took and which voice type was used, so the slow step is easy to spot. Kokoro now speaks in shorter phrases so it can start sooner.
- Dec 30, 2026: shorter wait before the character speaks. The first part of a reply is spoken as soon as its first phrase arrives, Kokoro starts loading when the page opens, a Kokoro voice that failed to load no longer holds up every sentence, and the page says so when Kokoro is too slow on your phone.
- Dec 30, 2026: when the AI refuses a request, the page now says why (for example, no free quota for that model) and shows the provider's own message under the chat box. The recommended model is listed first.
- Dec 30, 2026: the model list is now a normal pick list that loads by itself after you paste a key (the old one didn't show on iPhone), and Gemini starts on `gemini-flash-latest`.
- Dec 30, 2026: Kokoro now loads from its own worker file, falls back to the page if needed, and shows a clear reason with details when it can't load.
- Dec 30, 2026: add Kokoro, a free natural English voice that runs in the browser, with a voice for each character and lip sync.
- Dec 30, 2026: choose the AI provider (Anthropic, OpenAI, Google Gemini, OpenRouter, Groq, DeepSeek or any OpenAI-compatible API), each with its own key and model list. Also fixed the last sentence of a reply sometimes not being spoken.
- Dec 30, 2026: clearer, more natural voices. The page picks the best phone voice per character, with gentler pitch, a voice picker and test button, and optional Google natural voices (Chirp 3 HD) with lip sync from the audio.
- Dec 30, 2026: first GitHub version, with 3D faces, Claude API key settings, live sentence-by-sentence speech, language choice for the microphone, and an optional Cloudflare proxy.

## Files

```
index.html        the whole app
kokoro-worker.js  runs the Kokoro voice in the background
piper-worker.js   runs the Piper voices in the background
tinyasr-worker.js runs TinyASR listening in the background
tinyasr-mic.js    turns the microphone into 16 kHz audio for TinyASR
tinyasr/          TinyASR engine and Vietnamese and English models
piper/            ONNX Runtime Web engine for Piper
avatars/          Hana's 3D model (CC0) for the realistic people
THIRD_PARTY.md    licenses of the files above
proxy/worker.js   optional Cloudflare Worker proxy
README.md         this file
CLAUDE.md         notes for Claude when you ask it to work on this repo
```
