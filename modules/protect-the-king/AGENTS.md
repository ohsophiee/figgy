# AGENTS.md — Figgy Workspace Rules

## 1. Mission
Figgy is a calm, low-glare dark, modular dashboard designed to sit on a second monitor. It is local-first (pinned to `http://127.0.0.1:8000`) and completely static—no backend server, no database, and no user accounts, running on a $0 budget.

- **Single-module scoping:** When asked to work on one module (for example `modules/protect-the-king/`), modify only that module's folder (plus one line in `modules/index.json` only when registering a brand-new module).

## 2. Architecture & Folder Map
- `index.html` + `shell/` — Shared dashboard chrome (GridStack vendored in `shell/vendor/`, `shell/theme.css`, `shell/bridge.js`).
- `modules/index.json` — Explicit registry listing active module folder IDs.
- `_template/` — Vanilla starter module template. Copy and rename to create a new module.
- `CONTRIBUTING.md` — Contributor quickstart and pre-PR checklist.
- `modules/<id>/` — Self-contained module folder containing `toy.json`, entry HTML (`index.html` or `dist/index.html`), optional `CONTEXT.md` / `ART_SPEC.md`, and module-local `assets/`.

**Hard architectural rule:** The shell ONLY ever loads plain static files inside isolated, same-origin `<iframe>` tiles.

## 3. Side-Monitor Module Invariants
Every module must obey these rules:
1. **Silent by default:** Start muted. Never autoplay Web Audio or sound effects on load. Honor `fidget:mute` messages from `shell/bridge.js`.
2. **Sleep / focus-friendly:** If `pauseWhenHidden: true` in `toy.json`, pause or heavily throttle `requestAnimationFrame` loops when `document.hidden === true` OR when receiving `fidget:sleep` (`{ sleeping: true }`).
3. **Responsive & frameless:** Fill `100vw × 100vh` inside the iframe with no outer dashboard scrollbars. Remain usable down to the module's `minSize` (including narrow side-monitor widths) and scale cleanly.
4. **Keyboard isolation:** Never install global window listeners outside the module iframe; keep keyboard shortcuts scoped to the module and ignore keystrokes when focus is on `<input>` or `<textarea>` elements.
5. **Namespaced, versioned storage:** Prefix ALL `localStorage` keys with `fidget.<id>.v1.` (matching `toy.json`'s `storagePrefix`). Wrap saved JSON with `{ moduleId, schemaVersion: 1, exportedAt, data }`. Guard `JSON.parse` in `try/catch` so corrupt saves fall back cleanly.
6. **Low-glare chrome compatibility:** Utility modules should use CSS variables from `shell/theme.css`. Games may keep their own art style inside their canvas while matching dark low-glare framing.
7. **Relative paths only:** Never use root-relative paths like `/assets/...` or `/shell/...`. Use `./assets/...` and `../../shell/...` (or `../../../shell/...` from `dist/`), and set `base: './'` in `vite.config.ts` for bundled modules.
8. **Static pixel rendering (for pixel modules):** Use `imageSmoothingEnabled = false`, `image-rendering: pixelated`, integer coordinates, and static camera framing (no wheel-zoom or drag-to-pan).

## 4. Judgment Boundaries

### NEVER (Hard Limits)
- Never introduce a package manager, bundler, framework, or build step at the **repo root** or inside `shell/`.
- Never load external CDN scripts inside `shell/` or required runtime dependencies (keep GridStack vendored locally).
- Never modify `shell/`, `modules/index.json` (other than adding a new module entry), or a sibling module's folder when asked to work on one specific module.
- Never write bare `localStorage` keys or wipe/rename existing v1 save keys without a migration fallback.
- Never ignore `modules/*/dist/` in `.gitignore` — compiled `dist/` output MUST be committed so collaborators do not need Node.js installed.
- Never generate Phaser 3 syntax when working on a Phaser 4 module; verify against current Phaser 4 APIs.
- Never commit secrets, API keys, or `.env` files.
- Never inject user-typed or imported text with raw `innerHTML` — use `textContent` (or safe DOM construction) to prevent script injection (XSS).
- Never allow unvalidated URL schemes (such as `javascript:`) in bookmark or link modules — allow `http://` or `https://` only and open external links with `target="_blank" rel="noopener noreferrer"`.

### ASK FIRST (Human-in-the-Loop)
- Ask before installing any new npm dependency inside a module, or graduating a vanilla module to `"stack": "bundled"` (Vite + TypeScript + optional Phaser 4).
- Ask before changing `toy.json` contract fields, `shell/bridge.js` message names, or `shell/theme.css` color tokens.
- Ask before deleting files, resetting save schemas, or modifying an existing module owned by another collaborator.

### ALWAYS (Proactive Habits)
- Explain a short plain-English plan before editing multiple files or doing multi-section refactors.
- Keep tunable gameplay constants (gravity, bounce, spawn rates, colors, layout coordinates) grouped in a single `CONFIG` object at the top of the file (or `src/config.ts` when bundled).
- Make one small, testable change per request so rollbacks stay painless.
- Preserve existing procedural fallbacks when wiring optional `assets/` PNGs (`img.complete && img.naturalWidth > 0`).
- When editing a `"bundled"` module, rebuild `dist/` (and run typecheck if TypeScript is present) and confirm the change compiles before finishing.
- Update `toy.json` whenever controls, size limits, audio capability, or entry path change.
- Include Export/Import JSON backup controls on modules holding data users want to keep, and compute idle/timer background progress from a saved `lastSavedAt` timestamp rather than running hidden loops.
- **Keep docs in sync:** Whenever a task changes architecture, gameplay scope, layout direction, asset wiring, or UI conventions inside a module, update that module's `CONTEXT.md` (and `ART_SPEC.md` if visuals, sprites, or framing changed) in the same pass so docs match the code. Do not edit root `AGENTS.md` for single-module tweaks.
- **Leave a clean handoff:** End every multi-file or directional session with a summary of changed code and doc lines, a 1-line updated `Current Bug / Next Task` suggestion for `CONTEXT.md`, and a reminder of what to test at `http://127.0.0.1:8000` (with hard refresh `Ctrl+Shift+R`).

## 5. Creating a New Module
1. Copy `_template/` to `modules/<new-id>/` (lowercase kebab-case).
2. Update `modules/<new-id>/toy.json` (unique `id`, `storagePrefix`, `defaultSize`, `minSize`, `audio`, `pauseWhenHidden`).
3. Add `"<new-id>"` to `modules/index.json`.
4. Implement inside `modules/<new-id>/index.html`.
5. Keep assets inside `modules/<new-id>/assets/` (prefer `.webp` / `.png` images and `.ogg` / `.mp3` audio)[cite: 4, 9].