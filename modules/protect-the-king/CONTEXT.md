# Protect the King — Current Context

- **Repo / Module:** `ohsophiee/figgy` (`C:\dev\figgy`), module `modules/protect-the-king/`
- **Rules:** Follow root `AGENTS.md` (vanilla HTML/CSS/JS, no bundlers, `textContent` only, silent-by-default audio, stop `requestAnimationFrame` when paused/sleeping/`document.hidden`, versioned `localStorage` under `fidget.protect-the-king.v1.state`).
- **Scope:** Only edit `modules/protect-the-king/` unless asked otherwise.
- **Visual Direction:** Low-res pixel art (`360×160` logical buffer, `imageSmoothingEnabled = false`, `image-rendering: pixelated`). Ground line at `y = 131`. Static camera — **no zoom, no mousewheel zoom, no drag-to-pan**.
- **Layout:** King (Reginald) stands **inside the rear keep doorway** behind the front defensive wall, not on top of a tower. Speech bubble renders crisp in screen space.
- **Gameplay:** Barebones start (sagging shack, rickety plank fence, baggy tunic, twig, thrown pebbles). Mid-round pause & upgrade, Auto-next, 1x/2x speed, Defenses + Royal Wardrobe shop, royal dilemma events.
- **Art Collaboration:** Real PNG sprites go in `assets/` following `ART_SPEC.md`.
- **Current Bug / Next Task:** [update this 1 line before starting a new chat]
