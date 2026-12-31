# AGENTS.md — Figgy

## 1. Mission & Context
A calm, low-glare dark, modular dashboard designed to sit on a second monitor.
Two friends develop modules asynchronously in a single private monorepo with a **$0 budget**.
The project is **local-first** (served via `http://127.0.0.1:8000`) and completely **static** — no backend server, no database, no user accounts.

Current modules:
- `modules/game-goals/` — Verification stub / dark auto-saving scratchpad (`wip`)
- `modules/sticky-notes/` — Quick pastel sticky-note board with color picker and JSON backup (`live`)
- `modules/protect-the-king/` — **Honk & Hold** side-monitor medieval idle tower defense game (`live`, vanilla HTML/CSS/JS, static pixel art)

## 2. Architecture & Folder Map
- `index.html` + `shell/` — Shared dashboard chrome (GridStack vendored in `shell/vendor/`, `shell/theme.css`, `shell/bridge.js`).
- `modules/index.json` — Explicit registry listing active module folder IDs.
- `_template/` — Starter module template. Copy and rename to create a new module.
- `modules/<id>/` — Self-contained module folder. Must contain `toy.json`, entry HTML (`index.html` or `dist/index.html`), and any module-local `assets/`.

**Hard architectural rule:** The shell ONLY ever loads plain static files inside isolated, same-origin `<iframe>` tiles.

## 3. Toolchain Registry

| Intent | Command | Notes |
| :--- | :--- | :--- |
| Run dashboard locally | `python3 -m http.server 8000 --bind 127.0.0.1` | Always use port `8000` so `localStorage` stays consistent. Or run `./start.sh` / `start.bat`. |
| Vanilla module edits | Edit `modules/<id>/index.html` directly | No build step. Hard-refresh browser (`Cmd+Shift+R` / `Ctrl+Shift+R`). |
| Bundled module build | `cd modules/<id> && npm run build` | Only for modules with `"stack": "bundled"` in `toy.json`. Outputs to `dist/`. |
| Type check (if TS) | `cd modules/<id> && npx tsc --noEmit` | Run before rebuilding `dist/`. |

## 4. Side-Monitor Invariants (Every Module Must Follow)
1. **Silent by default:** Start muted. Never autoplay Web Audio or sound effects on load. Honor `fidget:mute` messages from `shell/bridge.js`.
2. **Sleep / focus-friendly:** If `pauseWhenHidden: true` in `toy.json`, pause or heavily throttle `requestAnimationFrame` loops when `document.hidden === true` OR when receiving `fidget:sleep` (`{ sleeping: true }`).
3. **Responsive & frameless:** Fill `100vw × 100vh` inside the iframe with no outer dashboard scrollbars. Must remain usable down to the module's `minSize` (including narrow side-monitor widths) and scale up smoothly.
4. **Keyboard isolation:** Never install global window listeners outside the module iframe; keep keyboard shortcuts scoped to the module and ignore keystrokes when focus is on `<input>` or `<textarea>` elements so typing in `game-goals` or `sticky-notes` never triggers `protect-the-king`.
5. **Namespaced, versioned storage:** Prefix ALL `localStorage` keys with `fidget.<id>.v1.` (matching `toy.json`'s `storagePrefix`). Wrap saved JSON with `{ moduleId, schemaVersion: 1, exportedAt, data }`. Guard `JSON.parse` in `try/catch` so corrupt saves fall back cleanly instead of crashing.
6. **Low-glare chrome compatibility:** Utility modules should use CSS variables from `shell/theme.css`. Games may keep their own colorful cartoon/Flash art style inside their canvas.
7. **Relative paths only:** Never use root-relative paths like `/assets/...` or `/shell/...`. Use `./assets/...` and `../../shell/...` (or `../../../shell/...` from `dist/`), and set `base: './'` in `vite.config.ts` for bundled modules.
8. **Static pixel rendering (for pixel modules):** Use `imageSmoothingEnabled = false`, `image-rendering: pixelated`, integer coordinates, and static camera framing (no wheel-zoom or drag-to-pan).

## 5. Judgment Boundaries

### NEVER (Hard Limits)
- Never introduce a package manager, bundler, framework, or build step at the **repo root** or inside `shell/`.
- Never load external CDN scripts inside `shell/` or required runtime dependencies (keep GridStack vendored locally).
- Never modify `shell/`, `modules/index.json` (other than adding a new module entry), or a sibling module's folder when asked to work on one specific module.
- Never write bare `localStorage` keys or wipe/rename existing `v1` save keys without a migration fallback.
- Never ignore `modules/*/dist/` in `.gitignore` — compiled `dist/` output MUST be committed so collaborators do not need Node.js installed.
- Never generate Phaser 3 syntax when working on a Phaser 4 module; verify against current Phaser 4 APIs.
- Never commit secrets, API keys, or `.env` files.
- Never inject user-typed or imported text with raw `innerHTML` — use `textContent` (or safe DOM construction) to prevent script injection (XSS).
- Never allow unvalidated URL schemes (such as `javascript:`) in bookmark or link modules — allow `http://` or `https://` only and open external links with `target="_blank" rel="noopener noreferrer"`.

### ASK First (Human-in-the-Loop)
- Ask before installing any new npm dependency inside a module, or graduating a vanilla module to `"stack": "bundled"` (Vite + TypeScript + optional Phaser 4).
- Ask before changing `toy.json` contract fields, `shell/bridge.js` message names, or `shell/theme.css` color tokens.
- Ask before deleting files, resetting save schemas, or modifying an existing module owned by the other collaborator.

### ALWAYS (Proactive Habits)
- Explain a short plain-English plan before editing multiple files.
- Keep tunable gameplay constants (gravity, bounce, spawn rates, colors) grouped in a single `CONFIG` object at the top of the file (or `src/config.ts` when bundled).
- Make one small, testable change per request so rollbacks stay painless.
- When editing a `"bundled"` module, rebuild `dist/` (and run typecheck if TypeScript is present) and confirm the change compiles before finishing.
- Update `toy.json` whenever controls, size limits, audio capability, or entry path change.
- **Default module author:** Always set `"author": "sophie"` in `toy.json` for new modules (displays as `Created by sophie` on the module card) unless a different author is explicitly specified by a custom module.
- **Documentation sync:** When a change shifts scope, layout, visuals, or architecture inside a module, update that module's `CONTEXT.md` (and `ART_SPEC.md` if present) to match.
- Remind the user what to test in the browser at `http://127.0.0.1:8000` after finishing an edit.
- Include Export/Import JSON backup controls on modules holding data users want to keep, and compute idle/timer background progress from a saved `lastSavedAt` timestamp rather than running hidden loops.
- **Suggested commit message:** End every coding task with a single, concise, copy-pasteable Conventional Commit message (e.g., `feat(protect-the-king): move King to elevated balcony and ground wall towers`) in a plain code block so the user can paste it straight into GitHub Desktop (this feeds the automated `CHANGELOG.md` GitHub Action).

## 6. Creating a New Module
1. Copy `_template/` to `modules/<new-id>/` (lowercase kebab-case).
2. Update `modules/<new-id>/toy.json` (unique `id`, `author` defaulting to `"sophie"` unless specified otherwise by a custom module, `storagePrefix`, `defaultSize`, `minSize`, `audio`, `pauseWhenHidden`).
3. Add `"<new-id>"` to `modules/index.json`.
4. Implement inside `modules/<new-id>/index.html`.
5. Keep assets inside `modules/<new-id>/assets/` (prefer `.webp` images and `.ogg`/`.mp3` audio).