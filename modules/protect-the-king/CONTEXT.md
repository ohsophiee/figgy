# CONTEXT.md — Protect the King

**Current Bug / Next Task:** Wired all 10 squirrel enemy PNGs (`assets/enemies/idle/` + 4-frame horizontal strips in `assets/enemies/animations/`) into `drawEnemies()` and `drawBossIntro()` with silhouette-only `source-atop` hit-flash/chill/freeze/slow tinting and silent procedural fallbacks; next: visually verify animated movement, idle swap, hit flashes, overlays, and the W5/W10 `VS.` screen at `http://127.0.0.1:8000`.

## Snapshot (Where Things Stand)
- **Module Path:** `modules/protect-the-king/index.html` (vanilla HTML/CSS/JS, zero build step).
- **Save Key:** `fidget.protect-the-king.v1.state` (keep all v1 migration fallbacks intact).
- **Campaign & Endless:** 20 campaign waves (`hpScalePerWave: 1.135`, `dmgScalePerWave: 1.055`, `goldScalePerWave: 1.07`) plus Endless Mode (`W21+`, `endlessHpScalePerWave: 1.19`). Includes Farming Mode (loops previous safe wave on breach or auto-farm) and `Exit Farming & Advance` push button.
- **Enemy Army (Squirrel Army — 10 types, v1-compatible internal keys):**
  - `footman` → **Squirrel** (`14×11`, `radius: 13`, russet-brown park squirrel)
  - `runner` → **Zippy Squirrel** (`11×8`, `radius: 10`, fast golden-tan squirrel)
  - `brute` → **Chonky Squirrel** (`22×18`, `radius: 18`, bulky gray/taupe tank squirrel)
  - `ram` → **Flying Squirrel** (`21×13`, `radius: 17`, `flying: true`; floats ~16–22 world px above ground, skips ground tar puddles, and dives smoothly at the wall)
  - `boss` → **Mega Squirrel** (`36×30`, `radius: 26`, `ranged: true, throwRange: 135`; towering crowned squirrel that stops short to hurl giant spinning pixel acorns in a parabolic arc)
  - `hopper` → **Springy Squirrel** (`13×10`, `radius: 12`, `moveStyle: 'hop'`, russet-orange; rhythmic parabolic hops that vault over ground tar mid-air)
  - `shielder` → **Acorn-Shell Squirrel** (`18×14`, `radius: 15`, `moveStyle: 'march'`, `armor: 0.42`, `slowResist: 0.25`; heavy chestnut squirrel with thick front acorn-cap shield)
  - `burrower` → **Tunnel Squirrel** (`14×11`, `radius: 12`, `moveStyle: 'burrow'`; travels as a rumbling dirt mound ignoring ground tar with reduced hit profile until ~55% of the lane, then pops up with a dirt burst)
  - `swooper` → **Acrobat Squirrel** (`18×11`, `radius: 14`, `moveStyle: 'swoop'`, `flying: true`; fast teal-tinted gliding squirrel swooping in a wide sine wave 10–34px above ground)
  - `sapper` → **Pine-Cone Sapper** (`14×12`, `radius: 13`, `moveStyle: 'dash'`, `sapper: true`; alternates sprint dashes and pauses carrying a lit pine-cone bomb, detonating once on the wall for burst damage + shake while still awarding gold)
- **Towers (Bloons-style 6 slots):**
  - Slots: `wall-1`, `wall-2`, `lane-1`, `lane-2`, `lane-3`, `lane-4`.
  - Types (Lv1–Lv4): `archer`, `tar`, `mortar`, `frost`, `alchemist`, `ballista` — with Lv3 A/B branching on Frost, Alchemist, and Ballista, per-tower targeting (`First`, `Strong`, `Close`, `Last`), and 75% sell refund.
- **Goose King's Royal Arsenal (`CONFIG.kingArsenal`):** 8 individually unlockable & upgradable (Lv1–Lv4, `+25% DMG / +15% Attack Speed` per level) silly weapons (`butter-knife`, `honk-megaphone`, `bread-slingshot`, `chaos-bell`, `baguette-launcher`, `plunger-crossbow`, `rubber-duck-trebuchet`, `royal-rake`), each with its own goofy balcony animation and pixel-art projectile/hit VFX.
- **Talents (7 Trees / 42 Nodes):**
  - **King's Talent Tree (`arsenal` — 5 Tiers / 12 Nodes):** Strictly general stat boosts (`fast-flapping`, `extra-honk`, `pocket-gravel`, `aggressive-waddle`, `crumb-crit`, `bread-fund`, `feather-fury`, `royal-anger`, `quack-stun`, `max-honk`, `apocalyptic-bread`, `peace-never-option`); buying any node in Tier `N` unlocks Tier `N+1`. Stored in `state.kingTalents` with 100% `Royal Pardon` respec.
  - **6 Tower Trees (`archer`, `tar`, `mortar`, `frost`, `alchemist`, `ballista` — 30 Nodes):** Horizontal `2 → 2 → 1` flow per tree, strict 1-node-per-tier exclusivity, tower-build unlock gating, and 100% `Royal Pardon` respec.
- **Treasury (5 Endless Gold Sinks):** `Solid Gold Moat` (5k), `Hired Hypeman` (15k), `Diamond Pebbles` (50k), `The Second Crown` (250k), `Buy the Enemy Army` (1M). Kept across run resets.
- **HUD & Modals:** All controls live in-frame (no module header/footer strips) with softly rounded `10–12px` low-glare panels: Play/Pause, Speed (`1x`/`2x`/`3x Dev`), Wave pill, Repair HUD button, Farming badge/Push button, Gold pill, Shop button (Arsenal, Towers, Defenses, Talents, Wardrobe, Treasury), Options wheel (Auto-next, Auto-farm, Export/Import, Reset/Wipe), and Defeat modal.
- **Shop Stability Rule:** Do NOT include raw `state.gold` in `getShopRenderKey()` (use affordability bits instead) so live gold ticks during waves never swallow button clicks.
- **Pixel Buffer:** `360×220` offscreen buffer with `groundY = 176` (`CONFIG.pixel`), scaled with `imageSmoothingEnabled = false`.
- **Assets:** 55 individual transparent PNGs preloaded via `TOWER_SPRITE_SOURCES`, `WORLD_SPRITE_SOURCES`, and `ENEMY_SPRITE_SOURCES` with silent procedural fallbacks:
  - `assets/enemies/idle/*.png` & `assets/enemies/animations/*.png` (10 squirrels each; 4-frame horizontal strips left-to-right at native frame dimensions) — wired on live canvas (`drawEnemies()` swaps to `animations/` while moving and `idle/` when stopped/frozen/stunned, keeping `BURROW_MOUND_SPRITE` while burrowed and `source-atop` silhouette tinting for hit flash/chill/freeze/slow) and `drawBossIntro()` (`mega_squirrel.png`)
  - `assets/king/base.png` (`24×28`) — crownless, right-facing base model for King Reginald; wired on live canvas (drawn at `24×28`), Wardrobe preview, and `makeTalentIcon()`
  - `assets/towers/{archer,tar,mortar,frost,alchemist,ballista}-lvl1..4.png` (`32×48`) — wired on live canvas, shop previews, and `makeTalentIcon()`
  - `assets/wall-lvl0.png`–`wall-lvl4.png` (`48×72`) — wired for `makeTalentIcon()` (`duct-tape-masonry`, `spite-spikes`); live front gatehouse stays procedural in `drawFrontWall()` so grounded `wall-1`/`wall-2` courtyard slots remain unobstructed
  - `assets/keep-lvl0.png`–`keep-lvl4.png` (`64×96`) — preloaded/reserved in `WORLD_SPRITE_SOURCES`; live Keep + elevated royal balcony stays procedural in `drawKeepBack()` so all 5 tiers frame King Reginald cleanly
- **Recent Polish Done:** Left-edge connected Keep (`x = 0` inside `pxCanvas` plus widescreen `sx > 0` wall continuation so no sky/hill gap ever shows on the left), cohesive dithered twilight sky gradient (`SKY_BANDS`) seamlessly extended across tall/square/ultrawide viewports, `26×28` shaded crescent moon with stepped octagonal halo, sparse 1px + 4-point sparkle stars and faint Milky Way wisp, 4 softly rounded layered twilight clouds with fixed smooth drift/wrap (paused when sleeping/hidden), 3 sinusoidal rolling hill silhouettes with sparse distant pine clusters (uncluttered horizon, zero castles/islands), stepped road/earth bands, warm stepped torchlight pools, and directional pixel projectiles.

## Decisions Locked
- **UI Style:** Softly rounded (`10–12px`) Twilight-themed controls inside the game viewport.
- **King Placement (Updated):** Elevated **royal balcony/battlement** overlooking the lane (right-facing, crownless `24×28` goose base sprite, balustrade waist rail in front of lower legs, hitbox + clamped screen-space speech bubble anchored to balcony).
- **Tower Grounding Rule (Updated):** No towers may visually float in mid-air above Tier 0–1 wooden fences; `wall-1` and `wall-2` must sit on grounded courtyard/bastion pads or solid piers anchored to `BUF_GY`.
- **AI Workflow:** Use a fresh Antigravity chat per task; prefer lighter models for scoped CSS/rendering edits and heavier planners only for multi-system refactors.