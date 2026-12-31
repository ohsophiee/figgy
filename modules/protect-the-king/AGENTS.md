# AGENTS.md — Honk & Hold (`modules/protect-the-king/`)

Module-specific rules for **Honk & Hold**. Follow the root [../../AGENTS.md](../../AGENTS.md) for all shared Figgy workspace invariants, security limits, and workflow rules (including Conventional Commit messages).

## Honk & Hold Rules
- **Single-module scope:** Keep edits inside `modules/protect-the-king/`. Do not edit root `AGENTS.md`, `shell/`, `modules/index.json`, or sibling modules for Honk & Hold tasks.
- **Script load order:** Plain vanilla HTML/CSS/JS loaded in strict order by `index.html`: `styles.css` → `config.js` → `combat.js` → `render.js` → `ui.js`. Keep cache-busting `?v=...` query strings in sync when bumping a release/pass.
- **Save safety:** Player save lives at `fidget.protect-the-king.v1.state`. Keep all v1 migration fallbacks in `sanitizeState()` intact, and keep tower slot indices `0..10` append-only (never reorder `0..5`). Keep dev telemetry strictly isolated under `fidget.protect-the-king.dev.telemetry.v1`.
- **Pixel & asset fallbacks:** Preserve `imageSmoothingEnabled = false`, `image-rendering: pixelated`, integer coordinates, and static camera framing. Preserve procedural fallbacks when wiring optional `assets/` PNGs (`img.complete && img.naturalWidth > 0`).
- **UI & performance:** Keep `getShopRenderKey()` free of raw `state.gold` so gold ticks do not thrash Shop DOM. Cap projectiles, puddles, and FX particles so `2x`/`3x` simulation speeds stay smooth.
- **Docs sync:** Update `CONTEXT.md` (and `ART_SPEC.md` if visuals, sprites, or framing changed) in the same pass as code changes, and remind the user what to test at `http://127.0.0.1:8000` with `Ctrl+Shift+R`.
