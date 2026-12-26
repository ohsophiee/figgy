CAUSTIC TOAD — UNCROPPED TRANSPARENT EXPORT (REVISED)

All files are RGBA PNGs. Toad cells are 128x128; projectile cells are 64x64.
Every sprite is fitted entirely inside a fixed-size transparent canvas with
six-pixel bottom safety padding. Source art is never tightly cropped, stretched,
or resampled with smoothing. Any reduction uses nearest-neighbor.

Files per tier:
- caustic_toad_lvN.png: static sprite.
- caustic_toad_lvN_idle_4f.png: four idle poses.
- caustic_toad_lvN_attack_2f.png: ready and open-mouth attack poses.
- caustic_toad_lvN_projectile_4f.png: four acid effect frames.
- caustic_toad_lvN_pose_01.png ... _05.png: individual toad poses.
- caustic_toad_lvN_projectile_01.png ... _04.png: individual projectile frames.

Combined sheets:
- caustic_toad_poses_all_tiers_5x4.png
- caustic_toad_idle_all_tiers_4x4.png
- caustic_toad_attack_all_tiers_2x4.png
- caustic_toad_projectiles_all_tiers_4x4.png

The foreground mask is seeded from saturated painted pixels and expanded to
retain the dark outlines while excluding the dark olive source backdrop.
