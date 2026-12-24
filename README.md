# Figgy

A calm, low-glare dark, modular dashboard designed to sit on a second monitor. Local-first and completely static ($0 budget, no backend or build step required for v1).

## Quickstart (3 steps)
1. Clone this repository to a normal local folder (avoid OneDrive/iCloud-synced folders so `.git` doesn't get locked).
2. Run the local server launcher at the repo root:
   - **Windows:** double-click `start.bat`
   - **macOS / Linux:** run `./start.sh` (run `chmod +x start.sh` once if needed)
3. Open **http://127.0.0.1:8000** in your browser and bookmark that exact address.

> **Never double-click `index.html` directly.** Browsers block `fetch()` for `toy.json` over `file://`, and `http://localhost:8000` stores *separate* saves from `http://127.0.0.1:8000`.

## Repo Map
- `shell/` — Shared dark dashboard chrome, `theme.css`, `bridge.js`, and vendored **GridStack 14.1.1** (`shell/vendor/gridstack-all.min.js`, `gridstack.min.css`, and MIT `LICENSE` — runs offline, no CDN).
- `_template/` — Blank starter module. Copy & rename to build a new toy.
- `modules/index.json` — Explicit list of active modules shown in the **+ Add Module** drawer.
- `modules/game-goals/` — Starter scratchpad stub (unclaimed — open playground for building out the Game Goals / Notes widget).
- `modules/cannon-cat/` — Disposable test stub used to verify mute, sleep, and keyboard isolation.
- `AGENTS.md` — Shared AI coding rules read automatically by Google Antigravity, Claude Code, Cursor, Codex, and similar tools.

## Working Together
Once collaborators join, switch to one small branch per task, test on a second monitor at `http://127.0.0.1:8000`, and merge via Pull Request (Squash and merge).

- **Start a new module:** Copy `_template/` to `modules/<new-id>/`, update its `toy.json`, and add `<new-id>` to `modules/index.json`.
- **Scaling a game later:** Modules stay vanilla HTML/CSS/JS by default, or can graduate individually to Vite + TypeScript (+ optional Phaser 4) inside their own folder as long as `dist/` is built with `base: './'` and committed.
- **Planning docs & specs:** [Figgy — Project Notebook](https://drive.google.com/drive/folders/1rIaJNgbLuf67YX6M1GNn_22hjU2FGPKi) (Google Drive folder — native Docs auto-sync with NotebookLM).
