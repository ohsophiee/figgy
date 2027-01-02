# Art Spec — Dog Walk Nudge (`modules/dog-walk`)

## 1. High-DPI Illustrated Canvas, Scaling & Overlay Rules
- **Intentional Art-Style Shift:** Replaced the low-resolution pixel-art offscreen pipeline (`imageSmoothingEnabled = false`, `image-rendering: pixelated`, Bayer sky dithering) with a **High-DPI cozy storybook vector/illustrated 2D Canvas** while keeping **static side-view camera framing** (no zoom or drag-to-pan).
- **Full-Bleed Viewport Lock:** The stage container (`.dw-stage`) is locked to `position: fixed; inset: 0; width: 100vw; height: 100vh; overflow: hidden;`, and `<canvas>` is locked to `position: absolute; inset: 0; width: 100%; height: 100%; display: block;` so maximizing and shrinking never traps layout dimensions or introduces scrollbars.
- **High-DPI Backing Store (No Letterboxing):** A `ResizeObserver` on `.dw-stage` (plus `window` `resize`) sizes the canvas backing store to `clientWidth × Math.min(devicePixelRatio || 1, 2)` by `clientHeight × Math.min(devicePixelRatio || 1, 2)`, applies `ctx.setTransform(dpr, 0, 0, dpr, 0, 0)`, and keeps `ctx.imageSmoothingEnabled = true`. All scene elements scale smoothly via a responsive `sceneScale` (`0.68×–1.42×`) from narrow `3×3` tiles up to maximized desktop viewports.
- **HUD-Safe Horizon & Celestial Layout:** `recalculateViewport` measures `#dw-top` (header + nudge pill + 6-hour forecast strip when visible) and `#dw-bottom` (action button + stats + footer) in CSS pixels to compute `skySafeTopY` and `bottomSafeY`:
  - The glowing sun and crescent moon are placed cleanly inside the open sky below `skySafeTopY` so they are never clipped behind the top bar, nudge banner, or 6-hour forecast strip.
  - `groundY` sits in the lower-middle of the open band (`~72%` of open height, clamped safely between `skySafeTopY` and `bottomSafeY`) so the illustrated doghouse, picket fence, stepping stones, and dog walking strip stay framed cleanly above `"Took [Dog] out!"` at both `3×3` and maximized sizes.
- **Refined Dark-Glass HUD Overlay:** All controls sit inside a `pointer-events: none` overlay layer with translucent dark-glass cards (`rgba(11, 16, 24, 0.74–0.80)`, `backdrop-filter: blur(10–12px) saturate(1.2)`, subtle `1px` rim borders, soft top inner highlight, and drop shadows for high contrast over both bright sunny skies and dark nights). `pointer-events: auto` is enabled only on interactive buttons, pills, forecast cells, and the Settings/Stats drawers, keeping open sky, lawn, and dog click-through.
- **Frame Rate & Sleep Etiquette:** Capped at `~28 FPS` with delta-time (`dt`) motion for silky clouds, swaying grass, rain, snow, and lantern flicker without wasting side-monitor CPU/GPU. Cancels `requestAnimationFrame` completely when `sleeping === true` or `document.hidden === true`, drawing one crisp static resting frame (and repainting once on resize or settings changes without resuming the loop).
- **Audio:** Silent by default (`audio: false`, honors `fidget:mute`).

## 2. Color Palette (Low-Glare Dark Side-Monitor Storybook)

### Smooth Vertical Sky Gradients (top → horizon)
| Backdrop | Stop 1 | Stop 2 | Stop 3 | Stop 4 | Stop 5 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Dawn** (05:00–06:59) | `#141a34` | `#26274d` | `#4f3a61` | `#8a5368` | `#c8836b` |
| **Day** (07:00–15:59) | `#1a3860` | `#265384` | `#3b74a8` | `#5f98c7` | `#8ec0df` |
| **Golden Hour** (16:00–17:59) | `#1e2b4e` | `#3e3d68` | `#755068` | `#b5725c` | `#e0a467` |
| **Twilight** (18:00–19:59) | `#0f142b` | `#1c2044` | `#372c59` | `#613c64` | `#8c5563` |
| **Starry Night** (20:00–04:59) | `#070b17` | `#0c1327` | `#121f3d` | `#1a2e54` | `#263f6b` |
| **Rough Day** (rain/storm) | `#1a2330` | `#253244` | `#324257` | `#42556d` | `#546880` |
| **Rough Night** (rain/storm) | `#0b1019` | `#111826` | `#182234` | `#212e45` | `#2c3c56` |

### Environment, Lighting & Weather Tokens
| Element | Hex / Value |
| :--- | :--- |
| Sun (core / mid / radial halo) | `#fff6cc` / `#f7cf70` / `rgba(247, 200, 104, 0.34)` |
| Crescent Moon (core / shade / radial halo) | `#f2f7ff` / `#bfd3ed` / `rgba(205, 224, 250, 0.24)` |
| Stars (bright / mid / dim) | `#f0f6ff` / `#b5cbe8` / `#62799e` |
| Billowing Clouds (rim / body / belly) | Adaptive per sky (`dawn`, `day`, `golden`, `twilight`, `night`, `roughDay`, `roughNight`) |
| Rolling Hills — Far (day / warm / night) | `#35586d→#243e52` / `#4a3f5c→#2c2944` / `#17253d→#0f192b` |
| Rolling Hills — Near (day / warm / night) | `#274a49→#1b3536` / `#34344c→#202236` / `#122033→#0b1421` |
| Treeline Silhouettes (day / warm / night) | `#1c3834` / `#22283a` / `#0d1724` |
| Distant Houses (roof / wall / warm windows) | `#222638` / `#181c2b` / `#ffd275` + radial `rgba(255, 206, 108, 0.34)` |
| Wooden Picket Fence (day light/mid/dark) | `#967155` / `#72523d` / `#4a3326` |
| Wooden Picket Fence (night light/mid/dark) | `#5a4640` / `#43332f` / `#2b201f` |
| Layered Bushes (day light/mid/dark) | `#4d8a55` / `#32633e` / `#1f412a` |
| Layered Bushes (night light/mid/dark) | `#2d5846` / `#1f4034` / `#132822` |
| Illustrated Doghouse Walls (light/mid/dark) | `#b37d57` / `#8f5e3e` / `#643e29` |
| Doghouse Shingled Roof (light/mid/dark) | `#854646` / `#663438` / `#452228` |
| Doghouse Trim, Door Interior & Bone Plaque | `#d9ae84` / `#18141c` / `#f5ecdc` |
| Hanging Lantern (core / glass / radial aura) | `#fff7d4` / `#f7c35c` / `rgba(255, 224, 138, 0.38)` → transparent |
| Curved Lawn Gradient (day top/mid/deep) | `#4a854f` / `#34663e` / `#20452c` |
| Curved Lawn Gradient (night top/mid/deep) | `#2b5540` / `#1e3f31` / `#122821` |
| Soft Elliptical Contact Shadows (day / night) | `rgba(13, 30, 19, 0.34)` / `rgba(6, 12, 14, 0.48)` |
| Stepping Stones (light / mid / dark) | `#a6b2be` / `#788492` / `#4d5663` |
| Snowdrifts (top / mid / shade) | `#f3f8ff` / `#cfe0f2` / `#93aec9` |
| Rain Streaks & Ground Ripples (near / far / ripple) | `rgba(176, 214, 250, 0.68)` / `rgba(128, 166, 206, 0.42)` / `rgba(202, 228, 255, 0.52)` |
| Snowflakes (near / far) | `#f5f9ff` / `rgba(204, 222, 242, 0.72)` |
| Fog Layers (near / far) | `rgba(186, 206, 226, 0.20)` / `rgba(156, 178, 204, 0.14)` |
| Sunlit Motes & Breeze Leaves | `rgba(255, 240, 192, 0.58)` / `#d99552` & `#7ab362` |

## 3. Environment Layers & Reactive Weather Backdrops
Layered back-to-front in crisp HiDPI CSS-pixel coordinates:
1. **Sky & Atmospheric Horizon Glow:** Smooth 5-stop vertical gradient across `dawn`, `day`, `golden`, `twilight`, `night`, `roughDay`, and `roughNight` plus a soft atmospheric haze band above the horizon (and subtle low-glare cloud shimmer during storms).
2. **Celestials & Twinkling Stars:** Smooth circular stars with sinusoidal twinkle and 4-point hero sparkles; HUD-clear glowing sun (with gentle rotating sunbeams in daytime) or transparent-background vector crescent moon with soft radial halo.
3. **2-Layer Billowing Clouds:** Multi-lobed puffy vector clouds with warm top rim lighting and shaded undersides drifting across distant (`0.58` alpha) and foreground (`0.86` alpha) layers.
4. **Layered Horizon Scenery:** Smooth Bézier rolling hills (far & near) with vertical atmospheric gradients, soft evergreen pine and rounded deciduous treeline silhouettes, and distant neighborhood rooftops/chimneys with glowing amber windows and curling translucent smoke wisps.
5. **Beveled Wooden Picket Fence & Shrubbery:** Horizontal rails and curved-top wooden pickets with subtle bevel shading and nail heads, framed by soft multi-lobed bushes with elliptical contact shadows and tiny blossoms (or smooth snowdrifts when snowy).
6. **Grounded Curved Lawn & Path:** Multi-tone curved lawn gradient with soft ambient central wash and bottom HUD-readability vignette, smooth curved stepping stones leading from the doghouse archway, gently swaying Bézier grass blades and wildflowers, and weather-reactive puddles or snowdrifts.
7. **Illustrated Storybook Doghouse:** Rounded wood-grain plank walls with eave shadow, pitched shingled roof with overhanging eaves and warm fascia trim, recessed shadowed arched doorway with threshold step, rounded wooden plaque with smooth vector bone above the entry, smooth roof snowdrifts when snowy, and a wrought-iron hanging lantern that flickers gently and casts a soft radial amber glow across the wall, porch, and lawn at dawn/twilight/night/rain/storm/fog.
8. **Dog & Vector Reactions:** Existing `28×20` character-mapped breed sprites (`classic`, `labrador`, `golden`, `husky`, `corgi` across 7 coat palettes) remain cleanly positioned on the upgraded yard line with a soft elliptical contact shadow and smooth vector `"!"`, heart, and floating `"z"` state/click indicators. *(Next step — Prompt 2: replace the dog breed sprites with smooth illustrated vector dog models.)*
9. **Polished Weather Particles:**
   - **Clear / Cloudy:** Soft drifting sunlit motes and occasional fluttering leaves (non-freezing).
   - **Fog:** Soft multi-layered translucent radial mist bands drifting across the treeline and yard.
   - **Rain / Storm:** Smooth rounded angled raindrops across two depth layers, expanding elliptical ground ripple rings, reflective puddles, and subtle roof splash arcs.
   - **Snow / Freezing (`<= 0°C`):** Soft varying-size circular snowflakes with gentle sine drift plus smooth snowdrifts on the roof, fence tops, bushes, and lawn.

## 4. Smooth Inline Vector HUD Icons (`document.createElementNS`)
- **Top-Bar Controls:** Refresh, Stats, and Settings buttons use crisp `16×16` rounded-stroke inline SVGs (no `shape-rendering="crispEdges"`).
- **WMO Weather Icon Set (`24×24` viewBox):** Built purely via `document.createElementNS` for both the 6-hour forecast strip (`19×19`) and Walk Stats history chips (`14×14`) across all 10 weather keys (`clear-day`, `clear-night`, `partly-cloudy-day`, `partly-cloudy-night`, `cloudy`, `fog`, `rain`, `heavy-rain`, `snow`, `thunderstorm`).
