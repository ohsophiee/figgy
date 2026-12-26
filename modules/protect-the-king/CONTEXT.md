# CONTEXT.md — Protect the King

**Current Bug / Next Task:** Completed right-facing, crownless King Reginald base sprite integration on the elevated royal balcony; next: visually verify unified balcony stronghold across `wallLevel 0` and stone tiers (`wallLevel 2+`), or design balcony-compatible Keep/Wall PNGs if replacing the procedural fortress.

## Snapshot (Where Things Stand)
- **Module Path:** `modules/protect-the-king/index.html` (vanilla HTML/CSS/JS, zero build step).
- **Save Key:** `fidget.protect-the-king.v1.state` (keep all v1 migration fallbacks intact).
- **Campaign & Endless:** 20 campaign waves (`hpScalePerWave: 1.135`, `dmgScalePerWave: 1.055`, `goldScalePerWave: 1.07`) plus Endless Mode (`W21+`, `endlessHpScalePerWave: 1.19`). Includes Farming Mode (loops previous safe wave on breach or auto-farm) and `Exit Farming & Advance` push button.
- **Towers (Bloons-style 6 slots):**
  - Slots: `wall-1`, `wall-2`, `lane-1`, `lane-2`, `lane-3`, `lane-4`.
  - Types (Lv1–Lv4): `archer`, `tar`, `mortar`, `frost`, `alchemist`, `ballista` — with Lv3 A/B branching on Frost, Alchemist, and Ballista, per-tower targeting (`First`, `Strong`, `Close`, `Last`), and 75% sell refund.
- **Talents (7 Trees / 35 Nodes):** Horizontal `2 → 2 → 1` flow per tree (`arsenal` + 6 tower trees), strict 1-node-per-tier exclusivity, tower-build unlock gating, and 100% `Royal Pardon` respec.
- **Treasury (5 Endless Gold Sinks):** `Solid Gold Moat` (5k), `Hired Hypeman` (15k), `Diamond Pebbles` (50k), `The Second Crown` (250k), `Buy the Enemy Army` (1M). Kept across run resets.
- **HUD & Modals:** All controls live in-frame (no module header/footer strips) with softly rounded `10–12px` low-glare panels: Play/Pause, Speed (`1x`/`2x`/`3x Dev`), Wave pill, Repair HUD button, Farming badge/Push button, Gold pill, Shop button (Towers, Defenses, Talents, Wardrobe, Treasury), Options wheel (Auto-next, Auto-farm, Export/Import, Reset/Wipe), and Defeat modal.
- **Shop Stability Rule:** Do NOT include raw `state.gold` in `getShopRenderKey()` (use affordability bits instead) so live gold ticks during waves never swallow button clicks.
- **Pixel Buffer:** `360×220` offscreen buffer with `groundY = 176` (`CONFIG.pixel`), scaled with `imageSmoothingEnabled = false`.
- **Assets:** 35 individual transparent PNGs preloaded via `TOWER_SPRITE_SOURCES` and `WORLD_SPRITE_SOURCES` with silent procedural fallbacks:
  - `assets/king/base.png` (`24×28`) — crownless, right-facing base model for King Reginald; wired on live canvas (drawn at `24×28`), Wardrobe preview, and `makeTalentIcon()`
  - `assets/towers/{archer,tar,mortar,frost,alchemist,ballista}-lvl1..4.png` (`32×48`) — wired on live canvas, shop previews, and `makeTalentIcon()`
  - `assets/wall-lvl0.png`–`wall-lvl4.png` (`48×72`) — wired for `makeTalentIcon()` (`duct-tape-masonry`, `spite-spikes`); live front gatehouse stays procedural in `drawFrontWall()` so grounded `wall-1`/`wall-2` courtyard slots remain unobstructed
  - `assets/keep-lvl0.png`–`keep-lvl4.png` (`64×96`) — preloaded/reserved in `WORLD_SPRITE_SOURCES`; live Keep + elevated royal balcony stays procedural in `drawKeepBack()` so all 5 tiers frame King Reginald cleanly
- **Recent Polish Done:** Seamless extended twilight sky/stars behind canvas (no hard horizontal cutoff), stepped road/earth bands, drifting low-contrast clouds, warm stepped torchlight pools, and directional pixel projectiles.

## Decisions Locked
- **UI Style:** Softly rounded (`10–12px`) Twilight-themed controls inside the game viewport.
- **King Placement (Updated):** Elevated **royal balcony/battlement** overlooking the lane (right-facing, crownless `24×28` goose base sprite, balustrade waist rail in front of lower legs, hitbox + clamped screen-space speech bubble anchored to balcony).
- **Tower Grounding Rule (Updated):** No towers may visually float in mid-air above Tier 0–1 wooden fences; `wall-1` and `wall-2` must sit on grounded courtyard/bastion pads or solid piers anchored to `BUF_GY`.
- **AI Workflow:** Use a fresh Antigravity chat per task; prefer lighter models for scoped CSS/rendering edits and heavier planners only for multi-system refactors.