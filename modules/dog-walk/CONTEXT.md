# Dog Walk Nudge (`modules/dog-walk`)

## Overview
A calm, low-glare side-monitor Figgy module that fetches local hourly weather from Open-Meteo (zero API key), scores the best upcoming 12-hour walk window, shows a single gentle nudge using your dog's name, and tracks completed walks with a tile header badge.

- **Stack:** Vanilla HTML/CSS/JS (no build step, no external scripts)
- **Audio:** Disabled (`audio: false`), honors `fidget:mute`
- **Sleep / Hidden:** Pauses polling and UI tick timers when `sleeping === true` or `document.hidden === true`, then recomputes elapsed time from saved timestamps on wake.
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

- `walkLog` is capped at the 50 most recent ISO timestamps (newest first).
- Export/Import JSON rejects envelopes whose `moduleId` is not `"dog-walk"` or whose `schemaVersion` is not `1`.
- Corrupt `localStorage` entries fall back cleanly via `try/catch`.

## Next Task (Prompt 2)
- Add an animated pixel-art dog canvas (`imageSmoothingEnabled = false`, `image-rendering: pixelated`, integer coordinates) that reacts gently to walk status and current weather (sunny/rainy/night/resting).
