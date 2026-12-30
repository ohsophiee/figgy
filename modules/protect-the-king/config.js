(function () {
  'use strict';

  // =========================================================================
  // HONK_HOLD_INFO — Edit this single block to update the welcome screen
  // version/tagline and the "Credits & Info" modal. Any empty string or empty
  // array automatically hides that section in the modal.
  // =========================================================================
  var HONK_HOLD_INFO = Object.freeze({
    version: 'v1.0',
    tagline: 'Defend the parapet. Tax the squirrels.',
    about: [
      'A cozy side-monitor tower defense game where an unhinged Goose King defends a twilight castle wall against waves of overconfident squirrels.',
      'Recruit woodland allies, unlock absurd royal weaponry, stack questionable crowns, and let your parapet hold the line while you work.'
    ],
    devNote: 'Made for late-night focus sessions and questionable crown budgets. Swap this note with your own message anytime!',
    links: [
      // Add or replace with your real http:// or https:// links (empty array hides this section)
      { label: 'Project Homepage', url: 'https://example.com/honk-and-hold', description: 'Placeholder — replace with your site or itch.io page' },
      { label: 'Report a Bug / Feedback', url: 'https://example.com/honk-and-hold/issues', description: 'Placeholder — replace with your issue tracker or contact link' }
    ],
    credits: [
      { role: 'Created & Designed by', name: 'Your Name Here', url: '' },
      { role: 'Art & Pixel Direction', name: 'Your Name / Collaborator', url: '' },
      { role: 'Chief Honk Officer', name: 'The Goose King', url: '' }
    ],
    // Rendered newest-first; add new releases at the top of this array
    changelog: [
      {
        version: 'v1.0',
        date: 'Launch',
        notes: [
          'Added the cozy twilight Honk & Hold welcome screen and Credits & Info modal.',
          '100-wave squirrel campaign + Endless Mode, 6 Woodland Ally towers with full talent trees, 11 Royal Arsenal weapons, Wardrobe, Treasury, and Prestige.'
        ]
      }
    ]
  });

  var WELCOME_KING_QUIPS = Object.freeze([
    'Good time to buy a better rock.',
    'The squirrels think I am napping. Foolish.',
    'Zero squirrels currently honked. Unacceptable.',
    'I rule this parapet. Also the snacks.',
    'Touch the crown and I will tax your acorns.',
    'Press a button. My royal posture is cramping.',
    'Peace was never an option. Neither was a budget.'
  ]);

  var CONFIG = Object.freeze({
    moduleId: 'protect-the-king',
    schemaVersion: 1,
    storageKey: 'fidget.protect-the-king.v1.state',
    exportFilename: 'figgy-protect-the-king.json',
    defaultName: 'The King',
    maxNameLength: 20,
    nameTagCost: 120,
    campaignWaves: 100,
    campaignBonusGold: 300,
    welcomeQuips: WELCOME_KING_QUIPS,
    pixel: {
      width: 360,
      height: 220,
      groundY: 166,
      viewWidth: 450,
      viewHeight: 264
    },
    skyEvents: {
      minDelaySec: 28,
      maxDelaySec: 65,
      maxActive: 1,
      firstDelaySec: 18,
      pinataWaveGoldMult: 1.5,
      pinataRareWaveGoldMult: 3.0,
      moonWaveGoldMult: 2.0,
      pinataHasteBonus: 0.30,
      pinataHasteDurationSec: 10.0,
      pinataQuips: {
        planet: 'I just taxed an entire ringed planet. No regrets.',
        satellite: 'That satellite was beaming unlicensed squirrel Wi-Fi!',
        comet: 'Make a wish! I wished for more bread and faster towers.',
        ufo: 'That UFO owed me bread money!',
        rocket: 'Royal air-defense test: 10/10, zero paperwork filed.',
        goose: 'My cosmic cousin dropped off a care package!',
        duck: 'Sky duck down! Repeat, bath-time windfall secured!',
        bread: 'Orbital sourdough! Still warm and legally mine!',
        plunger: 'Who leaves a space plunger floating in my airspace?!',
        toaster: 'A flying toaster?! Truly the golden age of breakfast.',
        'rainbow-goose': 'A prism-powered waterfowl! Royalty recognizes royalty!',
        'death-walnut': 'That is no moon... it is a heavily armed walnut!',
        flamingo: 'Lawn ornament intercepted! HOA is furious right now.',
        teacup: 'Pinkies up! Free Earl Grey from low Earth orbit!'
      }
    },
    trophyGoldBonusEach: 0.03,
    trophyRewards: {
      bronze: { waveMult: 3, minGold: 100 },
      silver: { waveMult: 6, minGold: 225 },
      gold:   { waveMult: 10, minGold: 400 },
      secret: { waveMult: 5, minGold: 175 }
    },
    trophies: [
      // King Weapons, Unified Royal Rank & Combos
      { id: 'royal-rank-10', name: 'Bronze-Beak Sovereign', desc: 'Reach Royal Rank 10. Ten ranks in and the goose demands a velvet stool.', tier: 'bronze', secret: false, clue: '', progressKey: 'kingRank', target: 10, iconCode: 'crown' },
      { id: 'royal-rank-25', name: 'Silver-Winged Menace', desc: 'Reach Royal Rank 25. Twenty-five ranks of uncertified waterfowl authority.', tier: 'silver', secret: false, clue: '', progressKey: 'kingRank', target: 25, iconCode: 'crown' },
      { id: 'royal-rank-50', name: 'Golden Goose Overlord', desc: 'Reach Royal Rank 50. Squirrels now file restraining orders in advance.', tier: 'gold', secret: false, clue: '', progressKey: 'kingRank', target: 50, iconCode: 'crown' },
      { id: 'royal-augment-first', name: 'Overclocked Cutlery', desc: 'Buy any weapon’s Royal Augment and void its warranty for maximum honkage.', tier: 'bronze', secret: false, clue: '', progressKey: 'augmentedWeapons', target: 1, iconCode: 'knife' },
      { id: 'arsenal-collector', name: 'Absurd Armory', desc: 'Unlock 5 different weapons in the Royal Arsenal. Good foreign policy.', tier: 'silver', secret: false, clue: '', progressKey: 'unlockedWeapons', target: 5, iconCode: 'bolt' },
      { id: 'butter-knife-purist', name: 'Butter-Knife Purist', desc: 'Augment the Tactical Butter Knife and clear Wave 30 with it equipped.', tier: 'gold', secret: false, clue: '', progressKey: 'butterKnifePuristWave', target: 30, iconCode: 'knife' },
      { id: 'honk-armada', name: 'Honk Armada', desc: 'Land 500 Yeet-a-Goose Cannon slaps on squirrels.', tier: 'silver', secret: false, clue: '', progressKey: 'gooseSlaps', target: 500, iconCode: 'goose' },
      { id: 'glacial-quack-chef', name: 'Glacial Quack Chef', desc: 'Trigger 25 GLACIAL QUACK! elemental combos.', tier: 'silver', secret: false, clue: '', progressKey: 'glacialQuacks', target: 25, iconCode: 'ice' },
      { id: 'toasted-perfection', name: 'Toasted to Perfection', desc: 'Trigger 25 TOASTED! elemental combos.', tier: 'silver', secret: false, clue: '', progressKey: 'toastedBursts', target: 25, iconCode: 'toast' },
      { id: 'chain-reaction', name: 'Chain Reaction', desc: 'Chain a 2-enemy Overkill Spill from a single shot.', tier: 'bronze', secret: false, clue: '', progressKey: 'maxOverkillChain', target: 2, iconCode: 'bolt' },

      // Woodland Towers & Positioning
      { id: 'woodland-union', name: 'Woodland Union Rep', desc: 'Place all 6 woodland tower types on the battlefield at the same time.', tier: 'bronze', secret: false, clue: '', progressKey: 'distinctTowersPlaced', target: 6, iconCode: 'banner' },
      { id: 'tower-rank-25', name: 'Evolutionary Leap', desc: 'Rank any woodland tower to R25 and unlock its Path A/B evolution.', tier: 'bronze', secret: false, clue: '', progressKey: 'maxTowerRank', target: 25, iconCode: 'shield' },
      { id: 'tower-rank-50', name: 'Tenured Critter', desc: 'Rank any woodland tower to R50+. Too powerful to fire, too grumpy to retire.', tier: 'silver', secret: false, clue: '', progressKey: 'maxTowerRank', target: 50, iconCode: 'shield' },
      { id: 'support-mvp', name: 'Emotional Support Debuffs', desc: 'Apply 250 slows, chills, or armor shreds with woodland support towers.', tier: 'bronze', secret: false, clue: '', progressKey: 'supportDebuffs', target: 250, iconCode: 'ice' },

      // Talents & Royal Pardon
      { id: 'weapon-tree-master', name: 'Fully Licensed Menace', desc: 'Learn a full T1 + T2 + T3 Capstone path in any King weapon talent tree.', tier: 'silver', secret: false, clue: '', progressKey: 'completedWeaponTrees', target: 1, iconCode: 'book' },
      { id: 'tower-tree-master', name: 'Critter Doctorate', desc: 'Learn a full T1 + T2 + T3 Capstone path on any woodland tower.', tier: 'silver', secret: false, clue: '', progressKey: 'completedTowerTrees', target: 1, iconCode: 'book' },
      { id: 'dual-path-scholar', name: 'Dual-Path Scholar', desc: 'Learn 2+ talents in the same tier after Prestige (P1+).', tier: 'silver', secret: false, clue: '', progressKey: 'dualPathCount', target: 1, iconCode: 'book' },
      { id: 'royal-pardon-user', name: 'Change of Heart', desc: 'Use Royal Pardon to respec a King weapon or tower’s talents.', tier: 'bronze', secret: false, clue: '', progressKey: 'royalPardons', target: 1, iconCode: 'tag' },

      // Prestige, Bosses, Economy & Comedy Disasters
      { id: 'barely-standing', name: 'Barely Standing', desc: 'Defeat a Boss while your Wall HP is under 5%.', tier: 'gold', secret: false, clue: '', progressKey: 'bossLowHpKills', target: 1, iconCode: 'shield' },
      { id: 'first-abdication', name: 'First Abdication', desc: 'Abdicate and claim your first Prestige Crown (P1).', tier: 'gold', secret: false, clue: '', progressKey: 'prestigeLevel', target: 1, iconCode: 'crown' },
      { id: 'hostile-takeover', name: 'Hostile Takeover', desc: 'Buy "Buy the Enemy Army" in the Royal Treasury.', tier: 'gold', secret: false, clue: '', progressKey: 'buyEnemyArmy', target: 1, iconCode: 'coin' },
      { id: 'century-club', name: 'Century Club', desc: 'Reach Wave 100 in any run.', tier: 'gold', secret: false, clue: '', progressKey: 'bestWaveAllTime', target: 100, iconCode: 'banner' },
      { id: 'royal-fashionista', name: 'Royal Fashionista', desc: 'Own a non-starter item in all 4 Wardrobe slots on Wall Lv0.', tier: 'silver', secret: false, clue: '', progressKey: 'fashionistaLv0', target: 4, iconCode: 'hat' },
      { id: 'hoarders-anxiety', name: "Hoarder's Anxiety", desc: 'Hold 1,000,000+ Gold while still on Wall Lv0.', tier: 'gold', secret: false, clue: '', progressKey: 'hoarderGoldLv0', target: 1000000, iconCode: 'chest' },
      { id: 'tactical-tea-break', name: 'Tactical Tea Break', desc: 'Spend 60 cumulative seconds paused while watching the Keep.', tier: 'bronze', secret: false, clue: '', progressKey: 'pausedSec', target: 60, iconCode: 'tea' },
      { id: 'roomba-victim', name: 'Roomba Victim', desc: 'Suffer a wall breach caused by the Roomba-Riding Overlord Squirrel.', tier: 'bronze', secret: false, clue: '', progressKey: 'roombaDeaths', target: 1, iconCode: 'roomba' },
      { id: 'pine-cone-surprise', name: 'Pine-Cone Surprise', desc: 'Suffer a wall breach caused by a Pine-Cone Sapper.', tier: 'bronze', secret: false, clue: '', progressKey: 'sapperDeaths', target: 1, iconCode: 'bomb' },

      // Secret Easter Egg Trophies (cryptic 3-word clues until unlocked)
      { id: 'sourdough-moon', name: 'Sourdough Moon', desc: 'Poke the crescent moon 5 times until it confesses.', tier: 'secret', secret: true, clue: 'Poke glowing crescent', progressKey: 'moonClicks', target: 5, iconCode: 'moon' },
      { id: 'lights-out', name: 'Lights Out', desc: 'Click the front gate torch 3 times fast to blow it out.', tier: 'secret', secret: true, clue: 'Extinguish gate flame', progressKey: 'torchClicks', target: 1, iconCode: 'torch' },
      { id: 'dont-poke-goose', name: "Don't Poke the Goose", desc: 'Poke the Goose King 10 times in 3 seconds to trigger beak rage.', tier: 'secret', secret: true, clue: 'Anger the monarch', progressKey: 'kingPokes', target: 10, iconCode: 'rage' },
      { id: 'ufo-tax-auditor', name: 'UFO Tax Auditor', desc: 'Intercept 3 flying saucers drifting through royal airspace.', tier: 'secret', secret: true, clue: 'Tax three saucers', progressKey: 'ufoClicks', target: 3, iconCode: 'ufo' },
      { id: 'space-goose-hunter', name: 'Space Goose Hunter', desc: 'Pop a helmeted Space Goose or Rainbow Goose in the sky.', tier: 'secret', secret: true, clue: 'Pop cosmic waterfowl', progressKey: 'spaceGooseClicks', target: 1, iconCode: 'spacegoose' },
      { id: 'say-my-name', name: 'Say My Name', desc: 'Bestow a secret royal alias upon the Goose King.', tier: 'secret', secret: true, clue: 'Bestow secret alias', progressKey: 'secretNames', target: 1, iconCode: 'tag' },
      { id: 'honk-protocol', name: 'HONK Protocol', desc: 'Activate MAXIMUM HONK via a secret keyboard code.', tier: 'secret', secret: true, clue: 'Type royal warcry', progressKey: 'secretCodes', target: 1, iconCode: 'honk' },
      { id: 'coin-security', name: 'Coin Security', desc: 'Scare away a sneaky coin-stealing raccoon cameo.', tier: 'secret', secret: true, clue: 'Catch courtyard bandit', progressKey: 'critterSaves', target: 1, iconCode: 'raccoon' },
      { id: 'midnight-monarch', name: 'Midnight Monarch', desc: 'Defend the kingdom between 12:00 AM and 4:00 AM local time.', tier: 'secret', secret: true, clue: 'Rule past midnight', progressKey: 'midnightPlay', target: 1, iconCode: 'zzz' }
    ],
    secretKingNames: {
      REGINALD: { flair: 'Classic Alias', color: '#f5c94c', line: 'Ah, my formal legal name! Fetch the velvet stationery.' },
      HONK: { flair: 'Acoustic Royalty', color: '#fde047', line: 'HONK! A name of pure, unfiltered diplomacy.' },
      GOOSE: { flair: 'True Form', color: '#f8fafc', line: 'No disguise needed. Just 100% pure waterfowl authority.' },
      BREAD: { flair: 'Carb Sovereign', color: '#e5a95c', line: 'I am become sourdough, destroyer of acorns.' },
      GORDON: { flair: 'Head Chef', color: '#fb923c', line: 'THIS PLANK FENCE IS RAW! WHERE IS THE LAMB SAUCE?!' },
      DEV: { flair: 'Architect', color: '#38bdf8', line: 'Backtick key detected. Please do not nerf my butter knife.' }
    },
    cameos: {
      minDelaySec: 120,
      maxDelaySec: 240,
      maxActive: 1,
      raccoonWaveGoldMult: 1.0
    },
    palette: {
      ink: '#14161f',
      // Cohesive twilight sky gradient stops (indigo -> lavender -> plum -> peach-rose)
      skyZenith: '#070b18',
      sky0: '#0b1122',
      sky1: '#1e2348',
      sky2: '#4b3d73',
      sky3: '#8d638c',
      sky4: '#c9888d',
      sky5: '#e5b09f',
      // Minimal moon & stars
      moonHi: '#fff6d6',
      moonMid: '#f0dda0',
      moonSh: '#d6be82',
      starDim: '#a6b6cf',
      // Layered whimsical twilight clouds
      cloudDark: '#524670',
      cloudMid: '#695382',
      cloudRim: '#c8a0ad',
      cloudHi: '#dfb5b8',
      // Layered rolling fantasy hill silhouettes
      mtnFar: '#9d8fb3',
      mtnMid: '#6a668d',
      mtnNear: '#3f4163',
      // Quiet foreground ground
      grassDark: '#26382f',
      grassMid: '#37523f',
      dirt0: '#4e3929',
      dirt1: '#35261c',
      dirt2: '#1f1819',
      // Wood (3-tone)
      woodDark: '#4e3929',
      woodMid: '#7b5b3e',
      woodLit: '#a67f5a',
      // Stone (3-tone)
      stoneDark: '#353e4c',
      stoneMid: '#606d7d',
      stoneLit: '#93a2b3',
      stoneHi: '#b4c0cf',
      // Iron
      ironDark: '#242b38',
      ironMid: '#353e4c',
      ironLit: '#606d7d',
      // Accents
      goldDark: '#a67822',
      goldMid: '#f5c94c',
      goldLit: '#ffe89a',
      amber: '#f59e0b',
      flame: '#f97316',
      skin: '#f0c4a0',
      skinSh: '#cf9a78',
      white: '#f4f6fa',
      red: '#cf6f68',
      redDark: '#873d38',
      blue: '#5b9ef0',
      purple: '#b68df5'
    },
    world: {
      baseWidth: 640,
      maxLaneWidth: 640,
      height: 280,
      groundY: 226,
      keepX: 12,
      keepW: 96,
      kingX: 60,
      kingY: 155,
      wallX: 118,
      wallW: 66,
      wallFrontX: 184,
      parapetY: 162
    },
    economy: {
      goldScalePerWave: 1.100,
      endlessGoldScalePerWave: 1.115,
      hpScalePerWave: 1.19,
      endlessHpScalePerWave: 1.22,
      dmgScalePerWave: 1.085,
      waveBonusRatio: 0.12,
      tarSlowCap: 0.45,
      tarSlowTalentCap: 0.60,
      farmRespawnSec: 4.0,
      towerSellRefund: 0.75
    },
    combatCC: {
      kbRightEdgeMargin: 60,
      kbDrMult: 0.50,
      kbDrWindowSec: 3.0,
      kbDrFloor: 0.15,
      ccImmunitySec: 0.60
    },
    prestige: {
      minBestWave: 100,
      maxPrestige: 999,
      maxAbdications: 99999,
      dmgMultBase: 2.25,
      goldMultBase: 1.85,
      rankCostDiscountBase: 0.88,
      rankCostDiscountFloor: 0.20,
      startGoldBase: 110,
      startGoldMultBase: 3.0,
      crowns: [
        { minP: 0,  title: 'Uncrowned Waterfowl',    flavor: 'No prestige crown yet. Just pure goose audacity and a butter knife.' },
        { minP: 1,  title: 'Slightly-Too-Big',       flavor: 'A crooked oversized gold crown that wobbles whenever he honks.' },
        { minP: 2,  title: 'Double-Decker Monarch',  flavor: 'Two stacked golden crowns bobbing gently. Royal chiropractor on retainer.' },
        { minP: 3,  title: 'Triple-Tier Bread Pope', flavor: 'A towering 3-tier jeweled gold mitre blessed by warm sourdough.' },
        { minP: 4,  title: 'Chandelier Royalty',     flavor: 'A wide jeweled crown blinking with ruby, emerald, and sapphire pixels.' },
        { minP: 5,  title: 'Gravity-Defying Spire',  flavor: 'An absurdly tall swaying golden spire poking straight into the twilight sky.' },
        { minP: 6,  title: 'Orbiting Mini-Crowns',   flavor: 'Tiny golden satellite crowns orbiting smoothly around the royal spire.' },
        { minP: 10, title: 'Cosmic Bread-Emperor',   flavor: 'Radiant gold-cyan halo, diamond spire, and orbiting royal ducklings.' }
      ]
    },
    prestigeRewards: {
      honkChoirIntervalSec: 10.0,
      honkChoirDurationSec: 3.0,
      honkChoirHasteBonus: 0.20,
      goldRainMaxFlecks: 28,
      echoGooseDmgMult: 0.35,
      lawnSignCritEvery: 10,
      lawnSignFlipSec: 4.5,
      laserEyeDmgMult: 0.50,
      laserEyeDurationSec: 0.26,
      laserEyeMaxActive: 4,
      duckDropIntervalSec: 20.0,
      duckDropMinCount: 3,
      duckDropMaxCount: 5,
      duckDropMaxActive: 10,
      duckDropDmgMult: 1.40,
      duckDropSplashRadius: 52,
      hoverTowerWingsMinRank: 25,
      infiniteChaosStartP: 15,
      infiniteChaosMaxExtraOrbiters: 12,
      infiniteTitlePrefixes: [
        'Unlicensed Chandelier',
        'Supreme Toast-Baron',
        'Physics Denier',
        'Grand Arch-Honk'
      ],
      ladder: [
        { id: 'oversized-crown', minP: 1,  name: 'Oversized Crown & T1 Dual-Pick', caption: 'Crooked gold crown plus +1 extra Tier 1 talent choice per tree (2 T1 picks).', clue: 'Royal starter pack' },
        { id: 'velvet-balcony',  minP: 2,  name: 'Velvet Balcony & T2 Dual-Pick', caption: 'Crimson velvet drapes, double-decker crown, plus +1 extra Tier 2 talent choice.', clue: 'Balcony glow-up' },
        { id: 'honk-choir',      minP: 3,  name: 'Parapet Honk Choir & Full T1', caption: '2 backup geese burst HONK! every 10s (+20% tower haste) plus +2 extra Tier 1 talent choices (all 3!).', clue: 'Parapet backup vocals' },
        { id: 'gold-rain',       minP: 4,  name: 'Chandelier Crown & Full T2', caption: 'Blinking chandelier crown, golden breadcrumb rain, plus +2 extra Tier 2 talent choices (all 3!).', clue: 'Sparkly sky weather' },
        { id: 'keep-thrusters',  minP: 5,  name: 'Keep Rocket Thrusters & Dual Capstone', caption: 'Blue pixel rocket thrusters under the castle plus +1 extra Tier 3 Capstone choice (both!).', clue: 'Suspicious basement plumbing' },
        { id: 'echo-goose',      minP: 6,  name: 'Satellite Echo-Goose', caption: 'Translucent golden mini-goose beside the King firing 35% DMG echo shots.', clue: 'Golden wingman clone' },
        { id: 'lawn-sign',       minP: 7,  name: 'Passive-Aggressive Gate Sign', caption: 'Flips "NO SQUIRRELS" / "BRING GOLD"; every 10th King shot is a guaranteed Crit.', clue: 'Front yard signage' },
        { id: 'laser-eyes',      minP: 8,  name: 'Twin Royal Laser Eyes', caption: 'King Crits & Super-Crits blast twin cyan/gold lane-piercing beams for 50% shot DMG (ZAP!).', clue: 'Optic upgrade' },
        { id: 'duck-drop',       minP: 9,  name: 'Parachute Rubber Duck Drop', caption: 'Every 20s in combat, 3–5 parachuting ducks rain down for SQUEAK! AoE splash.', clue: 'Air support' },
        { id: 'cosmic-aurora',   minP: 10, name: 'Cosmic Aurora & Orbiting Toast', caption: 'Twilight sky aurora, orbiting golden toast, diamond spire crown, and Boss VS. lightning.', clue: 'Atmospheric bread magic' },
        { id: 'hover-throne',    minP: 12, name: 'Hover-Throne & Winged Towers', caption: 'Glowing hover-chair behind the balcony plus golden wings on Rank 25+ towers.', clue: 'Gravity optional seating' },
        { id: 'infinite-chaos',  minP: 15, name: 'Infinite Chaos Orbitals', caption: '+1 orbiting duck/toast/crown per Prestige past P14 and rotating absurd royal titles.', clue: 'Beyond mortal physics' }
      ]
    },
    ranking: {
      maxStatClamp: 1e100,
      maxWave: 99999,
      maxRank: 1000000,
      towerBaseCostRatio: 0.22,
      minBaseRankCost: 12,
      costGrowth: 1.15,
      wallBaseCost: 20,
      wallCostGrowth: 1.18,
      powerGrowth: 1.095,
      milestoneEvery: 10,
      milestoneMult: 1.75,
      wallPowerGrowth: 1.14,
      wallMilestoneMult: 1.6,
      visualRanks: [1, 10, 25, 50],
      wallVisualRanks: [1, 10, 20, 35, 50],
      towerAtkSpdPerRank: 0.015,
      towerMinCooldown: 0.12,
      kingMinCooldown: 0.10,
      archerVolleyEvery: 25,
      archerVolleyCap: 6,
      ballistaPierceEvery: 15,
      ballistaPierceCap: 15,
      ballistaExcessPierceDmg: 0.15,
      mortarSplashCap: 95,
      mortarBombletEvery: 25,
      mortarBombletCap: 6,
      frostSlowCap: 0.55,
      alchemistHasteCap: 0.85,
      alchemistShredCap: 0.65,
      overkillMaxSpills: 2,
      autoBuyIntervalSec: 0.5,
      offlineMinSec: 30,
      offlineMaxSec: 86400,
      offlineEfficiency: 0.70,
      offlineWaveSec: 42,
      badgeTiers: [
        { minRank: 200, name: 'Cosmic', bg: '#341554', border: '#d946ef', text: '#f5d0fe' },
        { minRank: 100, name: 'Cyan',   bg: '#0c3547', border: '#38bdf8', text: '#bae6fd' },
        { minRank: 50,  name: 'Gold',   bg: '#4a3810', border: '#f5c94c', text: '#fef08a' },
        { minRank: 25,  name: 'Silver', bg: '#2b3648', border: '#cbd5e1', text: '#f1f5f9' },
        { minRank: 10,  name: 'Bronze', bg: '#522f1c', border: '#d98a4e', text: '#ffd8b0' },
        { minRank: 1,   name: 'Wood',   bg: '#4a3525', border: '#a67f5a', text: '#f5e6d3' }
      ],
      offlineQuips: [
        '"While you snoozed, I personally honked three squirrel battalions into early retirement."',
        '"I kept the crown polished and the tax collectors busy. You owe me a sourdough loaf."',
        '"Not a single acorn breached the royal porch. Mostly because I glared at them."',
        '"The towers ran on pure spite and pocket crumbs while you were away."',
        '"You call that a nap? I reorganized the entire treasury twice and confiscated their snacks."'
      ]
    },
    kingArsenal: [
      {
        id: 'butter-knife',
        name: 'Tactical Butter Knife',
        animTag: 'Wing-Slash + Butter Pats',
        unlockCost: 0,
        baseDamage: 7,
        baseCooldown: 1.02,
        projectileSpeed: 295,
        splashRadius: 0,
        gravity: 40,
        pierce: 0,
        bounceCount: 0,
        color: '#e2e8f0',
        animStyle: 'butter-knife',
        flavor: 'Mildly sharp, deeply threatening, lightly salted.',
        desc: 'Fast wing-slash wave launching a spinning silver butter knife and flying yellow butter pats.',
        augment: {
          name: 'Heated Butter Knife',
          cost: 2500,
          dmgMult: 1.65,
          popText: 'SIZZLE!',
          dotDpsRatio: 0.45,
          dotSec: 3.0,
          flavor: 'Spread at 400 degrees of sheer waterfowl hostility.',
          desc: '1.65x DMG, orange-gold glowing blade, and applies sizzling butter burn DoT (SIZZLE!).'
        }
      },
      {
        id: 'honk-megaphone',
        name: 'Sonic Honk Megaphone',
        animTag: 'Piercing HONK! Rings',
        unlockCost: 750,
        baseDamage: 11,
        baseCooldown: 1.05,
        projectileSpeed: 315,
        splashRadius: 0,
        gravity: 0,
        pierce: 3,
        bounceCount: 0,
        color: '#f5c94c',
        animStyle: 'honk-megaphone',
        flavor: 'Local HOA ordinances have been revoked.',
        desc: 'Piercing sound-wave cone of concentric golden rings + floating HONK! bursts (pierces 3).',
        augment: {
          name: 'Feedback Loop Megaphone',
          cost: 4500,
          dmgMult: 1.65,
          popText: 'HONK!!',
          bonusPierce: 2,
          flavor: 'Now audible from three HOA districts away.',
          desc: '1.65x DMG, double concentric golden sound rings, and +2 pierce (HONK!!).'
        }
      },
      {
        id: 'bread-slingshot',
        name: 'Bread Slingshot',
        animTag: 'Tumbling Loaf + Crumbs',
        unlockCost: 4500,
        baseDamage: 26,
        baseCooldown: 0.72,
        projectileSpeed: 355,
        splashRadius: 19,
        gravity: 160,
        pierce: 0,
        bounceCount: 0,
        color: '#d99b52',
        animStyle: 'bread-slingshot',
        flavor: 'Stale sourdough is classified as heavy ordnance.',
        desc: 'Rapid bouncy loaf launcher that splatters enemies in explosive toast crumbs.',
        augment: {
          name: 'Garlic Bread Catapult',
          cost: 22000,
          dmgMult: 1.65,
          popText: 'CRUNCH!',
          bonusSplash: 8,
          slowFactor: 0.20,
          slowSec: 2.0,
          flavor: 'Vampires and squirrels alike fear the herb butter.',
          desc: '1.65x DMG, wider garlic-crumb splash that slows hit foes 20% for 2s (CRUNCH!).'
        }
      },
      {
        id: 'chaos-bell',
        name: 'Brass Chaos Bell',
        animTag: 'CLANG! AoE Notes',
        unlockCost: 25000,
        baseDamage: 28,
        baseCooldown: 1.12,
        projectileSpeed: 270,
        splashRadius: 29,
        gravity: 15,
        pierce: 0,
        bounceCount: 0,
        stunSec: 0.25,
        bossStunSec: 0.1,
        color: '#fbbf24',
        animStyle: 'chaos-bell',
        flavor: 'Ring relentlessly until morale deteriorates.',
        desc: 'Shakes a brass bell firing drifting music notes + CLANG! AoE shockwaves with micro-disruption.',
        augment: {
          name: 'Cathedral Doom Bell',
          cost: 120000,
          dmgMult: 1.65,
          popText: 'BONG!!',
          splashMult: 1.40,
          stunSec: 0.55,
          bossStunSec: 0.20,
          flavor: 'Subtlety was never in the royal budget.',
          desc: '1.65x DMG, +40% AoE radius, and longer micro-stun shockwaves (BONG!!).'
        }
      },
      {
        id: 'baguette-launcher',
        name: 'Baguette Launcher',
        animTag: 'Heavy Crust Artillery',
        unlockCost: 150000,
        baseDamage: 108,
        baseCooldown: 1.18,
        projectileSpeed: 335,
        splashRadius: 42,
        gravity: 145,
        pierce: 0,
        bounceCount: 0,
        knockback: 10,
        color: '#e5a95c',
        animStyle: 'baguette-launcher',
        flavor: 'Freshly baked at 450 degrees of sheer disrespect.',
        desc: 'Heavy artillery cannon firing a long flying baguette trailing puff clouds and golden crust sparks.',
        augment: {
          name: 'Artisan Sourdough Cannon',
          cost: 650000,
          dmgMult: 1.65,
          popText: 'CRUST!',
          bonusKnockback: 8,
          shrapnelCount: 3,
          shrapnelDmgRatio: 0.40,
          flavor: 'Certified organic, locally sourced, structurally lethal.',
          desc: '1.65x DMG, impact bursts into 3 crusty shrapnel sparks + heavier knockback (CRUST!).'
        }
      },
      {
        id: 'plunger-crossbow',
        name: 'Plunger Crossbow',
        animTag: 'Sticky Head Plunger',
        unlockCost: 900000,
        baseDamage: 310,
        baseCooldown: 0.82,
        projectileSpeed: 430,
        splashRadius: 0,
        gravity: 25,
        pierce: 0,
        bounceCount: 0,
        stunSec: 0.7,
        bossStunSec: 0.25,
        plungerSec: 4.5,
        color: '#e05a4f',
        animStyle: 'plunger-crossbow',
        flavor: 'Zero visibility, maximum humiliation.',
        desc: 'Single-target specialist shooting a red rubber plunger that sticks to heads, stunning & cutting wall DMG.',
        augment: {
          name: 'Industrial Suction Crossbow',
          cost: 3800000,
          dmgMult: 1.65,
          popText: 'THWOP!',
          stunSec: 1.1,
          bossStunSec: 0.40,
          plungerSec: 6.0,
          wallDmgReduction: 0.45,
          flavor: 'Commercial-grade grip for maximum rodent embarrassment.',
          desc: '1.65x DMG, oversized red plunger, -45% wall DMG debuff + 1.1s stun (THWOP!).'
        }
      },
      {
        id: 'rubber-duck-trebuchet',
        name: 'Explosive Rubber Duck Trebuchet',
        animTag: 'SQUEAK! Confetti Bomb',
        unlockCost: 6000000,
        baseDamage: 357,
        baseCooldown: 1.32,
        projectileSpeed: 300,
        splashRadius: 58,
        gravity: 300,
        pierce: 0,
        bounceCount: 0,
        knockback: 14,
        color: '#fde047',
        animStyle: 'rubber-duck-trebuchet',
        flavor: 'Bath time has escalated beyond diplomatic control.',
        desc: 'Lobs a chunky spinning yellow rubber duck in a tall arc that detonates in confetti & SQUEAK! splash.',
        augment: {
          name: 'Bath-Bomb Duck Trebuchet',
          cost: 25000000,
          dmgMult: 1.65,
          popText: 'SQUEAK!!',
          bonusSplash: 16,
          slowFactor: 0.25,
          slowSec: 2.5,
          flavor: 'Lavender-scented devastation at terminal velocity.',
          desc: '1.65x DMG, foamy bath-bomb splash slows 25% + bigger confetti blast (SQUEAK!!).'
        }
      },
      {
        id: 'royal-rake',
        name: 'The Royal Rake',
        animTag: 'Bouncing Chaos Rake',
        unlockCost: 45000000,
        baseDamage: 760,
        baseCooldown: 0.96,
        projectileSpeed: 390,
        splashRadius: 20,
        gravity: 50,
        pierce: 0,
        bounceCount: 2,
        knockback: 12,
        color: '#6ee787',
        animStyle: 'royal-rake',
        flavor: 'Peace was never an option.',
        desc: 'Sweeping chaotic endgame garden rake that bounces across enemies, kicks up grass tufts & roars chaos.',
        augment: {
          name: 'Golden Lawn-Care Rake',
          cost: 180000000,
          dmgMult: 1.65,
          popText: 'CHAOS!',
          bonusBounce: 2,
          flavor: 'Solid 24-karat tines for premium yard carnage.',
          desc: '1.65x DMG, +2 extra bounces, and golden glint trails (CHAOS!).'
        }
      },
      {
        id: 'yeet-a-goose',
        name: 'Yeet-a-Goose Cannon',
        animTag: 'Flapping SLAP! Pierce',
        requiresPrestige: 2,
        unlockCost: 250000000,
        baseDamage: 2200,
        baseCooldown: 1.02,
        projectileSpeed: 375,
        splashRadius: 0,
        gravity: 22,
        pierce: 4,
        bounceCount: 0,
        knockback: 11,
        color: '#f8fafc',
        animStyle: 'yeet-a-goose',
        flavor: 'Unleashing smaller, angrier management downrange.',
        desc: 'Launches furious flapping white geese down the lane slapping multiple enemies (SLAP! + feathers).',
        augment: {
          name: 'Cobra-Chicken Squadron',
          cost: 1000000000,
          dmgMult: 1.65,
          popText: 'DOUBLE SLAP!',
          extraGeese: 1,
          flavor: 'Two geese enter, zero acorns leave.',
          desc: '1.65x DMG and launches 2 flapping geese in tight formation (DOUBLE SLAP!).'
        }
      },
      {
        id: 'orbital-toast',
        name: 'Orbital Toast Satellite',
        animTag: 'Sky Toaster Beam',
        requiresPrestige: 4,
        unlockCost: 2500000000,
        baseDamage: 5800,
        baseCooldown: 1.24,
        projectileSpeed: 420,
        splashRadius: 58,
        gravity: 0,
        pierce: 0,
        bounceCount: 0,
        knockback: 8,
        orbitalBeam: true,
        color: '#fbbf24',
        animStyle: 'orbital-toast',
        flavor: 'Dialed to setting 7: slightly charred, legally radiant.',
        desc: 'Calls down a thick golden orbital toaster beam scorching the target cluster & leaving charred toast.',
        augment: {
          name: 'Dark-Roast Orbital Array',
          cost: 10000000000,
          dmgMult: 1.65,
          popText: 'CHARRED!',
          bonusSplash: 20,
          dotDpsRatio: 0.55,
          dotSec: 3.6,
          flavor: 'Burned to a crisp from geosynchronous brunch orbit.',
          desc: '1.65x DMG, wider beam + stronger lingering charred-toast DoT (CHARRED!).'
        }
      },
      {
        id: 'destiny-cart',
        name: 'Shopping Cart of Destiny',
        animTag: 'Lane-Bowling Cart',
        requiresPrestige: 6,
        unlockCost: 25000000000,
        baseDamage: 15000,
        baseCooldown: 1.38,
        projectileSpeed: 345,
        splashRadius: 0,
        gravity: 0,
        pierce: 99,
        bounceCount: 0,
        knockback: 22,
        groundRoll: true,
        color: '#fde047',
        animStyle: 'destiny-cart',
        flavor: 'One squeaky wheel. Zero survivors.',
        desc: 'Rolls a glittering golden grocery cart along the entire road (pierce 99 + knockback), bowling the wave like pins!',
        augment: {
          name: 'Turbo Costco Cart',
          cost: 100000000000,
          dmgMult: 1.65,
          popText: 'CLEANUP!',
          bonusKnockback: 18,
          flavor: 'Bulk-sized momentum with zero brakes and a squeaky wheel.',
          desc: '1.65x DMG, blazing gold wheel trails + massive knockback (CLEANUP!).'
        }
      }
    ],
    walls: [
      { name: 'Rickety Plank Fence', cost: 0, maxHp: 95, armor: 0.0, style: 'plank', wallColor: '#7b5b3e', trimColor: '#a67f5a' },
      { name: 'Timber Palisade', cost: 55, maxHp: 145, armor: 0.06, style: 'timber', wallColor: '#6d4e34', trimColor: '#99714d' },
      { name: 'Stone Rampart', cost: 150, maxHp: 215, armor: 0.14, style: 'stone', wallColor: '#606d7d', trimColor: '#93a2b3' },
      { name: 'Reinforced Keep', cost: 320, maxHp: 310, armor: 0.22, style: 'keep', wallColor: '#485463', trimColor: '#7f91a8' },
      { name: 'Iron Citadel', cost: 620, maxHp: 430, armor: 0.30, style: 'citadel', wallColor: '#353e4c', trimColor: '#70849f' }
    ],
    towerSlots: [
      { id: 'wall-1', label: 'Top 1', zone: 'wall', row: 'top', x: 244, y: 201, flavor: 'Prime mossy front-row seating for yelling at squirrels.' },
      { id: 'wall-2', label: 'Bottom 2', zone: 'wall', row: 'bottom', x: 294, y: 260, flavor: 'Slightly damp grass tuft with an unobstructed view of chaos.' },
      { id: 'lane-1', label: 'Top 3', zone: 'lane', row: 'top', x: 384, y: 201, flavor: 'Mid-road overlook; smells faintly of toasted breadcrumbs.' },
      { id: 'lane-2', label: 'Bottom 4', zone: 'lane', row: 'bottom', x: 434, y: 260, flavor: 'Sun-dappled roadside nook favored by opinionated critters.' },
      { id: 'lane-3', label: 'Top 5', zone: 'lane', row: 'top', x: 524, y: 201, flavor: 'Far-east greeting committee for uninvited woodland guests.' },
      { id: 'lane-4', label: 'Bottom 6', zone: 'lane', row: 'bottom', x: 574, y: 260, flavor: 'Outer tollbooth; accepts acorns, pays out bonks.' },
      // Appended indices 6..10 preserve existing v1 6-slot saves in exact original spots
      { id: 'top-mid-1', label: 'Top 2', zone: 'lane', row: 'top', x: 314, y: 201, flavor: 'Upper moss gap; surprisingly good acoustics for honking.' },
      { id: 'top-mid-2', label: 'Top 4', zone: 'lane', row: 'top', x: 454, y: 201, flavor: 'Shady clover nook right where squirrels get overconfident.' },
      { id: 'bot-left-0', label: 'Bottom 1', zone: 'wall', row: 'bottom', x: 224, y: 260, flavor: 'Gate-side bouncer turf; zero squirrel loitering allowed.' },
      { id: 'bot-mid-1', label: 'Bottom 3', zone: 'lane', row: 'bottom', x: 364, y: 260, flavor: 'Mid-road grass patch with VIP puddle-splash visibility.' },
      { id: 'bot-mid-2', label: 'Bottom 5', zone: 'lane', row: 'bottom', x: 504, y: 260, flavor: 'Downrange ambush spot behind a suspiciously flat dandelion.' }
    ],
    towerTypes: {
      archer: {
        id: 'archer',
        name: 'Songbird Nest',
        shortName: 'Songbird',
        role: 'Swooping woodland birds for fast anti-swarm & single-target DPS',
        repeatBuildMult: 1.30,
        range: 320,
        wallRange: 480,
        levels: [
          null,
          { name: 'Twig Robin', cost: 85, damage: 8, cooldown: 0.92, volleys: 1 },
          { name: 'Nest Wingman', cost: 185, damage: 10, cooldown: 0.94, volleys: 1 },
          { name: 'Stump Captain', cost: 370, damage: 14, cooldown: 0.82, volleys: 2 },
          { name: 'Chirp General', cost: 690, damage: 21, cooldown: 0.70, volleys: 2 }
        ]
      },
      tar: {
        id: 'tar',
        name: 'Caustic Toad',
        shortName: 'Toad',
        role: 'Sticky caustic drool slow + burn area control',
        repeatBuildMult: 1.35,
        range: 260,
        wallRange: 360,
        levels: [
          null,
          { name: 'Lilypad Toad', cost: 100, slow: 0.26, dps: 4, radius: 38, duration: 4.2, cooldown: 4.6 },
          { name: 'Bog-Log Toad', cost: 225, slow: 0.33, dps: 7, radius: 44, duration: 4.8, cooldown: 4.2 },
          { name: 'Bog Spitter', cost: 410, slow: 0.39, dps: 10, radius: 50, duration: 5.2, cooldown: 3.8 },
          { name: 'Swamp Sultan', cost: 710, slow: 0.45, dps: 14, radius: 56, duration: 5.8, cooldown: 3.4 }
        ]
      },
      mortar: {
        id: 'mortar',
        name: 'Toadstool Bombardier',
        shortName: 'Toadstool',
        role: 'Explosive woodland mushroom artillery vs armor & bosses',
        repeatBuildMult: 1.35,
        range: 340,
        wallRange: 480,
        armorPierce: 0.50,
        heavyBonus: 1.25,
        levels: [
          null,
          { name: 'Fawn & Log', cost: 135, damage: 18, cooldown: 2.35, splashRadius: 34 },
          { name: 'Basket Buck', cost: 290, damage: 30, cooldown: 2.15, splashRadius: 40 },
          { name: 'Moss-Log Stag', cost: 530, damage: 48, cooldown: 1.95, splashRadius: 46 },
          { name: 'Truffle Lord', cost: 920, damage: 74, cooldown: 1.75, splashRadius: 54 }
        ]
      },
      frost: {
        id: 'frost',
        name: 'Seal Sentry',
        shortName: 'Seal',
        role: 'Chilling snowballs, freeze control & cozy arctic vibes',
        repeatBuildMult: 1.35,
        range: 280,
        wallRange: 420,
        levels: [
          null,
          { name: 'Snow Pup', cost: 110, damage: 12, cooldown: 1.35, slow: 0.26, slowDur: 3.2 },
          { name: 'Scarf Seal', cost: 245, damage: 19, cooldown: 1.22, slow: 0.28, slowDur: 3.4 }
        ],
        branches: {
          a: {
            id: 'a',
            label: 'Path A',
            name: 'Glacial Spike',
            shortTag: 'Spike',
            summary: 'Heavy single-target shard; freezes non-bosses 1.1-1.4s',
            levels: {
              3: { name: 'Icicle Beanie', cost: 430, damage: 48, cooldown: 1.20, slow: 0.30, slowDur: 3.5, freezeDur: 1.1 },
              4: { name: 'Arctic Lancer', cost: 760, damage: 85, cooldown: 1.05, slow: 0.34, slowDur: 4.0, freezeDur: 1.4 }
            }
          },
          b: {
            id: 'b',
            label: 'Path B',
            name: 'Blizzard Totem',
            shortTag: 'Blizzard',
            summary: 'Wide AoE chill aura; +22-28% projectile DMG on chilled foes',
            levels: {
              3: { name: 'Flurry Beanie', cost: 440, damage: 18, cooldown: 1.25, slow: 0.30, slowDur: 3.5, chillAuraRadius: 92, chillVuln: 0.22 },
              4: { name: 'Whiteout Seal', cost: 780, damage: 30, cooldown: 1.10, slow: 0.35, slowDur: 4.2, chillAuraRadius: 118, chillVuln: 0.28 }
            }
          }
        }
      },
      alchemist: {
        id: 'alchemist',
        name: 'Badger Barista',
        shortName: 'Badger',
        role: 'Armor-melting dark roast & ally espresso haste',
        repeatBuildMult: 1.35,
        range: 260,
        wallRange: 360,
        levels: [
          null,
          { name: 'Apron Badger', cost: 125, damage: 5, cooldown: 2.40, acidShred: 0.10, acidDur: 4.0, acidMaxStacks: 1, hasteBonus: 0.12, hasteDur: 3.0 },
          { name: 'Flat-Cap Badger', cost: 270, damage: 8, cooldown: 2.15, acidShred: 0.12, acidDur: 4.5, acidMaxStacks: 2, hasteBonus: 0.16, hasteDur: 3.5 }
        ],
        branches: {
          a: {
            id: 'a',
            label: 'Path A',
            name: 'Sour Dark Roast',
            shortTag: 'Roast',
            summary: 'Shreds -15% armor per hit (stacks 3x, max -45%)',
            levels: {
              3: { name: 'Bitter Brewer', cost: 460, damage: 12, cooldown: 1.95, acidShred: 0.15, acidDur: 5.0, acidMaxStacks: 3, hasteBonus: 0, hasteDur: 0 },
              4: { name: 'Acid Chef', cost: 800, damage: 18, cooldown: 1.70, acidShred: 0.15, acidDur: 6.0, acidMaxStacks: 3, splashRadius: 34, hasteBonus: 0, hasteDur: 0 }
            }
          },
          b: {
            id: 'b',
            label: 'Path B',
            name: 'Triple-Shot Haste',
            shortTag: 'Haste',
            summary: 'Buffs nearest tower +25% fire rate for 4s',
            levels: {
              3: { name: 'Steam Barista', cost: 460, damage: 6, cooldown: 3.80, acidShred: 0, acidDur: 0, acidMaxStacks: 0, hasteBonus: 0.25, hasteDur: 4.0 },
              4: { name: 'Master Roaster', cost: 800, damage: 9, cooldown: 3.40, acidShred: 0, acidDur: 0, acidMaxStacks: 0, hasteBonus: 0.35, hasteDur: 5.0 }
            }
          }
        }
      },
      ballista: {
        id: 'ballista',
        name: 'Quill Marksman',
        shortName: 'Marksman',
        role: 'Long-range piercing quills & boss-hunting crits',
        repeatBuildMult: 1.35,
        range: 414,
        wallRange: 575,
        levels: [
          null,
          { name: 'Quill Scout', cost: 100, damage: 12, cooldown: 1.45, pierce: 2, knockback: 0, critChance: 0, critMult: 1.8, heavyBonus: 1 },
          { name: 'Iron Quiller', cost: 225, damage: 18, cooldown: 1.30, pierce: 2, knockback: 0, critChance: 0, critMult: 1.8, heavyBonus: 1 }
        ],
        branches: {
          a: {
            id: 'a',
            label: 'Path A',
            name: 'Skewer Quills',
            shortTag: 'Skewer',
            summary: 'Pierce up to 6 enemies + light knockback',
            levels: {
              3: { name: 'Cloak Piercer', cost: 410, damage: 30, cooldown: 1.22, pierce: 6, knockback: 8, critChance: 0, critMult: 1.8, heavyBonus: 1 },
              4: { name: 'Spine Repeater', cost: 720, damage: 43, cooldown: 1.10, pierce: 7, knockback: 11, critChance: 0, critMult: 1.8, heavyBonus: 1 }
            }
          },
          b: {
            id: 'b',
            label: 'Path B',
            name: 'Big-Game Hunter',
            shortTag: 'Hunter',
            summary: 'Pierce 1, 25% crit (1.8x), +30% vs heavy/boss',
            levels: {
              3: { name: 'Scope Ranger', cost: 420, damage: 38, cooldown: 1.25, pierce: 1, knockback: 0, critChance: 0.25, critMult: 1.8, heavyBonus: 1.30 },
              4: { name: 'Deadeye Quill', cost: 740, damage: 58, cooldown: 1.10, pierce: 1, knockback: 0, critChance: 0.30, critMult: 1.9, heavyBonus: 1.40 }
            }
          }
        }
      }
    },
    waveArchetypes: {
      scout: {
        id: 'scout',
        label: 'Scout',
        name: 'Squirrel Scouts',
        bursts: [
          { gap: 0.35, interval: 1.10, items: ['footman', 'footman', 'footman', 'footman', 'footman', 'footman', 'footman'] },
          { gap: 2.4,  interval: 1.00, items: ['footman', 'footman', 'footman', 'footman', 'footman'] }
        ]
      },
      skirmish: {
        id: 'skirmish',
        label: 'Skirmish',
        name: 'Park Skirmish',
        bursts: [
          { gap: 0.35, interval: 1.05, items: ['footman', 'footman', 'runner', 'footman', 'runner', 'footman', 'footman'] },
          { gap: 2.5,  interval: 0.95, items: ['footman', 'runner', 'runner', 'footman', 'runner', 'footman', 'runner', 'footman', 'footman'] }
        ]
      },
      horde: {
        id: 'horde',
        label: 'Swarm',
        name: 'Springy Swarm',
        bursts: [
          { gap: 0.35, interval: 0.50, items: ['footman', 'runner', 'hopper', 'footman', 'runner', 'hopper', 'footman', 'runner'] },
          { gap: 2.4,  interval: 0.44, items: ['runner', 'hopper', 'footman', 'runner', 'hopper', 'footman', 'runner', 'hopper', 'footman', 'runner'] },
          { gap: 2.6,  interval: 0.46, items: ['footman', 'hopper', 'footman', 'runner', 'hopper', 'footman', 'runner', 'hopper'] }
        ]
      },
      march: {
        id: 'march',
        label: 'March',
        name: 'Shielded March',
        bursts: [
          { gap: 0.35, interval: 1.25, items: ['shielder', 'footman', 'footman', 'shielder', 'footman', 'footman'] },
          { gap: 2.38, interval: 1.20, items: ['brute', 'shielder', 'footman', 'footman', 'brute', 'shielder', 'footman'] },
          { gap: 2.55, interval: 1.15, items: ['shielder', 'brute', 'footman', 'shielder', 'footman', 'brute', 'footman'] }
        ]
      },
      miniboss: {
        id: 'miniboss',
        label: 'Chonk Alert',
        name: 'Absolute Chonk',
        bossHpMult: 0.65,
        bursts: [
          { gap: 0.35, interval: 0.95, items: ['footman', 'hopper', 'footman', 'runner', 'hopper', 'footman', 'runner'] },
          { gap: 2.4,  interval: 1.05, items: ['boss', 'hopper', 'footman', 'runner', 'hopper', 'footman', 'footman'] },
          { gap: 3.2,  interval: 0.85, items: ['hopper', 'footman', 'hopper', 'runner', 'footman', 'hopper', 'runner'] }
        ]
      },
      rush: {
        id: 'rush',
        label: 'Rush',
        name: 'Tunnel Rush',
        bursts: [
          { gap: 0.35, interval: 0.42, items: ['runner', 'hopper', 'burrower', 'runner', 'hopper', 'burrower', 'runner', 'hopper'] },
          { gap: 2.3,  interval: 0.36, items: ['burrower', 'runner', 'hopper', 'burrower', 'runner', 'hopper', 'burrower', 'runner'] },
          { gap: 2.5,  interval: 0.40, items: ['runner', 'burrower', 'hopper', 'runner', 'burrower', 'hopper', 'runner', 'burrower'] }
        ]
      },
      siege: {
        id: 'siege',
        label: 'Air Raid',
        name: 'Flying Raid',
        bursts: [
          { gap: 0.35, interval: 1.15, items: ['shielder', 'ram', 'swooper', 'footman', 'swooper', 'shielder', 'ram'] },
          { gap: 2.72, interval: 1.10, items: ['brute', 'swooper', 'shielder', 'ram', 'swooper', 'brute', 'shielder'] },
          { gap: 2.72, interval: 1.05, items: ['ram', 'swooper', 'brute', 'swooper', 'shielder', 'ram', 'brute'] }
        ]
      },
      megahorde: {
        id: 'megahorde',
        label: 'Mega Swarm',
        name: 'Sapper Swarm',
        bursts: [
          { gap: 0.35, interval: 0.40, items: ['footman', 'runner', 'hopper', 'burrower', 'footman', 'runner', 'hopper', 'burrower', 'footman'] },
          { gap: 1.87, interval: 0.35, items: ['runner', 'sapper', 'hopper', 'footman', 'burrower', 'runner', 'sapper', 'hopper', 'footman', 'burrower'] },
          { gap: 1.96, interval: 0.34, items: ['footman', 'burrower', 'runner', 'sapper', 'hopper', 'footman', 'burrower', 'runner', 'sapper', 'hopper'] },
          { gap: 1.79, interval: 0.32, items: ['sapper', 'footman', 'runner', 'hopper', 'sapper', 'footman', 'runner'] }
        ]
      },
      combined: {
        id: 'combined',
        label: 'Combined',
        name: 'Nutcase Assault',
        bursts: [
          { gap: 0.35, interval: 0.85, items: ['shielder', 'burrower', 'swooper', 'sapper', 'shielder', 'burrower', 'swooper', 'sapper'] },
          { gap: 2.02, interval: 0.80, items: ['ram', 'shielder', 'brute', 'swooper', 'ram', 'shielder', 'brute', 'swooper', 'sapper'] },
          { gap: 2.17, interval: 0.72, items: ['burrower', 'sapper', 'ram', 'brute', 'shielder', 'burrower', 'sapper', 'ram', 'brute', 'shielder'] }
        ]
      },
      boss: {
        id: 'boss',
        label: 'Boss Siege',
        name: 'Mega Squirrel Siege',
        bossHpMult: 1.0,
        bursts: [
          { gap: 0.35, interval: 0.85, items: ['shielder', 'swooper', 'sapper', 'footman', 'shielder', 'swooper', 'sapper'] },
          { gap: 2.6,  interval: 0.95, items: ['boss', 'shielder', 'swooper', 'sapper', 'shielder', 'swooper', 'brute'] },
          { gap: 3.4,  interval: 0.78, items: ['sapper', 'swooper', 'shielder', 'sapper', 'swooper', 'shielder', 'sapper'] },
          { gap: 3.2,  interval: 0.80, items: ['shielder', 'sapper', 'swooper', 'brute', 'shielder', 'sapper'] }
        ]
      }
    },
    waveSchedule: [
      'scout',
      'skirmish',
      'horde',
      'march',
      'miniboss',
      'rush',
      'siege',
      'megahorde',
      'combined',
      'boss'
    ],
    enemies: {
      footman:  { name: 'Squirrel',             hp: 45,  speed: 28,  damage: 6,  attackCd: 1.20, gold: 1,  armor: 0.0,  slowResist: 0.0,  radius: 13, color: '#b5673b', accent: '#753c1e', moveStyle: 'march', unlockWave: 1, crime: 'Petty birdseed larceny & aggressive chittering.' },
      runner:   { name: 'Zippy Squirrel',       hp: 22,  speed: 53,  damage: 3,  attackCd: 0.95, gold: 1,  armor: 0.0,  slowResist: 0.0,  radius: 10, color: '#d99b4e', accent: '#945f22', moveStyle: 'march', unlockWave: 2, crime: '14 counts of espresso-fueled jaywalking.' },
      hopper:   { name: 'Springy Squirrel',     hp: 41,  speed: 29,  damage: 5,  attackCd: 1.15, gold: 2,  armor: 0.0,  slowResist: 0.15, radius: 12, color: '#e07a38', accent: '#994314', moveStyle: 'hop', unlockWave: 3, crime: 'Unlicensed pogo-sticking over caustic drool.' },
      shielder: { name: 'Acorn-Shell Squirrel', hp: 115, speed: 17,  damage: 8,  attackCd: 1.35, gold: 3,  armor: 0.42, slowResist: 0.25, radius: 15, color: '#6e472b', accent: '#3e2412', moveStyle: 'march', unlockWave: 4, crime: 'Illegal possession of military-grade nutwear.' },
      brute:    { name: 'Chonky Squirrel',      hp: 144, speed: 13,  damage: 11, attackCd: 1.50, gold: 4,  armor: 0.15, slowResist: 0.0,  radius: 18, color: '#8f8b96', accent: '#55525e', moveStyle: 'march', unlockWave: 4, crime: 'Ate an entire picnic basket (including the basket).' },
      burrower: { name: 'Tunnel Squirrel',      hp: 62,  speed: 25,  damage: 7,  attackCd: 1.15, gold: 2,  armor: 0.10, slowResist: 0.20, radius: 12, color: '#9a7f67', accent: '#5e4938', moveStyle: 'burrow', unlockWave: 6, crime: 'Digging beneath the royal lawn without a permit.' },
      ram:      { name: 'Flying Squirrel',      hp: 188, speed: 10,  damage: 21, attackCd: 2.00, gold: 6,  armor: 0.15, slowResist: 0.50, radius: 17, color: '#a37b56', accent: '#61452d', flying: true, moveStyle: 'glide', unlockWave: 7, crime: 'Violating castle airspace without a tail-beacon.' },
      swooper:  { name: 'Acrobat Squirrel',     hp: 86,  speed: 24,  damage: 11, attackCd: 1.35, gold: 4,  armor: 0.05, slowResist: 0.35, radius: 14, color: '#5f8f96', accent: '#35555b', flying: true, moveStyle: 'swoop', unlockWave: 7, crime: 'Showboating & reckless aerial corkscrewing.' },
      sapper:   { name: 'Pine-Cone Sapper',     hp: 55,  speed: 31,  damage: 24, attackCd: 1.00, gold: 3,  armor: 0.0,  slowResist: 0.10, radius: 13, color: '#c94d3b', accent: '#7a2318', moveStyle: 'dash', sapper: true, unlockWave: 8, crime: 'Sparkling pine-cone pyrotechnics near dry timber.' },
      boss:     { name: 'Mega Squirrel',        hp: 580, speed: 8.5, damage: 22, attackCd: 1.85, gold: 18, armor: 0.20, slowResist: 0.50, radius: 26, color: '#9c5230', accent: '#5c2b16', ranged: true, throwRange: 135, projStyle: 'acorn', boss: true, moveStyle: 'march', unlockWave: 5, crime: 'Grand acorn artillery & general monarch intimidation.' },
      // 15 W12+ Comedy & Elite Squirrel Archetypes
      trenchcoat:             { name: 'Three Squirrels in a Trenchcoat', hp: 98,  speed: 22,  damage: 9,  attackCd: 1.25, gold: 5,  armor: 0.05, slowResist: 0.10, radius: 16, color: '#a89274', accent: '#6e5c45', moveStyle: 'march', splitInto: 'runner', splitCount: 3, unlockWave: 12, crime: 'Impersonating a tall adult to buy R-rated acorns.' },
      skater:                 { name: 'Kickflip Squirrel',               hp: 70,  speed: 44,  damage: 7,  attackCd: 1.05, gold: 4,  armor: 0.0,  slowResist: 0.30, radius: 13, color: '#4ea8de', accent: '#276591', moveStyle: 'skate', unlockWave: 14, crime: 'Tax evasion & reckless skateboarding over toad drool.' },
      'airplane-squirrel':    { name: 'Biplane Squirrel',                hp: 96,  speed: 34,  damage: 11, attackCd: 1.35, gold: 5,  armor: 0.06, slowResist: 0.30, radius: 15, color: '#c94d3b', accent: '#7a2318', flying: true, hoverHeight: 60, swoopCenter: 60, swoopAmp: 10, moveStyle: 'swoop', unlockWave: 15, crime: 'Buzzing the royal balcony in a balsawood biplane without a license.' },
      balloonist:             { name: 'Party Balloon Squirrel',          hp: 92,  speed: 19,  damage: 10, attackCd: 1.30, gold: 5,  armor: 0.0,  slowResist: 0.25, radius: 14, color: '#e06c9f', accent: '#8c355c', flying: true, hoverHeight: 50, moveStyle: 'balloon', unlockWave: 16, crime: 'Stole 3 helium balloons from a toddler birthday party.' },
      bard:                   { name: 'Acorn Lute Squirrel',             hp: 84,  speed: 23,  damage: 6,  attackCd: 1.30, gold: 5,  armor: 0.05, slowResist: 0.15, radius: 13, color: '#d49a3a', accent: '#7c5318', moveStyle: 'march', bardAuraCd: 2.5, bardRadius: 92, bardSpeedMult: 1.20, bardBuffDur: 2.0, unlockWave: 18, crime: 'Playing Wonderwall on an acorn lute at 3 AM.' },
      'hawk-rider':           { name: 'Hawk-Rider Squirrel',             hp: 196, speed: 20,  damage: 14, attackCd: 1.40, gold: 7,  armor: 0.14, slowResist: 0.35, radius: 17, color: '#8f5633', accent: '#4d2b16', flying: true, hoverHeight: 34, moveStyle: 'glide', unlockWave: 22, crime: 'Riding a slightly confused hawk like a miniature winged steed.' },
      'cart-rush':            { name: 'Runaway Shopping Cart',           hp: 174, speed: 34,  damage: 16, attackCd: 1.25, gold: 7,  armor: 0.18, slowResist: 0.65, radius: 17, color: '#94a3b8', accent: '#475569', moveStyle: 'dash', confettiKill: true, unlockWave: 24, crime: 'Squeaky-wheel grand theft & aisle-seven drifting.' },
      'pogo-squirrel':        { name: 'Pogo-Stick Squirrel',             hp: 118, speed: 30,  damage: 12, attackCd: 1.20, gold: 6,  armor: 0.05, slowResist: 0.25, radius: 13, color: '#d97736', accent: '#7c3a14', moveStyle: 'hop', hopPeak: 18, hopYell: 'BOING!', unlockWave: 26, crime: 'Illegal high-altitude pogo-sticking straight over royal toad drool.' },
      'raccoon-tank':         { name: 'Acorn Panzer Squirrel',           hp: 288, speed: 12,  damage: 18, attackCd: 1.65, gold: 11, armor: 0.48, slowResist: 0.45, radius: 19, color: '#a8643a', accent: '#693a1d', moveStyle: 'march', spawnYell: 'MY TANK!', unlockWave: 28, crime: 'Driving an unregistered duct-taped cardboard tank with a broomstick barrel.' },
      'wizard-squirrel':      { name: 'Wiz-Nut the Intern',              hp: 126, speed: 20,  damage: 13, attackCd: 1.55, gold: 8,  armor: 0.08, slowResist: 0.20, radius: 14, color: '#a86538', accent: '#61341a', ranged: true, throwRange: 150, projStyle: 'hex-acorn', shieldAuraCd: 3.4, shieldRadius: 96, shieldDur: 2.6, shieldBonus: 0.15, moveStyle: 'march', unlockWave: 30, crime: 'Practicing unlicensed nut-mancy & casting shimmer shields on interns.' },
      'traitor-goose':        { name: 'Goose-Suit Squirrel',             hp: 132, speed: 22,  damage: 14, attackCd: 1.45, gold: 8,  armor: 0.10, slowResist: 0.20, radius: 15, color: '#b5673b', accent: '#6e3a1e', ranged: true, throwRange: 115, projStyle: 'bread', kingBonusMult: 1.5, moveStyle: 'march', unlockWave: 32, crime: 'Terrible Canada Goose cosplay with taped paper beak & bushy tail poking out.' },
      'ninja-squirrel':       { name: 'Shadow-Tail Ninja',               hp: 82,  speed: 46,  damage: 14, attackCd: 0.95, gold: 8,  armor: 0.0,  slowResist: 0.35, radius: 12, color: '#334155', accent: '#1e293b', moveStyle: 'dash', unlockWave: 34, crime: 'Unlawful smoke-bomb loitering & tossing tiny shurikens at castle guards.' },
      drone:                  { name: 'Delivery-Drone Squirrel',         hp: 150, speed: 30,  damage: 15, attackCd: 1.35, gold: 8,  armor: 0.12, slowResist: 0.40, radius: 15, color: '#38bdf8', accent: '#1e5b82', flying: true, hoverHeight: 28, moveStyle: 'glide', unlockWave: 36, crime: 'Same-day air-dropping contraband acorns onto the wall.' },
      'paratrooper-squirrel': { name: 'Paratrooper Squirrel',            hp: 158, speed: 28,  damage: 15, attackCd: 1.15, gold: 9,  armor: 0.10, slowResist: 0.25, radius: 14, color: '#8f5e3b', accent: '#4f6d3a', flying: true, hoverHeight: 42, moveStyle: 'paratroop', landX: 135, unlockWave: 42, crime: 'Unauthorized airborne insertion over a no-fly vegetable garden.' },
      'dj-squirrel':          { name: 'DJ Boombox Squirrel',             hp: 168, speed: 21,  damage: 11, attackCd: 1.35, gold: 10, armor: 0.12, slowResist: 0.30, radius: 15, color: '#b86839', accent: '#6d391c', moveStyle: 'march', djAuraCd: 3.0, djRadius: 110, djSpeedMult: 1.25, djBuffDur: 2.2, unlockWave: 48, crime: 'Blasting illegal 140-BPM acorn-step past the royal noise curfew.' },
      // 7 Rotating Milestone Bosses (+ core Mega Squirrel = 8 Bosses Total)
      'birdfeeder-mech':             { name: 'The Bird-Feeder Mech',          hp: 745,  speed: 9.0,  damage: 14, attackCd: 2.10, gold: 25, armor: 0.26, slowResist: 0.60, radius: 26, color: '#b5885a', accent: '#6b4a2b', ranged: true, throwRange: 145, projStyle: 'seed', burstCount: 3, boss: true, moveStyle: 'march', unlockWave: 20, crime: 'Weaponized suet-cake chassis & rapid sunflower-seed barrage.' },
      squirrelzilla:                 { name: 'SQUIRRELZILLA',                 hp: 860,  speed: 7.5,  damage: 24, attackCd: 2.15, gold: 30, armor: 0.28, slowResist: 0.70, radius: 29, color: '#4d7c4f', accent: '#2b4a30', ranged: true, throwRange: 105, projStyle: 'ember', boss: true, moveStyle: 'march', stepShakeInterval: 1.15, unlockWave: 30, crime: 'Stomping miniature park benches & breathing toasted-acorn plasma at the gate.' },
      'hoa-president':               { name: 'HOA President Nutley',          hp: 936,  speed: 9.5,  damage: 20, attackCd: 2.40, gold: 34, armor: 0.22, slowResist: 0.60, radius: 25, color: '#a86038', accent: '#63341b', ranged: true, throwRange: 150, projStyle: 'fine', silenceDur: 2.5, boss: true, moveStyle: 'march', unlockWave: 40, crime: 'Measuring castle acorn clearances with a clipboard & fining defense towers.' },
      'baron-nutcracker':            { name: 'Baron Von Nutcracker',          hp: 1040, speed: 12.0, damage: 15, attackCd: 2.10, gold: 40, armor: 0.24, slowResist: 0.65, radius: 27, color: '#dc2626', accent: '#7f1d1d', flying: true, hoverHeight: 40, ranged: true, throwRange: 145, projStyle: 'acorn', burstCount: 3, spawnYell: 'TALLY-HO!', boss: true, moveStyle: 'glide', unlockWave: 50, crime: 'Unauthorized crimson-triplane dogfighting & whistling triple-acorn bombing.' },
      'roomba-bear':                 { name: 'Roomba-Riding Overlord Squirrel', hp: 1152, speed: 12.5, damage: 28, attackCd: 1.65, gold: 45, armor: 0.30, slowResist: 0.70, radius: 26, color: '#9c5a34', accent: '#5c3118', boss: true, slurpsTar: true, moveStyle: 'roomba', unlockWave: 60, crime: 'Reclining in shades atop a stolen smart-vacuum while slurping royal drool.' },
      'scooter-squad':               { name: "Nana Edna's Scooter Gang",      hp: 1280, speed: 13.5, damage: 26, attackCd: 1.55, gold: 52, armor: 0.28, slowResist: 0.80, radius: 27, color: '#f5c94c', accent: '#a67822', boss: true, moveStyle: 'march', confettiKill: true, splitInto: 'runner', splitCount: 4, spawnYell: 'OFF MY LAWN!', unlockWave: 70, crime: 'Reckless golden-scooter drag racing with 4 unbuckled grand-squirrels.' },
      'biblically-accurate-squirrel':{ name: 'Biblically Accurate Squirrel',  hp: 1660, speed: 8.0,  damage: 34, attackCd: 1.75, gold: 65, armor: 0.32, slowResist: 0.75, radius: 28, color: '#f5c94c', accent: '#a87518', flying: true, hoverHeight: 34, ranged: true, throwRange: 155, projStyle: 'divine-acorn', boss: true, moveStyle: 'glide', unlockWave: 100, crime: 'BE NOT AFRAID (of 18 orbiting googly eyes & golden acorns).' }
    },
    bestiaryOrder: [
      'footman', 'runner', 'hopper', 'shielder', 'brute',
      'burrower', 'ram', 'swooper', 'sapper', 'trenchcoat',
      'skater', 'airplane-squirrel', 'balloonist', 'bard', 'hawk-rider',
      'cart-rush', 'pogo-squirrel', 'raccoon-tank', 'wizard-squirrel', 'traitor-goose',
      'ninja-squirrel', 'drone', 'paratrooper-squirrel', 'dj-squirrel',
      'boss', 'birdfeeder-mech', 'squirrelzilla', 'hoa-president', 'baron-nutcracker',
      'roomba-bear', 'scooter-squad', 'biblically-accurate-squirrel'
    ],
    bossIntros: {
      boss: {
        title: 'MEGA SQUIRREL',
        minibossTitle: 'ABSOLUTE CHONK',
        minibossTitles: [
          'ABSOLUTE CHONK',
          'BIG CHONKUS',
          'CHUNK-O-SAURUS',
          'UNIT OF A SQUIRREL',
          'SIR CHONKS-A-LOT',
          'HEFTY RODENT'
        ],
        minibossSubtitles: [
          'CERTIFIED HEFTY RODENT',
          'MAXIMUM ACORN MASS',
          'OH LAWD HE SCURRYIN\'',
          'UNLICENSED CHONK',
          'TOO BIG FOR THE OAK TREE',
          'HEAVYWEIGHT FLUFF ALERT'
        ],
        accent: '#df5555',
        nameColor: '#ff6b6b',
        grad: ['#3a0d16', '#1d1016', '#12090d'],
        stripe: 'rgba(223, 85, 85, 0.08)'
      },
      'birdfeeder-mech': {
        title: 'BIRD-FEEDER MECH',
        accent: '#f59e0b',
        nameColor: '#fbbf24',
        grad: ['#3b240c', '#21160d', '#140e09'],
        stripe: 'rgba(245, 158, 11, 0.08)'
      },
      squirrelzilla: {
        title: 'SQUIRRELZILLA',
        accent: '#4ade80',
        nameColor: '#86efac',
        grad: ['#123822', '#122119', '#09120e'],
        stripe: 'rgba(74, 222, 128, 0.09)'
      },
      'hoa-president': {
        title: 'HOA PRESIDENT NUTLEY',
        accent: '#ef4444',
        nameColor: '#fca5a5',
        grad: ['#172845', '#151c2e', '#0c111f'],
        stripe: 'rgba(239, 68, 68, 0.08)'
      },
      'baron-nutcracker': {
        title: 'BARON VON NUTCRACKER',
        accent: '#ef4444',
        nameColor: '#fca5a5',
        grad: ['#450f16', '#261015', '#14090c'],
        stripe: 'rgba(239, 68, 68, 0.09)'
      },
      'roomba-bear': {
        title: 'ROOMBA OVERLORD SQUIRREL',
        accent: '#38bdf8',
        nameColor: '#7dd3fc',
        grad: ['#2e1d14', '#1a151d', '#0d1019'],
        stripe: 'rgba(56, 189, 248, 0.08)'
      },
      'scooter-squad': {
        title: "NANA EDNA'S SCOOTER GANG",
        accent: '#f5c94c',
        nameColor: '#fef08a',
        grad: ['#422c09', '#241a0d', '#140f08'],
        stripe: 'rgba(245, 201, 76, 0.09)'
      },
      'biblically-accurate-squirrel': {
        title: 'BIBLICALLY ACCURATE SQUIRREL',
        accent: '#fde047',
        nameColor: '#fef08a',
        grad: ['#453107', '#261a08', '#140e06'],
        stripe: 'rgba(253, 224, 71, 0.10)'
      }
    },
    bossHordes: {
      95: {
        bossType: 'boss',
        count: 3,
        title: 'HORDE OF MEGA SQUIRRELS',
        subName: 'THE NUTTY TRIO',
        waveLabel: 'Horde of Mega Squirrels',
        defeatBanner: 'MEGA SQUIRREL HORDE TOPPLED!',
        defeatPop: 'TRIPLE SPLAT!',
        defeatQuips: [
          'Three giant squirrels and still zero castle keys.',
          'Bring a fourth next time. I need the cardio.',
          'That was the warm-up?! Fetch my extra-sharp butter knife!'
        ],
        hpMult: 0.42,
        dmgMult: 0.55,
        goldMult: 0.60
      },
      endlessMiniboss: [
        {
          bossType: 'boss',
          count: 3,
          title: 'PACK OF CHONKUS',
          subName: 'ENDLESS CHONK HORDE',
          waveLabel: 'Pack of Chonkus',
          defeatBanner: 'CHONK PACK FLATTENED!',
          defeatPop: 'TRIPLE CHONK!',
          hpMult: 0.42,
          dmgMult: 0.55,
          goldMult: 0.60
        },
        {
          bossType: 'squirrelzilla',
          count: 2,
          title: 'TWIN SQUIRRELZILLAS',
          subName: 'DOUBLE KAIJU STAMPEDE',
          waveLabel: 'Twin Squirrelzillas',
          defeatBanner: 'TWIN KAIJU TOPPLED!',
          defeatPop: 'DOUBLE TIMBER!',
          hpMult: 0.48,
          dmgMult: 0.62,
          goldMult: 0.70
        },
        {
          bossType: 'birdfeeder-mech',
          count: 2,
          title: 'MECH SQUIRREL SQUAD',
          subName: 'HEAVY SUET BATTALION',
          waveLabel: 'Mech Squirrel Squad',
          defeatBanner: 'MECH SQUAD SCRAPPED!',
          defeatPop: 'DOUBLE JAM!',
          hpMult: 0.48,
          dmgMult: 0.62,
          goldMult: 0.70
        },
        {
          bossType: 'roomba-bear',
          count: 2,
          title: 'ROOMBA CLEANING CREW',
          subName: 'DUAL VACUUM OVERLORDS',
          waveLabel: 'Roomba Cleaning Crew',
          defeatBanner: 'VACUUM CREW UNPLUGGED!',
          defeatPop: 'DUAL UNPLUG!',
          hpMult: 0.48,
          dmgMult: 0.62,
          goldMult: 0.70
        }
      ]
    },
    bossDefeatFanfare: {
      hitStopSec: 0.30,
      hitStopTimeScale: 0.14,
      flashSec: 0.34,
      bannerSec: 2.8,
      shakeMag: 6.5,
      byType: {
        boss: {
          pop: 'SPLAT!',
          popColor: '#fde047',
          title: 'MEGA SQUIRREL DEFEATED!',
          quips: [
            'Back to the oak tree, oversized rodent.',
            'Big acorn energy, zero follow-through.',
            'Sweep up the fluff. I have crumbs to eat.'
          ]
        },
        'birdfeeder-mech': {
          pop: 'JAMMED!',
          popColor: '#fbbf24',
          title: 'BIRD-FEEDER MECH SCRAPPED!',
          quips: [
            'Warranty voided. Seeds confiscated.',
            'Out of order! Please insert more squirrels.',
            'That is what you get for rationing sunflower seeds.'
          ]
        },
        squirrelzilla: {
          pop: 'TIMBERRR!',
          popColor: '#86efac',
          title: 'SQUIRRELZILLA TOPPLED!',
          quips: [
            'Should have stayed in Tokyo Park, lizard-fluff.',
            'Size means nothing to a properly buttered knife.',
            'Keep the toy tree. The castle is mine.'
          ]
        },
        'hoa-president': {
          pop: 'EVICTED!',
          popColor: '#fca5a5',
          title: 'PRESIDENT NUTLEY EVICTED!',
          quips: [
            'My acorn-free lawn is legally sovereign, Nutley.',
            'Take your tiny visor and scurry off my moat.',
            'Fine denied. Nut-committee appeal denied. Honk approved.'
          ]
        },
        'baron-nutcracker': {
          pop: 'MAYDAY!',
          popColor: '#fca5a5',
          title: 'RED BARON GROUNDED!',
          quips: [
            'Tally-NO! Royal airspace remains strictly goose-only.',
            'Nice mustache. Terrible landing.',
            'Confiscate the triplane—I need a new bread-delivery craft.'
          ]
        },
        'roomba-bear': {
          pop: 'UNPLUGGED!',
          popColor: '#7dd3fc',
          title: 'ROOMBA OVERLORD UNPLUGGED!',
          quips: [
            'Return to charging dock immediately, rodent.',
            'Error 404: Floor suction revoked.',
            'Who gave a squirrel in sunglasses a smart vacuum anyway?'
          ]
        },
        'scooter-squad': {
          pop: 'OFF MY LAWN!',
          popColor: '#fef08a',
          title: 'SCOOTER GANG IMPOUNDED!',
          quips: [
            'License revoked! Watch out for the grand-squirrels!',
            'Too fast, too furious, too many knitting needles.',
            'Impound that golden scooter—I want the basket of acorns.'
          ]
        },
        'biblically-accurate-squirrel': {
          pop: 'BE NOT AFRAID!',
          popColor: '#fef08a',
          title: 'DIVINE SQUIRREL HONKED!',
          quips: [
            'Too many eyes, not enough dodge.',
            'Honked straight back into the higher plane.',
            'Googly eyes are no match for royal bureaucracy.'
          ]
        }
      }
    },
    bubbleDurationSec: 4.5,
    autosaveIntervalSec: 1.5,
    maxDtSec: 0.05,
    WARDROBE_CATALOG: {
      head: [
        { id: 'none', name: 'Natural Feathers', cost: 0, tier: 0, flavor: 'Freshly preened royal plumage.' },
        { id: 'chef-toque', name: "Chef's Toque", cost: 45, tier: 1, flavor: 'Culinary goose chaos in the keep.' },
        { id: 'deerstalker', name: 'Deerstalker Cap', cost: 60, tier: 2, flavor: 'Quack Holmes is on the case.' },
        { id: 'aviator-cap', name: 'Aviator Cap & Goggles', cost: 90, tier: 3, flavor: 'Tactical leather cap with brass goggles.' },
        { id: 'tiny-crown', name: 'Tiny Royal Crown', cost: 140, tier: 4, flavor: 'A miniature gold crown fit for a majestic goose.' },
        { id: 'traffic-cone', name: 'Traffic Cone', cost: 600, tier: 5, flavor: 'Legally counts as a helmet in zero kingdoms.' },
        { id: 'foil-hat', name: 'Tinfoil Conspiracy Hat', cost: 4500, tier: 6, flavor: "Squirrels can't read my honks now." },
        { id: 'nest-hat', name: 'Squirrel Nest Toupee', cost: 40000, tier: 7, flavor: 'Assert dominance by wearing their real estate.' },
        { id: 'aquarium-bowl', name: 'Fishbowl Helmet', cost: 500000, tier: 8, flavor: 'Includes one very confused goldfish.' },
        { id: 'burning-chandelier', name: 'Mini Chandelier', cost: 25000000, tier: 9, flavor: 'A fire hazard with impeccable posture.' },
        { id: 'black-hole-halo', name: 'Pocket Black Hole', cost: 5000000000, tier: 10, flavor: 'Warps nearby crumbs into pure style.' }
      ],
      outfit: [
        { id: 'none', name: 'Plain Goose', cost: 0, tier: 0, flavor: 'Unencumbered aerodynamics.' },
        { id: 'knit-scarf', name: 'Cozy Knit Scarf', cost: 50, tier: 1, flavor: 'Keeps that long neck warm during siege duty.' },
        { id: 'sailor-collar', name: 'Sailor Collar', cost: 70, tier: 2, flavor: 'Ready for aquatic maneuvers.' },
        { id: 'red-bowtie', name: 'Dapper Red Bowtie', cost: 95, tier: 3, flavor: 'A distinguished gentleman of the pond.' },
        { id: 'crimson-mantle', name: 'Royal Crimson Mantle', cost: 150, tier: 4, flavor: 'Rich velvet cape with ermine trim for long necks.' },
        { id: 'duck-floatie', name: 'Rubber Duck Floatie', cost: 750, tier: 5, flavor: 'Safety first, even on dry dirt.' },
        { id: 'tuxedo-bib', name: 'Clip-On Tuxedo Bib', cost: 5000, tier: 6, flavor: 'Business on the beak, chaos on the feet.' },
        { id: 'bubble-wrap', name: 'Bubble Wrap Armor', cost: 60000, tier: 7, flavor: 'Completely useless, deeply satisfying.' },
        { id: 'cardboard-mech', name: 'Cardboard Box Mech', cost: 800000, tier: 8, flavor: 'Sharpie-drawn thrusters included.' },
        { id: 'hawaiian-shirt', name: 'Loud Hawaiian Shirt', cost: 40000000, tier: 9, flavor: 'Mandatory for Casual Siege Fridays.' },
        { id: 'rgb-cape', name: 'Overclocked RGB Cape', cost: 10000000000, tier: 10, flavor: 'Adds +0 FPS and 100% drama.' }
      ],
      face: [
        { id: 'none', name: 'Bare Beak', cost: 0, tier: 0, flavor: 'Pure honking precision.' },
        { id: 'bread-collar', name: 'Bread Slice Collar', cost: 30, tier: 1, flavor: 'The ultimate waterfowl status symbol.' },
        { id: 'pirate-eyepatch', name: 'Pirate Eyepatch', cost: 40, tier: 2, flavor: 'Feared across all waterways.' },
        { id: 'royal-monocle', name: 'Royal Monocle', cost: 80, tier: 3, flavor: 'Adds 100% aristocratic class to your honk.' },
        { id: 'groucho-stache', name: 'Disguise Mustache', cost: 400, tier: 4, flavor: 'Who is this Goose? Surely not the King.' },
        { id: 'deal-with-it', name: 'Pixel Deal-With-It Shades', cost: 3500, tier: 5, flavor: "Cool geese don't look at mortar blasts." },
        { id: 'clown-beak', name: 'Foam Clown Nose', cost: 35000, tier: 6, flavor: 'Honks in a slightly higher octave.' },
        { id: 'pacifier', name: 'Royal Golden Binky', cost: 300000, tier: 7, flavor: 'Silence is expensive.' },
        { id: 'vr-headset', name: 'Cardboard VR Goggles', cost: 15000000, tier: 8, flavor: "Currently playing 'Protect the Bread 3D'." },
        { id: 'laser-shades', name: 'Holographic Visor', cost: 2500000000, tier: 9, flavor: 'Reads squirrel credit scores on sight.' }
      ],
      prop: [
        { id: 'none', name: 'Empty Wing', cost: 0, tier: 0, flavor: 'Ready to flap aggressively.' },
        { id: 'butter-knife', name: 'Tactical Butter Knife', cost: 60, tier: 1, flavor: 'Peace was never an option.' },
        { id: 'chaos-bell', name: 'Brass Chaos Bell', cost: 75, tier: 2, flavor: 'Ring to sow utter confusion.' },
        { id: 'jeweled-scepter', name: 'Jeweled Scepter', cost: 260, tier: 3, flavor: 'Commands respect and bread crumbs.' },
        { id: 'plunger-staff', name: 'Golden Plunger', cost: 900, tier: 4, flavor: 'For clearing both pipes and sieges.' },
        { id: 'tiny-coffee', name: 'Oversized Iced Coffee', cost: 6000, tier: 5, flavor: 'Unpaid emotional support beverage.' },
        { id: 'foam-finger', name: '#1 Foam Finger', cost: 75000, tier: 6, flavor: 'Cheering exclusively for himself.' },
        { id: 'rubber-chicken', name: 'Squeaky Rubber Chicken', cost: 1200000, tier: 7, flavor: 'Psychological warfare in poultry form.' },
        { id: 'accordion', name: 'Mini Accordion', cost: 60000000, tier: 8, flavor: 'Plays sea shanties during boss waves.' },
        { id: 'tiny-planet', name: 'Orbital Bagel', cost: 15000000000, tier: 9, flavor: 'Sesame-crusted gravitational anomaly.' }
      ]
    },
    KING_LINES: {
      start: {
        humble: ['I will be cheering from inside the shed.', 'Please hold, this fence leans a little.'],
        smug: ['Safely indoors, as strategy demands.', 'Commence the moderately regal defense!'],
        royal: ['STAND FIRM, SUBJECTS! (mostly you!)', 'From my grand keep, I command victory!']
      },
      paused: {
        humble: ['Drafty shed. Shop is open though.', 'Good time to buy a better rock.'],
        smug: ['Tactical breather. Tea is almost lukewarm.', 'Nice stone archway, right?'],
        royal: ['Time halts at my glorious decree!', 'A monarch requires intermissions.']
      },
      poke: {
        humble: [
          'Yes, it is a tactical butter knife.',
          'Technically, this balcony is a fortress.',
          'I pay the badger in crumbs. He seems fine.',
          'Do not question the royal carpentry.',
          'It is called delegation. The songbirds love it.'
        ],
        smug: ['Hey, mind the balcony.', 'That poke costs extra once I get a crown.'],
        royal: ['HOW DARE— oh, it is you. Proceed.', 'Polishing the legend, I see.']
      },
      upgrade: {
        humble: ['Ooh! Real nails and everything!', 'Finally, less wind in the keep.'],
        smug: ['Now the neighbors will be jealous.', 'Smooth castle upgrade, friend.'],
        royal: ['MAGNIFICENT! Carve my name on every brick!', 'An engineering marvel worthy of me!']
      },
      buyCheapItem: [
        'Honestly? Big improvement.',
        'I feel 12% more employable already.',
        'Budget fashion hits different.'
      ],
      buyFancyItem: [
        'Oh, I am SO insufferable now.',
        'Cancel my humble backstory!',
        'Quick, somebody paint me!'
      ],
      drabOnFancyCastle: [
        'Stone citadel, baggy tunic. It is called minimalism.',
        'Spent the entire budget on bricks. I respect it.'
      ],
      crownOnPlankFence: [
        'Solid gold crown, duct-taped fence. Priorities!',
        'Please do not sneeze near my rickety barricade.'
      ],
      wallDamaged: {
        humble: ['Hey, that was my favorite plank!', 'Splinters! So many splinters!'],
        smug: ['Rude. We just fixed that corner.', 'Note to self: buy mortar.'],
        royal: ['They dare scuff MY masonry?!', 'Bring the royal spackle!']
      },
      lowHp: {
        humble: ['It is basically a picket gate now.', 'A stiff breeze could reach my balcony.'],
        smug: ['Getting a bit drafty in the keep.', 'Might be time to upgrade the stonework.'],
        royal: ['ALARM! My dramatic exit slippers are ready!', 'Reinforce the ramparts at once!']
      },
      waveClear: {
        humble: ['Wait... we survived with pebbles?', 'Cool! Can we buy a hat now?'],
        smug: ['Clean sweep. Pretty classy.', 'Not a single smudge on me.'],
        royal: ['VICTORY! Throw confetti immediately!', 'Another legendary triumph!']
      },
      boss: {
        humble: ['Um... that squirrel is significantly bigger than my shed.', 'We are going to need bigger pebbles for that Mega Squirrel.'],
        smug: ['Whoa, look at the size of that acorn!', 'Focus fire on the giant fuzzy menace!'],
        royal: ['A worthy rodent for my immaculate attire!', 'Duck! Incoming royal-grade acorns!']
      },
      gameOver: {
        humble: ['Well, at least the shed was cheap.', 'Next time: two planks.'],
        smug: ['I blame the contractor.', 'My wardrobe survived, so I call it a tie.'],
        royal: ['Alas! Fetch the gilded escape wheelbarrow!', 'We rebuild... right after tea.']
      },
      payroll: [
        'Remember, you are all on my payroll!',
        'Keep marching! You are still on the clock!',
        'HR says no unionizing until Wave 100!',
        'Excellent hustle, contractors! Very dramatic!',
        'I own this army and I still get to throw rocks at it.'
      ],
      prestige: [
        'My neck hurts. Worth it.',
        'Physics resigned. I am the chandelier now.',
        'Two paths per tier? Finally, proper governance.',
        'I abdicated just to get a taller hat. Respect the hustle.',
        'Bow before my crown stack, fuzzballs!',
        'New timeline, same butter knife, 75% more audacity.'
      ],
      prestigeStart: [
        'My neck hurts. Worth it.',
        'Two paths per tier? Finally, proper governance.',
        'Fresh squirrels, veteran headwear. Let us honk!',
        'Do not mind the gravity-defying headgear. Proceed!'
      ],
      prestigePoke: [
        'Careful! If this stack tips, it flattens the courtyard.',
        'Physics resigned. I am the chandelier now.',
        'Bow before my crown stack, fuzzballs!',
        'Yes, the orbiting mini-crowns have their own tiny tax brackets.',
        'My neck hurts. Worth it.'
      ]
    },
    talentTrees: [
      { id: 'arsenal', label: "King's Talents", title: "King's Weapon Talents", towerType: null, subtitle: 'Weapon Tree' },
      { id: 'archer', label: 'Songbird Nest', title: 'Songbird Nest', towerType: 'archer', subtitle: 'Flocks & Swoops' },
      { id: 'tar', label: 'Caustic Toad', title: 'Caustic Toad', towerType: 'tar', subtitle: 'Drool & Wall' },
      { id: 'mortar', label: 'Toadstool Bombardier', title: 'Toadstool Bombardier', towerType: 'mortar', subtitle: 'Spores & Boom-Logs' },
      { id: 'frost', label: 'Seal Sentry', title: 'Seal Sentry', towerType: 'frost', subtitle: 'Snowballs & Chills' },
      { id: 'alchemist', label: 'Badger Barista', title: 'Badger Barista', towerType: 'alchemist', subtitle: 'Roasts & Espressos' },
      { id: 'ballista', label: 'Quill Marksman', title: 'Quill Marksman', towerType: 'ballista', subtitle: 'Quills & Crits' }
    ],
    kingWeaponShortNames: {
      'butter-knife': 'Butter Knife',
      'honk-megaphone': 'Megaphone',
      'bread-slingshot': 'Slingshot',
      'chaos-bell': 'Chaos Bell',
      'baguette-launcher': 'Baguette',
      'plunger-crossbow': 'Plunger',
      'rubber-duck-trebuchet': 'Duck Trebuchet',
      'royal-rake': 'Royal Rake',
      'yeet-a-goose': 'Yeet-a-Goose',
      'orbital-toast': 'Orbital Toast',
      'destiny-cart': 'Destiny Cart'
    },
    kingRanking: {
      baseCost: 160,
      costGrowth: 1.17,
      powerGrowth: 1.075,
      milestoneEvery: 10,
      milestoneMult: 1.42,
      atkSpdPerRank: 0.015,
      critPerRank: 0.005,
      goldPerMilestone: 0.06
    },
    kingWeaponTalents: {
      'butter-knife': [
        {
          id: 'bk-double-spread',
          tree: 'arsenal',
          weaponId: 'butter-knife',
          tier: 1,
          code: 'SPR',
          name: 'Double-Sided Spread',
          cost: 450,
          maxRank: 1,
          flavor: 'Why butter one side when you can menace both?',
          effect: 'Throws 2 butter knives in a tight V-fan (SPREAD!) at 70% shot DMG each (+1 extra knife at Royal Rank 50+).'
        },
        {
          id: 'bk-cold-butter',
          tree: 'arsenal',
          weaponId: 'butter-knife',
          tier: 1,
          code: 'CLD',
          name: 'Cold Fridge Butter',
          cost: 550,
          maxRank: 1,
          flavor: 'Straight from the back shelf. Tears toast, shins, and dignity alike.',
          effect: 'Chunky chilled butter slab that shoves non-bosses back, slows 30% for 2.5s, and counts as Chilled for Seal Sentry / Toadstool shatter combos (SLIP!).'
        },
        {
          id: 'bk-butter-skim',
          tree: 'arsenal',
          weaponId: 'butter-knife',
          tier: 1,
          code: 'SKM',
          name: 'Ground-Skimming Butter',
          cost: 650,
          maxRank: 1,
          flavor: 'Skipped across the cobblestones like a very angry brunch frisbee.',
          effect: 'Throws a flat spinning knife low along the road piercing up to 3 ground foes and uprooting burrowed Tunnel Squirrels immediately (SKIM!).'
        },
        {
          id: 'bk-boomerang',
          tree: 'arsenal',
          weaponId: 'butter-knife',
          tier: 2,
          code: 'BMR',
          name: 'Toast Boomerang',
          cost: 24000,
          maxRank: 1,
          flavor: 'Good cutlery always returns to the monarch.',
          effect: 'Knives pause mid-lane and spin back toward the Keep, slicing foes a 2nd time for 80% shot DMG (SWISH!).'
        },
        {
          id: 'bk-ricochet',
          tree: 'arsenal',
          weaponId: 'butter-knife',
          tier: 2,
          code: 'RIC',
          name: 'Margarine Ricochet',
          cost: 28000,
          maxRank: 1,
          flavor: 'Suspiciously slippery and legally distinct from butter.',
          effect: 'Knives bounce up to 2 times (+1 at Royal Rank 50+) to nearby squirrels within 85px, splattering yellow butter pats (BOING!).'
        },
        {
          id: 'bk-hot-skillet',
          tree: 'arsenal',
          weaponId: 'butter-knife',
          tier: 2,
          code: 'SZL',
          name: 'Sizzling Skillet Synergy',
          cost: 32000,
          maxRank: 1,
          flavor: 'Add butter to hot toad drool and suddenly it is fine dining.',
          effect: 'Slicing an enemy in Caustic Toad drool or Acid-Shredded (Badger) ignites a greasy butter flare dealing 75% King shot DMG in an AoE burst (SIZZLE!).'
        },
        {
          id: 'bk-breakfast-barrage',
          tree: 'arsenal',
          weaponId: 'butter-knife',
          tier: 3,
          code: 'BRN',
          name: 'Full Breakfast Barrage',
          cost: 450000,
          maxRank: 1,
          flavor: 'Brunch is now a mandatory combat ordinance.',
          effect: 'Capstone: Every 5th attack unleashes a 5-knife spinning cutlery fan (+1 per 25 Royal Ranks, cap 8) + explosive toast crumbs (BRUNCH!).'
        },
        {
          id: 'bk-royal-carving',
          tree: 'arsenal',
          weaponId: 'butter-knife',
          tier: 3,
          code: 'CRV',
          name: 'Sunday Roast Carving',
          cost: 550000,
          maxRank: 1,
          flavor: 'The King only brings out the big knife for special trespassers.',
          effect: 'Capstone: Every 4th attack hurls an oversized royal carving blade piercing 4 foes, executing non-bosses below 18% HP, and triggering a free swoop from the nearest Songbird Nest (CARVED!).'
        }
      ],
      'honk-megaphone': [
        {
          id: 'hm-wide-feedback',
          tree: 'arsenal',
          weaponId: 'honk-megaphone',
          tier: 1,
          code: 'WID',
          name: 'Wide-Angle Feedback',
          cost: 2400,
          maxRank: 1,
          flavor: 'Screeches at a frequency only squirrels and glassware resent.',
          effect: 'Tall, wide sound cone strikes flying and burrowed squirrels alike (+30% hitbox height) and pops Party Balloons instantly (EEEE!).'
        },
        {
          id: 'hm-subwoofer',
          tree: 'arsenal',
          weaponId: 'honk-megaphone',
          tier: 1,
          code: 'SUB',
          name: 'Subwoofer Honk',
          cost: 2800,
          maxRank: 1,
          flavor: 'Bass boosted to illegal neighborhood decibels.',
          effect: 'Heavy bass blast that shoves non-boss squirrels strongly backward and knocks back aerial swoopers (BWOMP!).'
        },
        {
          id: 'hm-heckle-psa',
          tree: 'arsenal',
          weaponId: 'honk-megaphone',
          tier: 1,
          code: 'PSA',
          name: 'Passive-Aggressive PSA',
          cost: 3200,
          maxRank: 1,
          flavor: 'Attention: the squirrel in the tiny hat is parked in a tow zone.',
          effect: 'Locks onto the strongest/leading threat with a megaphone beam that strips enemy Bard buffs and applies MARKED! (+25% Crit chance from all towers for 3.5s, PSA!).'
        },
        {
          id: 'hm-echo-chamber',
          tree: 'arsenal',
          weaponId: 'honk-megaphone',
          tier: 2,
          code: 'ECH',
          name: 'Echo Chamber',
          cost: 36000,
          maxRank: 1,
          flavor: 'My favorite person to agree with is myself, 0.35 seconds later.',
          effect: 'Every 3rd honk fires a delayed ghost echo ring 0.35s later for 75% shot DMG (HONK...honk).'
        },
        {
          id: 'hm-ear-ringing',
          tree: 'arsenal',
          weaponId: 'honk-megaphone',
          tier: 2,
          code: 'RNG',
          name: 'Ear-Ringing Panic',
          cost: 42000,
          maxRank: 1,
          flavor: 'No, I said GET OFF MY LAWN!',
          effect: 'Honked foes suffer 3.0s disorientation (-25% move speed and +20% damage taken from all towers, WHAT?!).'
        },
        {
          id: 'hm-rally-honk',
          tree: 'arsenal',
          weaponId: 'honk-megaphone',
          tier: 2,
          code: 'PEP',
          name: 'Parapet Pep-Talk',
          cost: 48000,
          maxRank: 1,
          flavor: 'Volume is legally indistinguishable from leadership.',
          effect: 'Every 3rd honk blasts encouraging acoustic rings over your courtyard, granting the 2 nearest placed towers +22% fire rate for 2.5s (PEP TALK!).'
        },
        {
          id: 'hm-feedback-loop',
          tree: 'arsenal',
          weaponId: 'honk-megaphone',
          tier: 3,
          code: 'VOL',
          name: 'Megaphone Feedback Loop',
          cost: 650000,
          maxRank: 1,
          flavor: 'Held two megaphones together. The birds have left the zip code.',
          effect: 'Capstone: Every 6th shot blasts a huge golden lane-wide sonic boom stunning non-bosses for 1.1s (MAX VOLUME!).'
        },
        {
          id: 'hm-acoustic-shatter',
          tree: 'arsenal',
          weaponId: 'honk-megaphone',
          tier: 3,
          code: 'HIC',
          name: 'Glass-Shattering High C',
          cost: 780000,
          maxRank: 1,
          flavor: 'Not even opera training prepared the courtyard for a goose soprano.',
          effect: 'Capstone: Every 5th honk emits a piercing pitch wave that shatters every Chilled/Frozen (Seal) or Spore-Primed (Toadstool) enemy for 160% King shot DMG in frosty/spore bursts (HIGH C!).'
        }
      ],
      'bread-slingshot': [
        {
          id: 'bs-stale-sourdough',
          tree: 'arsenal',
          weaponId: 'bread-slingshot',
          tier: 1,
          code: 'STL',
          name: 'Stale Sourdough',
          cost: 8000,
          maxRank: 1,
          flavor: 'Baked in 2019. Technically classified as masonry.',
          effect: 'Rock-hard loaves ignore 55% armor and crack enemy shields by -20% armor for 3.5s (CLONK!).'
        },
        {
          id: 'bs-sesame-scatter',
          tree: 'arsenal',
          weaponId: 'bread-slingshot',
          tier: 1,
          code: 'CRM',
          name: 'Sesame Scatter',
          cost: 9500,
          maxRank: 1,
          flavor: 'Gets in every keyboard and every squirrel eye.',
          effect: 'Impact bursts into 4 flying crumb pellets targeting nearby squirrels for 40% shot DMG (CRUMB!).'
        },
        {
          id: 'bs-pretzel-knot',
          tree: 'arsenal',
          weaponId: 'bread-slingshot',
          tier: 1,
          code: 'PRZ',
          name: 'Twisted Pretzel Sling',
          cost: 11000,
          maxRank: 1,
          flavor: 'Salty, aerodynamic, and deeply disrespectful to parkour.',
          effect: 'Lobs spinning salted pretzels that snag airborne & speedy squirrels, grounding flyers and slowing runners 35% for 2.5s (PRETZEL!).'
        },
        {
          id: 'bs-double-yeast',
          tree: 'arsenal',
          weaponId: 'bread-slingshot',
          tier: 2,
          code: 'YST',
          name: 'Double-Yeast Bounce',
          cost: 110000,
          maxRank: 1,
          flavor: 'Proofed twice for maximum kinetic disrespect.',
          effect: 'Loaves bounce twice forward along the road, triggering splash damage on every bounce (BOUNCE!).'
        },
        {
          id: 'bs-oven-fresh',
          tree: 'arsenal',
          weaponId: 'bread-slingshot',
          tier: 2,
          code: 'OVN',
          name: 'Fresh Outta the Oven',
          cost: 130000,
          maxRank: 1,
          flavor: 'Do not touch the crust. Seriously, it is 450 degrees.',
          effect: 'Splashed enemies catch fire for 3s of fiery toast DoT scaling off current King shot DMG (TOASTY!).'
        },
        {
          id: 'bs-birdseed-loaf',
          tree: 'arsenal',
          weaponId: 'bread-slingshot',
          tier: 2,
          code: 'SED',
          name: 'Seeded Songbird Bait',
          cost: 150000,
          maxRank: 1,
          flavor: 'Step one: bread the squirrel. Step two: let the local birds handle HR.',
          effect: 'Loaf impacts scatter golden birdseed onto the target, calling a free diving Songbird strike (70% King shot DMG) and making tagged squirrels drop +25% bonus gold (BIRDSEED!).'
        },
        {
          id: 'bs-carb-coma',
          tree: 'arsenal',
          weaponId: 'bread-slingshot',
          tier: 3,
          code: 'CRB',
          name: 'Carb Coma',
          cost: 1800000,
          maxRank: 1,
          flavor: 'One bite and they need a three-hour couch nap.',
          effect: 'Capstone: Every 5th shot lobs a giant braided Challah loaf exploding in a huge AoE & slowing foes 40% for 3.5s (CARB COMA!).'
        },
        {
          id: 'bs-bakery-avalanche',
          tree: 'arsenal',
          weaponId: 'bread-slingshot',
          tier: 3,
          code: 'BKR',
          name: 'Day-Old Bakery Cart',
          cost: 2200000,
          maxRank: 1,
          flavor: 'Fifty percent off, one hundred percent concussive.',
          effect: 'Capstone: Every 6th shot unleashes a tumbling barrage of 5 staggered pixel loaves, pretzels, and rolls bouncing down the lane with splash bursts (BAKERY!).'
        }
      ],
      'chaos-bell': [
        {
          id: 'cb-discordant',
          tree: 'arsenal',
          weaponId: 'chaos-bell',
          tier: 1,
          code: 'DSC',
          name: 'Discordant Jingle',
          cost: 40000,
          maxRank: 1,
          flavor: 'Tuned exclusively to the key of pure nuisance.',
          effect: 'Shakes out 3 wavy musical notes in a staggered chord (60% shot DMG each, DING-DONG!).'
        },
        {
          id: 'cb-liberty-bell',
          tree: 'arsenal',
          weaponId: 'chaos-bell',
          tier: 1,
          code: 'LIB',
          name: 'Cracked Liberty Bell',
          cost: 48000,
          maxRank: 1,
          flavor: 'The crack just adds acoustic character.',
          effect: 'Massive toll with +50% AoE splash radius and +0.4s longer stun (CLANG!).'
        },
        {
          id: 'cb-dinner-bell',
          tree: 'arsenal',
          weaponId: 'chaos-bell',
          tier: 1,
          code: 'DIN',
          name: 'Woodland Dinner Bell',
          cost: 56000,
          maxRank: 1,
          flavor: 'Come and get it! (It is toad drool and mushroom shrapnel.)',
          effect: 'Resonant toll briefly pulls nearby non-boss squirrels 22px toward the impact point, clumping them inside Toad puddles or Toadstool blast zones (DINNER!).'
        },
        {
          id: 'cb-ring-service',
          tree: 'arsenal',
          weaponId: 'chaos-bell',
          tier: 2,
          code: 'SRV',
          name: 'Ring for Service',
          cost: 520000,
          maxRank: 1,
          flavor: 'Ding-ding! Faster birds, people, I am paying you in breadcrumbs!',
          effect: 'Every bell shockwave hypes the nearest placed tower (+25% fire rate for 2.5s, SERVICE!).'
        },
        {
          id: 'cb-migraine',
          tree: 'arsenal',
          weaponId: 'chaos-bell',
          tier: 2,
          code: 'MGR',
          name: 'Migraine Aura',
          cost: 620000,
          maxRank: 1,
          flavor: 'A ringing headache that makes armor feel purely decorative.',
          effect: 'Bell-struck enemies take +25% bonus damage from all towers for 3.5s (MY EARS!).'
        },
        {
          id: 'cb-espresso-chime',
          tree: 'arsenal',
          weaponId: 'chaos-bell',
          tier: 2,
          code: 'LAT',
          name: 'Cafe Counter Bell',
          cost: 720000,
          maxRank: 1,
          flavor: 'Order up! One triple-shot oat-milk smackdown for the front wall.',
          effect: 'Every 3rd bell ring chimes in sync with Badger Baristas, shaving 1.0s off all placed Barista cooldowns and popping a jittery crit spark onto the nearest tower (LATTE RING!).'
        },
        {
          id: 'cb-carillon',
          tree: 'arsenal',
          weaponId: 'chaos-bell',
          tier: 3,
          code: 'TLL',
          name: 'Midnight Carillon',
          cost: 8500000,
          maxRank: 1,
          flavor: 'Ask not for whom the goose tolls. It tolls for thee.',
          effect: 'Capstone: Every 5th ring drops a huge phantom golden bell from the sky onto the densest cluster for 2.2x AoE shot DMG (TOLL!).'
        },
        {
          id: 'cb-cathedral-resonance',
          tree: 'arsenal',
          weaponId: 'chaos-bell',
          tier: 3,
          code: 'RES',
          name: 'Grand Belfry Resonance',
          cost: 10500000,
          maxRank: 1,
          flavor: 'When the bell hits the right harmonic, stunned squirrels become tuning forks.',
          effect: 'Capstone: Every 6th ring unleashes 3 expanding golden shockwave pulses; each Stunned or Frozen enemy hit reverberates a secondary AoE clang for 80% shot DMG (RESONANCE!).'
        }
      ],
      'baguette-launcher': [
        {
          id: 'bl-extra-long',
          tree: 'arsenal',
          weaponId: 'baguette-launcher',
          tier: 1,
          code: 'LNC',
          name: 'Extra-Long Artisan',
          cost: 220000,
          maxRank: 1,
          flavor: 'Four feet of crusty Parisian jousting superiority.',
          effect: 'Turns the baguette into a horizontal jousting lance piercing up to 4 enemies (HON HON!).'
        },
        {
          id: 'bl-crust-frag',
          tree: 'arsenal',
          weaponId: 'baguette-launcher',
          tier: 1,
          code: 'FRG',
          name: 'Crust Fragmentation',
          cost: 260000,
          maxRank: 1,
          flavor: 'Shatters like a croissant dropped on a dark carpet.',
          effect: '+45% blast radius and launches 4 crunchy crust sparks damaging nearby foes (CRACK!).'
        },
        {
          id: 'bl-croissant-curve',
          tree: 'arsenal',
          weaponId: 'baguette-launcher',
          tier: 1,
          code: 'CRS',
          name: 'Boomerang Croissant',
          cost: 300000,
          maxRank: 1,
          flavor: 'Flaky Parisian aerodynamics—goes right over the shields to bonk the lute player.',
          effect: 'Fires a curving golden crescent pastry that arcs over shielded frontliners to strike rear support squirrels (Bards, Drones, Sappers) and loops back (CROISSANT!).'
        },
        {
          id: 'bl-garlic-butter',
          tree: 'arsenal',
          weaponId: 'baguette-launcher',
          tier: 2,
          code: 'GRL',
          name: 'Butter-Greased Barrel',
          cost: 2800000,
          maxRank: 1,
          flavor: 'Smells heavenly, slows rodents ruthlessly.',
          effect: 'Impacts leave a 3.5s sizzling garlic-butter puddle slowing foes 30% (GARLIC!).'
        },
        {
          id: 'bl-heavy-shell',
          tree: 'arsenal',
          weaponId: 'baguette-launcher',
          tier: 2,
          code: 'HVY',
          name: 'Boulangerie Heavy Shell',
          cost: 3300000,
          maxRank: 1,
          flavor: 'Dense enough to dent a medieval siege shield and swat drones out of the sky.',
          effect: 'Massive knockback shove that cracks enemy armor by -25% and knocks flyers straight down to ground level (SOURDOUGH!).'
        },
        {
          id: 'bl-toadstool-stuffing',
          tree: 'arsenal',
          weaponId: 'baguette-launcher',
          tier: 2,
          code: 'TRF',
          name: 'Stuffed Truffle Loaf',
          cost: 3800000,
          maxRank: 1,
          flavor: 'Baked with wild Toadstool spores—one bite and the whole road puffs purple.',
          effect: 'Synergy: Baguette impacts instantly detonate Spore-Primed (Toadstool) foes without consuming their prime and leave a 2.5s crusty spore cloud (TRUFFLE LOAF!).'
        },
        {
          id: 'bl-french-salvo',
          tree: 'arsenal',
          weaponId: 'baguette-launcher',
          tier: 3,
          code: 'SLV',
          name: 'French Artillery Salvo',
          cost: 42000000,
          maxRank: 1,
          flavor: 'Oui, we brought the entire bakery rack.',
          effect: 'Capstone: Every 4th shot arcs 3 staggered baguettes in a carpet-bombing run (VIVE LE PAIN!).'
        },
        {
          id: 'bl-boulangerie-tower',
          tree: 'arsenal',
          weaponId: 'baguette-launcher',
          tier: 3,
          code: 'TWR',
          name: 'Leaning Tower of Bread',
          cost: 52000000,
          maxRank: 1,
          flavor: 'Architecturally questionable, carb-loaded, and completely impassable.',
          effect: 'Capstone: Every 5th shot drops a tall pixel baguette barricade on the road for 3.5s (max 1 active) that stalls non-boss squirrels before exploding outward for 180% shot DMG (LE PAIN WALL!).'
        }
      ],
      'plunger-crossbow': [
        {
          id: 'pc-double-plumber',
          tree: 'arsenal',
          weaponId: 'plunger-crossbow',
          tier: 1,
          code: 'PLP',
          name: 'Double-Barreled Plumber',
          cost: 1200000,
          maxRank: 1,
          flavor: 'Two clogs, one royal waterfowl.',
          effect: 'Fires 2 plungers simultaneously at the two leading threats (PLOP x2!).'
        },
        {
          id: 'pc-drain-clearer',
          tree: 'arsenal',
          weaponId: 'plunger-crossbow',
          tier: 1,
          code: 'DRN',
          name: 'Industrial Drain-Clearer',
          cost: 1500000,
          maxRank: 1,
          flavor: 'Rated for industrial pipes, tin shields, and stubborn boss helmets.',
          effect: 'Ignores 65% armor, strips enemy shields/Bard buffs, and delivers guaranteed Crits against Heavies & Bosses (UNCLOGGED!).'
        },
        {
          id: 'pc-harpoon-plunger',
          tree: 'arsenal',
          weaponId: 'plunger-crossbow',
          tier: 1,
          code: 'HPN',
          name: 'Tethered Plunger Rope',
          cost: 1800000,
          maxRank: 1,
          flavor: 'Get back in line—nobody cuts ahead at the castle gate.',
          effect: 'Shoots a plunger trailed by a stretchy pixel rubber line that yanks the leading non-boss squirrel 38px backward into the pack (YANK!).'
        },
        {
          id: 'pc-blindfolded',
          tree: 'arsenal',
          weaponId: 'plunger-crossbow',
          tier: 2,
          code: 'BLD',
          name: 'Blindfolded Panic',
          cost: 16000000,
          maxRank: 1,
          flavor: 'Hard to besiege a castle with rubber suction on your nose.',
          effect: 'Plungered foes stumble backward briefly and deal -55% Wall DMG while blind (CAN\'T SEE!).'
        },
        {
          id: 'pc-suction-pop',
          tree: 'arsenal',
          weaponId: 'plunger-crossbow',
          tier: 2,
          code: 'POP',
          name: 'Suction Cup Detonation',
          cost: 19000000,
          maxRank: 1,
          flavor: 'The vacuum seal releases with violent comedic timing.',
          effect: 'When a plungered enemy dies, its plunger pops off in a loud AoE blast dealing 120% King shot DMG (THWOP!).'
        },
        {
          id: 'pc-quill-magnet',
          tree: 'arsenal',
          weaponId: 'plunger-crossbow',
          tier: 2,
          code: 'MAG',
          name: 'Red Rubber Bullseye',
          cost: 22000000,
          maxRank: 1,
          flavor: 'Bright red suction cup right on the forehead—impossible for marksmen to miss.',
          effect: 'Synergy: Plungered enemies count as Marked bullseyes—Quill Marksman and Songbird shots striking a plungered foe deal guaranteed Crits and refresh the plunger timer (BULLSEYE!).'
        },
        {
          id: 'pc-toilet-siege',
          tree: 'arsenal',
          weaponId: 'plunger-crossbow',
          tier: 3,
          code: 'FLS',
          name: 'Tactical Toilet Siege',
          cost: 240000000,
          maxRank: 1,
          flavor: '24-karat plumbing equipment for VIP emergencies.',
          effect: 'Capstone: Every 5th shot fires a Giant Golden Plunger pinning its target (1.8s stun / 0.6s boss) & shoving nearby foes back (FLUSHED!).'
        },
        {
          id: 'pc-plumbing-geyser',
          tree: 'arsenal',
          weaponId: 'plunger-crossbow',
          tier: 3,
          code: 'GYS',
          name: 'Backflow Geyser',
          cost: 300000000,
          maxRank: 1,
          flavor: 'Oops, hit the castle main—good thing the Seals love wet squirrels.',
          effect: 'Capstone: Every 5th shot erupts a crisp pixel water geyser beneath the target launching non-bosses skyward (0.9s stun) and soaking nearby foes so Seal Sentry hits automatically flash-freeze them (GEYSER!).'
        }
      ],
      'rubber-duck-trebuchet': [
        {
          id: 'rd-bubble-bath',
          tree: 'arsenal',
          weaponId: 'rubber-duck-trebuchet',
          tier: 1,
          code: 'SUD',
          name: 'Bubble-Bath Barrage',
          cost: 8000000,
          maxRank: 1,
          flavor: 'Scrub-a-dub-dub, three rodents in a tactical tub.',
          effect: 'Impact leaves a foamy blue-white soap zone for 3.5s slowing foes 30% and dealing bubbly DoT (SUDS!).'
        },
        {
          id: 'rd-duckling-cluster',
          tree: 'arsenal',
          weaponId: 'rubber-duck-trebuchet',
          tier: 1,
          code: 'DKL',
          name: 'Duckling Cluster',
          cost: 9500000,
          maxRank: 1,
          flavor: 'Adorable, buoyant, and wildly non-compliant with peace treaties.',
          effect: 'Main duck splits on impact into 3 tiny bouncing yellow ducklings that each pop for 45% AoE shot DMG (PEEP!).'
        },
        {
          id: 'rd-pond-skipper',
          tree: 'arsenal',
          weaponId: 'rubber-duck-trebuchet',
          tier: 1,
          code: 'SKP',
          name: 'Pond-Skipper Duck',
          cost: 11000000,
          maxRank: 1,
          flavor: 'Three crisp skips across the cobblestone—ten out of ten from the castle judges.',
          effect: 'Flatter, faster rubber duck skips 3 times across the lane like a flat stone, splashing soapy AoE rings on every skip (SKIP!).'
        },
        {
          id: 'rd-squeaker-wave',
          tree: 'arsenal',
          weaponId: 'rubber-duck-trebuchet',
          tier: 2,
          code: 'SQK',
          name: 'Squeaker Shockwave',
          cost: 105000000,
          maxRank: 1,
          flavor: 'One resonant rubber squeak ruins every lute solo on the road.',
          effect: 'Confetti blast knocks non-bosses noticeably backward and strips enemy Bard speed buffs (SQUEAK!).'
        },
        {
          id: 'rd-bath-salts',
          tree: 'arsenal',
          weaponId: 'rubber-duck-trebuchet',
          tier: 2,
          code: 'FIZ',
          name: 'Bath-Salt Overcharge',
          cost: 125000000,
          maxRank: 1,
          flavor: 'Eucalyptus-scented chemical warfare at spa temperatures.',
          effect: '+55% splash radius and triggers an instant Glacial Quack / Fizz shockwave against drool-soaked or chilled enemies (FIZZ!).'
        },
        {
          id: 'rd-toad-jacuzzi',
          tree: 'arsenal',
          weaponId: 'rubber-duck-trebuchet',
          tier: 2,
          code: 'JCZ',
          name: 'Swamp Jacuzzi',
          cost: 145000000,
          maxRank: 1,
          flavor: 'Caustic Toad drool plus bath-bomb duck equals five-star boiling spa.',
          effect: 'Synergy: Ducks landing near Caustic Toad drool puddles supercharge them into steaming golden hot-tubs, refreshing puddle duration and pulsing extra steam AoE (JACUZZI!).'
        },
        {
          id: 'rd-mega-duck',
          tree: 'arsenal',
          weaponId: 'rubber-duck-trebuchet',
          tier: 3,
          code: 'QKZ',
          name: 'Release the Mega-Duck',
          cost: 1600000000,
          maxRank: 1,
          flavor: 'History shows again and again how bath time points out the folly of squirrels.',
          effect: 'Capstone: Every 4th lob launches a giant crowned Bathzilla Duck dealing 2.5x AoE shot DMG in a rainbow confetti storm (QUACKZILLA!).'
        },
        {
          id: 'rd-bubble-armada',
          tree: 'arsenal',
          weaponId: 'rubber-duck-trebuchet',
          tier: 3,
          code: 'ARM',
          name: 'Bath-Time Armada',
          cost: 2000000000,
          maxRank: 1,
          flavor: 'Float softly and carry a very loud soap bubble.',
          effect: 'Capstone: Every 5th lob floats 6 giant pastel soap bubbles down the lane (max 6 active) that lift/trap non-boss squirrels for 1.2s before popping in synchronized AoE bursts (BUBBLES!).'
        }
      ],
      'royal-rake': [
        {
          id: 'rr-slapstick',
          tree: 'arsenal',
          weaponId: 'royal-rake',
          tier: 1,
          code: 'WHK',
          name: 'Stepped-On Slapstick',
          cost: 58000000,
          maxRank: 1,
          flavor: 'Classic cartoon physics. Works every single time.',
          effect: 'Rake gains +3 extra bounces and stuns every enemy it smacks in the face for 0.55s (WHACK!).'
        },
        {
          id: 'rr-leaf-cyclone',
          tree: 'arsenal',
          weaponId: 'royal-rake',
          tier: 1,
          code: 'SWS',
          name: 'Leaf-Blower Cyclone',
          cost: 70000000,
          maxRank: 1,
          flavor: 'Sunday morning lawn care at 7:01 AM sharp.',
          effect: 'Every bounce spawns a spinning green grass-and-leaf vortex dealing 65% AoE slash DMG (SWOOSH!).'
        },
        {
          id: 'rr-hedge-trimmer',
          tree: 'arsenal',
          weaponId: 'royal-rake',
          tier: 1,
          code: 'TRM',
          name: 'Groundskeeper\'s Sweep',
          cost: 82000000,
          maxRank: 1,
          flavor: 'Neat edges, zero burrowed rodents, and no party balloons over the lawn.',
          effect: 'Wide low-arc sweep that shreds 30% armor, pops Party Balloons, and drags burrowed squirrels out of the dirt (TRIMMED!).'
        },
        {
          id: 'rr-into-lake',
          tree: 'arsenal',
          weaponId: 'royal-rake',
          tier: 2,
          code: 'LAK',
          name: 'Lake-Bound Drag',
          cost: 750000000,
          maxRank: 1,
          flavor: 'Check item four off the list: drag trespassers into the lake.',
          effect: 'Each hit drags non-boss squirrels noticeably backward away from the wall (INTO THE LAKE!).'
        },
        {
          id: 'rr-garden-sabotage',
          tree: 'arsenal',
          weaponId: 'royal-rake',
          tier: 2,
          code: 'SAB',
          name: 'Garden Sabotage',
          cost: 900000000,
          maxRank: 1,
          flavor: 'Your keys, your sandwich, and your lunch money are now royal property.',
          effect: 'Enemies struck by the rake drop +35% bonus gold on death and take +25% Crit DMG from all towers (STOLEN!).'
        },
        {
          id: 'rr-compost-pile',
          tree: 'arsenal',
          weaponId: 'royal-rake',
          tier: 2,
          code: 'CMP',
          name: 'Compost Synergy',
          cost: 1050000000,
          maxRank: 1,
          flavor: 'Premium royal mulch—Toadstool Bombardiers simply cannot resist it.',
          effect: 'Synergy: Rake hits scatter glowing forest mulch that primes enemies with Spore-Primed and causes nearby Toadstool Bombardiers to launch a free mini-shroom (COMPOST!, 1.5s CD).'
        },
        {
          id: 'rr-task-list',
          tree: 'arsenal',
          weaponId: 'royal-rake',
          tier: 3,
          code: 'TSK',
          name: 'Task List Complete',
          cost: 11000000000,
          maxRank: 1,
          flavor: 'Every box is crossed out in bold goose ink.',
          effect: 'Capstone: Every 5th throw launches 3 chaotic crisscrossed rakes tearing through the swarm (PEACE DENIED!).'
        },
        {
          id: 'rr-lawnmower-stampede',
          tree: 'arsenal',
          weaponId: 'royal-rake',
          tier: 3,
          code: 'LWN',
          name: 'Runaway Lawn-Rake',
          cost: 14000000000,
          maxRank: 1,
          flavor: 'Who took the safety pin off the royal garden tractor?!',
          effect: 'Capstone: Every 5th throw unleashes a spinning green-and-gold garden tornado that rolls straight down the lane dragging non-bosses backward and shredding everything in its path (LAWNMOWER!).'
        }
      ],
      'yeet-a-goose': [
        {
          id: 'yg-v-formation',
          tree: 'arsenal',
          weaponId: 'yeet-a-goose',
          tier: 1,
          code: 'VFM',
          name: 'V-Formation Squadron',
          cost: 320000000,
          maxRank: 1,
          flavor: 'Aerodynamic fury migrating directly through their front line.',
          effect: 'Launches 3 smaller angry geese in a tight flying V (60% shot DMG each, HONK SQUAD!).'
        },
        {
          id: 'yg-heavy-gander',
          tree: 'arsenal',
          weaponId: 'yeet-a-goose',
          tier: 1,
          code: 'GND',
          name: 'Heavyweight Gander',
          cost: 380000000,
          maxRank: 1,
          flavor: 'Twelve pounds of solid muscle, feathers, and zero self-preservation.',
          effect: 'Oversized fearless gander with unlimited lane pierce, double knockback, and armor-crushing impact (-25% armor for 4s, GET OUT!).'
        },
        {
          id: 'yg-hissing-glide',
          tree: 'arsenal',
          weaponId: 'yeet-a-goose',
          tier: 1,
          code: 'HIS',
          name: 'Low-Altitude Hiss',
          cost: 450000000,
          maxRank: 1,
          flavor: 'Neck outstretched, wings flared, pure suburban parking-lot terror.',
          effect: 'Skims ground level spraying angry hiss sparks that terrify non-boss squirrels, forcing them to stumble backward away from the wall for 1.0s (HISS!).'
        },
        {
          id: 'yg-feather-molt',
          tree: 'arsenal',
          weaponId: 'yeet-a-goose',
          tier: 2,
          code: 'MLT',
          name: 'Feather-Storm Molt',
          cost: 4200000000,
          maxRank: 1,
          flavor: 'Good luck climbing a castle wall with pillow stuffing in your eyes.',
          effect: 'Slapped enemies get buried in blinding white feathers (-35% speed and +25% DMG taken from all towers for 3s, MOLT!).'
        },
        {
          id: 'yg-dive-bomb',
          tree: 'arsenal',
          weaponId: 'yeet-a-goose',
          tier: 2,
          code: 'DVB',
          name: 'Biting Dive-Bomb',
          cost: 5000000000,
          maxRank: 1,
          flavor: 'Thought it flew past you? Rookie mistake.',
          effect: 'Each launched goose snaps back at the strongest enemy it pierced for an extra 90% shot DMG beak-bite (CHOMP!).'
        },
        {
          id: 'yg-songbird-escort',
          tree: 'arsenal',
          weaponId: 'yeet-a-goose',
          tier: 2,
          code: 'WNG',
          name: 'Waterfowl Wingmen',
          cost: 5800000000,
          maxRank: 1,
          flavor: 'Air superiority secured by the angriest birds in the park.',
          effect: 'Synergy: Every 2nd launched goose summons 2 swooping Songbird escorts that dive-bomb the lane (65% King shot DMG each) and refresh MARKED! on hit foes (WINGMEN!).'
        },
        {
          id: 'yg-unleashed-flock',
          tree: 'arsenal',
          weaponId: 'yeet-a-goose',
          tier: 3,
          code: 'FLK',
          name: 'Unleashed Flock',
          cost: 65000000000,
          maxRank: 1,
          flavor: 'Someone opened the park gate and forgot to bring bread.',
          effect: 'Capstone: Every 4th cannon shot blasts a chaotic 5-goose stampede across the entire lane (FLOCK OFF!).'
        },
        {
          id: 'yg-goose-nado',
          tree: 'arsenal',
          weaponId: 'yeet-a-goose',
          tier: 3,
          code: 'NDO',
          name: 'Category-5 Goosenado',
          cost: 80000000000,
          maxRank: 1,
          flavor: 'Meteorologists advised taking shelter immediately. Nobody listened.',
          effect: 'Capstone: Every 5th shot whips up a spinning feather-filled pixel vortex mid-lane for 3.0s (max 1 active) that pulls in nearby non-boss squirrels and slaps them repeatedly (GOOSENADO!).'
        }
      ],
      'orbital-toast': [
        {
          id: 'ot-twin-slot',
          tree: 'arsenal',
          weaponId: 'orbital-toast',
          tier: 1,
          code: 'TWN',
          name: 'Twin-Slot Toaster',
          cost: 3200000000,
          maxRank: 1,
          flavor: 'Two slices pop up, two squirrel squads evaporate.',
          effect: 'Calls down 2 simultaneous narrower orbital beams on separate enemy clusters (70% shot DMG each, POP-UP!).'
        },
        {
          id: 'ot-setting-ten',
          tree: 'arsenal',
          weaponId: 'orbital-toast',
          tier: 1,
          code: 'S10',
          name: 'Setting 10: Burnt',
          cost: 3800000000,
          maxRank: 1,
          flavor: 'Who even uses setting ten? The King does.',
          effect: 'Widens the beam by +45% and leaves blazing 4s charred-toast fire patches dealing heavy DoT (BURNT!).'
        },
        {
          id: 'ot-butter-prism',
          tree: 'arsenal',
          weaponId: 'orbital-toast',
          tier: 1,
          code: 'PRS',
          name: 'Refracted Butter Prism',
          cost: 4500000000,
          maxRank: 1,
          flavor: 'A single pat of clarified butter bent into weaponized brunch optics.',
          effect: 'Orbital beam refracts on impact into 3 horizontal golden laser bounces chaining across nearby enemies (PRISM!).'
        },
        {
          id: 'ot-jam-drip',
          tree: 'arsenal',
          weaponId: 'orbital-toast',
          tier: 2,
          code: 'JAM',
          name: 'Jam & Marmalade Drip',
          cost: 42000000000,
          maxRank: 1,
          flavor: 'Sticky artisanal preserves deployed from low Earth orbit.',
          effect: 'Scorched ground coats enemies in sticky berry jam (40% slow + +25% DMG taken from all towers for 3.5s, JAMMED!).'
        },
        {
          id: 'ot-solar-crumb',
          tree: 'arsenal',
          weaponId: 'orbital-toast',
          tier: 2,
          code: 'SLR',
          name: 'Solar Crumb Focusing',
          cost: 50000000000,
          maxRank: 1,
          flavor: 'Concentrated brunch photons calibrated for big armored targets.',
          effect: 'Orbital beam focuses into a blinding armor-piercing shaft (ignores 75% armor, guaranteed Crit vs Heavies & Bosses, EXTRA CRISPY!).'
        },
        {
          id: 'ot-thermal-melt',
          tree: 'arsenal',
          weaponId: 'orbital-toast',
          tier: 2,
          code: 'THW',
          name: 'Flash-Thaw Breakfast',
          cost: 58000000000,
          maxRank: 1,
          flavor: 'Defrost setting engaged at 4,000 Kelvin.',
          effect: 'Synergy: Striking Chilled/Frozen (Seal) or Drool-soaked (Toad) foes triggers a massive TOASTED! steam shockwave chain across nearby debuffed enemies (FLASH-THAW!).'
        },
        {
          id: 'ot-brunch-laser',
          tree: 'arsenal',
          weaponId: 'orbital-toast',
          tier: 3,
          code: 'BRL',
          name: 'Orbital Brunch Strike',
          cost: 650000000000,
          maxRank: 1,
          flavor: 'Bottomless mimosas not included. Scorched earth is.',
          effect: 'Capstone: Every 4th strike sweeps a creeping golden toaster laser horizontally across the road scorching everything in its path (BRUNCH LASER!).'
        },
        {
          id: 'ot-sourdough-supernova',
          tree: 'arsenal',
          weaponId: 'orbital-toast',
          tier: 3,
          code: 'SNV',
          name: 'Sourdough Supernova',
          cost: 800000000000,
          maxRank: 1,
          flavor: 'When the pop-up lever snaps, the whole zip code feels it.',
          effect: 'Capstone: Every 5th strike drops a glowing orbital toaster pod that charges for 0.7s and detonates across the lane (220% shot DMG) while shaving 1.0s off every placed tower\'s cooldown (SUPERNOVA!).'
        }
      ],
      'destiny-cart': [
        {
          id: 'dc-squeaky-drift',
          tree: 'arsenal',
          weaponId: 'destiny-cart',
          tier: 1,
          code: 'DRF',
          name: 'Squeaky Wheel Drift',
          cost: 32000000000,
          maxRank: 1,
          flavor: 'Front-left caster wheel has a mind of its own and zero respect for airspace.',
          effect: 'Cart zig-zags wildly across the lane, hitting flying enemies too and stunning hit foes for 0.6s (SQUEEEAK!).'
        },
        {
          id: 'dc-bulk-payload',
          tree: 'arsenal',
          weaponId: 'destiny-cart',
          tier: 1,
          code: 'BLK',
          name: 'Bulk-Buy Payload',
          cost: 38000000000,
          maxRank: 1,
          flavor: 'Came in for one loaf, left with four hundred pounds of canned beans.',
          effect: 'Cart overflows with giant sourdough & cans—massive bowling knockback and sprays 4 rolling soup cans forward on impact (BULK DEAL!).'
        },
        {
          id: 'dc-express-lane',
          tree: 'arsenal',
          weaponId: 'destiny-cart',
          tier: 1,
          code: 'EXP',
          name: '10-Items-or-Less Express',
          cost: 45000000000,
          maxRank: 1,
          flavor: 'Eleven items? Straight to the bumper rail.',
          effect: 'Launches a lightweight chrome speed-cart that races down the road, bounces off the right screen edge, and bowls backward through the entire wave (EXPRESS!).'
        },
        {
          id: 'dc-aisle-spill',
          tree: 'arsenal',
          weaponId: 'destiny-cart',
          tier: 2,
          code: 'SPL',
          name: 'Aisle-Seven Spill',
          cost: 420000000000,
          maxRank: 1,
          flavor: 'Caution: wet floor, spilled milk, and rolling soup cans.',
          effect: 'Rolling cart leaves a slick trail of spilled groceries behind it slowing the lane 35% for 3.5s (SPILL!).'
        },
        {
          id: 'dc-checkout-tax',
          tree: 'arsenal',
          weaponId: 'destiny-cart',
          tier: 2,
          code: 'TAX',
          name: 'Checkout Lane Tax',
          cost: 500000000000,
          maxRank: 1,
          flavor: 'Unexpected item in the bagging area. Please deposit coins immediately.',
          effect: 'Every enemy bowled over by the cart sprays instant bonus coins on hit (5% of enemy kill bounty, capped safely per enemy, CHA-CHING!).'
        },
        {
          id: 'dc-clearance-sale',
          tree: 'arsenal',
          weaponId: 'destiny-cart',
          tier: 2,
          code: 'CLR',
          name: 'Clearance Aisle Frenzy',
          cost: 580000000000,
          maxRank: 1,
          flavor: '90% off everything and 100% off squirrel dignity.',
          effect: 'Synergy: Every enemy bowled over pops a glowing golden coupon spark granting nearby placed towers +18% fire rate for 2.5s and giving Quill Marksman guaranteed Crits on bowled foes (CLEARANCE!).'
        },
        {
          id: 'dc-parking-corral',
          tree: 'arsenal',
          weaponId: 'destiny-cart',
          tier: 3,
          code: 'CRL',
          name: 'Parking Lot Corral',
          cost: 6500000000000,
          maxRank: 1,
          flavor: 'Nobody returned their carts and now they are everyone\'s problem.',
          effect: 'Capstone: Every 4th launch sends a linked train of 3 golden shopping carts barreling down the road (CLEANUP ON AISLE 1!).'
        },
        {
          id: 'dc-black-friday',
          tree: 'arsenal',
          weaponId: 'destiny-cart',
          tier: 3,
          code: 'BFR',
          name: 'Black Friday Stampede',
          cost: 8000000000000,
          maxRank: 1,
          flavor: 'Doors open at 4 AM. May the best waterfowl survive.',
          effect: 'Capstone: Every 5th launch pops open a glowing pixel store doorway sending 5 crisscrossing mini-carts barreling through the swarm in a confetti & coin storm (BLACK FRIDAY!).'
        }
      ]
    },
    talents: [
      // Tree 2: Songbird Nest (3 x 3 x 2)
      {
        id: 'caffeinated-archers',
        tree: 'archer',
        tier: 1,
        code: 'CAF',
        name: 'Espresso Birdseed',
        cost: 1800,
        maxRank: 1,
        flavor: 'Triple-shot sunflower seeds. Their tiny wings are vibrating at 60Hz.',
        effect: 'Switches to rapid 4-drop burst swoops (+1 drop per 25 Songbird Ranks, cap 7) followed by a short sip pause.',
        baseBurstCount: 4,
        burstGap: 0.10,
        cdMult: 1.55
      },
      {
        id: 'ricochet-feathers',
        tree: 'archer',
        tier: 1,
        code: 'BNC',
        name: 'Bouncing Seeds',
        cost: 2100,
        maxRank: 1,
        flavor: 'Suspiciously springy hazelnuts raided from behind the bakery.',
        effect: 'Drops ricochet to nearby squirrels within 85px (2 bounces + 1 per 25 Ranks, cap 5) for 65% of current shot DMG.',
        range: 85
      },
      {
        id: 'dive-bomber-flock',
        tree: 'archer',
        tier: 1,
        code: 'SKY',
        name: 'Sky-Watchers',
        cost: 2400,
        maxRank: 1,
        flavor: 'Air traffic control, enforced exclusively by territorial robins.',
        effect: 'Prioritizes flying/airborne threats with fast diving strikes that knock flyers downward and apply MARKED! (+25% Crit chance from all towers for 3s).'
      },
      {
        id: 'plunger-arrows',
        tree: 'archer',
        tier: 2,
        code: 'PLG',
        name: 'Tiny Plunger Drops',
        cost: 28000,
        maxRank: 1,
        flavor: 'Hard to besiege a castle after a songbird air-drops a mini plunger on your nose.',
        effect: 'Sticks mini-plungers on hit squirrels, cutting Wall DMG by 35% (scales gently to 55% with Rank) and briefly interrupting them on first hit.',
        redCap: 0.55
      },
      {
        id: 'tax-collection',
        tree: 'archer',
        tier: 2,
        code: 'MGP',
        name: 'Magpie Tax Collectors',
        cost: 33000,
        maxRank: 1,
        flavor: 'Trained exclusively to mug squirrels for shiny loose change.',
        effect: 'Squirrels tagged by Songbirds drop +45% bonus kill gold (+1% per 5 Ranks, cap +85%) and peck loose an instant coin chip on Crits (YOINK!).'
      },
      {
        id: 'synergy-songbird-chill',
        tree: 'archer',
        tier: 2,
        code: 'PKO',
        name: 'Migratory Pecking Order',
        cost: 38000,
        maxRank: 1,
        flavor: 'Nothing unites woodland birds like piling onto a shivering squirrel.',
        effect: 'Hitting a Chilled (Seal) or Acid-Shredded (Badger) enemy summons a twin dive-bombing songbird (70% tower DMG) and refreshes the chill/acid timer (TWEET-COMBO!).'
      },
      {
        id: 'panic-volley',
        tree: 'archer',
        tier: 3,
        code: 'PNC',
        name: 'Angry Flock Swarm',
        cost: 550000,
        maxRank: 1,
        flavor: '"THEY ARE TOO CLOSE! OPEN EVERY BIRDHOUSE DOOR!"',
        effect: 'Capstone: When any enemy gets within 120px of the Wall, unleashes a 6-bird fan barrage (+1 per 25 Ranks, cap 12; 3.5s CD) knocking non-bosses back (FLOCK!).',
        triggerDist: 120
      },
      {
        id: 'symphony-of-feathers',
        tree: 'archer',
        tier: 3,
        code: 'CHR',
        name: 'Dawn Chorus Conductor',
        cost: 650000,
        maxRank: 1,
        flavor: '5:00 AM outside every bedroom window, weaponized for castle defense.',
        effect: 'Capstone: Every 8th attack sends a golden musical wave down the lane dealing 150% tower DMG to all marked/debuffed enemies and shaving 0.6s off nearby placed tower cooldowns (CHORUS!).'
      },
      // Tree 3: Caustic Toad (3 x 3 x 2)
      {
        id: 'chunky-gravy',
        tree: 'tar',
        tier: 1,
        code: 'GVY',
        name: 'Extra Chunky Drool',
        cost: 1800,
        maxRank: 1,
        flavor: 'Allergies plus swamp snacks equals industrial-strength road glue.',
        effect: 'Drool puddles are +35% wider, last +2.5s longer, raise the slow cap to 60%, and coat jumpers/skaters so they cannot hop or kickflip over the puddle.'
      },
      {
        id: 'spite-spikes',
        tree: 'tar',
        tier: 1,
        code: 'SPK',
        name: 'Spiteful Brambles',
        cost: 2100,
        maxRank: 1,
        flavor: 'Nailed prickly swamp thorns to the wall purely out of pettiness.',
        effect: 'Coats the wall in living swamp thorns—melee attackers take thorns DMG scaling off Wall Max HP + highest Toad Rank and get coated in drool (PRICKLY!).',
        baseThorns: 12,
        perWallLevel: 8
      },
      {
        id: 'tongue-snatch',
        tree: 'tar',
        tier: 1,
        code: 'TNG',
        name: 'Sticky Tongue Lash',
        cost: 2400,
        maxRank: 1,
        flavor: '"Get back here, I wasn\'t done drooling on you."',
        effect: 'Every 2nd action snaps out an elastic pixel tongue grabbing the closest non-boss squirrel to the wall and yanking it 35px backward into the nearest drool puddle (YOINK!).'
      },
      {
        id: 'flaming-croutons',
        tree: 'tar',
        tier: 2,
        code: 'CRT',
        name: 'Spicy Acid Reflux',
        cost: 28000,
        maxRank: 1,
        flavor: 'He ate a jalape\u00f1o beetle. Now everybody on the road regrets it.',
        effect: 'Drool puddles bubble with ember-acid (scaling burn DoT off Toad Rank) and detonate in a fiery AoE splash (+45% Toad DMG) when a drool-soaked enemy is hit by The King or a Toadstool Bombardier (SIZZLE!).'
      },
      {
        id: 'duct-tape-masonry',
        tree: 'tar',
        tier: 2,
        code: 'TAP',
        name: 'Swamp-Glue Masonry',
        cost: 33000,
        maxRank: 1,
        flavor: 'If a plank wiggles, slap another glob of rubbery toad mortar on it.',
        effect: 'Grants a 25% chance to bounce off wall hits with a rubbery BOING! (scales up to 40% with highest Toad Rank).'
      },
      {
        id: 'synergy-toad-barista',
        tree: 'tar',
        tier: 2,
        code: 'BOG',
        name: 'Swamp Espresso Bog',
        cost: 38000,
        maxRank: 1,
        flavor: 'Dark roast + swamp gas = OSHA-violating espresso foam.',
        effect: 'Enemies in drool suffer 2x Acid-Shred duration from Badger Baristas; whenever a Barista buffs a Toad, the Toad belches a free bonus puddle onto the densest cluster (BURP!).'
      },
      {
        id: 'boiling-oil-surplus',
        tree: 'tar',
        tier: 3,
        code: 'OIL',
        name: 'Tidal Drool Surge',
        cost: 550000,
        maxRank: 1,
        flavor: 'A polite warning croak, then a massive wall-front splash of swamp regret.',
        effect: 'Capstone: Every 8s when foes crowd within 100px of the wall, blasts a sizzling wall-front wave of swamp acid (scaling off highest Toad Rank + Wall Max HP) scorching and shoving them back (SPLAT!).',
        triggerDist: 100,
        baseDmg: 28,
        perWallLevel: 14,
        perTarLevel: 12,
        knockback: 40
      },
      {
        id: 'ribbit-monsoon',
        tree: 'tar',
        tier: 3,
        code: 'RIB',
        name: 'Amphibian Downpour',
        cost: 650000,
        maxRank: 1,
        flavor: 'Forecast: 100% chance of sticky swamp drizzle.',
        effect: 'Capstone: Every 4th spit splits into 3 raining acid globs blanketing the road in mini-puddles; enemies crossing into a puddle are briefly rooted in sticky muck for 0.8s (RIBBIT!).'
      },
      // Tree 4: Toadstool Bombardier (3 x 3 x 2)
      {
        id: 'extra-gunpowder',
        tree: 'mortar',
        tier: 1,
        code: 'PWD',
        name: 'Overripe Puffballs',
        cost: 1800,
        maxRank: 1,
        flavor: 'Packed way past the safe harvest date. Stand back.',
        effect: 'Explosions leave a 3s drifting purple-green Spore Cloud (+35% radius, capped safely) pulsing AoE spore DMG (scales off Toadstool Rank) and slowing enemy wall-attack speed by 20%.',
        splashSoftCap: 95
      },
      {
        id: 'shrapnel-shells',
        tree: 'mortar',
        tier: 1,
        code: 'SHP',
        name: 'Bouncing Truffle-Balls',
        cost: 2100,
        maxRank: 1,
        flavor: 'Foraged under a full moon. Practically made of oak—and oddly bouncy.',
        effect: 'Heavy oak-hard truffles bounce twice forward along the lane, exploding on each bounce (100% \u2192 70% \u2192 45% tower DMG) and cracking armor by -10% (CLONK!).'
      },
      {
        id: 'mortar-arc-barrage',
        tree: 'mortar',
        tier: 1,
        code: 'LOG',
        name: 'Mushroom Scatter-Log',
        cost: 2400,
        maxRank: 1,
        flavor: 'Why fire one toadstool when three fit comfortably on the same moss log?',
        effect: 'Replaces the single shell with a 3-mushroom horizontal carpet spread (55% tower DMG each) blanketing swarms along the road.'
      },
      {
        id: 'concussive-blast',
        tree: 'mortar',
        tier: 2,
        code: 'CNC',
        name: 'Dizzying Spore Cloud',
        cost: 28000,
        maxRank: 1,
        flavor: 'One big whiff and they forget which castle they were robbing.',
        effect: 'Blasts emit a concussive ring stunning non-bosses for 0.9s (0.3s vs bosses) and stripping enemy Bard speed buffs (BONK!).'
      },
      {
        id: 'rapid-loader',
        tree: 'mortar',
        tier: 2,
        code: 'RLD',
        name: 'Mycelium Chain-Fuse',
        cost: 33000,
        maxRank: 1,
        flavor: 'Wood-wide web? More like wood-wide fuse.',
        effect: 'Hit enemies become Spore-Primed for 4s; when a primed enemy dies from any tower, it explodes for 65% of the Toadstool\'s shot DMG in a chain reaction (POP!).'
      },
      {
        id: 'synergy-mortar-frost',
        tree: 'mortar',
        tier: 2,
        code: 'THM',
        name: 'Thermal Shock Truffles',
        cost: 38000,
        maxRank: 1,
        flavor: 'Hot fungal steam meets Seal frostbite. Physics does the rest.',
        effect: 'Blasting a Chilled or Frozen (Seal) enemy triggers a steam-shatter burst dealing +60% Toadstool DMG in a wide ring and flinging icy shrapnel backward (SHATTER-BOOM!).',
        ringRadius: 58,
        knockback: 14,
        kbCd: 1.5
      },
      {
        id: 'cluster-bombard',
        tree: 'mortar',
        tier: 3,
        code: 'CLB',
        name: 'Truffle Cluster Burst',
        cost: 550000,
        maxRank: 1,
        flavor: 'Because one giant exploding mushroom per log is frankly stingy.',
        effect: 'Capstone: Main blasts burst into 4 bouncing mini-shrooms (+1 per 25 Ranks, cap 8) each dealing 52% tower DMG (SPORE!).',
        bombletSplashMult: 0.55
      },
      {
        id: 'fairy-ring-artillery',
        tree: 'mortar',
        tier: 3,
        code: 'FRY',
        name: 'The Fairy Ring',
        cost: 650000,
        maxRank: 1,
        flavor: 'Step inside the glowing toadstool circle at your own explosive peril.',
        effect: 'Capstone: Every 5th lob plants a glowing pixel mushroom ring on the road for 5s (max 2 active); whenever any projectile from another tower passes over it, pops a bonus mini-spore shell (40% Toadstool DMG) at the closest squirrel (FAIRY RING!).'
      },
      // Tree 5: Seal Sentry (3 x 3 x 2)
      {
        id: 'deep-chill',
        tree: 'frost',
        tier: 1,
        code: 'SBL',
        name: 'Rolling Snowboulder',
        cost: 1800,
        maxRank: 1,
        flavor: 'Starts as a polite snowball. Ends as a squirrel bowling league.',
        effect: 'Replaces snowballs with a ground-rolling snowboulder (pierces up to 4 squirrels, grows as it rolls, extends chill +1.2s, slows up to 40%).',
        bonusDur: 1.2,
        slowCap: 0.40
      },
      {
        id: 'cryo-brittle',
        tree: 'frost',
        tier: 1,
        code: 'BRT',
        name: 'Shatter-Marked Ice',
        cost: 2100,
        maxRank: 1,
        flavor: 'Chilled armor cracks like cheap lawn furniture.',
        effect: 'Chilled enemies become Brittle—taking +35% bonus DMG from Toadstool Bombardiers and Quill Marksmen, and cracking armor by -15% while chilled (CRACK!).'
      },
      {
        id: 'icicle-hail',
        tree: 'frost',
        tier: 1,
        code: 'HAL',
        name: 'Sleety Hailstorm',
        cost: 2400,
        maxRank: 1,
        flavor: 'Forecast: three sharp icicles aimed directly at balloons.',
        effect: 'Fires a high-arcing burst of 3 freezing icicles (55% tower DMG each) hitting ground and air—instantly popping Party Balloons and knocking flyers down (HAIL!).'
      },
      {
        id: 'frostbite-bite',
        tree: 'frost',
        tier: 2,
        code: 'FRB',
        name: 'Permafrost Crust',
        cost: 28000,
        maxRank: 1,
        flavor: 'Should have worn mittens—especially in the toad swamp.',
        effect: 'Chilled enemies take frostbite DoT (scaling off Seal Rank DMG, ignoring 50% armor) that ticks 2x faster while standing in Caustic Toad drool (FREEZER BURN!).',
        armorPierce: 0.50
      },
      {
        id: 'flash-freeze',
        tree: 'frost',
        tier: 2,
        code: 'FFZ',
        name: 'Brain Freeze',
        cost: 33000,
        maxRank: 1,
        flavor: 'One rapid snowball straight to the forehead.',
        effect: 'Every 3rd Seal hit reliably flash-freezes non-bosses solid for 1.1s (0.35s vs bosses), turning frozen squirrels into icy obstacles that slow passersby (FROZEN!).'
      },
      {
        id: 'synergy-seal-songbird',
        tree: 'frost',
        tier: 2,
        code: 'TWD',
        name: 'Arctic Tailwind',
        cost: 38000,
        maxRank: 1,
        flavor: 'Feather-drafts plus frostbite equals instant sub-zero gusts.',
        effect: 'Whenever a Songbird or Quill Marksman projectile hits a chilled enemy, kicks up a freezing windburst (+25% bonus ice AoE splash scaling off Seal Rank) spreading chill nearby (CHILL WIND!).'
      },
      {
        id: 'shatter-storm',
        tree: 'frost',
        tier: 3,
        code: 'SHZ',
        name: 'Belly-Slide Blizzard',
        cost: 550000,
        maxRank: 1,
        flavor: 'When a frozen squirrel pops, everybody gets a snowy souvenir.',
        effect: 'Capstone: Chilled/frozen enemies killed by any source burst into 5 razor ice shards (+1 per 25 Seal Ranks, cap 10) dealing 55% Seal DMG and briefly chilling hit foes (1s, SHATTER!).',
        chillSlow: 0.25,
        chillDur: 1.0
      },
      {
        id: 'glacier-barricade',
        tree: 'frost',
        tier: 3,
        code: 'IGL',
        name: 'Emergency Igloo Wall',
        cost: 650000,
        maxRank: 1,
        flavor: 'Cozy real estate, terrible traffic hazard for invading rodents.',
        effect: 'Capstone: Every 14s in combat, slides a pixel Igloo Block onto mid-lane for 4.5s (max 1 per Seal) stalling non-boss squirrels and detonating in a 180% Seal DMG freezing nova on melt (IGLOO!).'
      },
      // Tree 6: Badger Barista (3 x 3 x 2)
      {
        id: 'double-corked',
        tree: 'alchemist',
        tier: 1,
        code: 'CRK',
        name: 'Extra-Large Thermos',
        cost: 1800,
        maxRank: 1,
        flavor: 'Twice the caffeine, zero decaf in the entire forest.',
        effect: 'Brew splashes leave a steaming 3.5s coffee puddle applying Acid-Shred to passing squirrels and extending all Barista haste buffs by +2s.'
      },
      {
        id: 'corrosive-mix',
        tree: 'alchemist',
        tier: 1,
        code: 'COR',
        name: 'Latte Art Acid-Splash',
        cost: 2100,
        maxRank: 1,
        flavor: 'A delicate swan foam pour that dissolves chainmail on contact.',
        effect: 'Dark-roast shots burst in a foaming splash hitting up to 4 enemies, deepening armor shred cap to -65% and stripping enemy Bard/shield buffs (SCALDED!).'
      },
      {
        id: 'iced-coffee-tonic',
        tree: 'alchemist',
        tier: 1,
        code: 'ICD',
        name: 'Iced Espresso Shot',
        cost: 2400,
        maxRank: 1,
        flavor: 'Over ice, oat milk optional, frostbite combos mandatory.',
        effect: 'Serves chilled cold-brew cups applying both a 20% chill slow (2.5s—triggering Seal brittle/shatter combos!) and Acid-Shred simultaneously (ICED!).'
      },
      {
        id: 'liquid-courage',
        tree: 'alchemist',
        tier: 2,
        code: 'CRG',
        name: 'Jittery Crit-Shots',
        cost: 28000,
        maxRank: 1,
        flavor: 'Tastes like burnt hazelnut and reckless optimism.',
        effect: 'Towers buffed by Barista espresso gain +25% Crit Chance (1.8x Crit DMG) and fire jittery golden sparks applying bonus armor-shred ticks (JITTERY!).'
      },
      {
        id: 'splash-brew',
        tree: 'alchemist',
        tier: 2,
        code: 'SPB',
        name: 'Round for the Table',
        cost: 33000,
        maxRank: 1,
        flavor: 'Free refills are a feature, not a health-code violation.',
        effect: 'Haste Elixir arcs to the 3 nearest towers (expanding to all 11 slots once the Barista hits Rank 50!) instead of just 1 (REFILL!).'
      },
      {
        id: 'synergy-barista-king',
        tree: 'alchemist',
        tier: 2,
        code: 'CDO',
        name: 'Royal Cortado Delivery',
        cost: 38000,
        maxRank: 1,
        flavor: 'Express balcony service for His Majesty—extra foam, zero mercy.',
        effect: 'Every 3rd Barista brew tosses a steaming espresso cup up to The King\'s balcony, granting +35% King attack speed for 4s and a guaranteed Crit on his next shot (CAFFEINATED!).'
      },
      {
        id: 'philosophers-keg',
        tree: 'alchemist',
        tier: 3,
        code: 'KEG',
        name: 'Bottomless Cold-Brew Keg',
        cost: 550000,
        maxRank: 1,
        flavor: 'Two taps, zero sleep, maximum woodland productivity.',
        effect: 'Capstone: Every 2nd action (every action at Rank 50+) fires both an Acid Roast Splash and a Haste Elixir simultaneously regardless of Path A/B choice (DOUBLE TAP!).',
        fallbackHasteDur: 3.5
      },
      {
        id: 'espresso-overdrive',
        tree: 'alchemist',
        tier: 3,
        code: 'HPY',
        name: 'Rush-Hour Frenzy',
        cost: 650000,
        maxRank: 1,
        flavor: 'Ding-ding! Half-price shots and double-speed mayhem.',
        effect: 'Capstone: Every 6th Crit by any Barista-buffed tower (or Heavy/Boss kill while buffed) rings the cafe bell for a 3.5s courtyard Happy Hour (+30% fire rate & +25% kill gold, 8s CD, HAPPY HOUR!).'
      },
      // Tree 7: Quill Marksman (3 x 3 x 2)
      {
        id: 'barbed-tips',
        tree: 'ballista',
        tier: 1,
        code: 'BRB',
        name: 'Barbed Bleed Quills',
        cost: 1800,
        maxRank: 1,
        flavor: 'Freshly shed, deeply petty, and terrible for cardio.',
        effect: 'Quills lodge in squirrels causing bleeding DoT (45% Marksman shot DMG/s for 3s, ignoring armor) dealing 1.5x ticks to fast-moving enemies (BLEED!).'
      },
      {
        id: 'quick-crank',
        tree: 'ballista',
        tier: 1,
        code: 'FAN',
        name: 'Fan-of-Quills Volley',
        cost: 2100,
        maxRank: 1,
        flavor: 'Why aim at one squirrel when three are standing politely in a row?',
        effect: 'Fires a tight 3-quill horizontal fan (55% tower DMG each) instead of a single needle, slicing across swarms and flyers (FAN!).'
      },
      {
        id: 'harpooning-tether',
        tree: 'ballista',
        tier: 1,
        code: 'PIN',
        name: 'Tethered Pin-Quill',
        cost: 2400,
        maxRank: 1,
        flavor: 'Forest vine rope: now with mandatory group bonding.',
        effect: 'Piercing quills string hit squirrels together with a pixel vine line, yanking the leading squirrel backward toward the rear pierced foe and briefly slowing the bunch (PINNED!).'
      },
      {
        id: 'piercing-momentum',
        tree: 'ballista',
        tier: 2,
        code: 'SKW',
        name: 'Combo Kebabs',
        cost: 28000,
        maxRank: 1,
        flavor: 'Each squirrel simply polishes the quill for the next one.',
        effect: 'Each enemy pierced boosts the quill\'s remaining DMG by +35% (+5% per 25 Marksman Ranks) with a gleaming skewer trail (KEBAB!).'
      },
      {
        id: 'heavy-bolts',
        tree: 'ballista',
        tier: 2,
        code: 'RBN',
        name: 'Ricochet Wall-Quills',
        cost: 33000,
        maxRank: 1,
        flavor: 'Spring-loaded quills that double-check their work on the way back.',
        effect: 'Adds +2 pierce and heavy knockback; once a quill finishes piercing or hits a Heavy/Boss, it rebounds backward once to strike squirrels from behind (REBOUND!).'
      },
      {
        id: 'synergy-marksman-debuff',
        tree: 'ballista',
        tier: 2,
        code: 'SCP',
        name: 'Spotter\'s Scope',
        cost: 38000,
        maxRank: 1,
        flavor: 'If a squirrel is already soggy, frosty, and grumpy, it\'s practically glowing.',
        effect: 'Quills deal guaranteed Crits and ignore 60% armor against any enemy afflicted by 2+ status effects (Drool, Chill, Acid, Plunger, Marked, Spore-Primed, etc.) (BULLSEYE!).'
      },
      {
        id: 'siege-skewer',
        tree: 'ballista',
        tier: 3,
        code: 'SKR',
        name: 'Golden Rail-Quill',
        cost: 550000,
        maxRank: 1,
        flavor: 'Lines up the whole squirrel wave like a royal snack skewer.',
        effect: 'Capstone: Every 3rd shot fires a blinding golden rail-quill piercing the entire lane (pierce 99, speed 700) for 2.5x current Marksman shot DMG (RAIL-QUILL!).',
        pierce: 99,
        speed: 700
      },
      {
        id: 'quill-storm-execute',
        tree: 'ballista',
        tier: 3,
        code: 'EXE',
        name: 'Crowned Executioner',
        cost: 650000,
        maxRank: 1,
        flavor: 'One dramatic final quill, six gratuitous souvenir mini-quills.',
        effect: 'Capstone: Enemies below 20% HP (10% for Bosses) struck by a Marksman quill are instantly executed in a radial burst of 6 mini-quills (60% tower DMG each) (SNIPED!).'
      }
    ],
    treasury: [
      {
        id: 'velvet-carpet',
        name: 'Red Carpet Road',
        cost: 500,
        flavor: 'If they must trespass, they can at least look classy.',
        effect: 'Visual only: Rolls a plush crimson carpet with tiny gold tassels down the dirt lane.'
      },
      {
        id: 'gold-moat',
        name: 'Solid Gold Moat',
        cost: 5000,
        flavor: 'Terrible for swimming, phenomenal for property value.',
        effect: 'Visual only: Caustic Toad puddles and cauldrons gleam like molten gold.'
      },
      {
        id: 'tiny-pigeons',
        name: 'Paid Paparazzi Pigeons',
        cost: 12000,
        flavor: 'Strictly contractually obligated to shoot my good side.',
        effect: 'Visual only: Tiny pixel pigeons perch along the grass and parapet snapping periodic camera flashes (CLICK!).',
        flashCd: 7.5
      },
      {
        id: 'hired-hypeman',
        name: 'Hired Hypeman',
        cost: 25000,
        flavor: 'A tiny pixel trumpeter on retainer to announce every pebble.',
        effect: 'Visual only: Every 18s blows a silent visual fanfare with floating gold music notes (TOOT!).',
        cooldown: 18.0,
        duration: 5.0
      },
      {
        id: 'diamond-pebbles',
        name: 'Diamond Pebbles',
        cost: 75000,
        flavor: 'Ethically sourced from the royal chandelier.',
        effect: 'Visual only: Main projectiles sparkle cyan & gold with tiny glint particles.'
      },
      {
        id: 'disco-moon',
        name: 'Disco Ball Moon',
        cost: 250000,
        flavor: 'The night sky needed more groove and fewer craters.',
        effect: 'Visual only: Replaces the crescent moon with a slowly rotating pixel disco ball casting faint twinkling dots.'
      },
      {
        id: 'second-crown',
        name: 'The Second Crown',
        cost: 1000000,
        flavor: "One crown says 'monarch.' Two crowns say 'unstoppable.'",
        effect: "Visual only: Stacks a tiny extra golden crown atop The King's headwear (stacks cleanly with Prestige crowns!)."
      },
      {
        id: 'golden-rain',
        name: 'Golden Confetti Weather',
        cost: 10000000,
        flavor: 'Forecast calls for 100% chance of gratuitous celebration.',
        effect: 'Visual only: Permanently drifts glittering gold & pastel pixel confetti across the twilight sky.'
      },
      {
        id: 'buy-enemy-army',
        name: 'Buy the Enemy Army',
        cost: 100000000,
        flavor: 'Why defeat them when you can acquire them in a hostile takeover?',
        effect: 'Visual only: Stamps a gold royal badge on every enemy, trims the Keep in gold, & unlocks smug payroll quips.'
      },
      {
        id: 'laser-lawn',
        name: 'LED Gaming Fence',
        cost: 2500000000,
        monument: true,
        flavor: 'Now with 16.7 million completely unnecessary colors.',
        effect: 'Visual only: Traces the Keep and front wall outline with a slow-cycling twilight RGB pixel strip.'
      },
      {
        id: 'floating-yacht',
        name: 'Sky Yacht Parked Overhead',
        cost: 100000000000,
        monument: true,
        flavor: 'Valet parking for a golden blimp is surprisingly pricey.',
        effect: 'Visual only: Parks a ridiculously tiny golden luxury sky yacht hovering slowly behind the twilight clouds.'
      },
      {
        id: 'solid-gold-sky',
        name: 'Gilded Constellation',
        cost: 10000000000000,
        monument: true,
        flavor: 'Bribed the astronomers to redraw the entire night sky.',
        effect: 'Visual only: Connects stars in the twilight sky into a giant faintly glowing pixel outline of a goose.'
      }
    ]
  });

  var SLOT_ORDER = ['head', 'outfit', 'face', 'prop'];
  var SLOT_LABELS = { head: 'Headwear', outfit: 'Neck & Outfit', face: 'Beak & Face', prop: 'Wing Props' };
  var TOWER_TYPE_ORDER = ['archer', 'tar', 'mortar', 'frost', 'alchemist', 'ballista'];
  var TARGET_MODES = ['first', 'strong', 'close', 'last'];
  var TARGET_MODE_LABELS = { first: 'First', strong: 'Strong', close: 'Close', last: 'Last' };

  var TOWER_SPRITE_SOURCES = {
    alchemist: {
      1: './assets/towers/badger_barista/badger-tier-1.png',
      2: './assets/towers/badger_barista/badger-tier-2.png',
      3: './assets/towers/badger_barista/badger-tier-3.png',
      4: './assets/towers/badger_barista/badger-tier-4.png'
    },
    archer: {
      1: './assets/towers/songbird_perch/songbird_all_tiers.png',
      2: './assets/towers/songbird_perch/songbird_all_tiers.png',
      3: './assets/towers/songbird_perch/songbird_all_tiers.png',
      4: './assets/towers/songbird_perch/songbird_all_tiers.png'
    },
    ballista: {
      1: './assets/towers/porcupine/porcupine_all_tiers.png',
      2: './assets/towers/porcupine/porcupine_all_tiers.png',
      3: './assets/towers/porcupine/porcupine_all_tiers.png',
      4: './assets/towers/porcupine/porcupine_all_tiers.png'
    },
    frost: {
      1: './assets/towers/seal_sentry/snow_seal_lv1.png',
      2: './assets/towers/seal_sentry/snow_seal_lv2.png',
      3: './assets/towers/seal_sentry/snow_seal_lv3.png',
      4: './assets/towers/seal_sentry/snow_seal_lv4.png'
    },
    mortar: {
      1: './assets/towers/toadstool_bombardier/mushroom_deer_lv1.png',
      2: './assets/towers/toadstool_bombardier/mushroom_deer_lv2.png',
      3: './assets/towers/toadstool_bombardier/mushroom_deer_lv3.png',
      4: './assets/towers/toadstool_bombardier/mushroom_deer_lv4.png'
    },
    tar: {
      1: './assets/towers/caustic_toad/caustic_toad_lv1.png',
      2: './assets/towers/caustic_toad/caustic_toad_lv2.png',
      3: './assets/towers/caustic_toad/caustic_toad_lv3.png',
      4: './assets/towers/caustic_toad/caustic_toad_lv4.png'
    }
  };
  // Live left-side Keep (wallLevel 0..4) renders from the 4x1 horizontal sprite sheet ./assets/keep/keep.png
  // (procedural rendering remains strictly as a silent fallback if the PNG fails to load).
  var WORLD_SPRITE_SOURCES = {
    king: {
      base: './assets/king/base.png'
    },
    keep: {
      sheet: './assets/keep/keep.png'
    },
    weapons: {
      icons: './assets/weapons/weapons_all_tiers.png',
      projectiles: './assets/weapons/projectile_all_tiers.png'
    }
  };
  var KEEP_SPRITE_META = {
    cols: 4,
    rows: 1,
    // Horizontal pixel-buffer offset so the keep's left wall border & left balcony edge bleed
    // seamlessly off the left edge of pxCanvas while keeping the right-side 3/4 doorway on the road.
    drawOffsetX: -18,
    // Verified fallback non-transparent crop bounds per column (448x128 sharpened 1:1 sheet, fw=112, fh=128)
    // used only if canvas getImageData is unavailable; live bounds are computed dynamically on load.
    fallbackBounds: [
      { x: 4, y: 14, w: 104, h: 110 },
      { x: 4, y: 10, w: 104, h: 114 },
      { x: 4, y: 7, w: 104, h: 117 },
      { x: 3, y: 5, w: 106, h: 119 }
    ]
  };
  // Per-column (0..3) native pixel-buffer layout, balcony anchors & foreground rail overlays for ./assets/keep/keep.png.
  // wallLevel 0 -> col 0, wallLevel 1 -> col 1, wallLevel 2 -> col 2, wallLevel 3 & 4 -> col 3.
  // All coordinates are native pxCanvas integers; Keep draws at dx = KEEP_SPRITE_META.drawOffsetX (-18) so its
  // left wall border runs off-screen left while its slanted 3/4 doorway aligns with the dirt road (y = 156..178,
  // centerline BUF_GY = 166). frontRailRects are cropped from the active keep frame (relative to trimmed top-left)
  // and drawn in drawKeepFrontArch() over The King's lower legs/feet so he stands cleanly inside each balcony.
  var KEEP_BALCONY_ANCHORS = {
    0: {
      dw: 104,
      dh: 110,
      groundBottomY: 182,
      balX: 16,
      balY: 93,
      balWidth: 34,
      frontRailRects: [
        { x: 11, y: 17, w: 38, h: 5 },
        { x: 43, y: 14, w: 6, h: 12 }
      ],
      gateX: 66,
      gateTopY: 126,
      turretTopY: 72,
      leftWallTopY: 128,
      leftWallColor: '#7b5b3e',
      leftWallLit: '#a67f5a',
      leftWallTrim: '#4e3929'
    },
    1: {
      dw: 104,
      dh: 114,
      groundBottomY: 182,
      balX: 13,
      balY: 88,
      balWidth: 34,
      frontRailRects: [
        { x: 11, y: 14, w: 37, h: 15 }
      ],
      gateX: 66,
      gateTopY: 124,
      turretTopY: 68,
      leftWallTopY: 122,
      leftWallColor: '#6b4c33',
      leftWallLit: '#8f6845',
      leftWallTrim: '#3f2c1e'
    },
    2: {
      dw: 104,
      dh: 117,
      groundBottomY: 182,
      balX: 16,
      balY: 83,
      balWidth: 36,
      frontRailRects: [
        { x: 10, y: 13, w: 40, h: 13 }
      ],
      gateX: 66,
      gateTopY: 122,
      turretTopY: 65,
      leftWallTopY: 120,
      leftWallColor: '#606d7d',
      leftWallLit: '#93a2b3',
      leftWallTrim: '#353e4c'
    },
    3: {
      dw: 106,
      dh: 119,
      groundBottomY: 182,
      balX: 16,
      balY: 81,
      balWidth: 36,
      frontRailRects: [
        { x: 10, y: 13, w: 40, h: 13 }
      ],
      gateX: 68,
      gateTopY: 119,
      turretTopY: 63,
      leftWallTopY: 118,
      leftWallColor: '#566375',
      leftWallLit: '#f5c94c',
      leftWallTrim: '#2f3847'
    }
  };
  // Per-column (0..3) animated torch/brazier flame anchors for ./assets/keep/keep.png.
  // Coordinates (tx, ty) are relative to each column's trimmed non-transparent bounding box (1:1 native px).
  // mask patches clear only static painted flame pixels onto a cached column canvas (leaving sconces/cups intact).
  var KEEP_FLAME_ANCHORS = {
    0: [],
    1: [
      {
        tx: 65,
        ty: 90,
        phase: 0.4,
        rx: 11,
        ry: 7,
        mask: [
          { tx: 63, ty: 85, w: 4, h: 5, fill: '#5e382c' }
        ]
      },
      {
        tx: 101,
        ty: 70,
        phase: 2.1,
        rx: 11,
        ry: 7,
        mask: [
          { tx: 99, ty: 64, w: 2, h: 6, fill: '#55342a' },
          { tx: 101, ty: 64, w: 1, h: 6, fill: '#14161f' },
          { tx: 102, ty: 64, w: 2, h: 6, fill: null }
        ]
      }
    ],
    2: [],
    3: [
      {
        tx: 66,
        ty: 93,
        phase: 1.2,
        rx: 12,
        ry: 7,
        mask: [
          { tx: 65, ty: 87, w: 4, h: 6, fill: '#70757d' }
        ]
      },
      {
        tx: 100,
        ty: 73,
        phase: 3.0,
        rx: 12,
        ry: 7,
        mask: [
          { tx: 98, ty: 68, w: 3, h: 5, fill: '#70757d' },
          { tx: 101, ty: 68, w: 1, h: 5, fill: '#14161f' },
          { tx: 102, ty: 68, w: 1, h: 5, fill: null }
        ]
      }
    ]
  };
  // Per-column (0..3) waving royal banner anchors for ./assets/keep/keep.png (Tier 4 blue banners).
  // Static banner pixels are masked on the cached column canvas and redrawn from the source sheet in 3 crisp
  // horizontal slices shifting +/-1px on a slow staggered sine cycle.
  var KEEP_BANNER_ANCHORS = {
    0: [],
    1: [],
    2: [],
    3: [
      {
        tx: 52,
        ty: 35,
        w: 5,
        h: 12,
        phase: 0.0,
        mask: [
          { tx: 53, ty: 35, w: 4, h: 11, fill: '#262534' }
        ],
        slices: [
          { sy: 0, sh: 4, amp: 0, lag: 0.0 },
          { sy: 4, sh: 4, amp: 1, lag: 0.0 },
          { sy: 8, sh: 4, amp: 1, lag: 1.1 }
        ]
      },
      {
        tx: 68,
        ty: 25,
        w: 5,
        h: 12,
        phase: 1.7,
        mask: [
          { tx: 69, ty: 25, w: 4, h: 11, fill: '#4c4f5c' },
          { tx: 69, ty: 36, w: 4, h: 1, fill: '#1c1928' }
        ],
        slices: [
          { sy: 0, sh: 4, amp: 0, lag: 0.0 },
          { sy: 4, sh: 4, amp: 1, lag: 0.0 },
          { sy: 8, sh: 4, amp: 1, lag: 1.1 }
        ]
      }
    ]
  };
  // Per-column (0..3) unobstructed flat wall strips for the physical Royal Trophy plaques (up to 12 plaques,
  // 3x3 each, native pxCanvas buffer coordinates) clearing windows, sills, arches, gold trim, and left crop.
  var KEEP_TROPHY_ANCHORS = {
    0: {
      rows: [
        { x: 5, y: 154, cols: 6, stepX: 6 },
        { x: 5, y: 162, cols: 6, stepX: 6 }
      ]
    },
    1: {
      rows: [
        { x: 4, y: 128, cols: 6, stepX: 6 },
        { x: 4, y: 141, cols: 6, stepX: 6 }
      ]
    },
    2: {
      rows: [
        { x: 3, y: 165, cols: 6, stepX: 5 },
        { x: 3, y: 172, cols: 6, stepX: 5 }
      ]
    },
    3: {
      rows: [
        { x: 3, y: 145, cols: 6, stepX: 5 },
        { x: 3, y: 173, cols: 6, stepX: 5 }
      ]
    }
  };
  // Per-column (0..3) architecturally mounted RGB Gaming Rig anchors for Treasury: LED Gaming Fence (`laser-lawn`).
  // All coordinates are native pxCanvas integers matching ./assets/keep/keep.png (drawOffsetX = -18, groundBottomY = 182).
  // Strips tuck cleanly under/along real horizontal parapet lips & front balcony ledges with slate mounting brackets,
  // staying strictly clear of KEEP_TROPHY_ANCHORS, KEEP_GILD_ANCHORS, gold-moat, and all 11 tower '+' pads.
  var KEEP_LED_RIG = {
    0: {
      strips: [
        { x: 4, y: 146, len: 38, rimAbove: false, rimBelow: true, phase: 0.0 },
        { x: 54, y: 108, len: 26, rimAbove: false, rimBelow: true, phase: 1.2 }
      ],
      flankFenceY: 151
    },
    1: {
      strips: [
        { x: 4, y: 133, len: 31, rimAbove: false, rimBelow: true, phase: 0.0 },
        { x: 54, y: 105, len: 26, rimAbove: false, rimBelow: true, phase: 1.2 }
      ],
      flankFenceY: 151
    },
    2: {
      strips: [
        { x: 4, y: 138, len: 37, rimAbove: false, rimBelow: true, phase: 0.0 },
        { x: 54, y: 103, len: 28, rimAbove: false, rimBelow: true, phase: 1.2 }
      ],
      flankFenceY: 151
    },
    3: {
      strips: [
        { x: 4, y: 130, len: 37, rimAbove: false, rimBelow: true, phase: 0.0 },
        { x: 59, y: 102, len: 24, rimAbove: false, rimBelow: true, phase: 1.2 }
      ],
      flankFenceY: 151
    }
  };
  // Per-column (0..3) royal gilding, 11x12 heraldic shield & swallowtail flagpole anchors for Treasury:
  // Buy the Enemy Army (`buy-enemy-army`), tailored to Tier 1-4 architecture in ./assets/keep/keep.png.
  var KEEP_GILD_ANCHORS = {
    0: {
      parapetCaps: [
        { x: 53, y: 105, w: 28 },
        { x: 2, y: 143, w: 41 }
      ],
      pillar: { x: 44, yTop: 146, yBot: 177 },
      gussets: [
        { x: 2, y: 175, dir: 1 },
        { x: 40, y: 175, dir: -1 }
      ],
      doorTrim: { x: 64, yTop: 155, h: 12 },
      shield: { x: 16, y: 128 },
      pennants: [
        { x: 47, y: 58, poleH: 15 },
        { x: 81, y: 89, poleH: 16 }
      ],
      glints: [
        { x: 21, y: 132 },
        { x: 77, y: 105 }
      ]
    },
    1: {
      parapetCaps: [
        { x: 53, y: 102, w: 28 },
        { x: 2, y: 126, w: 34 }
      ],
      pillar: { x: 37, yTop: 134, yBot: 177 },
      gussets: [
        { x: 2, y: 175, dir: 1 },
        { x: 33, y: 175, dir: -1 }
      ],
      doorTrim: { x: 63, yTop: 152, h: 13 },
      shield: { x: 15, y: 151 },
      pennants: [
        { x: 47, y: 54, poleH: 15 },
        { x: 81, y: 86, poleH: 16 }
      ],
      glints: [
        { x: 20, y: 155 },
        { x: 76, y: 102 }
      ]
    },
    2: {
      parapetCaps: [
        { x: 53, y: 98, w: 30 },
        { x: 2, y: 135, w: 41 }
      ],
      pillar: { x: 44, yTop: 139, yBot: 177 },
      gussets: [
        { x: 2, y: 175, dir: 1 },
        { x: 40, y: 175, dir: -1 }
      ],
      doorTrim: { x: 63, yTop: 147, h: 16 },
      shield: { x: 15, y: 146 },
      pennants: [
        { x: 48, y: 51, poleH: 15 },
        { x: 82, y: 83, poleH: 16 }
      ],
      glints: [
        { x: 20, y: 150 },
        { x: 78, y: 98 }
      ]
    },
    3: {
      parapetCaps: [
        { x: 58, y: 97, w: 26 },
        { x: 2, y: 126, w: 41 }
      ],
      pillar: { x: 44, yTop: 132, yBot: 177 },
      gussets: [
        { x: 2, y: 175, dir: 1 },
        { x: 40, y: 175, dir: -1 }
      ],
      doorTrim: { x: 64, yTop: 145, h: 16 },
      shield: { x: 15, y: 153 },
      pennants: [
        { x: 48, y: 49, poleH: 15 },
        { x: 83, y: 82, poleH: 16 }
      ],
      glints: [
        { x: 20, y: 157 },
        { x: 79, y: 97 }
      ]
    }
  };
  var ENEMY_SPRITE_SOURCES = {
    footman: 'squirrel.png',
    runner: 'zippy_squirrel.png',
    brute: 'chonky_squirrel.png',
    ram: 'flying_squirrel.png',
    boss: 'mega_squirrel.png',
    hopper: 'springy_squirrel.png',
    shielder: 'acorn_shell_squirrel.png',
    burrower: 'tunnel_squirrel.png',
    swooper: 'acrobat_squirrel.png',
    sapper: 'pine_cone_sapper.png',
    'raccoon-tank': 'acorn_panzer_squirrel.png',
    'traitor-goose': 'goose_suit_squirrel.png',
    'airplane-squirrel': 'biplane_squirrel.png',
    'scooter-squad': 'scooter_squad.png',
    'baron-nutcracker': 'baron_nutcracker.png',
    squirrelzilla: 'squirrelzilla.png',
    'hoa-president': 'hoa_president.png',
    'roomba-bear': 'roomba_bear.png',
    'hawk-rider': 'hawk_rider.png',
    'pogo-squirrel': 'pogo_squirrel.png',
    'wizard-squirrel': 'wizard_squirrel.png',
    'ninja-squirrel': 'ninja_squirrel.png',
    'paratrooper-squirrel': 'paratrooper_squirrel.png',
    'dj-squirrel': 'dj_squirrel.png',
    trenchcoat: 'trenchcoat_squirrel.png',
    skater: 'kickflip_squirrel.png',
    balloonist: 'balloon_squirrel.png',
    bard: 'lute_squirrel.png',
    'cart-rush': 'shopping_cart_squirrel.png',
    drone: 'drone_squirrel.png',
    'birdfeeder-mech': 'mech_squirrel.png',
    burrowMound: 'tunnel_mound.png'
  };
  var ENEMY_ANIM_FRAMES = 4;
  var SONGBIRD_SPRITE_META = {
    cols: 4,
    rows: 4,
    perchIdleFrames: 4,
    birdAmbientFrames: 6,
    birdAttackFrames: 6,
    projectileFrames: 4,
    maxSwoopBirds: 24
  };
  var CAUSTIC_TOAD_SPRITE_META = {
    idleFrames: 4,
    attackFrames: 2,
    projectileFrames: 4
  };
  var TOADSTOOL_SPRITE_META = {
    idleFrames: 4,
    attackFrames: 2,
    projectileFrames: 4
  };
  var SEAL_SENTRY_SPRITE_META = {
    idleFrames: 4,
    attackFrames: 2,
    projectileFrames: 4
  };
  var BADGER_BARISTA_SPRITE_META = {
    idleFrames: 4,
    projectileFrames: 4
  };
  var QUILL_MARKSMAN_SPRITE_META = {
    cols: 4,
    rows: 4,
    idleFrames: 4,
    projectileCols: 4,
    projectileRows: 4,
    projectileFlightFrames: 3,
    projectileImpactFrame: 3
  };
  var WEAPON_SPRITE_META = {
    iconCols: 4,
    iconRows: 3,
    projCols: 4,
    projRows: 11,
    projFlightFrames: 3,
    projImpactCol: 3,
    rowById: {
      'butter-knife': 0,
      'honk-megaphone': 1,
      'bread-slingshot': 2,
      'chaos-bell': 3,
      'baguette-launcher': 4,
      'plunger-crossbow': 5,
      'rubber-duck-trebuchet': 6,
      'royal-rake': 7,
      'yeet-a-goose': 8,
      'orbital-toast': 9,
      'destiny-cart': 10
    }
  };

  var LEGACY_KING_TALENTS_META = {
    'fast-flapping': { cost: 80, costGrowth: 1.18 },
    'extra-honk': { cost: 95, costGrowth: 1.18 },
    'pocket-gravel': { cost: 75, costGrowth: 1.20 },
    'aggressive-waddle': { cost: 190, costGrowth: 1.20 },
    'crumb-crit': { cost: 220, costGrowth: 1.20 },
    'bread-fund': { cost: 210, costGrowth: 1.22 },
    'feather-fury': { cost: 420, costGrowth: 1.22 },
    'royal-anger': { cost: 460, costGrowth: 1.22 },
    'quack-stun': { cost: 480, costGrowth: 1.25 },
    'max-honk': { cost: 840, costGrowth: 1.24 },
    'apocalyptic-bread': { cost: 920, costGrowth: 1.24 },
    'peace-never-option': { cost: 1650, costGrowth: 1.35 }
  };

  // Pre-overhaul multi-rank tower talent costs for lossless v1 save refund migration (ranks 2..oldRank)
  var LEGACY_TOWER_TALENTS_META = {
    'caffeinated-archers': { cost: 240, costGrowth: 1.25, maxRank: 8 },
    'ricochet-feathers':   { cost: 280, costGrowth: 1.25, maxRank: 8 },
    'plunger-arrows':      { cost: 560, costGrowth: 1.22, maxRank: 10 },
    'tax-collection':      { cost: 660, costGrowth: 1.24, maxRank: 999 },
    'panic-volley':        { cost: 1400, costGrowth: 1.26, maxRank: 10 },
    'chunky-gravy':        { cost: 220, costGrowth: 1.22, maxRank: 10 },
    'spite-spikes':        { cost: 250, costGrowth: 1.22, maxRank: 999 },
    'flaming-croutons':    { cost: 600, costGrowth: 1.24, maxRank: 999 },
    'duct-tape-masonry':   { cost: 700, costGrowth: 1.24, maxRank: 15 },
    'boiling-oil-surplus': { cost: 1500, costGrowth: 1.25, maxRank: 999 },
    'extra-gunpowder':     { cost: 230, costGrowth: 1.22, maxRank: 15 },
    'shrapnel-shells':     { cost: 260, costGrowth: 1.22, maxRank: 999 },
    'concussive-blast':    { cost: 580, costGrowth: 1.24, maxRank: 10 },
    'rapid-loader':        { cost: 640, costGrowth: 1.24, maxRank: 20 },
    'cluster-bombard':     { cost: 1450, costGrowth: 1.26, maxRank: 10 },
    'cryo-brittle':        { cost: 230, costGrowth: 1.22, maxRank: 999 },
    'deep-chill':          { cost: 260, costGrowth: 1.22, maxRank: 10 },
    'frostbite-bite':      { cost: 560, costGrowth: 1.24, maxRank: 999 },
    'flash-freeze':        { cost: 650, costGrowth: 1.24, maxRank: 12 },
    'shatter-storm':       { cost: 1450, costGrowth: 1.25, maxRank: 15 },
    'double-corked':       { cost: 260, costGrowth: 1.22, maxRank: 15 },
    'corrosive-mix':       { cost: 240, costGrowth: 1.24, maxRank: 999 },
    'liquid-courage':      { cost: 660, costGrowth: 1.24, maxRank: 15 },
    'splash-brew':         { cost: 600, costGrowth: 1.30, maxRank: 5 },
    'philosophers-keg':    { cost: 1450, costGrowth: 1.35, maxRank: 5 },
    'barbed-tips':         { cost: 220, costGrowth: 1.22, maxRank: 999 },
    'quick-crank':         { cost: 250, costGrowth: 1.24, maxRank: 20 },
    'piercing-momentum':   { cost: 580, costGrowth: 1.24, maxRank: 999 },
    'heavy-bolts':         { cost: 640, costGrowth: 1.24, maxRank: 15 },
    'siege-skewer':        { cost: 1450, costGrowth: 1.28, maxRank: 10 }
  };

  // Pre-overhaul 4-stat King Mastery costs for lossless v1 save refund migration
  var LEGACY_KING_MASTERY_META = {
    dmg:  { cost: 450, costGrowth: 1.24, global: false },
    spd:  { cost: 400, costGrowth: 1.24, global: false },
    crit: { cost: 650, costGrowth: 1.24, global: false },
    gold: { cost: 850, costGrowth: 1.28, global: true }
  };

  window.HONK_HOLD_INFO = HONK_HOLD_INFO;
  window.PTK_CONFIG = CONFIG;
  window.PTK_STATIC = Object.freeze({
    SLOT_ORDER: SLOT_ORDER,
    SLOT_LABELS: SLOT_LABELS,
    TOWER_TYPE_ORDER: TOWER_TYPE_ORDER,
    TARGET_MODES: TARGET_MODES,
    TARGET_MODE_LABELS: TARGET_MODE_LABELS,
    TOWER_SPRITE_SOURCES: TOWER_SPRITE_SOURCES,
    WORLD_SPRITE_SOURCES: WORLD_SPRITE_SOURCES,
    KEEP_SPRITE_META: KEEP_SPRITE_META,
    KEEP_BALCONY_ANCHORS: KEEP_BALCONY_ANCHORS,
    KEEP_FLAME_ANCHORS: KEEP_FLAME_ANCHORS,
    KEEP_BANNER_ANCHORS: KEEP_BANNER_ANCHORS,
    KEEP_TROPHY_ANCHORS: KEEP_TROPHY_ANCHORS,
    KEEP_LED_RIG: KEEP_LED_RIG,
    KEEP_GILD_ANCHORS: KEEP_GILD_ANCHORS,
    ENEMY_SPRITE_SOURCES: ENEMY_SPRITE_SOURCES,
    ENEMY_ANIM_FRAMES: ENEMY_ANIM_FRAMES,
    SONGBIRD_SPRITE_META: SONGBIRD_SPRITE_META,
    CAUSTIC_TOAD_SPRITE_META: CAUSTIC_TOAD_SPRITE_META,
    TOADSTOOL_SPRITE_META: TOADSTOOL_SPRITE_META,
    SEAL_SENTRY_SPRITE_META: SEAL_SENTRY_SPRITE_META,
    BADGER_BARISTA_SPRITE_META: BADGER_BARISTA_SPRITE_META,
    QUILL_MARKSMAN_SPRITE_META: QUILL_MARKSMAN_SPRITE_META,
    WEAPON_SPRITE_META: WEAPON_SPRITE_META,
    LEGACY_KING_TALENTS_META: LEGACY_KING_TALENTS_META,
    LEGACY_TOWER_TALENTS_META: LEGACY_TOWER_TALENTS_META,
    LEGACY_KING_MASTERY_META: LEGACY_KING_MASTERY_META
  });
})();
