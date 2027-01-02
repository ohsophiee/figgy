# Dog Walk Nudge (`modules/dog-walk`)

## Overview
A calm, low-glare side-monitor Figgy module that fetches local hourly weather from Open-Meteo (zero API key), scores the best upcoming 12-hour walk window, shows a reactive pixel-art dog & weather diorama canvas, displays a single gentle nudge using your dog's name, and tracks completed walks with a tile header badge.

- **Stack:** Vanilla HTML/CSS/JS (no build step, no external scripts)
- **Audio:** Disabled (`audio: false`), honors `fidget:mute`
- **Pixel Diorama:** Full-bleed edge-to-edge procedural canvas locked to `100vw × 100vh` (`imageSmoothingEnabled = false`, `image-rendering: pixelated`, integer-snapped coordinates, static camera framing) capped at `10 FPS`. A `ResizeObserver` dynamically computes an integer pixel scale (`2×`–`6×`) and logical dimensions so sky bands, hills, horizon fence, grass, and weather fill the entire tile with no letterboxing. See [ART_SPEC.md](ART_SPEC.md) for scaling rules, palette hex codes, weather backdrops, and dog states.
- **Floating HUD Overlay:** Translucent dark-glass controls (top bar title/weather pill + refresh/settings buttons, floating nudge pill, bottom `"Took [Dog] out!"` button + status readout + Open-Meteo credit) float over the canvas in a `pointer-events: none` wrapper (`pointer-events: auto` on interactive controls and the settings drawer) so clicking open sky, grass, or the dog triggers the hop reaction.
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
    "lastWalkAt": "2027-01-01T15:30:00.000Z",
    "walkLog": ["2027-01-01T15:30:00.000Z"],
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
- Missing or unrecognized `dogBreed`/`dogColor` values in existing v1 saves or imported JSON backups fall back cleanly to `"classic"` and `"golden"`.
- `walkLog` is capped at the 50 most recent ISO timestamps (newest first).
- Export/Import JSON rejects envelopes whose `moduleId` is not `"dog-walk"` or whose `schemaVersion` is not `1`.
- Corrupt `localStorage` entries fall back cleanly via `try/catch`.

## Interactive Diorama Notes
- Clicking anywhere on the open pixel scene (or pressing `Enter`/`Space` when the canvas is focused) triggers a silent hop and pixel heart particle burst.
- When offline or before a location is set, the sky falls back to a calm local time-of-day backdrop (`day`, `twilight`, or `night`).
