# Protect the King — Pixel Art Spec

This doc keeps our pixel art, code, and layout aligned so sprites drop straight into `modules/protect-the-king/assets/` with zero resizing guesswork.

## 1. Canvas & Export Rules
- **Game Resolution:** `360 × 160` px (static camera, no zoom, scaled up crisp with `imageSmoothingEnabled = false`).
- **Ground Line:** `y = 131` px (~82% down from the top). Keep feet/foundations anchored here.
- **File Format:** Transparent **`.png`** only (no JPEG, no anti-aliasing, no soft brushes).
- **Outlines & Shading:** 1px dark outline **`#14161f`**, 2–3 tone shading per surface.
- **Facing:** **King & Castle face RIGHT →** | **Enemies face LEFT ←**

## 2. Twilight Palette (Core Reference)
- **Sky / Atmosphere:** `#0b1122` (deep night) → `#1d2240` (indigo) → `#5b3650` (plum) → `#b56e4d` (amber horizon)
- **Wood:** `#4e3929` (dark) / `#7b5b3e` (mid) / `#a67f5a` (light)
- **Stone:** `#353e4c` (dark) / `#606d7d` (mid) / `#93a2b3` (light)
- **Accents:** `#f5c94c` (royal gold) / `#f97316` (torch flame) / `#cf6f68` (enemy red) / `#14161f` (outline)

## 3. Folder Layout
Save files in `modules/protect-the-king/assets/` using lowercase, hyphenated names:

```text
assets/
  bg-sky.png            # 360×160 — twilight sky, stars, moon, distant mountains
  bg-ground.png         # 360×160 — optional transparent overlay for road & grass
  keep-lvl0.png         # 64×96   — sagging scrap-wood lean-to shack
  keep-lvl1.png         # 64×96   — sturdy timber hall
  keep-lvl2.png         # 64×96   — mortared stone keep with arch
  keep-lvl3.png         # 64×96   — dark-stone keep + banner
  keep-lvl4.png         # 64×96   — iron-trimmed citadel keep + braziers
  wall-lvl0.png         # 48×72   — rickety plank fence
  wall-lvl1.png         # 48×72   — sharpened timber palisade
  wall-lvl2.png         # 48×72   — stone rampart
  wall-lvl3.png         # 48×72   — reinforced keep wall + portcullis
  wall-lvl4.png         # 48×72   — iron citadel bastion
  king/                 # All exported on a matching 24×28 canvas so layers align
    base.png            # Base Reginald (standing inside the keep doorway)
    head-*.png          # paper-hat, tin-pot, plastic-tiara, beanie, classic-crown, tall-spire
    outfit-*.png        # boring-tunic, bathrobe, apron, forest-tunic, crimson-robe, plum-mantle, gilded-cape
    face-*.png          # penciled-stache, stubble, handlebar, royal-trim, wizard-beard
    prop-*.png          # twig, spoon, mug, rubber-chicken, megaphone, scepter
  enemies/              # Horizontal sprite sheets (2 walk frames side-by-side)
    footman.png         # 32×18   (two 16×18 frames)
    runner.png          # 32×16   (two 16×16 frames)
    brute.png           # 40×24   (two 20×24 frames)
    ram.png             # 56×24   (two 28×24 frames)
    boss.png            # 64×34   (two 32×34 frames)
```

## 4. Quick Notes for Layering
- **King wardrobe alignment:** Export every `head-*`, `outfit-*`, `face-*`, and `prop-*` item on the **exact same `24 × 28` transparent canvas** as `base.png`—that way the game just stamps every layer at the same `(x, y)` coordinate with zero offset tweaking.
- **Keep doorway:** Reginald stands *inside* the rear keep doorway behind the front wall, not on top of a tower. Leave the doorway opening clear (or split `keep-back` and `keep-arch` if you want pillars in front of him).
- **White hit flash:** No need to draw separate white damage frames—code handles the hit flash tint automatically.
- **Weapons & towers (optional next batch):** Mounted Slingshot, Crossbow, Ballista, Iron Cannon, Arcane Spire, Archer Tower, and Tar Brazier can be added as `24×24` or `32×48` sprites whenever ready.