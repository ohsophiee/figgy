# Art Spec — Dog Walk Nudge (`modules/dog-walk`)

## 1. Canvas, Scaling & Overlay Rules
- **Full-Bleed Viewport Lock:** The stage container (`.dw-stage`) is locked to `position: fixed; inset: 0; width: 100vw; height: 100vh; overflow: hidden;`, and `<canvas>` is locked to `position: absolute; inset: 0; width: 100%; height: 100%; display: block;` so maximizing and shrinking never traps layout dimensions or introduces scrollbars.
- **Dynamic Pixel Scale (No Letterboxing):** A `ResizeObserver` on `.dw-stage` (plus `window` `resize`) computes an integer pixel scale (`2×` to `6×` from `Math.min(vw, vh) / 112`) and logical canvas dimensions (`Math.ceil(vw / scale) × Math.ceil(vh / scale)`, minimum `96 × 88`). The sky bands, twinkling stars, clouds, distant hills, horizon fence, grass tufts, and weather particles extend across the full logical width and height.
- **Horizon & Anchor Layout:** `groundY` sits in the lower-middle band (~`62%` of logical height, clamped above the measured bottom overlay height) so the doghouse and pixel dog stay anchored cleanly in the grass above the bottom action bar and below the floating nudge pill from `3×3` `minSize` up to maximized tiles.
- **Floating HUD Overlay:** All controls sit inside a `pointer-events: none` overlay layer with translucent, low-glare dark glass pills (`rgba(13, 17, 23, 0.72–0.84)` + subtle blur and borders) and `pointer-events: auto` only on interactive buttons, pills, and the settings drawer, leaving open sky, grass, and the dog clickable.
- **Rendering:** Procedural Canvas 2D with `ctx.imageSmoothingEnabled = false` and CSS `image-rendering: pixelated` / `crisp-edges`.
- **Coordinates & Camera:** Integer-snapped coordinates (`Math.round`) on every `fillRect`. Static side-view diorama framing (no zoom, no pan, no external sprite URLs).
- **Frame Rate & Sleep Etiquette:** Capped at `10 FPS` (`100 ms` per frame). Cancels `requestAnimationFrame` completely when `sleeping === true` or `document.hidden === true`, drawing one static resting frame (and repainting once on resize without resuming animation).
- **Audio:** Silent by default (zero audio on load or interaction).

## 2. Color Palette (Low-Glare Dark Side-Monitor)

### Sky Bands (top → horizon)
| Backdrop | Band 1 | Band 2 | Band 3 | Band 4 |
| :--- | :--- | :--- | :--- | :--- |
| **Day** (`is_day = 1`, 07:00–16:59) | `#1b2d45` | `#233b59` | `#2e4d70` | `#3d6285` |
| **Twilight** (dawn/dusk 05:00–06:59, 17:00–19:59) | `#181c33` | `#272645` | `#3d3354` | `#5c435c` |
| **Night** (`is_day = 0` or 20:00–04:59) | `#0b101c` | `#0f1729` | `#142038` | `#1a2944` |
| **Rain / Storm** (rough WMO codes) | `#171e29` | `#1f2836` | `#283345` | `#313f52` |

### Environment & Weather Tokens
| Element | Hex / Value |
| :--- | :--- |
| Sun / Sun Halo | `#e8c170` / `#6e5f46` |
| Moon | `#d7e2f2` |
| Stars (bright / dim twinkle) | `#b8cbe6` / `#5b6f8f` |
| Clouds (day/twilight light & shade) | `#8ea3bd` / `#5b6f88` |
| Clouds (night/storm light & shade) | `#4e5d70` / `#364252` |
| Distant Hills (day / night) | `#1b2c2a` / `#121d24` |
| Grass Layers (day: top / mid / deep) | `#2e5939` / `#24472e` / `#1a3322` |
| Grass Layers (night: top / mid / deep) | `#1f3b2c` / `#182e23` / `#112119` |
| Snow Frost Tips | `#a8c2d9` |
| Doghouse & Fence (dark / mid / roof) | `#382a24` / `#4f3a30` / `#2b2224` |
| Rain Streaks / Ground Splashes | `#7aa7d6` / `#9ec4eb` |
| Snowflakes | `#dce7f5` |
| Fog Mist Bands | `rgba(155, 174, 196, 0.16)` |

### Pixel Dog Coat Color Palettes
Selectable in the Settings drawer (`CONFIG.coatColors`); each coat includes a subtle `highlight` rim and high-contrast collar (`#c94c4c` + `#e8c170` tag), plus a 1px eye glint (`#dce7f5`) on dark coats so the dog stays clearly legible over dark night grass:

| Coat (`id`) | Primary | Shade | Highlight Rim | Accent (Muzzle/Belly) | Inner Ear | Mask / Chest |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Golden / Yellow** (`golden`) | `#d9964e` | `#b57435` | `#e8ad6a` | `#f0d8b4` | `#9e5d2d` | `#f0d8b4` |
| **Chocolate Brown** (`chocolate`) | `#6b442a` | `#4d2f1c` | `#8c5e3e` | `#ab7f5d` | `#3f2414` | `#9e7352` |
| **Black** (`black`) | `#38404b` | `#242a33` | `#5e697a` | `#737f91` | `#2b313b` | `#828fa3` |
| **Cream / White** (`cream`) | `#e6dcc8` | `#bfb39b` | `#f7f1e3` | `#f7f3e8` | `#cbb9a4` | `#f7f3e8` |
| **Red / Cinnamon** (`red`) | `#b8532e` | `#8c3b1e` | `#d46f48` | `#e8c4a2` | `#783119` | `#e8c4a2` |
| **Grey / Wolf** (`grey`) | `#758291` | `#545f6d` | `#9ba8b8` | `#e6ecf2` | `#5e6875` | `#e6ecf2` |
| **Tri-color / Tan & Black** (`tricolor`) | `#3c434f` | `#272c35` | `#5f6878` | `#d69452` | `#9e6231` | `#f0e4d2` |

### Pixel Dog Shared Accents
| Element | Hex |
| :--- | :--- |
| Outline / Eyes / Nose | `#1c1512` |
| Dark Coat Eye Glint | `#dce7f5` |
| Collar / Tag | `#c94c4c` / `#e8c170` |
| Heart Particles (base / highlight) | `#e06c75` / `#f29ea6` |
| Excitement `"!"` Glint | `#e8c170` |

### Selectable Dog Breeds (`CONFIG.breeds`)
Each breed has distinct pixel silhouettes across all three animation states (`excited`, `weather_pause`, and `happy`):
- **Classic Pup (`classic`, default):** Balanced body, perked ears, lively wagging tail.
- **Labrador (`labrador`):** Sturdy athletic build, squared muzzle, floppy folded ears, thick horizontal otter tail.
- **Golden Retriever (`golden`):** Plush feathered chest ruff and underbelly, floppy feathered ears, fluffy plumed tail.
- **Husky (`husky`):** Lean athletic build with light socks, tall pointed upright ears, curled fluffy tail arching over the back, lighter facial mask and chest.
- **Corgi (`corgi`):** Long low body, short stubby legs, big tall pointed ears, fluffy chest, stubby wagging bobtail.

## 3. Reactive Weather Backdrops
Driven by `current.is_day` and WMO `weather_code` from Open-Meteo (with local clock `day` / `twilight` / `night` fallback when offline or no location is configured):
- **Clear (`0`, `1`):** Low-glare sun (day/twilight) or crescent moon + twinkling stars (night), slow drifting clouds across the full width.
- **Cloudy (`2`, `3`):** Layered drifting clouds scaled to viewport width.
- **Fog (`45`, `48`):** Layered drifting clouds + two soft translucent horizontal mist bands spanning the full width above the grass.
- **Rain (`51–67`, `80–82`):** Slate-blue rough sky, darker clouds, crisp diagonal `1×4`/`1×5` rain streaks (count scaled to logical width) + ground splash pixels.
- **Snow (`71–77`, `85–86`):** Gently swaying `1×1`/`2×2` snowflakes (count scaled to logical width) + frost pixel dots along grass tufts.
- **Storm (`95–99`):** Rough sky, heavy rain streaks, and a very subtle low-glare cloud shimmer pulse (`rgba(180, 200, 225, 0.09)`).

## 4. Pixel Dog States & Interaction
Priority order evaluated from existing walk timer (`lastWalkAt`, `intervalHours`) and Open-Meteo forecast:

1. **Just Walked / Happy (`happy`)** — Walk logged within the last `60` minutes (or calm fallback between walks):
   - Curled/resting pose on the grass with happy closed eyes, gentle 1px breathing bob, and occasional slow tail wag.
2. **Waiting by the Window / Cozy Weather Pause (`weather_pause`)** — Current weather is `rain`, `snow`, `storm`, or freezing (`<= 0°C`):
   - Seated calmly near the doghouse looking upward at the rain/snow with an attentive gaze and occasional slow 1px ear twitch.
3. **Excited / Nudge Ready (`excited`)** — Walk is due (`elapsed >= intervalHours` or no walk logged yet) OR best weather window is now/soon (`<= 2h`):
   - Playful 4-frame trot/bounce on the grass, fast 2-frame wagging tail, perked ears, happy expression, and periodic pixel `"!"` or heart glint above the head.
4. **Sleeping / Hidden (`isStaticResting = true`)** — `sleeping === true` or `document.hidden === true`:
   - `requestAnimationFrame` is cancelled; one static `happy` resting frame is rendered.
5. **Click / Keyboard Interaction:**
   - Clicking the canvas (or pressing `Enter`/`Space` when focused) triggers a 9-frame parabolic hop (`7 px` peak) and a burst of 3 rising pixel hearts (silent, zero audio).
