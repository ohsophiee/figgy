# Dog Walk Nudge (`modules/dog-walk`)

## Overview
A calm, low-glare side-monitor Figgy module that fetches local hourly weather from Open-Meteo (zero API key), scores the best upcoming 12-hour walk window, renders a high-DPI **Editorial Picture-Book / Muted Gouache** illustrated backyard & weather canvas, displays a single gentle nudge using your dog's name, and tracks completed walks with a tile header badge.

- **Stack:** Vanilla HTML/CSS/JS (no build step, no external scripts or image URLs)
- **Audio:** Disabled (`audio: false`), honors `fidget:mute`
- **Editorial Muted-Gouache Backyard Canvas:** Full-bleed edge-to-edge procedural 2D canvas locked to `100vw × 100vh`, sized to `clientWidth/Height × Math.min(devicePixelRatio || 1, 2)` with `imageSmoothingEnabled = true`, static camera framing (no zoom/pan), a gentle `~28 FPS` animation cap, and a lazily cached `128×128` procedural paper-grain overlay composited subtly (`0.036` alpha) for a matte storybook print finish. A `ResizeObserver` dynamically computes HUD-safe sky and meadow bands (`skySafeTopY`, `groundY`, `bottomSafeY`) and a responsive `sceneScale` so desaturated 5-stop skies (Dawn, Day, Golden Hour, Twilight, Starry Night, Rough), matte sun/crescent moon, quiet stars, elongated painterly cloud banks, rolling hills, botanical treeline & warm-lit distant rooftops, varied weathered cedar fence boards, asymmetric botanical foliage clusters, a slightly angled 3/4 dimensional cottage doghouse with terracotta shingles & warm tungsten porch lantern, sage/moss meadow with flagstones & wispy stalks, and delicate weather effects frame cleanly above the bottom bar at both `3×3` (`280×260`) and maximized desktop sizes. See [ART_SPEC.md](ART_SPEC.md) for palette tokens, layer order, and breed anatomy specs.
- **Anatomically Recognizable Dog Breeds:** All 5 selectable breeds (`classic`, `labrador`, `golden`, `husky`, `corgi`) and 7 coat palettes (`golden`, `chocolate`, `black`, `cream`, `red`, `grey`, `tricolor`) are rendered with unified continuous-Bézier canine contours (skull-to-muzzle stop, smooth neck-to-chest flow, abdominal tuck, angled hind thighs with bent hocks, and sculpted paws), lineless layered gouache shading, adaptive day/night rim lighting (cool-slate moonlight rim on `black`/`tricolor`, warm taupe shading on `cream`), slim collars with brushed-brass tags, and natural animations across `excited` (fluid canine trot), `happy` (relaxed lying-down rest with breathing & calm closed eyes), `weather_pause` (authentic seated sky-gaze with tucked bent hock & ear twitch), and the silent click-hop reaction. Changing breed or coat in Settings repaints immediately even when paused/sleeping.
- **Refined Dark-Glass Floating HUD & Smooth Vector Icons:** Translucent dark-glass controls (top bar title/weather pill + smooth SVG Refresh/Stats/Settings buttons, floating nudge pill, compact 6-hour forecast strip with smooth vector WMO weather SVGs and best-window highlight, bottom `"Took [Dog] out!"` button + status readout + Open-Meteo credit) float over the canvas in a `pointer-events: none` wrapper (`pointer-events: auto` on interactive controls, forecast cells for native tooltips, and the Stats/Settings drawers) so clicking open sky, meadow, or the dog triggers the silent hop & subtle heart burst. The 6-hour strip reuses the cached 12-hour Open-Meteo `hourly` payload, formats times/temps live via `timeFormat` (`12h`/`24h`) and `tempUnit` (`°F`/`°C`), and hides cleanly when offline or before a location is set.
- **Walk Tracking & Stats Drawer:** Clicking the top-right **Stats** button opens `[Dog]'s Walk Stats` (mutually exclusive with Settings; closable via `×` or `Escape`). Renders on demand with zero background timer/rAF overhead using safe DOM construction (`createElement` / `createElementNS` / `textContent`):
  - **Summary Metric Cards** (`2×2` on narrow tiles, `4-up` at `≥ 460px`): **Today** (count + `Last: Xh Ym ago` or `None yet`), **Streak** (consecutive local calendar days with `≥ 1` walk + `Best: Yd` / gentle `Fresh start`), **7-Day Avg** (`X.X / day` + `N total`), and **Avg Gap** (mean duration between consecutive same-day walks, or `—` until `2+` walks occur on the same day).
  - **Last 7 Days Activity Bar Chart:** 7-column bar strip ending on Today with day initials (`S`–`S`), exact walk counts, hover date tooltips, and a warm amber highlight on Today's column.
  - **Quick Pattern Row:** Most frequent time-of-day bucket (`Morning 5–11`, `Midday 11–16`, `Evening 16–21`, `Night 21–5`), **Total logged** count, and optional **Avg temp** formatted via `tempUnit` when weather snapshots exist.
  - **Recent Walks Log:** Up to the 20 latest walks newest-first with `Today` / `Yesterday` / short date label, clock time (`12h` / `24h`), optional compact vector-weather + temperature chip, and a subtle `×` undo/remove button that immediately recalculates stats, `lastWalkAt`, Today's count, and `fidget:badge`.
- **Sleep / Hidden:** Pauses polling, UI tick timers, and cancels `requestAnimationFrame` completely when `sleeping === true` or `document.hidden === true` (drawing one crisp static resting frame, and repainting once on resize or settings changes without restarting the loop), then recomputes elapsed time and resumes cleanly on wake.
- **Size:** `defaultSize: { w: 4, h: 4 }`, `minSize: { w: 3, h: 3 }`
- **Weather API:** [Open-Meteo](https://open-meteo.com/) (CC BY 4.0 attribution in footer), cached for 30 minutes.

## Storage Schema (`fidget.dog-walk.v1.state`)
Wrapped in the standard Figgy envelope:

```json
{
  "moduleId": "dog-walk",
  "schemaVersion": 1,
  "exportedAt": "2027-01-01T18:48:21.000Z",
  "data": {
    "dogName": "pup",
    "dogBreed": "classic",
    "dogColor": "golden",
    "location": { "lat": 45.52, "lon": -122.68, "label": "45.52, -122.68" },
    "intervalHours": 4,
    "tempUnit": "F",
    "timeFormat": "12h",
    "lastWalkAt": "2027-01-01T15:30:00.000Z",
    "walkLog": [
      { "at": "2027-01-01T15:30:00.000Z", "tempC": 18.4, "weatherCode": 1 },
      "2026-12-31T17:10:00.000Z"
    ],
    "lastSavedAt": "2027-01-01T18:48:21.000Z",
    "weatherCache": {
      "lastFetchedAt": "2027-01-01T18:40:00.000Z",
      "lat": 45.52,
      "lon": -122.68,
      "payload": {}
    }
  }
}
```

- `dogBreed` (optional, default `"classic"`): `"classic"`, `"labrador"`, `"golden"`, `"husky"`, or `"corgi"`.
- `dogColor` (optional, default `"golden"`): `"golden"`, `"chocolate"`, `"black"`, `"cream"`, `"red"`, `"grey"`, or `"tricolor"`.
- `tempUnit` (optional, default `"F"`): `"F"` or `"C"` (Open-Meteo forecast values stay cached in °C internally and convert at display time).
- `timeFormat` (optional, default `"12h"`): `"12h"` or `"24h"`.
- Missing or unrecognized `dogBreed`, `dogColor`, `tempUnit`, or `timeFormat` values in existing v1 saves or imported JSON backups fall back cleanly to `"classic"`, `"golden"`, `"F"`, and `"12h"`.
- `walkLog` is capped at the `500` most recent entries (newest first) so multi-week streaks and 7-day stats stay accurate without bloating `localStorage`. Entries remain backward-compatible across plain timestamps (ISO strings or epoch ms numbers) and lightweight `{ at, tempC?, weatherCode? }` objects captured from the cached Open-Meteo forecast when available (falling back to a plain ISO string when offline or without a location).
- Export/Import JSON rejects envelopes whose `moduleId` is not `"dog-walk"` or whose `schemaVersion` is not `1`.
- Corrupt `localStorage` entries fall back cleanly via `try/catch`.

## Interactive Scene Notes
- Clicking anywhere on the open illustrated yard (or pressing `Enter`/`Space` when the canvas is focused) triggers a silent hop and subtle muted heart burst.
- When offline or before a location is set, the sky falls back to a calm local time-of-day backdrop (`dawn`, `day`, `golden`, `twilight`, or `night`).
