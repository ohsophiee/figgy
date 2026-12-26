Honk & Hold — Songbird Perch assets

Files:
- songbird_perch_lvN.png: individual 32x48 RGBA game sprite for upgrade tier N.
- songbird_perch_lvN_source.png: isolated higher-resolution source crop.
- songbird_perch_lvN_idle_4f.png: 4-frame horizontal idle strip (each frame 32x48).
- songbird_perch_lvN_idle_01.png ... _04.png: individual idle frames.
- songbird_perch_all_tiers_32x48.png: all four tiers in one 4x1 strip.

Animation:
- Current idle loop is a subtle 4-frame, 1-pixel vertical bob.
- This is a placeholder whole-tower idle. A bird-only wing flap/blink animation
  would require separately layered bird sprites or a dedicated redraw.

Technical note:
- PNGs are RGBA and the dark outer background was removed by edge-connected
  near-black flood fill. Inspect the source crops in-game before final release;
  generated artwork is a concept-derived starting asset, not hand-pixel-edited.
