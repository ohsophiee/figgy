HONK & HOLD — SNOW SEAL SENTRY ASSET PACK

The Snowman Sentry has been reimagined as a little seal that flicks snowballs.
All assets are transparent RGBA PNGs.
Seal cells: 128x128 px. Snowball/effect cells: 64x64 px.

Export process:
- Each complete sprite/effect is fitted into a fixed-size cell with transparent padding.
- Alpha noise from the generated sheet is thresholded to preserve crisp edges.
- Any reduction uses nearest-neighbor only; no smoothing or stretching.
- Seal sprites share a bottom baseline.

Per tier:
- snow_seal_lvN.png: static seal tower sprite.
- snow_seal_lvN_idle_4f.png: four idle pose frames.
- snow_seal_lvN_attack_2f.png: resting pose and snowball-flick pose.
- snow_seal_lvN_snowball_4f.png: four snowball travel/impact effect frames.
- snow_seal_lvN_pose_01.png ... _05.png: individual seal poses.
- snow_seal_lvN_snowball_01.png ... _04.png: individual projectile/effect frames.

Combined sheets:
- snow_seal_poses_all_tiers_5x4.png
- snow_seal_idle_all_tiers_4x4.png
- snow_seal_attack_all_tiers_2x4.png
- snow_seal_snowballs_all_tiers_4x4.png

Rows are Lv1 through Lv4. Columns are frames/poses.
The source art is concept-generated; idle poses are variations rather than
hand-drawn continuous animation frames. Review at native scale in-game.
