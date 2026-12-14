# SWASTIK CHAT — The Ultimate Chaos Simulator

An offline, zero-dependency HTML5/CSS3/Vanilla JavaScript comedy messaging simulator where you chat with **Swastik** — an overconfident, dramatic, sarcastic, unpredictable fictional friend who sends interactive jokes, creepy animated GIFs, fake photo messages, and chaotic events.

## Folder Structure

- `index.html` — Modular source entry point
- `styles/main.css` — Light/Dark responsive styles (Android & desktop ready)
- `scripts/`
  - `memory.js` — `localStorage` persistence, anger/friendship meters, achievements, chat history
  - `gif-engine.js` — Lazy Base64/Blob GIF/image/sound loader & context-aware GIF engine
  - `dialogue.js` — Intent detection, mood-aware replies, interactive jokes, memory revenge, roasts
  - `features.js` — Court Case Mode, 10-Round Boss Fight, Wrong Number Event, Story Arcs, Dashboard
  - `engine.js` — Main chat loop, Dev Mode commands, search, typing drama, creepy surprises
- `database/` — Offline datasets (`jokes/`, `conversations/`, `characters/`, `events/`, `gifs/`)
- `assets/` — Embedded animated GIFs (`gifs/`), cartoon illustrations & avatars (`images/`), icons (`icons/`), and synthesized WAV sound effects (`sounds/`)
- `build.mjs` — Standalone bundler script
- `build/final.html` — Self-contained offline build (> 50 MB)

## Building the Standalone HTML

Run from inside `Swastik-Chat/`:

```bash
node build.mjs
```

This combines `index.html`, `styles/main.css`, all `scripts/*.js`, all `database/**/*.js`, and Base64-encoded `assets/` into `build/final.html`.

## Usage

Open `build/final.html` directly in any modern desktop or Android browser — no server, internet connection, or external dependencies required.

### Secret Developer Mode

Type `/sudo swastik` in the chat composer to unlock Developer Mode commands:

- `/help` — Show available commands
- `/roast` — Generate a personalized roast
- `/joke` — Force an interactive joke
- `/rage` — Trigger 100% Dramatic Rage Mode
- `/reset` — Reset meters, history, and progress
- `/status` — Inspect internal state & collection counters
- `/secret` — Unlock a secret vault joke and ultra-rare GIF


Standalone build: generated automatically by GitHub Actions at `build/final.html`.
