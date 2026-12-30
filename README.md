# Figgy

A calm, low-glare dark, modular dashboard built to sit quietly on a second monitor. Local-first, completely static, $0 budget, and zero build step required.

<!-- Replace the URL below with your live Cloudflare link -->
**[Play / Open Live Demo →](#your-cloudflare-url-here)**

<!-- Drop a wide screenshot or short GIF of Figgy running Honk & Hold into docs/assets/ -->
![Figgy dashboard running Honk & Hold](./docs/assets/figgy-hero.png)

## What's Inside Right Now
Right now, *Figgy* is the dashboard shell—and **Honk & Hold** is the flagship module carrying the whole party while I build out more widgets and mini-toys to fill up the grid.

| Module | Type | Status |
| :--- | :--- | :--- |
| **Honk & Hold** (`modules/protect-the-king/`) | Idle Tower Defense | Live (Flagship) |
| **Game Goals** (`modules/game-goals/`) | Local Scratchpad / Notes | Starter stub / Planned |
| **Cannon Cat** (`modules/cannon-cat/`) | Physics Toy / Test Stub | Test stub (mute, sleep & keyboard isolation) |

## Flagship Module: Honk & Hold
An idle tower defense game starring an unnamed Goose King, woodland allies, and increasingly questionable squirrel threats.

<!-- Optional: swap in a 5-10 second gameplay GIF -->
![Honk & Hold gameplay](./docs/assets/honk-and-hold.gif)

* **100-wave campaign + Prestige** with Farming Mode, steep Arsenal unlocks, and Gold as the only spendable currency.
* **Branching talent trees** scoped per tower instance (so two towers of the same type can run completely different builds side by side).
* **Custom pixel-art pipeline** — Twilight palette, crisp `1px` dark outlines, integer-snapped canvas rendering, Wardrobe cosmetics, Bestiary, and Trophies.
* **Built-in dev tooling** — includes an isolated dev-only telemetry recorder in `#dev-console` that tracks run pacing, build efficiency, and exports JSON/CSV for balance tuning without touching player saves.

## How It's Built
* **Zero root dependencies:** Plain HTML, CSS, and JavaScript. No backend, no bundler, no CDN calls.
* **Vendored layout engine:** **GridStack 14.1.1** lives right in `shell/vendor/` (with its MIT `LICENSE`) so the whole app runs offline.
* **Isolated tiles:** Each module runs in its own same-origin `iframe` and talks to `shell/bridge.js` over `window.postMessage()` for mute (silent by default), sleep/pause, theme, and badges.
* **Local-first saves:** Versioned `localStorage` envelopes with JSON export/import support, plus a copy-and-go `_template/` folder for spinning up new toys.

## Workflow & Guardrails
This project is built with AI-assisted coding workflows—directed, playtested, balanced, and glued together by a human who refuses to ship boring stat sticks. To keep the repo clean across chats and collaborators:
* **`AGENTS.md`** defines shared architecture, security (`textContent`, `event.origin` checks, no secrets), and side-monitor rules read automatically by tools like Google Antigravity, Claude Code, Cursor, and Codex.
* **Module docs** (`CONTEXT.md` and `ART_SPEC.md`) keep pixel-art framing, creative tone, and next-task state synced per module.
* **Automated `CHANGELOG.md`** via `.github/workflows/changelog.yml` logs commits pushed to `main`.

## Quickstart (Local)
1. Clone this repo to a normal local folder (avoid OneDrive/iCloud-synced folders so `.git` doesn't get locked).
2. Run the local server launcher at the repo root:
   * **Windows:** double-click `start.bat`
   * **macOS / Linux:** run `./start.sh` (run `chmod +x start.sh` once if needed)
3. Open **http://127.0.0.1:8000** in your browser and bookmark that exact address.

> **Don't double-click `index.html` directly.** Browsers block `fetch()` for `toy.json` over `file://`, and `http://localhost:8000` stores *separate* saves from `http://127.0.0.1:8000`.

## Repo Map
* `shell/` — Shared dark dashboard chrome, `theme.css`, `bridge.js`, and vendored **GridStack 14.1.1**.
* `_template/` — Blank starter module. Copy and rename to build a new toy.
* `modules/index.json` — Explicit list of active modules shown in the **+ Add Module** drawer.
* `modules/protect-the-king/` — **Honk & Hold** flagship module.
* `modules/game-goals/` — Starter scratchpad stub (open playground for the Game Goals / Notes widget).
* `modules/cannon-cat/` — Disposable test stub used to verify mute, sleep, and keyboard isolation.
* `AGENTS.md` — Shared AI coding rules and repo invariants.
* `CHANGELOG.md` — Automatically updated on pushes to `main`.

## Working Together
Use one small branch per task, test on a second monitor at `http://127.0.0.1:8000`, and merge via Pull Request (**Squash and merge**).

* **Start a new module:** Copy `_template/` to `modules/<new-id>/`, update its `toy.json`, and add `<new-id>` to `modules/index.json`.
* **Scaling a game later:** Modules stay vanilla HTML/CSS/JS by default, or can graduate individually to Vite + TypeScript (+ optional Phaser 4) inside their own folder as long as `dist/` is built with `base: './'` and committed.
* **Planning docs & specs:** [Figgy — Project Notebook](https://drive.google.com/drive/folders/1rIaJNgbLuf67YX6M1GNn_22hjU2FGPKi)

---

© 2026 Sophie Goossens. All rights reserved. Code and assets are visible for viewing and portfolio purposes—please don't reuse or redistribute them without permission.
