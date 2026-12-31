# Changelog
## 2026-12-26
## 2026-12-31
- feat(shell): add saved workspace layout groups menu (7cdc50b)

## 2026-12-31
- fix(protect-the-king): add only max hp delta on keep upgrade (eee211e)

## 2026-12-31
- refactor(notepad): replace game-goals module with notepad (cbccf03)
- refactor(notepad): replace game-goals module with notepad (977113c)

## 2026-12-31
- feat(shell): add fullscreen toggle button to top bar (66d60a8)

## 2026-12-31
- feat(soundscape-mixer): add offline Web Audio ambient mixer module (aaf4677)

## 2026-12-31
- Update README.md (9d9700c)

## 2026-12-31
- Update README.md (100de77)

## 2026-12-31
- Update README.md (b1be47f)

## 2026-12-30
- chore(game-goals): set author to sophie in toy.json (a5d8201)

## 2026-12-30
- feat(spotify-player): add dismissible login hint bar and iframe reload button (03d94ee)
- feat(pomodoro): add Pomodoro timer module from issue #32 (7ceec3f)

## 2026-12-30
- feat(shell): switch module submit to file download and add author selector (33b8d3f)

## 2026-12-30
- feat(spotify-player): add embedded Spotify miniplayer module (46316bb)

## 2026-12-29
- fix(protect-the-king): fix regressive badger and marksman talents and balance tower talent outliers (62ea2ef)

## 2026-12-29
- fix(protect-the-king): sharpen Acorn Panzer sprites and cache-bust iframe image loads (0b1cb45)
- fix(protect-the-king): guard enemy animation sheets against oversized mismatched frames (20c5ec0)

## 2026-12-29
- feat(protect-the-king): wire weapon icon and projectile sprite sheets (cadddec)
- fix(protect-the-king): fix boomerang/lance weapon talents and tune W50 weapon and seal sentry balance (86a7be5)
- fix(protect-the-king): fix boomerang/lance weapon talents and tune W50 weapon and seal sentry balance (ee9c157)

## 2026-12-29
- fix(protect-the-king): bust iframe script cache for Wave 95 horde and center VS fighters (2055675)

## 2026-12-29
- feat(protect-the-king): polish VS intros, rename minibosses, and add Wave 95 boss horde (ffb1b7a)
- feat(protect-the-king): normalize and wire 7 enemy sprite strips and 4x4 porcupine/quill sheets (b974f03)

## 2026-12-29
- balance(protect-the-king): tune royal rank, mortar, endless gold, and normalized bonus payouts (d715f1e)

## 2026-12-29
- fix(protect-the-king): remove stale rep reference in getShopRenderKey. (89fc0f5)

## 2026-12-29
- balance(protect-the-king): add knockback clamp and CC DR, trim frost/mortar CC and late King scaling (9b54656)

## 2026-12-29
- fix(protect-the-king): replace flat purple Toadstool spore blocks with stepped pixel mist and fairy-ring VFX (bd7477a)

## 2026-12-29
- balance(protect-the-king): pass-3 late-game king scaling, gold curve, and wave pacing (b499344)
- feat(protect-the-king): remove paid wall repair and restore full wall HP every wave (6c469b1)
- art(protect-the-king): unify Quill Marksman and quill sprites onto native 1:1 pixel grid (e4372ca)
- feat(protect-the-king): add dev-only multi-run balance telemetry recorder and JSON/CSV exporters (0180e6f)
- A Fast-Forward A/B Benchmark Runner that runs stepSim() without rendering to test every weapon and sibling talent path under identical conditions in seconds—so you don't have to manually play 40+ runs to find weak nodes. (de5902d)
- feat(protect-the-king): normalize 10 core enemy strips, sync 25 idle PNGs, and wire tunnel_mound.png (403e0a9)
- feat(protect-the-king): normalize and wire remaining 8 squirrel enemy and boss sprites (91365f7)
- feat(protect-the-king): normalize and wire scooter-squad, baron-nutcracker, and squirrelzilla boss sprites (18a5b40)
- fix(protect-the-king): anchor Seal Sentry Path B blizzard over enemies on road (2746ea5)
- feat(protect-the-king): normalize and wire Acorn Panzer, Goose-Suit, and Biplane Squirrel sprites (ab1f6c1)
- fix(protect-the-king): replace Seal Path B dot rows with animated pixel blizzard gust (2c68b20)
- feat(protect-the-king): convert enemy army to 32 all-squirrel roster with 10 new archetypes (c5e7cdf)
- fix(protect-the-king): restyle spite-spikes brambles clear of front gate torch (710b1ea)

## 2026-12-28
- feat(protect-the-king): flip towers horizontally to face targets behind them (fbd5cce)

## 2026-12-28
- feat(protect-the-king): animate keep flames and banners and reposition trophy plaques (9513c3a)
- fix(protect-the-king): shift keep off-screen left and re-sync balcony and facade anchors (7fda6de)
- feat(protect-the-king): wire 5 pixel-art keep sprites with per-tier balcony anchors (a93c8f7)
- fix(protect-the-king): remove stone pedestals under occupied towers so allies stand flush on grass (65ff7b1)
- style(protect-the-king): clean up lower grass skirt, pegs, tier dots, and ranked tower badges (12a939e)
- feat(protect-the-king): add 3/4 woodland road with full-scale 3-top/3-bottom towers and Y-depth sorting (f44c3c2)
- feat(protect-the-king): wire 4x4 porcupine and quill sprite sheets for Quill Marksman (4636367)
- fix(protect-the-king): harmonize Badger Barista 1px ink outline across all tower tiers (41d8981)
- style(protect-the-king): unify under-tower badges with tower names and lower earth-band spacing (144262c)
- feat(protect-the-king): add clickable under-tower rank-up and talent available badges (a5bed6b)
- feat(protect-the-king): add Arsenal sub-view toggle and Showcase shortcut for Weapon Talents & Royal Rank (771a272)
- refactor(protect-the-king): consolidate weapon talents and royal rank into arsenal tab (f173b07)
- refactor(protect-the-king): split index.html into vanilla styles, combat, render, and ui files (ecb4772)
- chore(protect-the-king): prune dead code/CSS, clean config, and sync docs (c6a3f39)
- perf(protect-the-king): optimize swarm loops, canvas hills/tints, and VFX caps (bde8dbb)
- perf(protect-the-king): throttle UI sync, cache icons, and eliminate shop click-swallowing (8379ca5)
- fix(protect-the-king): complete FX transition resets and lossless save sanitization (28138f5)
- fix(protect-the-king): resolve critical combat loop, overflow, and render bugs (94e34ff)
- fix(protect-the-king): replace outdated twig and lean-to king poke quips (79f79b5)
- fix(protect-the-king): unify widescreen right-edge attack bounds and widen pxCanvas (1e9d95f)
- fix(protect-the-king): guard state.enemies loops and use safe removeEnemy helper (6285863)
- feat(protect-the-king): add tower talent visual identity, enemy status overlays, and combat FX cleanup (012a1a4)
- fix(protect-the-king): use loop index e instead of undeclared i in burn tick splice (7cc89cc)
- refactor(protect-the-king): extract static CONFIG and lookup tables to config.js (51cef90)
- fix(protect-the-king): fix Royal Rake cyclone clipping, silhouettes, and FX capping (211ed15)
- feat(protect-the-king): expand 3 Prestige King weapons to 3x3x2 trees with icons and capped FX (edc54f9)
- feat(protect-the-king): expand baguette, plunger, duck, and rake talent trees to 3x3x2 (9064b88)

## 2026-12-27
- feat(protect-the-king): upgrade first 4 king weapons to 3x3x2 synergy talent trees (add8488)
- feat(protect-the-king): unify King Mastery into Royal Rank and reprice weapon talent trees (1d882dd)
- fix(protect-the-king): fix null levels[0].dps crash in Spicy Acid Reflux and set willReadFrequently (7217e8e)
- feat(protect-the-king): complete 3x3x2 mechanical talent trees for Seal, Barista, and Marksman (bf5d459)
- feat(protect-the-king): rebuild Songbird, Toad, and Toadstool talent trees to 3x3x2 (be9c1ea)
- feat(protect-the-king): convert tower talents to one-time rank-scaled choices with P1-P5 tier-pick ladder and 3x3x2 layout (2aa3658)

## 2026-12-26
- feat(protect-the-king): complete Quill Marksman re-flavor and icons (6/6 allies) (fa6301b)
- feat(protect-the-king): wire Quill Marksman sprites, animations, and piercing quill projectiles (d795d2b)
- feat(protect-the-king): rebrand Alchemist Lab to Badger Barista (dac2326)
- feat(protect-the-king): wire Badger Barista sprites, animations, and brew projectiles (c6a025a)
- feat(protect-the-king): complete Seal Sentry re-flavor, talent icons, and BRRR/ARF pops (9dd323b)
- feat(protect-the-king): wire Seal Sentry sprites, grounded animations, and snowball projectiles (8054994)
- feat(protect-the-king): refine toadstool bombardier attack timing and arc-synced mushroom projectiles (5ee23b1)
- feat(protect-the-king): wire toadstool bombardier sprites and mushroom artillery (656038f)

## 2026-12-26
- fix(protect-the-king): remove double outline on caustic toad and songbird sprites (6e89a5d)
- feat(protect-the-king): complete Caustic Toad naming, talents, icons, and SPLAT pop (d8b31ae)
- feat(protect-the-king): wire Caustic Toad tower sprites, animations, and acid projectiles (14f7dff)

## 2026-12-26
- fix(protect-the-king): sharpen Songbird Perch sprites to crisp 1:1 pixel art (ce9b3b0)
- feat(protect-the-king): complete Songbird Perch re-flavor, talent icons, and pop text (e4f56ef)
- fix(protect-the-king): lock songbird perch static, downscale birds, and add 1px ink outline (c6d060a)
- feat(protect-the-king): wire Songbird Perch animated sprites, swooping birds, and projectiles (5c456e3)

## 2026-12-26
- chore(protect-the-king): finish Honk & Hold title rename and update description (9a00456)

## 2026-12-26
- fix(protect-the-king): lock keep flush left on resize and rename to Honk & Hold (dca342b)

- fix(protect-the-king): separate wall HP bar from tower rank badges (29d80da)
- fix(protect-the-king): ground lane Ballista sprites using trimmed bounds (fbbddd2)
- feat(protect-the-king): buff start gold to 110g and add first-defeat farming tutorial (ce88268)
- balance(protect-the-king): tighten density-normalized gold curve, rebalance King vs towers, and fix audit bugs (34abc10)
- feat(protect-the-king): add dynamic per-weapon king talent trees and endless mastery (80b99e8)
- feat(protect-the-king): move prestige to wave 100, densify waves, and rework arsenal with royal augments (456cd47)
- refactor(protect-the-king): move settings to corner, bestiary to options, add farming sky overlay (6e06669)
- style(protect-the-king): improve readability for Talents, Wardrobe, Treasury, and Arsenal tabs (2665a52)
- feat(protect-the-king): highlight affordable shop actions and 2-col towers flow (4e7d0d9)
- style(protect-the-king): apply Cozy Twilight Keep polish to shop UI (6f036eb)
- refactor(protect-the-king): declutter shop qty bar and redesign arsenal showcase (cb13391)
- fix(protect-the-king): fix crown quip, orbital split safety, mobile tabs, and copy cleanup (9a85c70)
- feat(protect-the-king): add Royal Trophies system, Keep plaques, and hidden Easter eggs (d9a77fe)
- docs(protect-the-king): lock creative tone and comedy-visual guardrails (209a714)
- feat(protect-the-king): add Prestige secret weapons, Rank 50+ mutations, combos, and sky pinatas (9f3e1e0)
- feat(protect-the-king): add P1-P15+ prestige spectacle ladder and Crown mystery teasers (607d835)
- feat(protect-the-king): add 8 comedy enemies, 4 milestone bosses with VS intros, and Wanted Posters bestiary (7628dd6)
- feat(protect-the-king): add optional Royal Abdication prestige and escalating pixel crowns (50cced6)
- feat(protect-the-king): convert all 42 talents into multi-rank gold upgrades (afb6953)
- feat(protect-the-king): add exponential rank scaling, multi-buy, overkill spill, auto-buy, and offline earnings (7a1b3c9)
- feat(protect-the-king): wire 10 squirrel enemy PNGs and 4-frame animations (a5258ae)
- feat(protect-the-king): connect keep to left edge, enlarge squirrels, and add 5 enemy types (f523f51)
- feat(protect-the-king): add rare pixel-art Easter egg sky flybys (d5f1f59)
- fix(protect-the-king): fix resize seams and pin arsenal bar (47248b3)
- feat(protect-the-king): add Goose King Royal Arsenal with 8 silly weapons and 5-tier stat talent tree (ebbf5b8)
- feat(protect-the-king): replace human wardrobe with Goose King catalog and live preview (fbd1650)
- feat(protect-the-king): scale and document right-facing uncrowned king base sprite (e7c54cd)
- Updated AGENTS.md in root folder (93d1e20)
- ci: add automated CHANGELOG.md GitHub Action workflow (a8afcc1)
- feat(protect-the-king): add pixel-art PNG assets for towers, keep, walls, and king base (111b8db)
- bug fixes for the shop (53c6d4c)
- Adding a responsive shop (862755f)
- Update index.html (1df2259)
- Refactored balancing schema (356574f)
