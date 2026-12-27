# ART_SPEC.md — Honk & Hold (folder: `modules/protect-the-king/`)

## 1. Canvas, Framing & Rendering Rules
- **Base Pixel Buffer:** Low-resolution offscreen buffer (currently `360×220`, `groundY = 176`), rendered onto the full-viewport canvas with `imageSmoothingEnabled = false` and `image-rendering: pixelated`.
- **Viewport Seam Rule:** Extend sky gradient, twinkling stars, horizontal sky bands, and deep earth bands seamlessly to cover tall, square, and ultrawide tiles with zero hard black letterboxing seams. On the left side, extend the stronghold Keep flush to `x = 0` inside `pxCanvas` (no left outer ink border) and draw a matching wall/parapet/foundation continuation from `x = 0` to `sx + 2` whenever `sx > 0` so the castle continues off-screen left at every aspect ratio (wing hills render on the right side only).
- **Static Camera:** No zoom, wheel-zoom, or drag-to-pan. Anchor the stronghold, grounded tower pads, and enemies cleanly to the ground line (`BUF_GY`).
- **Pixel Craft:** Integer coordinates only, crisp 1px `#14161f` outlines where helpful, flat 2–3 tone shading, and low-alpha stepped torchlight pools (no soft blurs on pixel layers).
- **UI Chrome:** Softly rounded (`10–12px`) low-glare dark panels inside the game frame (no top/bottom module strips). Keep speech bubbles, floating combat text, HP bar, and wave banners crisp in screen space.
- **Boss Defeat & Wave 100 Celebration Overlays:** Defeating a boss/mini-boss outside `farmingMode` triggers a brief warm gold/white screen flash, `0.30s` raw-`dt` hit-stop, capped pixel confetti/crumb/feather burst, and an enlarged double-gold-bordered `BOSS DEFEATED!` banner (`2.8s`). Completing Wave 100 outside `farmingMode` opens `#victory-backdrop`: a softly rounded dark-twilight card with a shimmering `#f5c94c` gold border over capped `1px #14161f`-outlined pixel fireworks/breadcrumbs (`#victory-fx-canvas`, `image-rendering: pixelated`), featuring an integer-scaled `drawKingPixel()` spotlight preview of **The King** wearing his current Wardrobe drip, weapon, and stacked Prestige crowns.

## 2. Twilight Palette (Core Reference)
- **Sky / Atmosphere:** `#070b18` (upper zenith) → `#0b1122` (deep starry indigo) → `#1e2348` (midnight indigo) → `#4b3d73` (dusty lavender-violet) → `#8d638c` (muted plum-mauve) → `#c9888d` (dusty rose) → `#e5b09f` (warm peach-rose horizon), rendered via shared 4px stepped `SKY_BANDS` with subtle pixel dithering across both the buffer and ultrawide side wings
- **Moon / Stars / Milky Way:** `#fff6d6` (cream-ivory highlight) · `#f0dda0` (pale gold midtone) · `#d6be82` (warm shadow/crater flecks) · `#a6b6cf` (dim star) · sparse `#9fb3d9` / `#c8a6d6` diagonal nebula wisp speckles
- **Clouds / Rolling Hills:** `#524670` / `#695382` (layered cloud undersides/body) · `#c8a0ad` / `#dfb5b8` (warm peach-lilac top rims) · `#9d8fb3` (far rolling hills) · `#6a668d` (mid rolling hills) · `#3f4163` (near rolling hills + sparse pine-tree silhouettes)
- **Horizon Rule:** Keep the distant horizon uncluttered and minimalistic — gentle rolling hills and sparse pines only (no distant castles, floating islands, or ruins).
- **Moon Presentation:** `26×28` pixel-art shaded crescent moon at `(274, 30)` with a very faint 3-ring stepped octagonal pixel halo (no soft blur).
- **Ground:** `#26382f` / `#37523f` (grass edge) · `#4e3929` / `#5a4331` (road) · `#35261c` / `#1f1819` (deep earth)
- **Wood:** `#4e3929` (dark) / `#7b5b3e` (mid) / `#a67f5a` (light)
- **Stone:** `#353e4c` (dark) / `#606d7d` (mid) / `#93a2b3` (light) / `#b4c0cf` (highlight)
- **Iron:** `#242b38` (dark) / `#353e4c` (mid) / `#606d7d` (light)
- **Accents:** `#f5c94c` (royal gold) / `#ffe89a` (gold lit) / `#f97316` (torch flame) / `#cf6f68` (enemy red) / `#5b9ef0` (royal blue) / `#b68df5` (arcane purple) / `#14161f` (outline)

## 3. Active Folder Layout (`modules/protect-the-king/assets/`)
All paths are relative (`./assets/...`). Procedural canvas fallbacks stay intact if any PNG fails to load. The live left-side stronghold (unified Keep + elevated royal balcony + connecting curtain + narrow front gatehouse) is currently drawn procedurally in `drawKeepBack()` and `drawFrontWall()` so all 5 tiers frame The King's balcony and leave the grounded `wall-1`/`wall-2` courtyard clear; `wall-lvl0..4.png` are used for `makeTalentIcon()` and `keep-lvl0..4.png` remain preloaded in `WORLD_SPRITE_SOURCES` as reserved assets.

```text
assets/
  keep-lvl0.png           # 64×96 — watchtower/stronghold tier 0 (preloaded; live canvas uses procedural Keep)
  keep-lvl1.png           # 64×96 — reinforced timber bastion tier 1 (preloaded; live canvas uses procedural Keep)
  keep-lvl2.png           # 64×96 — mortared stone keep tier 2 (preloaded; live canvas uses procedural Keep)
  keep-lvl3.png           # 64×96 — dark-stone fortress + banner tier 3 (preloaded; live canvas uses procedural Keep)
  keep-lvl4.png           # 64×96 — iron-trimmed citadel + braziers tier 4 (preloaded; live canvas uses procedural Keep)
  wall-lvl0.png           # 48×72 — plank barricade tier 0 (preloaded; live canvas uses procedural gatehouse)
  wall-lvl1.png           # 48×72 — timber palisade tier 1 (preloaded; live canvas uses procedural gatehouse)
  wall-lvl2.png           # 48×72 — stone rampart tier 2 (preloaded; live canvas uses procedural gatehouse)
  wall-lvl3.png           # 48×72 — reinforced keep wall + portcullis tier 3 (preloaded; live canvas uses procedural gatehouse)
  wall-lvl4.png           # 48×72 — iron citadel bastion tier 4 (preloaded; live canvas uses procedural gatehouse)
  enemies/
    idle/                 # 10 left-facing native-size transparent PNGs (wired in drawEnemies() & drawBossIntro())
      squirrel.png              # 14×11 — footman (Squirrel)
      zippy_squirrel.png        # 11×8  — runner (Zippy Squirrel)
      springy_squirrel.png      # 13×10 — hopper (Springy Squirrel)
      tunnel_squirrel.png       # 14×11 — burrower (Tunnel Squirrel)
      pine_cone_sapper.png      # 14×12 — sapper (Pine-Cone Sapper)
      acorn_shell_squirrel.png  # 18×14 — shielder (Acorn-Shell Squirrel)
      acrobat_squirrel.png      # 18×11 — swooper (Acrobat Squirrel)
      flying_squirrel.png       # 21×13 — ram (Flying Squirrel)
      chonky_squirrel.png       # 22×18 — brute (Chonky Squirrel)
      mega_squirrel.png         # 36×30 — boss (Mega Squirrel)
    animations/           # 10 matching 4-frame horizontal strips (4× frame width, left-to-right, transparent RGBA)
      squirrel.png              # 56×11 strip
      zippy_squirrel.png        # 44×8  strip
      springy_squirrel.png      # 52×10 strip
      tunnel_squirrel.png       # 56×11 strip
      pine_cone_sapper.png      # 56×12 strip
      acorn_shell_squirrel.png  # 72×14 strip
      acrobat_squirrel.png      # 72×11 strip
      flying_squirrel.png       # 84×13 strip
      chonky_squirrel.png       # 88×18 strip
      mega_squirrel.png         # 144×30 strip
  king/
    base.png              # 24×28 — right-facing, uncrowned base The King (wired)
  towers/                 # All 6 woodland ally tower folders × 4 levels (all 6 wired)
    porcupine/            # Wired for internal tower key 'ballista' (Quill Marksman Lv1–Lv4 static + animated strips, baked-in dark outlines)
      porcupine_sniper_lv1.png .. porcupine_sniper_lv4.png                   # 128×128 static sprite (shop thumbnails, talent icons, silenced/paused fallback)
      porcupine_sniper_lv1_idle_4f.png .. porcupine_sniper_lv4_idle_4f.png   # 512×128 (4× 128×128) grounded idle stance strip
      porcupine_sniper_lv1_attack_2f.png .. porcupine_sniper_lv4_attack_2f.png # 256×128 (2× 128×128) aiming + firing attack strip
      porcupine_sniper_lv1_quill_4f.png .. porcupine_sniper_lv4_quill_4f.png # 256×64 (4× 64×64) animated piercing quill projectile strip
    badger_barista/       # Wired for internal tower key 'alchemist' (Badger Barista Lv1–Lv4 static + animated strips, baked-in dark outlines)
      badger_barista_lv1.png .. badger_barista_lv4.png                   # 128×128 static sprite (shop thumbnails, talent icons, silenced/paused fallback)
      badger_barista_lv1_idle_4f.png .. badger_barista_lv4_idle_4f.png   # 512×128 (4× 128×128) grounded idle stance strip
      badger_barista_lv1_attack_2f.png .. badger_barista_lv4_attack_2f.png # 256×128 (2× 128×128) resting + coffee-flick attack strip
      badger_barista_lv1_coffee_4f.png .. badger_barista_lv4_coffee_4f.png # 256×64 (4× 64×64) animated coffee/brew projectile strip
    seal_sentry/          # Wired for internal tower key 'frost' (Seal Sentry Lv1–Lv4 static + animated strips, baked-in dark outlines)
      snow_seal_lv1.png .. snow_seal_lv4.png                             # 128×128 static sprite (shop thumbnails, talent icons, silenced/paused fallback)
      snow_seal_lv1_idle_4f.png .. snow_seal_lv4_idle_4f.png             # 512×128 (4× 128×128) grounded idle stance strip
      snow_seal_lv1_attack_2f.png .. snow_seal_lv4_attack_2f.png         # 256×128 (2× 128×128) resting + snowball-flick attack strip
      snow_seal_lv1_snowball_4f.png .. snow_seal_lv4_snowball_4f.png     # 256×64 (4× 64×64) animated snowball projectile strip
    toadstool_bombardier/ # Wired for internal tower key 'mortar' (Toadstool Bombardier Lv1–Lv4 static + animated strips, baked-in dark outlines)
      mushroom_deer_lv1.png .. mushroom_deer_lv4.png                       # 128×128 static sprite (shop thumbnails, talent icons, silenced/paused fallback)
      mushroom_deer_lv1_idle_4f.png .. mushroom_deer_lv4_idle_4f.png       # 512×128 (4× 128×128) grounded idle stance strip
      mushroom_deer_lv1_attack_2f.png .. mushroom_deer_lv4_attack_2f.png   # 256×128 (2× 128×128) firing/ready strip
      mushroom_deer_lv1_projectile_4f.png .. mushroom_deer_lv4_projectile_4f.png # 256×64 (4× 64×64) animated mushroom projectile strip
    caustic_toad/         # Wired for internal tower key 'tar' (Lv1–Lv4 static + animated strips, 6px bottom safety padding)
      caustic_toad_lv1.png .. caustic_toad_lv4.png                       # 128×128 static sprite (shop thumbnails, talent icons, silenced/paused fallback)
      caustic_toad_lv1_idle_4f.png .. caustic_toad_lv4_idle_4f.png       # 512×128 (4× 128×128) grounded idle breathing/blinking strip
      caustic_toad_lv1_attack_2f.png .. caustic_toad_lv4_attack_2f.png   # 256×128 (2× 128×128) spitting attack strip (ready + open-mouth burst)
      caustic_toad_lv1_projectile_4f.png .. caustic_toad_lv4_projectile_4f.png # 256×64 (4× 64×64) animated caustic saliva glob strip
    songbird_perch/       # Wired for internal tower key 'archer' (Lv1–Lv4 static + animated strips)
      idle/
        songbird_perch_lv1.png .. songbird_perch_lv4.png           # 32×48 static perch (live canvas grounded perch & shop thumbnails)
        songbird_perch_lv1_idle_4f.png .. songbird_perch_lv4_idle_4f.png # 128×48 (4× 32×48) preloaded strip (unused on live perch so wood stays planted)
      animations/
        songbird_lv1_bird_anim_6f.png .. songbird_lv4_bird_anim_6f.png   # 288×48 (6× 48×48) ambient fluttering bird strip (facing right)
        attack/
          songbird_lv1_attack_6f.png .. songbird_lv4_attack_6f.png       # 288×48 (6× 48×48) swooping attack bird strip (facing right)
          songbird_lv1_projectile_4f.png .. songbird_lv4_projectile_4f.png # 128×32 (4× 32×32) dropped projectile orb strip
```

## 4. Layout, Layering & Projectile Conventions
- **The King:** Right-facing, uncrowned, natural goose base sprite (`assets/king/base.png`, `24×28`) standing on the elevated royal balcony overlooking the lane, with per-weapon goofy attack animations (`kingAnimTimer` / `kingAnimType`) drawn in `drawKingPixel()`.
- **Escalating Pixel Crown Stack (`drawPrestigeCrownStack()` in `drawKingPixel()`):** Stacked cleanly above the King's current Wardrobe headwear (with Treasury's miniature `second-crown` stacked on top of the prestige spire), rendered in both the live canvas, Boss `VS.` intro, Wardrobe preview, and the **Crown** shop tab live pedestal:
  - `P0`: Uncrowned / equipped Wardrobe hat only.
  - `P1` (*Slightly-Too-Big*): Crooked oversized gold crown with `+1` wobble pixel.
  - `P2` (*Double-Decker Monarch*): 2 stacked golden crowns bobbing gently.
  - `P3` (*Triple-Tier Bread Pope*): Tall 3-tier jeweled golden tower.
  - `P4` (*Chandelier Royalty*): Wide crown studded with blinking ruby (`#ef4444`), emerald (`#34d399`), and sapphire (`#38bdf8`) pixels.
  - `P5` (*Gravity-Defying Spire*): Tall swaying multi-segment golden spire rising into the twilight sky band.
  - `P6–P9` (*Orbiting Mini-Crowns*): Tall royal spire with `P - 4` tiny golden `5×3` mini-crowns orbiting smoothly in a 2.5D ellipse (back-half dimmed behind spire, front-half bright in front).
  - `P10+` (*Cosmic Bread-Emperor*): Radiant soft-stepped gold/cyan pixel halo (no soft blur), twilight sky aurora, orbiting golden toast, diamond-tipped gold/cyan spire growing taller every `+5` prestiges, and orbiting mini-crowns + tiny yellow rubber ducks.
  - **P1–P15+ Spectacle & Props (`CONFIG.prestigeRewards`):** `P2` crimson velvet balcony drapes & gold tassels, `P3` parapet Honk Choir backup geese, `P4` falling golden sky flecks, `P5` Keep rocket thrusters + exhaust puffs, `P6` translucent golden Satellite Echo-Goose, `P7` flipping front-gate lawn sign (`"NO SQUIRRELS"` / `"BRING GOLD"`), `P8` twin cyan/gold lane-piercing laser eye beams (`ZAP!`), `P9` parachuting yellow rubber ducks, `P12` glowing Hover-Throne & golden wings on Rank 25+ towers, `P15+` extra chaos orbitals per Prestige past P14.
  - **Speech Bubble Clamping:** `drawSpeechBubbleScreen()` offsets vertically for crown height and shifts cleanly beside tall spires when approaching the top viewport margin so text never overlaps crowns or clips off-screen.
- **Comedy-Visual Guardrails:**
  - Milestone mutations (stacked Prestige crowns, trophy plaques, Rank 50+ goofy projectiles, Honk Choir, rocket thrusters, Rank 25+ wings) must preserve crisp `1px #14161f` outlines, integer-snapped pixel coordinates, and `imageSmoothingEnabled = false`.
  - Keep gag overlays visually loud without blocking the playable road lane, enemy HP bars, or top HUD; clamp speech bubbles safely around tall crowns/parapet extras.
- **Infinite Rank & Multi-Rank UI Badges:** Tower, King Weapon, and Wall cards display compact-notation stats (`K`/`M`/`B`/`T`/`Qa`/`Qi`) and tier-colored rank badges (Wood `R1`, Bronze `R10`, Silver `R25`, Gold `R50`, Cyan `R100`, Cosmic `R200+`) alongside `x1`/`x10`/`x25`/`MAX` bulk buy and `★ Auto` AFK pinning controls.
- **Royal Arsenal Projectiles (11 Distinct Pixel-Art Styles — 8 Core + 3 Secret Prestige):**
  - `butter-knife`: Spinning silver butter knife blade + flying yellow butter pat particles.
  - `honk-megaphone`: Expanding concentric golden sound rings + crisp floating `"HONK!"` text.
  - `bread-slingshot`: Tumbling pixel bread loaf exploding into toast crumbs on hit.
  - `chaos-bell`: Drifting golden pixel music notes + `"CLANG!"` AoE shockwave.
  - `baguette-launcher`: Long flying pixel baguette trailing puff clouds and shattering into golden crust sparks (triggers `TOASTED!` `+40%` burst on `inTar` enemies).
  - `plunger-crossbow`: Red rubber plunger with wooden handle that sticks visibly onto the enemy's head (`plungerTimer`).
  - `rubber-duck-trebuchet`: Chunky bright yellow pixel rubber duck spinning end-over-end in a tall arc, detonating into confetti sparks + `"SQUEAK!"` text (triggers `GLACIAL QUACK!` `+35%` AoE on chilled/frozen enemies).
  - `royal-rake`: Spinning garden rake bouncing across enemies, kicking up green grass tufts and occasionally popping `"PEACE WAS NEVER AN OPTION"`.
  - `yeet-a-goose` (*Secret P2*, `???` silhouette until unlocked): Furious flapping smaller white goose piercing down the lane (`SLAP!` + white feather bursts), plus ground-skimming orange hiss sparks (`HISS!`) and mid-lane spinning white-feather `GOOSENADO!` vortex (`combat.gooseNados`, max 1).
  - `orbital-toast` (*Secret P4*, `???` silhouette until unlocked): Thick vertical glowing golden sky toaster beam scorching the target cluster (`DING!`), leaving a brief charred toast ground patch (triggers `TOASTED!` on `inTar` enemies), plus horizontal refracted golden prism lasers (`combat.prismBeams`, max 9) and charging chrome orbital toaster pods (`combat.toasterPods`, max 2, `SUPERNOVA!`).
  - `destiny-cart` (*Secret P6*, `???` silhouette until unlocked): Glittering golden grocery cart rolling along the entire road (`pierce: 99`, knockback + golden sparks), plus rolling red/gold soup cans, bouncing chrome `EXPRESS!` speed-carts, and a glowing pixel store doorway (`combat.storeDoors`, max 2) launching crisscrossing pink/gold `BLACK FRIDAY!` mini-carts.
- **Songbird Perch (`archer` Tower) Animated Sprites & Swooping Birds:**
  - **Static Grounded Perch (`drawTowerSlot`):** Every `archer` tower always renders the static `songbird_perch_lv{1..4}.png` anchored bottom-center flush to `BUF_GY` (scaled cleanly on `wall` bastion slots) with zero idle-strip cycling, vertical bounce, wobble, or recoil shift so the wooden post stays solidly planted. Wrapped with `drawOutlinedSprite()` (offscreen `source-atop` `#14161f` silhouette drawn at `±1px` integer cardinal offsets) for a crisp continuous `1px #14161f` outer ink outline matching the Goose King (with procedural fallback if unloaded). Shop thumbnails (`makeTowerThumb`) also use `songbird_perch_lv{1..4}.png` via `drawSpriteFitted()`. The 5 Songbird Perch talent nodes use custom `24×24` `#14161f`-outlined pixel icons in `makeTalentIcon()` (espresso mug + seed, bouncing golden hazelnut, winged mini-plunger, coin + magpie beak, frantic flock silhouette), and `Angry Flock Swarm` pops `'FLOCK!'` / `'CHIRP!'` float text.
  - **Ambient & Swooping Songbirds (`drawAmbientSongbirds`, `drawSwoopingSongbirds`):** All idle and attack motion lives on the tiny birds. Each placed perch flutters 1 (Lv1–2) to 2 (Lv3–4) compact ambient birds (`songbird_lv{1..4}_bird_anim_6f.png`, drawn at `10px`/`11px` integer-snapped coordinates with `drawOutlinedSprite()` `1px #14161f` outlines, halting when paused/silenced). On every volley/burst/Panic Volley, transient swooping attack birds (`songbirds = []`, capped at 24, never saved) launch from the perch using `songbird_lv{1..4}_attack_6f.png` (drawn at `12px`/`13px`, horizontally flipped when an Outpost shoots left), arc above the target enemy, and flutter back or exit high.
  - **Animated Dropped Payloads:** `archer` projectiles (including Ricochet Feathers and Panic Volley shots) render through the 4-frame `songbird_lv{1..4}_projectile_4f.png` strip (`32×32` cells) at integer-snapped coordinates with `drawOutlinedSprite()` `1px #14161f` outlining, a golden glint trail, and an extra stepped golden feather-beam/sparkle aura at Rank 50+ (`mutated50`).
- **Caustic Toad (`tar` Tower) Animated Sprites & Caustic Saliva Projectiles:**
  - **Grounded Toad Sprite (`drawTowerSlot`):** Internal key `'tar'` selects tier `1..4` from `getRankVisualLevel(tower.rank)` and renders `128×128` cells at `32×32` on lane slots (`22×22` on wall bastion slots) anchored bottom-center flush to `BUF_GY` via `entry.bounds` (compensating for the 6–8px bottom safety padding) with zero vertical bounce or recoil wobble, wrapped in `drawOutlinedSprite()` for a crisp `1px #14161f` outer outline. Switches to `caustic_toad_lv{1..4}_attack_2f.png` while `tower.recoil > 0.15`, cycles `caustic_toad_lv{1..4}_idle_4f.png` with slot-offset timing while active, and falls back cleanly to static `caustic_toad_lv{1..4}.png` (or procedural) when paused, silenced, or unloaded. Shop thumbnails (`makeTowerThumb`) use `caustic_toad_lv{1..4}.png` via `drawSpriteFitted()`.
  - **Animated Saliva Projectiles & Acid Puddles (`render`):** `style === 'tar'` projectiles store `towerLvl` (`1..4`) and render the 4-frame `caustic_toad_lv{1..4}_projectile_4f.png` strip (`64×64` cells drawn at `12×12`, or `14×14` at Rank 50+) with `drawOutlinedSprite()` `1px #14161f` outlines, advancing frames `0→3` across the arc with a lime/amber drip trail, `#f5c94c` sparkle aura when `Solid Gold Moat` is owned, and extra volcano-gold/lime sparks at Rank 50+ (`mutated50`). Ground puddles tint acidic lime-moss (`#65a30d` / `#84cc16` with `#bef264` bubbling edge pixels) while staying gleaming `#f5c94c` gold with `Solid Gold Moat`. The 5 Caustic Toad talent nodes (`Drool & Wall`) use custom `24×24` `#14161f`-outlined pixel icons in `makeTalentIcon()` (chunky lime glob, spiky bramble, flaming acid drop, mossy duct-tape brick, bubbling green wave), and `Tidal Drool Surge` pops lime-gold `'SPLAT!'` float text.
- **Toadstool Bombardier (`mortar` Tower) Animated Sprites & Mushroom Artillery:**
  - **Grounded Deer & Cannon Sprite (`drawTowerSlot`):** Internal key `'mortar'` selects tier `1..4` from `getRankVisualLevel(tower.rank)` and renders `128×128` cells from `assets/towers/toadstool_bombardier/` at `34×34` on lane slots (`24×24` on wall bastion slots), anchored bottom-center flush to `BUF_GY` via `entry.bounds` with zero vertical bounce or recoil hop. Uses baked-in dark outlines with **no** runtime double-outline helper. Switches to `mushroom_deer_lv{1..4}_attack_2f.png` while `tower.recoil > 0.15`, cycles `mushroom_deer_lv{1..4}_idle_4f.png` with slot-offset timing while active, and falls back to static `mushroom_deer_lv{1..4}.png` (or procedural) when paused, silenced, or unloaded.
  - **Mushroom Projectiles & Spore Bursts (`render` / `stepSim`):** `style === 'mortar'` projectiles store `towerLvl` (`1..4`) and render the 4-frame `mushroom_deer_lv{1..4}_projectile_4f.png` strip (`64×64` cells drawn at `13×13`, `9×9` for mini-shrooms, horizontally flipped when `vx < 0`) progressing cleanly along the arc (`0` launch → `1` rising → `2` cruising with speed lines → `3` pre-impact burst), with spore/smoke trail puffs and a procedural red-spotted mushroom fallback. On impact, bursts red (`#ef4444`), cream (`#fef3c7`), and gold (`#f5c94c`) spore particles alongside existing splash FX, and `Truffle Cluster Burst` occasionally pops coral-gold `'SPORE!'` / `'POOF!'` float text. The 5 Toadstool Bombardier talent nodes (`Spores & Boom-Logs`) use custom `24×24` `#14161f`-outlined pixel icons (bursting puffball, red-spotted mushroom cap, swirling spore cloud, twin mushroom basket, 3-shroom cluster) with loaded `lv3`/`lv4` Toadstool Bombardier sprites mapped on `rapid-loader` and `cluster-bombard`. Rank 50+ (`mutated50`) keeps the giant flaming bowling ball mutation with orange-gold sparks.
- **Seal Sentry (`frost` Tower) Animated Sprites & Snowball Projectiles:**
  - **Grounded Snow-Seal Sprite (`drawTowerSlot`):** Internal key `'frost'` selects tier `1..4` from `getRankVisualLevel(tower.rank)` and renders `128×128` cells from `assets/towers/seal_sentry/` at `30×30` on lane slots (`22×22` on wall bastion slots), anchored bottom-center flush to `BUF_GY` via `entry.bounds` with zero vertical bounce or recoil hop on its snowbank base. Uses baked-in crisp dark outlines with **no** runtime double-outline helper. Switches to `snow_seal_lv{1..4}_attack_2f.png` (frame `1` snowball-flick, frame `0` resting) while `tower.recoil > 0.15`, cycles `snow_seal_lv{1..4}_idle_4f.png` with slot-offset timing while active, preserves Path B `Blizzard Totem` chill-aura ground ticks, and falls back to static `snow_seal_lv{1..4}.png` (or procedural obelisk) when paused, silenced, or unloaded. Shop thumbnails (`makeTowerThumb`) and frost talent icons (`deep-chill`, `shatter-storm`) use `snow_seal_lv{1..4}.png` via `drawSpriteFitted()`.
  - **Animated Snowball Projectiles (`render` / `fireFrost`):** `style === 'frost'` projectiles store `towerLvl` (`1..4`, defaulting to `1` in `sanitizeProjectile()`) and render the 4-frame `snow_seal_lv{1..4}_snowball_4f.png` strip (`64×64` cells drawn at `11×11`, horizontally flipped when `vx < 0`) with crisp integer coordinates and icy `#e0f2fe`/`#7dd3fc` sparkle puffs trailing behind (falling back to angled cyan ice shards if unloaded). Rank 50+ (`mutated50`) preserves the tumbling miniature pixel refrigerator mutation.
- **Badger Barista (`alchemist` Tower) Animated Sprites & Brew Projectiles:**
  - **Grounded Badger Sprite (`drawTowerSlot`):** Internal key `'alchemist'` selects tier `1..4` from `getRankVisualLevel(tower.rank)` and renders `128×128` cells from `assets/towers/badger_barista/` at `30×30` on lane slots (`22×22` on wall bastion slots), anchored bottom-center flush to `BUF_GY` via `entry.bounds` with zero vertical bounce or recoil hop on its base. Uses baked-in crisp dark outlines with **no** runtime double-outline helper. Switches to `badger_barista_lv{1..4}_attack_2f.png` (frame `1` coffee-flick, frame `0` resting) while `tower.recoil > 0.15`, cycles `badger_barista_lv{1..4}_idle_4f.png` with slot-offset timing while active, and falls back to static `badger_barista_lv{1..4}.png` (or procedural alchemist workbench) when paused, silenced, or unloaded. Shop thumbnails (`makeTowerThumb`) and alchemist talent icons (`corrosive-mix`, `philosophers-keg`) use `badger_barista_lv{1..4}.png` via `drawSpriteFitted()`.
  - **Animated Brew Projectiles & Espresso-Haste Sparkles (`render` / `fireAlchemistLab`):** `style === 'acid'` projectiles store `towerLvl` (`1..4`, defaulting to `1` in `sanitizeProjectile()`) and render the 4-frame `badger_barista_lv{1..4}_coffee_4f.png` strip (`64×64` cells drawn at `11×11`, horizontally flipped when `vx < 0`) at crisp integer coordinates with subtle bubbly lime/amber (`#86efac`/`#f59e0b`/`#fef3c7`) trail pixels (falling back to the lime droplet if unloaded). `Triple-Shot Haste` buffs emit crisp lime + warm gold (`#fde047`) sparkle bursts, float a gentle warm steam/gold pixel cue above buffed allies, and pop `ESPRESSO!` (or `KEG HASTE!` on `Bottomless Cold-Brew Keg` procs). The 5 Badger Barista talent nodes (`Roasts & Espressos`) use custom `24×24` `#14161f`-outlined pixel icons in `makeTalentIcon()` (tall thermos, bubbling dark-roast mug, sparkling espresso cup, tray of mini cups, copper cold-brew keg) with `lv2`/`lv4` static sprites mapped on `corrosive-mix` and `philosophers-keg`. Rank 50+ (`mutated50`) preserves the neon lime radioactive fizz cloud mutation.
- **Quill Marksman (`ballista` Tower) Animated Sprites & Piercing Quill Projectiles:**
  - **Grounded Porcupine Sprite (`drawTowerSlot`):** Internal key `'ballista'` selects tier `1..4` from `getRankVisualLevel(tower.rank)` and renders `128×128` cells from `assets/towers/porcupine/` at `30×30` on lane slots (`22×22` on wall bastion slots), anchored bottom-center flush to `BUF_GY` via `entry.bounds` with zero vertical bounce or recoil hop on its base. Uses baked-in crisp dark outlines with **no** runtime double-outline helper. Switches to `porcupine_sniper_lv{1..4}_attack_2f.png` (frame `1` firing/muzzle flash, frame `0` aiming/resting) while `tower.recoil > 0.15`, cycles `porcupine_sniper_lv{1..4}_idle_4f.png` with slot-offset timing while active, and falls back to static `porcupine_sniper_lv{1..4}.png` (or procedural ballista) when paused, silenced, or unloaded. Shop thumbnails (`makeTowerThumb`) and ballista talent icons (`quick-crank`, `siege-skewer`) use `porcupine_sniper_lv{1..4}.png` via `drawSpriteFitted()`.
  - **Animated Piercing Quill Projectiles (`render` / `fireBallistaTurret`):** `style === 'bolt'` projectiles store `towerLvl` (`1..4`, defaulting to `1` in `sanitizeProjectile()`) and render the 4-frame `porcupine_sniper_lv{1..4}_quill_4f.png` strip (`64×64` cells drawn at `13×13`, horizontally flipped when `vx < 0`) at crisp integer coordinates with a faint royal-blue/cream (`#5b9ef0`/`#fef3c7`) speed streak trailing behind (falling back to a `1px #14161f`-outlined cream/royal-blue/gold quill if unloaded). `Golden Rail-Quill` (`siege-skewer`) occasionally pops gold `'KEBAB!'` or `'ZIP!'` float text. The 5 Quill Marksman talent nodes (`Quills & Crits`) use custom `24×24` `#14161f`-outlined pixel icons in `makeTalentIcon()` (barbed silver/blue quill, brass reload gear, triple-skewered acorn kebab, thick jumbo quill, gleaming golden rail-quill) with `lv2`/`lv4` static sprites mapped on `quick-crank` and `siege-skewer`. Rank 50+ (`mutated50`) preserves the spinning wooden park bench mutation.
- **Rank 50+ Absurd Tower Projectile Mutations (Purely Visual, Zero Math Change):**
  - `archer`: Radiant golden feather-beam & sparkle aura framing the 4-frame Songbird payload (falling back to golden feather-beam bolts if PNGs fail to load).
  - `mortar`: Giant flaming pixel bowling balls with 3 finger holes & fire trails (also triggers `GLACIAL QUACK!` on chilled/frozen enemies).
  - `frost`: Tumbling miniature pixel refrigerators with freezer seams & frost puffs.
  - `ballista`: Spinning wooden park benches with iron armrests.
  - `alchemist`: Bright neon lime radioactive fizz clouds (`#84cc16`/`#bef264`).
  - `tar`: Bubbling volcano-gold lava slicks (stacks cleanly with `Solid Gold Moat`).
- **Clickable Sky Event Piñatas (`drawSkyEvents()`):** All 14 upper-sky Easter eggs — 9 standard (`planet`, `satellite`, `comet`, `ufo`, `rocket`, `goose`, `duck`, `bread`, `plunger`) plus **5 ultra-rare low-weight pixel flybys** (`toaster` with flapping bread wings, `rainbow-goose` with a stepped pastel-twilight rainbow trail, `death-walnut` with a glowing green eye, spinning `flamingo`, and steaming porcelain `teacup`) — emit a subtle pulsing `#ffe89a`/`#ffffff` sparkle glint and burst into rainbow/gold confetti on click/tap for `10×` wave gold + `10s` of `+30%` Haste + a Goose King quip.
- **Physical Keep Trophy Plaques & Easter-Egg Scenery Details:**
  - **Keep Plaques (`drawKeepBack()`):** Up to 12 tiny `2×2`/`3×3` bronze (`#cd7f32`), gold (`#f5c94c`), and cyan (`#38bdf8`) pixel plaques with `#14161f` outlines stud the Keep facade as Royal Trophies unlock.
  - **Interactive Scenery VFX:** Clicking the Crescent Moon wobbles/glints it and triggers a pixel wink on the 5th click; clicking the Front Gate Torch 3× extinguishes its flame and torchlight pool for `4s` with a rising grey smoke pixel; rapid-poking the Goose King flashes his beak bright `#ef4444` red; `HONK` / Konami rains stepped rainbow pixel feathers with a `#fde047` shockwave ring; 12–4 AM paused play floats tiny `#c7d2fe` pixel `Z`s above the King.
  - **Courtyard Cameos (`drawCameos()`):** Transient 1px-outlined pixel critters — `baguette-snail` along the grass edge, `crown-duck` waddling along the near hill crest, and `coin-raccoon` sneaking near the road clutching a flashing gold pixel.
- **Procedural Comedy Enemies & Wanted Posters Bestiary (22 Total Enemies — 10 Core Squirrels + 8 Comedy Enemies + 4 Rotating Milestone Bosses):**
  - Alongside the 10 core PNG-sheet squirrels below, 8 procedural pixel comedy enemies (`trenchcoat`, `skater`, `balloonist`, `bard`, `cart-rush`, `raccoon-tank`, `traitor-goose`, `drone`) and 4 rotating milestone bosses (`birdfeeder-mech`, `hoa-president`, `roomba-bear`, `biblically-accurate-squirrel`) render with crisp 1px `#14161f` outlines, dynamic `VS.` boss intros, and a twilight **Wanted Posters** Bestiary modal showing silhouettes (`???`) until sighted.
- **Enemy Sprites (PNG Sheets + `ENEMY_SPRITES` Fallback — Left-Facing Squirrel Army, 10 types, 1px `#14161f` outlines):**
  - Preloaded via `ENEMY_SPRITE_SOURCES` from `./assets/enemies/idle/<file>` (single native-size frame) and `./assets/enemies/animations/<file>` (4-frame horizontal strip, left-to-right, exact native cell height & `4×` frame width; no extra transparent padding).
  - `drawEnemies()` renders the active strip frame (driven by `mob.bobPhase`) when moving and not frozen/stunned, `idle/` when stopped/frozen/stunned, `BURROW_MOUND_SPRITE` while `mob.burrowed === true`, and `ENEMY_SPRITES[mob.type]` if PNGs fail to load. Sprites are bottom-center anchored at `(wxToPx(mob.x), baseY)` with `imageSmoothingEnabled = false` and tinted cleanly via an offscreen `source-atop` scratch canvas (silhouette-only hit flash/chill/freeze/slow).
  - `drawBossIntro()` uses `./assets/enemies/idle/mega_squirrel.png` at crisp integer nearest-neighbor scale with `ENEMY_SPRITES.boss` fallback.
  - `footman` (**Squirrel**): `14×11` (`radius: 13`, `march`) russet-brown park squirrel with curled bushy tail and cream belly.
  - `runner` (**Zippy Squirrel**): `11×8` (`radius: 10`, `march`) compact golden-tan speed squirrel.
  - `brute` (**Chonky Squirrel**): `22×18` (`radius: 18`, `march`) bulky gray/taupe tank squirrel with oversized fluffy tail.
  - `ram` (**Flying Squirrel**): `21×13` (`radius: 17`, `glide`, `flying: true`) outstretched gliding squirrel floating ~16–22 world px above ground with a narrow ground shadow anchored to `BUF_GY`.
  - `boss` (**Mega Squirrel**): `36×30` (`radius: 26`, `march`, `ranged: true`) towering crowned squirrel holding a giant pixel acorn (reused at crisp integer scale in the `VS.` boss intro screen); hurls spinning 6×6 pixel acorns (`#6b4226` cap + `#c9975b` nut) in a parabolic arc at the front wall.
  - `hopper` (**Springy Squirrel**): `13×10` (`radius: 12`, `hop`) russet-orange squirrel moving in rhythmic parabolic hops (~12 world px peak), vaulting over tar puddles mid-air.
  - `shielder` (**Acorn-Shell Squirrel**): `18×14` (`radius: 15`, `march`, `armor: 0.42`) dark chestnut squirrel holding a thick gold/tan front acorn-cap shield.
  - `burrower` (**Tunnel Squirrel**): `14×11` (`radius: 12`, `burrow`) earthy taupe-brown squirrel that moves as a `14×5` rumbling dirt mound (`BURROW_MOUND_SPRITE`) until ~55% of the lane before popping up with a dirt burst.
  - `swooper` (**Acrobat Squirrel**): `18×11` (`radius: 14`, `swoop`, `flying: true`) teal-tinted gliding squirrel weaving in a wide sine wave (10–34 world px above ground).
  - `sapper` (**Pine-Cone Sapper**): `14×12` (`radius: 13`, `dash`, `sapper: true`) fiery rust-red squirrel carrying a lit pine-cone bomb with a flickering flame fuse (`#fde047`/`#f97316`), sprinting in dashes to detonate once against the wall.