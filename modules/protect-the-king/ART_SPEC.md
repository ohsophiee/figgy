# ART_SPEC.md — Protect the King

## 1. Canvas, Framing & Rendering Rules
- **Base Pixel Buffer:** Low-resolution offscreen buffer (currently `360×220`, `groundY = 176`), rendered onto the full-viewport canvas with `imageSmoothingEnabled = false` and `image-rendering: pixelated`.
- **Viewport Seam Rule:** Extend sky gradient, twinkling stars, horizontal sky bands, and deep earth bands seamlessly to cover tall, square, and ultrawide tiles with zero hard black letterboxing seams.
- **Static Camera:** No zoom, wheel-zoom, or drag-to-pan. Anchor the stronghold, grounded tower pads, and enemies cleanly to the ground line (`BUF_GY`).
- **Pixel Craft:** Integer coordinates only, crisp 1px `#14161f` outlines where helpful, flat 2–3 tone shading, and low-alpha stepped torchlight pools (no soft blurs on pixel layers).
- **UI Chrome:** Softly rounded (`10–12px`) low-glare dark panels inside the game frame (no top/bottom module strips). Keep speech bubbles, floating combat text, HP bar, and wave banners crisp in screen space.

## 2. Twilight Palette (Core Reference)
- **Sky / Atmosphere:** `#070b18` (upper zenith) → `#0b1122` (deep night) → `#1d2240` (indigo) → `#5b3650` (plum) → `#b56e4d` (amber horizon)
- **Clouds / Mountains:** `#252b4f` (twilight clouds) · `#3d2a49` (far ridge) · `#242442` (mid ridge) · `#181c30` (near ridge)
- **Ground:** `#26382f` / `#37523f` (grass edge) · `#4e3929` / `#5a4331` (road) · `#35261c` / `#1f1819` (deep earth)
- **Wood:** `#4e3929` (dark) / `#7b5b3e` (mid) / `#a67f5a` (light)
- **Stone:** `#353e4c` (dark) / `#606d7d` (mid) / `#93a2b3` (light) / `#b4c0cf` (highlight)
- **Iron:** `#242b38` (dark) / `#353e4c` (mid) / `#606d7d` (light)
- **Accents:** `#f5c94c` (royal gold) / `#ffe89a` (gold lit) / `#f97316` (torch flame) / `#cf6f68` (enemy red) / `#5b9ef0` (royal blue) / `#b68df5` (arcane purple) / `#14161f` (outline)

## 3. Active Folder Layout (`modules/protect-the-king/assets/`)
All paths are relative (`./assets/...`). Procedural canvas fallbacks stay intact if any PNG fails to load. The live left-side stronghold (unified Keep + elevated royal balcony + connecting curtain + narrow front gatehouse) is currently drawn procedurally in `drawKeepBack()` and `drawFrontWall()` so all 5 tiers frame King Reginald's balcony and leave the grounded `wall-1`/`wall-2` courtyard clear; `wall-lvl0..4.png` are used for `makeTalentIcon()` and `keep-lvl0..4.png` remain preloaded in `WORLD_SPRITE_SOURCES` as reserved assets.

```text
assets/
  keep-lvl0.png           # 64×96 — watchtower/stronghold tier 0 (preloaded; live canvas uses procedural Keep)
  keep-lvl1.png           # 64×96 — reinforced timber bastion tier 1 (preloaded; live canvas uses procedural Keep)
  keep-lvl2.png           # 64×96 — mortared stone keep tier 2 (preloaded; live canvas uses procedural Keep)
  keep-lvl3.png           # 64×96 — dark-stone fortress + banner tier 3 (preloaded; live canvas uses procedural Keep)
  keep-lvl4.png           # 64×96 — iron-trimmed citadel + braziers tier 4 (preloaded; live canvas uses procedural Keep)
  wall-lvl0.png           # 48×72 — plank barricade tier 0 (wired for makeTalentIcon(); live canvas uses procedural gatehouse)
  wall-lvl1.png           # 48×72 — timber palisade tier 1 (wired for makeTalentIcon(); live canvas uses procedural gatehouse)
  wall-lvl2.png           # 48×72 — stone rampart tier 2 (wired for makeTalentIcon(); live canvas uses procedural gatehouse)
  wall-lvl3.png           # 48×72 — reinforced keep wall + portcullis tier 3 (wired for makeTalentIcon(); live canvas uses procedural gatehouse)
  wall-lvl4.png           # 48×72 — iron citadel bastion tier 4 (wired for makeTalentIcon(); live canvas uses procedural gatehouse)
  king/
    base.png              # 24×28 — right-facing, uncrowned base Reginald (wired)
  towers/                 # All 6 tower types × 4 levels, 32×48 transparent PNGs (wired)
    alchemist-lvl1.png .. alchemist-lvl4.png
    archer-lvl1.png    .. archer-lvl4.png
    ballista-lvl1.png  .. ballista-lvl4.png
    frost-lvl1.png     .. frost-lvl4.png
    mortar-lvl1.png    .. mortar-lvl4.png
    tar-lvl1.png       .. tar-lvl4.png
```

## 4. Layout, Layering & Projectile Conventions
- **King Reginald:** Right-facing, uncrowned, natural goose base sprite (`assets/king/base.png`, `24×28`) standing on the elevated royal balcony overlooking the lane, with per-weapon goofy attack animations (`kingAnimTimer` / `kingAnimType`) drawn in `drawKingPixel()`.
- **Royal Arsenal Projectiles (8 Distinct Pixel-Art Styles):**
  - `butter-knife`: Spinning silver butter knife blade + flying yellow butter pat particles.
  - `honk-megaphone`: Expanding concentric golden sound rings + crisp floating `"HONK!"` text.
  - `bread-slingshot`: Tumbling pixel bread loaf exploding into toast crumbs on hit.
  - `chaos-bell`: Drifting golden pixel music notes + `"CLANG!"` AoE shockwave.
  - `baguette-launcher`: Long flying pixel baguette trailing puff clouds and shattering into golden crust sparks.
  - `plunger-crossbow`: Red rubber plunger with wooden handle that sticks visibly onto the enemy's head (`plungerTimer`).
  - `rubber-duck-trebuchet`: Chunky bright yellow pixel rubber duck spinning end-over-end in a tall arc, detonating into confetti sparks + `"SQUEAK!"` text.
  - `royal-rake`: Spinning garden rake bouncing across enemies, kicking up green grass tufts and occasionally popping `"PEACE WAS NEVER AN OPTION"`.