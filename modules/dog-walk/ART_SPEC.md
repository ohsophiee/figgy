# Art Spec — Dog Walk Nudge (`modules/dog-walk`)

## 1. Editorial Picture-Book / Muted Gouache Pipeline & Viewport Rules
- **Art Direction:** Timeless, calm, grown-up **Editorial Picture-Book / Muted Gouache** illustration style (Studio Ghibli twilight atmosphere meets Japanese stationery, Charley Harper clarity, and Alto's Odyssey layered depth). Lineless layered gouache silhouettes with soft atmospheric depth and warm/cool rim lighting replace heavy cartoon borders and glossy bubble shapes, while keeping **static side-view camera framing** (no zoom or drag-to-pan).
- **Procedural Paper-Grain Texture:** A lightweight `128×128` offscreen canvas tile (`getPaperGrainPattern()`) is generated once lazily with deterministic warm parchment paper tooth and fine fibrous variation, cached as a `CanvasPattern`, and composited over the completed scene at `globalAlpha = 0.036` so every sky gradient and gouache silhouette reads like matte storybook print rather than glossy digital vector art.
- **Full-Bleed Viewport Lock:** `.dw-stage` is locked to `position: fixed; inset: 0; width: 100vw; height: 100vh; overflow: hidden;`, and `<canvas>` fills `100% × 100%` with zero letterboxing or outer scrollbars.
- **High-DPI Backing Store:** A `ResizeObserver` on `.dw-stage` (plus `window` `resize`) sizes the canvas backing store to `clientWidth × Math.min(devicePixelRatio || 1, 2)` by `clientHeight × Math.min(devicePixelRatio || 1, 2)`, applies `ctx.setTransform(dpr, 0, 0, dpr, 0, 0)`, and keeps `ctx.imageSmoothingEnabled = true`. All scene elements scale smoothly via `sceneScale` (`0.58×–1.42×`) from compact `3×3` (`280×260`) tiles up to maximized desktop viewports.
- **HUD-Safe Horizon & Ground Framing:** `recalculateViewport` measures `#dw-top` (header + nudge pill + 6-hour forecast strip when visible) and `#dw-bottom` (action button + stats + footer) in CSS pixels to compute `skySafeTopY`, `bottomSafeY`, and `groundY` (`~64%` of open height on compact tiles and `~72%` on spacious tiles), clamping both the doghouse base and dog ground anchor cleanly above `"Took [Dog] out!"` at every viewport size.
- **Refined Dark-Glass HUD Overlay:** Translucent dark-glass cards float in a `pointer-events: none` wrapper (`pointer-events: auto` on interactive controls, forecast cells, and drawers) so open sky, lawn, and dog remain click-through.
- **Frame Rate & Sleep Etiquette:** Capped at `~28 FPS` with delta-time (`dt`) animation. Cancels `requestAnimationFrame` completely when `sleeping === true` or `document.hidden === true`, rendering one crisp static resting frame (and repainting once on resize or settings changes without restarting the loop).
- **Audio:** Silent by default (`audio: false`, honors `fidget:mute`).

## 2. Muted Gouache Color Palette (Low-Glare Dark Side-Monitor)

### Desaturated 5-Stop Vertical Sky Gradients (top → horizon)
| Backdrop | Stop 1 | Stop 2 | Stop 3 | Stop 4 | Stop 5 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Dawn** (05:00–06:59) | `#1a2134` | `#2c334c` | `#4c4660` | `#7e606b` | `#bd8c76` |
| **Day** (07:00–15:59) | `#2b465e` | `#3e607b` | `#587d96` | `#7c9eb2` | `#a8bfc9` |
| **Golden Hour** (16:00–17:59) | `#232f46` | `#3d445f` | `#6b5666` | `#a47563` | `#cfa073` |
| **Twilight** (18:00–19:59) | `#131828` | `#20263e` | `#373351` | `#58445c` | `#825a64` |
| **Starry Night** (20:00–04:59) | `#0b101b` | `#121a2b` | `#1a253c` | `#233350` | `#2f4263` |
| **Rough Day** (rain/storm) | `#232b36` | `#303b48` | `#3f4c5a` | `#52606e` | `#687783` |
| **Rough Night** (rain/storm) | `#0e131c` | `#151d2a` | `#1e2839` | `#28354a` | `#35445b` |

### Environment, Cottage Doghouse & Weather Tokens
| Element | Hex / Value |
| :--- | :--- |
| Sun (core / mid / radial wash) | `#faf0d6` / `#e8c480` / `rgba(236, 198, 128, 0.28)` |
| Crescent Moon (core / shade / radial halo) | `#eceff5` / `#becad9` / `rgba(196, 214, 238, 0.20)` |
| Stars (bright / mid / dim) | `#ebeef5` / `#b0c2d8` / `#647794` |
| Elongated Cloud Banks (rim / body / belly) | Adaptive desaturated palettes per sky (`dawn`, `day`, `golden`, `twilight`, `night`, `roughDay`, `roughNight`) |
| Rolling Hills — Far (day / warm / night) | `#435d6b→#314957` / `#4e4459→#36334a` / `#1d2a3e→#141e2f` |
| Rolling Hills — Near (day / warm / night) | `#36524d→#273f3d` / `#3b3b4e→#292b3d` / `#162433→#101a26` |
| Botanical Treeline (day / warm / night) | `#263f3a` / `#2a2e3e` / `#121d2a` |
| Distant Gables (roof / wall / warm windows) | `#2a2d3c` / `#1f2331` / `#f0c87c` + radial `rgba(242, 198, 118, 0.28)` |
| Weathered Cedar Fence (day light/mid/dark) | `#977c64` / `#78604d` / `#594538` |
| Weathered Cedar Fence (night light/mid/dark) | `#5a4d47` / `#453b37` / `#312927` |
| Asymmetric Botanical Bushes (day light/mid/dark) | `#5c7f5f` / `#426449` / `#2d4836` |
| Asymmetric Botanical Bushes (night light/mid/dark) | `#335347` / `#253f37` / `#182b27` |
| Cottage Doghouse Cedar Walls (front light/mid / side / deep) | `#ac7e5e` / `#8f6448` / `#6f4b37` / `#553829` |
| Cottage Doghouse Terracotta Shingles (front / mid / side / deep) | `#91584d` / `#75443d` / `#5b332f` / `#472725` |
| Cottage Trim, Recessed Interior & Bone Motif | `#d6c1a3` / `#1c171e` / `#ebe1cf` |
| Porch Lantern (core / tungsten glass / ambient aura) | `#fff3cf` / `#f2c16b` / `rgba(248, 210, 134, 0.34)` → transparent |
| Meadow Lawn (day top/mid/deep) | `#587556` / `#415d46` / `#2a4133` |
| Meadow Lawn (night top/mid/deep) | `#2e493e` / `#223831` / `#162723` |
| Grounding Contact Shadows (day / night) | `rgba(20, 34, 24, 0.28)` / `rgba(8, 14, 18, 0.42)` |
| Weathered Flagstones (light / mid / dark) | `#a9b0b4` / `#828a90` / `#5a6269` |
| Matte Snowdrifts (top / mid / shade) | `#ebeef0` / `#cbd6df` / `#9aaab9` |
| Delicate Rain, Ripples & Puddles | `rgba(196, 218, 238, 0.56)` / `rgba(210, 228, 244, 0.44)` / `rgba(42, 60, 78, 0.46)` |
| Soft Snowflakes, Fog Veils & Sunlit Motes | `rgba(242, 245, 248, 0.92)` / `rgba(198, 210, 220, 0.16)` / `rgba(248, 234, 196, 0.48)` |

## 3. Environment Layers & Poetic Weather Backdrops
Layered back-to-front in HiDPI CSS-pixel coordinates:
1. **Sky & Horizon Mist:** Desaturated 5-stop vertical gradient across all 7 skies plus a soft atmospheric mist wash above the horizon.
2. **Celestials & Quiet Stars:** Delicate twinkling stars with restrained 4-point sparkles, matte radial-wash sun disc (no cartoon rays), or clean vector crescent moon positioned cleanly below `skySafeTopY`.
3. **2-Layer Elongated Cloud Banks:** Lineless, sweeping horizontal Bézier cloud strata with soft top rim wash drifting across distant (`0.52` alpha) and foreground (`0.80` alpha) layers.
4. **Layered Horizon Scenery:** Atmospheric rolling hills, slender cedar spires and asymmetric botanical canopies, and distant quiet neighborhood gables with warm tungsten windows and wispy smoke.
5. **Weathered Cedar Fence & Asymmetric Botanical Foliage:** Lineless cedar boards with organically varied heights, widths, and slight top bevels (no uniform arches or heavy borders), framed by layered asymmetric botanical foliage clusters with peeking leaf sprigs and sparse muted meadow blossoms.
6. **Meadow Lawn & Flagstones:** Calm sage/moss curved meadow with subtle central wash, weathered flat flagstones leading from the cottage threshold, delicate swaying meadow stalks, and quiet puddles or snowdrifts.
7. **Angled 3/4 Cottage Doghouse:** Slightly angled dimensional cottage silhouette with front cedar plank gable, shadowed recessed clapboard right side wall, receding terracotta shingled roof plane with subtle staggered shingle lines and parchment fascia trim, warm-shadowed recessed arched interior, minimal parchment bone motif, and a wrought-iron lantern casting soft tungsten light across the side wall and lawn.
8. **Anatomically Sculpted Gouache Dog Companion:** Unified continuous-Bézier canine models (`BREED_PROFILES`) across all 5 breeds and 7 coats (detailed below).
9. **Poetic Weather & Paper Grain:** Delicate angled rain filaments with ground ripples, feathery snowflakes, soft fog bands, drifting sunlit motes/leaves, and the subtle cached `0.036`-alpha procedural paper-grain overlay composited last across the full canvas.

## 4. Anatomical Breed Contours, Coat Craft & Natural Animations

### Unified Continuous-Bézier Canine Silhouettes (`BREED_PROFILES`)
Each of the 5 selectable breeds is authored as a **single continuous closed Bézier body + neck + head contour** (real skull-to-muzzle stop, smooth neck-to-brisket flow, ribcage with breed-accurate abdominal tuck, and sculpted hindquarters) paired with articulated forelegs (shoulder/elbow/wrist/paw) and hind legs (femur/stifle/bent hock/metatarsus/paw) — zero floating ovals or stick legs:
- **Labrador (`labrador`):** Broad blocky skull with crisp cranial stop, deep squared muzzle, thick muscular neck, deep barrel chest, level back, medium-set soft triangular drop ears, sturdy limbs, and a thick tapering otter tail.
- **Golden Retriever (`golden`):** Refined skull and slightly longer gentle muzzle, lush cascading feathered chest ruff, feathered leg tufts and breeches, gently sloped croup, wavy feathered drop ears, and a long sweeping S-curved feathered plume tail.
- **Husky (`husky`):** Sleek lupine wedge head, tapered snout, high-set pointed triangular wolf ears, lean athletic frame with crisp abdominal tuck, plush curled sickle/brush tail arcing over the back, crisp dorsal saddle + cheek/brow facial mask, pale socks, and soft icy-blue eyes (`#86c6e6`) on `grey`.
- **Corgi (`corgi`):** Unmistakable long low horizontal back, deep brisket close to the grass, short sturdy legs with low bent hocks, fox-like wedged head with large upright rounded-triangle ears, fluffy chest ruff and rounded rear pantaloons, white facial blaze, and a tiny perky nub tail.
- **Classic Pup (`classic`, default):** Charming balanced companion/terrier-mix silhouette, alert angled head, one perky upright back ear + one gently tipped/folded front ear, cream muzzle/chest accent, and an expressive tapered brush tail with blended pale tip.

### Lineless Gouache Coat Craft & Day/Night Readability (`CONFIG.coatColors`)
All 7 coat IDs (`golden`, `chocolate`, `black`, `cream`, `red`, `grey`, `tricolor`) use lineless layered coat fills, clipped internal shading and breed markings, slim tasteful leather collars with brushed-brass tags, small refined eyes with warm-white glints, and adaptive top-edge rim highlights (`rimDay` in daytime, cool-slate `rimNight` at twilight/night) so `black` and `tricolor` read crisply against dark grass/skies while `cream` stays cleanly separated in daylight/snow via warm taupe shading (`#bfb09a` / `#9a8a74`).

### Natural Mood Animations & Click-Hop
- **Excited (`excited`):** Fluid diagonal canine trot with realistic shoulder/hip pivot, bent-hock flexion, subtle head/ear follow-through, sweeping tail wag, gentle subtle small open-mouth smile (never a large cartoon tongue), and a minimal floating 4-point warm sparkle or tiny muted heart.
- **Just Walked / Happy (`happy`):** Natural relaxed lying-down posture on the meadow with tucked hindquarters & bent hock, outstretched resting forepaws, slow rhythmic ribcage breathing, calm closed eyes, occasional soft tail flick, and a delicate serif `z`.
- **Bad Weather (`weather_pause`):** Authentic seated canine posture near the cottage doghouse with angled spine, seated hind thigh & bent hock folded flush along the grass, planted front paws, head tilted gently upward watching the sky, and occasional subtle ear twitch and blink.
- **Click/Tap Hop:** Gentle playful hop with a subtle burst of 2–3 lineless muted warm hearts (silent).
- **Sleep / Hidden:** Freezes cleanly on the resting pose with `requestAnimationFrame` cancelled (repaints immediately on resize or breed/coat changes).

## 5. Inline Vector HUD Icons (`document.createElementNS`)
- **Top-Bar Controls:** Refresh, Stats, and Settings buttons use crisp `16×16` rounded-stroke inline SVGs.
- **WMO Weather Icon Set (`24×24` viewBox):** Built purely via `document.createElementNS` for the 6-hour forecast strip (`19×19`) and Walk Stats history chips (`14×14`) across all 10 weather keys (`clear-day`, `clear-night`, `partly-cloudy-day`, `partly-cloudy-night`, `cloudy`, `fog`, `rain`, `heavy-rain`, `snow`, `thunderstorm`).
