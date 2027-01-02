# Dog Walk Nudge (`modules/dog-walk`)

## Overview
A calm, low-glare side-monitor Figgy module that fetches local hourly weather from Open-Meteo (zero API key), scores the best upcoming 12-hour walk window, shows a reactive pixel-art dog & backyard weather diorama canvas, displays a single gentle nudge using your dog's name, and tracks completed walks with a tile header badge.

- **Stack:** Vanilla HTML/CSS/JS (no build step, no external scripts)
- **Audio:** Disabled (`audio: false`), honors `fidget:mute`
- **Pixel Diorama:** Full-bleed edge-to-edge procedural canvas locked to `100vw × 100vh` (`imageSmoothingEnabled = false`, `image-rendering: pixelated`, integer-snapped coordinates, static camera framing) capped at `10 FPS`. A `ResizeObserver` dynamically computes a crisp integer pixel scale (`2×`–`4×`, targeting `~260–360px` logical width on desktop/maximized windows and scaling smoothly down on `3×3` tiles) and measures the floating top and bottom HUD bands so the Bayer-dithered sky (Dawn, Day, Golden Hour, Twilight, Starry Night, Rough), HUD-clear sun/moon, 2-layer 3-tone clouds, distant hills/treeline/warm-lit houses, `#14161f`-outlined wooden fence & bushes, storybook doghouse with bone nameplate & hanging amber porch lantern, weather-reactive snow caps/rain splashes/puddles, grounded lawn, and `28×20` (`30×22` `#14161f`-outlined) character-mapped breed sprites (`classic`, `labrador`, `golden`, `husky`, `corgi` across 4-frame trot patrol, 2-frame resting, and 2-frame bad-weather sit) fill the entire tile with zero clipping or letterboxing. See [ART_SPEC.md](ART_SPEC.md) for scaling rules, palette hex codes, sprite grid tokens, environment layers, weather backdrops, and dog states.
- **Floating HUD Overlay:** High-contrast translucent dark-glass controls (top bar title/weather pill + refresh/stats/settings buttons, floating nudge pill, compact 6-hour weather forecast strip with stepped pixel SVG icons and best-window highlight, bottom `"Took [Dog] out!"` button + status readout + Open-Meteo credit) float over the canvas in a `pointer-events: none` wrapper (`pointer-events: auto` on interactive controls, forecast panels for native tooltips, and the stats/settings drawers) so clicking open sky, grass, or the dog triggers the hop reaction. The 6-hour strip reuses the cached 12-hour Open-Meteo `hourly` payload, formats times/temps live via `timeFormat` (`12h`/`24h`) and `tempUnit` (`°F`/`°C`), and hides cleanly when offline or before a location is set.
- **Walk Tracking & Stats Drawer:** Clicking the top-right stepped bar-chart **Stats** icon button opens `[Dog]'s Walk Stats` (closing Settings if open, and vice versa; closable via `×` or `Escape`). Renders on demand with zero background timer/rAF overhead using safe DOM construction (`createElement` / `createElementNS` / `textContent`):
  - **Summary Metric Cards** (`2×2` on narrow tiles, `4-up` at `≥ 460px`): **Today** (count + `Last: Xh Ym ago` or `None yet`), **Streak** (consecutive local calendar days with `≥ 1` walk + `Best: Yd` / gentle `Fresh start`), **7-Day Avg** (`X.X / day` + `N total`), and **Avg Gap** (mean duration between consecutive same-day walks, or `—` until `2+` walks occur on the same day).
  - **Last 7 Days Activity Bar Chart:** 7-column bar strip ending on Today with day initials (`S`–`S`), exact walk counts, hover date tooltips, and a warm amber highlight on Today's column.
  - **Quick Pattern Row:** Most frequent time-of-day bucket (`Morning 5–11`, `Midday 11–16`, `Evening 16–21`, `Night 21–5`), **Total logged** count, and optional **Avg temp** formatted via `tempUnit` when weather snapshots exist.
  - **Recent Walks Log:** Up to the 20 latest walks newest-first with `Today` / `Yesterday` / short date label, clock time (`12h` / `24h`), optional compact pixel-weather + temperature chip, and a subtle `×` undo/remove button that immediately recalculates stats, `lastWalkAt`, Today's count, and `fidget:badge`. Shows a calm empty state when 0 walks are logged.
- **Sleep / Hidden:** Pauses polling, UI tick timers, and cancels `requestAnimationFrame` completely when `sleeping === true` or `document.hidden === true` (drawing one static resting frame, and repainting once on resize without restarting the animation loop), then recomputes elapsed time and resumes cleanly on wake.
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

## Interactive Diorama Notes
- Clicking anywhere on the open pixel scene (or pressing `Enter`/`Space` when the canvas is focused) triggers a silent hop and pixel heart particle burst.
- When offline or before a location is set, the sky falls back to a calm local time-of-day backdrop (`dawn`, `day`, `golden`, `twilight`, or `night`).
