# Art Spec — Dog Walk Nudge (`modules/dog-walk`)

## 1. Canvas, Scaling & Overlay Rules
- **Full-Bleed Viewport Lock:** The stage container (`.dw-stage`) is locked to `position: fixed; inset: 0; width: 100vw; height: 100vh; overflow: hidden;`, and `<canvas>` is locked to `position: absolute; inset: 0; width: 100%; height: 100%; display: block;` so maximizing and shrinking never traps layout dimensions or introduces scrollbars.
- **Crisp Higher-Density Pixel Scale (No Letterboxing):** A `ResizeObserver` on `.dw-stage` (plus `window` `resize`) computes a crisp integer pixel scale (`2×` to `4×`: `2×` below `540px` wide or `300px` tall, `3×` from `540px–1039px`, and `4×` at `1040px+` wide & `420px+` tall) and logical canvas dimensions (`Math.ceil(vw / scale) × Math.ceil(vh / scale)`, minimum `120 × 104`). On desktop/maximized viewports, logical width lands around `~260–360px` (`3–4px` per art pixel), scaling smoothly down on `3×3` tiles without chunky blocks or seams.
- **HUD-Safe Horizon & Celestial Layout:** `recalculateViewport` measures both `#dw-top` (header + weather nudge pill + 6-hour forecast strip when visible) and `#dw-bottom` (action button + stats + footer) to compute `skySafeTopY` and `bottomSafeY` in logical coordinates:
  - Sun and crescent moon are placed cleanly inside the open sky below `skySafeTopY` so they are never clipped behind the top bar, weather nudge banner, or 6-hour forecast strip.
  - `groundY` sits in the lower-middle of the open band (`~74%` of open height, clamped between `skySafeTopY + 22` and `bottomSafeY - 9`) so the storybook doghouse, fence, stepping stones, and dog walking strip stay framed cleanly between the top stack and bottom action bar at both `3×3` and maximized sizes.
- **Floating HUD Overlay:** All controls sit inside a `pointer-events: none` overlay layer with high-contrast translucent dark-glass pills (`rgba(11, 15, 22, 0.80)` + subtle drop shadow, blur, and crisp borders) and `pointer-events: auto` only on interactive buttons, pills, individual forecast panels (leaving gaps click-through), and the settings drawer, leaving open sky, grass, and the dog clickable.
- **Rendering:** Procedural Canvas 2D with `ctx.imageSmoothingEnabled = false` and CSS `image-rendering: pixelated` / `crisp-edges`. Static Bayer-dithered sky gradients are cached in an offscreen canvas keyed by `(W, G, skyKey)` and blitted in a single draw call per frame.
- **Coordinates & Camera:** Integer-snapped coordinates (`Math.round`) on every `fillRect`. Static side-view diorama framing (no zoom, no pan, zero soft blurs on pixel layers, no external sprite URLs).
- **Frame Rate & Sleep Etiquette:** Capped at `10 FPS` (`100 ms` per frame). Cancels `requestAnimationFrame` completely when `sleeping === true` or `document.hidden === true`, drawing one static resting frame (and repainting once on resize without resuming animation).
- **Audio:** Silent by default (zero audio on load or interaction).

## 2. Color Palette (Low-Glare Dark Side-Monitor)

### Bayer-Dithered Sky Stops (top → horizon, 4×4 ordered dither transitions)
| Backdrop | Stop 1 | Stop 2 | Stop 3 | Stop 4 | Stop 5 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Dawn** (05:00–06:59) | `#161c36` | `#28274a` | `#4a385b` | `#7b4d63` | `#b37466` |
| **Day** (07:00–15:59) | `#1b3559` | `#254a75` | `#346494` | `#4d82b0` | `#73a3c7` |
| **Golden Hour** (16:00–17:59) | `#1f2d4f` | `#3c3b63` | `#6b4d66` | `#a46c5c` | `#d19863` |
| **Twilight** (18:00–19:59) | `#11152c` | `#1e2042` | `#342954` | `#58385f` | `#7e4e60` |
| **Starry Night** (20:00–04:59) | `#090d1a` | `#0d1428` | `#121d38` | `#19294a` | `#233659` |
| **Rough Day** (rain/storm) | `#1b2330` | `#242f40` | `#2e3c50` | `#3a4b61` | `#475a70` |
| **Rough Night** (rain/storm) | `#0e131c` | `#131a26` | `#1a2333` | `#222e42` | `#2b394f` |

### Environment, Ink Outlines & Weather Tokens
| Element | Hex / Value |
| :--- | :--- |
| Ink Outline (fence, bushes, doghouse, stones) | `#14161f` |
| Sun (core / mid / halo) | `#fff1b8` / `#f2c86b` / `#c78c4e` |
| Crescent Moon (core / shade) | `#edf3fc` / `#b8cae3` |
| Stars (`1px` bright / mid / dim cross-glint) | `#e2ecfa` / `#9eb6d6` / `#4d6180` |
| Clouds (3-tone rim / body / belly per sky) | Adaptive per sky (`dawn`, `day`, `golden`, `twilight`, `night`, `roughDay`, `roughNight`) |
| Far Hills & Treeline (day / twilight / night) | `#284457` / `#24263f` / `#121c2e` & `#172c2a` / `#0d1621` |
| Distant Houses (roof / wall / warm windows) | `#1f212e` / `#171924` / `#f5c767` & `#b8833c` |
| Wooden Fence (day light/mid/dark) | `#7a5a44` / `#5c4131` / `#3f2b21` |
| Wooden Fence (night light/mid/dark) | `#4e3c36` / `#3a2b28` / `#281e1d` |
| Fence Bushes (day light/mid/dark) | `#3e7347` / `#2b5436` / `#1c3826` |
| Fence Bushes (night light/mid/dark) | `#274a3a` / `#1c362c` / `#12241f` |
| Storybook Doghouse Walls (light/mid/dark) | `#9c6b49` / `#7d5236` / `#593825` |
| Doghouse Shingled Roof (light/mid/dark) | `#6e3b3b` / `#522a2e` / `#381c22` |
| Doghouse Trim & Bone Nameplate | `#c4966c` / `#efe6d5` & `#c7baa3` |
| Hanging Porch Lantern (core / warm / pools) | `#fff3c4` / `#f5be58` / `rgba(255, 220, 130, 0.22)` & `rgba(245, 190, 88, 0.12)` |
| Grass Layers (day: top / mid / deep / shadow) | `#3a6e43` / `#2c5736` / `#1e3d28` / `#152b1d` |
| Grass Layers (night: top / mid / deep / shadow) | `#244736` / `#1b362a` / `#13261f` / `#0d1b16` |
| Stepping Stones (light / mid / dark) | `#85919e` / `#606b78` / `#3f4752` |
| Snow Caps & Lawn Patches (top / mid / shade) | `#edf4fc` / `#c6d9ed` / `#8fa9c4` |
| Rain Puddles (water / glint) | `#1b2d42` / `#8eb8e0` |
| Rain Streaks (near / far / splash) | `#94bee8` / `#597a9e` / `#c4e0fa` |
| Snowflakes (near / far) | `#edf4fc` / `#9fb6cf` |
| Fog Wisps (near / far stepped pixel layers) | `rgba(176, 194, 214, 0.16)` / `rgba(148, 168, 192, 0.11)` |
| Breeze Leaves (calm weather) | `#c98849` / `#6fa35b` |

### Pixel Dog Coat Color Palettes
Selectable in the Settings drawer (`CONFIG.coatColors`); each coat is tuned for clear contrast at both day and night inside a continuous `1px #14161f` outer outline, with a high-contrast collar (`#cf4a4a`, or `#2e9e9b` teal on `red` coats) + gold tag (`#e8c170`) and crisp eye glint (`#f4f8ff`, or icy-blue `#8be0ff` on `husky` with `grey` coat):

| Coat (`id`) | Primary (`P`) | Shade (`S`) | Highlight (`H`) | Accent (`A`) | Mask / Chest (`M`) | Inner Ear (`E`) | Collar (`C`) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Golden / Yellow** (`golden`) | `#d9964e` | `#ad6d30` | `#f0b673` | `#f5dfc0` | `#f5dfc0` | `#915226` | `#cf4a4a` |
| **Chocolate Brown** (`chocolate`) | `#734a2e` | `#50311d` | `#996846` | `#ba8d6a` | `#b0825e` | `#402515` | `#cf4a4a` |
| **Black** (`black`) | `#2d3342` | `#1e222e` | `#475066` | `#636e85` | `#76839c` | `#242936` | `#d65252` |
| **Cream / White** (`cream`) | `#ebe1cd` | `#c4b69d` | `#faf4e8` | `#faf5eb` | `#faf5eb` | `#d4bfa8` | `#cf4a4a` |
| **Red / Cinnamon** (`red`) | `#c25730` | `#913c1d` | `#e07a52` | `#f0cca8` | `#f0cca8` | `#7d3118` | `#2e9e9b` |
| **Grey / Wolf** (`grey`) | `#798796` | `#556170` | `#a3b1c2` | `#e8eef5` | `#edf3fa` | `#636f80` | `#cf4a4a` |
| **Tri-color / Tan & Black** (`tricolor`) | `#353c4a` | `#232833` | `#525c70` | `#db9651` | `#f2e8d8` | `#9c5f2c` | `#cf4a4a` |

### Pixel Dog Sprite Grid Spec (`DOG_SPRITES`)
- **Grid Dimensions:** Every breed frame is authored as a uniform `28×20` character-mapped row-string grid (`DOG_SPRITES[breed][state][frame]`).
- **Automatic Continuous Ink Outline:** `drawSpriteGrid()` runs a 2-pass integer pixel renderer: Pass 1 draws a continuous `1px #14161f` outer outline on every 4-connected transparent neighbor of solid pixels (yielding a `30×22` outlined silhouette); Pass 2 fills interior layered coat/feature pixels, supporting clean horizontal mirroring (`flipX`) during yard patrol.
- **Sprite Token Map:** `.` transparent, `K` ink/eye (`#14161f`), `N` nose (`#14161f`), `B` sleepy blink (`#14161f`), `P` primary coat, `H` highlight fur, `S` shadow fur, `A` belly/muzzle/paw accent, `M` chest/mask/blaze/socks, `E` inner ear/ear shade, `W` eye glint (`#f4f8ff` or `#8be0ff` on `grey` Husky), `T` pink tongue (`#eb7a8d`), `C` collar, `G` gold collar tag (`#e8c170`).
- **Outlined Indicators & Hearts:** Floating `"!"` glints, rising click-pet hearts (`#e06c75` / `#f29ea6`), and resting `z` sparkles are wrapped in `1px #14161f` ink outlines.

### Selectable Dog Breeds (`CONFIG.breeds`)
Each breed has 8 dedicated `28×20` frames (`4` trot + `2` rest + `2` sit) with unmistakable silhouettes:
- **Classic Pup (`classic`, default):** Balanced proportions, round head, one perky upright ear + one slightly folded ear, cheerful curved tail, bright chest patch, visible collar & gold tag.
- **Labrador (`labrador`):** Broad sturdy blocky head and squared muzzle, neat triangular floppy ears hugging the cheeks, deep athletic chest, strong legs, and a thick straight horizontal otter tail.
- **Golden Retriever (`golden`):** Soft friendly head, longer wavy feathered floppy ears, fluffy lighter-toned chest ruff/mane, feathered leg fur, and a lush curved plumed tail.
- **Husky (`husky`):** Lean athletic build, pointed upright triangular wolf ears with inner-ear shading, crisp lighter facial mask + chest/belly/paw socks, fluffy thick tail curled proudly over the back, and icy-blue eye glint on `grey` coat.
- **Corgi (`corgi`):** Long low "loaf" torso, stubby short legs, oversized upright pointed bat ears, fluffy chest ruff and muzzle blaze, and a tiny perky wagging nub tail.

## 3. Environment Layers & Reactive Weather Backdrops
Layered back-to-front on the uniform logical pixel grid:
1. **Bayer-Dithered Sky:** 5-stop smooth 4×4 ordered-dither gradients across `dawn`, `day`, `golden`, `twilight`, `night`, `roughDay`, and `roughNight` (driven by `current.is_day` + local clock + WMO `weather_code`).
2. **Celestials & Stars:** Uniform `1×1` stars with subtle `+` cross-glint twinkle on hero stars; HUD-safe pixel sun (with stepped-pixel halo/glints) or pixel crescent moon blended directly over the dithered sky.
3. **2-Layer 3-Tone Clouds:** Distant smaller clouds drifting slowly behind larger puffy foreground clouds with bright top rims, mid bodies, and shaded bellies.
4. **Far Horizon:** Dual rolling hill ridges, varied dark silhouette treeline (pines & rounded crowns), and distant house roofs/chimneys with warm-lit amber windows and subtle rising `1px` smoke puffs at dawn/twilight/night/storm.
5. **Outlined Wooden Yard Fence & Bushes:** `1px #14161f`-outlined timber pickets (varied heights, 3-tone shading, wood-grain & nail dots) and horizontal rails, framed by outlined 3-tone leafy bushes tucked along the base.
6. **Grounded Multi-Tone Lawn:** Checkerboard-dithered turf bands, subtle outlined stepping stones leading from the doghouse doorway, stepped pixel grass tufts, tiny wildflowers/clover, and dark contact shadows.
7. **Cozy Storybook Doghouse:** `1px #14161f` ink outline, pitched shingled roof with overhanging eaves & ridge cap, vertical 3-tone timber planks, recessed arched dark interior, tiny pixel bone nameplate above the doorway, and a hanging iron porch lantern that glows warm amber at dawn/twilight/night/rain/storm/fog and casts a stepped-pixel amber light pool onto the wall, porch, and grass.
8. **Weather-Reactive Yard Details & Particles (1–2px max):**
   - **Clear (`0`, `1`) & Cloudy (`2`, `3`):** Drifting 3-tone clouds + occasional `1–2px` breeze leaves when non-freezing.
   - **Fog (`45`, `48`):** Layered drifting clouds + two stepped-pixel translucent mist wisp layers above the yard.
   - **Rain (`51–67`, `80–82`) & Storm (`95–99`):** Rough slate sky, 2-depth angled `1px` rain streaks, crisp `1px` splash ticks on both the grass and bouncing off the doghouse roof, reflective lawn puddles with animated `1px` glints, plus subtle low-glare cloud shimmer pulse during storms.
   - **Snow (`71–77`, `85–86`) / Freezing (`<= 0°C`):** Crisp white-blue snow caps along the doghouse roof, fence pickets, and bushes; stepped snow patches and frost tips in the grass; 2-depth swaying `1×1` / `2×1` snowflakes.

## 4. Pixel Dog States & Interaction
Priority order evaluated from existing walk timer (`lastWalkAt`, `intervalHours`) and Open-Meteo forecast:

1. **Just Walked / Happy (`happy`)** — Walk logged within the last `60` minutes (or calm fallback between walks):
   - 2-frame cozy resting Sphinx-lying pose on the grass near the doghouse with tucked paws, gentle chest breathing bob, sleepy eye blink, occasional slow tail thump, and tiny `#14161f`-outlined floating `z` sparkle.
2. **Waiting by the Window / Cozy Weather Pause (`weather_pause`)** — Current weather is `rain`, `snow`, `storm`, or freezing (`<= 0°C`):
   - 2-frame upright seated pose with curved haunches and front paws together beside the doghouse eaves, head tilted upward watching the sky with periodic ear twitch and slow tail sweep.
3. **Excited / Nudge Ready (`excited`)** — Walk is due (`elapsed >= intervalHours` or no walk logged yet) OR best weather window is now/soon (`<= 2h`):
   - 4-frame energetic trot/prance patrolling left and right across the yard (mirroring cleanly via `flipX`), alternating stride paws, gentle ear bounce, fast wagging tail, pink panting tongue, and periodic `#14161f`-outlined `"!"` or heart icon above the head.
4. **Sleeping / Hidden (`isStaticResting = true`)** — `sleeping === true` or `document.hidden === true`:
   - `requestAnimationFrame` is cancelled; one static `happy` resting frame is rendered.
5. **Click / Keyboard Interaction:**
   - Clicking the canvas (or pressing `Enter`/`Space` when focused) triggers a 9-frame parabolic hop (`7 px` peak) with ear/tail perk and a burst of 3 rising `#14161f`-outlined pixel hearts (silent, zero audio).

## 5. 6-Hour Weather Forecast Strip & WMO Pixel SVG Icon Set
- **Placement & Responsive Layout:** Tucked inside `#dw-top` directly below `#dw-nudge-card` as a 6-column CSS grid (`grid-template-columns: repeat(6, minmax(0, 1fr))`) with `pointer-events: none` on the strip container and `pointer-events: auto` on each `.dw-hour-cell` panel for native `title` tooltips (`"3 PM · Partly cloudy · 72°F · 10% rain"`). Compacts padding, icon size (`18px` → `16px` → `14px`), and typography (`2p` below `360px` width, `2 PM` at `360px+`, or `14:00` in `24h`) at narrow/short `3×3` sizes so zero scrollbars or canvas overlap occur. Hides cleanly (`hidden`) when offline without cache or before a location is configured.
- **Best Walk Window Highlight:** When the walk-window scorer's `best` hour falls inside the 6 displayed slots, that panel receives `.is-best` (`border-color: rgba(242, 204, 96, 0.62)`, warm dark-amber glass tint `rgba(44, 34, 14, 0.82)`, and `#f5d87e` time label).
- **Pixel-Styled Inline SVG Icons (`16×16` viewBox, `shape-rendering="crispEdges"`):** Built via `document.createElementNS` (zero `innerHTML`, zero external icon packs) from WMO `weather_code` + `is_day`:
  - `clear-day` (`0`, `1`, day): Warm stepped sun (`#fff1b8` / `#f2c86b` / `#e0a44c` rays).
  - `clear-night` (`0`, `1`, night): Crisp crescent moon (`#edf3fc` / `#b8cae3`) + pixel stars (`#fff1b8` / `#9eb6d6`).
  - `partly-cloudy-day` (`2`, day): Peeking warm sun behind 3-tone cloud (`#e6eef7` / `#c3d5e8` / `#95adc7`).
  - `partly-cloudy-night` (`2`, night): Peeking crescent moon & stars behind cool cloud (`#c5d4e6` / `#8da4bf` / `#687f99`).
  - `cloudy` (`3` / fallback): Layered 3-tone overcast cloud (`#cfdbe8` / `#9bb0c7` / `#6c8099`).
  - `fog` (`45`, `48`): Soft cloud cap over 3 stepped horizontal mist bars (`#c7d5e6` / `#9eb3cc` / `#798fa8`).
  - `rain` (`51–55`, `61–64`, `80`): Rain cloud + 3 angled light-blue pixel drops (`#79c0ff`).
  - `heavy-rain` (`56–57`, `65–67`, `81–82`): Deeper rain cloud + 4 dense multi-tone cyan/blue rain streaks (`#58a6ff` / `#a5d6ff`).
  - `snow` (`71–77`, `85–86`): Pale snow cloud + 3 stepped pixel snowflakes (`#ffffff` / `#b8d8f8`).
  - `thunderstorm` (`95–99`): Dark storm cloud + jagged warm-gold lightning bolt (`#fff1b8` / `#f2cc60`) + 2 rain ticks (`#79c0ff`).
