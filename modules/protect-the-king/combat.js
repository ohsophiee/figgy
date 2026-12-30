'use strict';
// Honk & Hold — State, Economy, Talents, Audio, Trophies & Combat Simulation
if (!window.PTK_CONFIG || !window.PTK_STATIC) {
  console.error('[protect-the-king] Failed to load ./config.js; aborting startup.');
  throw new Error('[protect-the-king] Missing ./config.js');
}

var CONFIG = window.PTK_CONFIG;
var PTK_STATIC = window.PTK_STATIC;

var SLOT_ORDER = PTK_STATIC.SLOT_ORDER;
var SLOT_LABELS = PTK_STATIC.SLOT_LABELS;
var TOWER_TYPE_ORDER = PTK_STATIC.TOWER_TYPE_ORDER;
var TARGET_MODES = PTK_STATIC.TARGET_MODES;
var TARGET_MODE_LABELS = PTK_STATIC.TARGET_MODE_LABELS;


var el = {
  playBtn: document.getElementById('btn-play'),
  speedBtn: document.getElementById('btn-speed'),
  autoNextBtn: document.getElementById('btn-autonext'),
  autoFarmBtn: document.getElementById('btn-autofarm'),
  autoBuyBtn: document.getElementById('btn-autobuy'),
  pushBtn: document.getElementById('btn-push'),
  prestigeHudBtn: document.getElementById('btn-prestige-hud'),
  statWave: document.getElementById('stat-wave'),
  farmingOverlay: document.getElementById('farming-overlay'),
  statGold: document.getElementById('stat-gold'),
  statBuff: document.getElementById('stat-buff'),
  bestiaryBtn: document.getElementById('btn-bestiary'),
  bestiaryBackdrop: document.getElementById('bestiary-backdrop'),
  bestiaryClose: document.getElementById('btn-bestiary-close'),
  bestiaryCount: document.getElementById('bestiary-count'),
  bestiaryBody: document.getElementById('bestiary-body'),
  shopBtn: document.getElementById('btn-shop'),
  shopDot: document.getElementById('shop-dot'),
  optionsBtn: document.getElementById('btn-options'),
  optionsBackdrop: document.getElementById('options-backdrop'),
  optionsClose: document.getElementById('btn-options-close'),
  // TODO (DEV ONLY): Remove Dev Console element refs before final release
  devConsole: document.getElementById('dev-console'),
  devConsoleBtn: document.getElementById('btn-dev-console'),
  devCloseBtn: document.getElementById('btn-dev-close'),
  devGoldInput: document.getElementById('dev-gold-input'),
  devGoldAddBtn: document.getElementById('btn-dev-gold-add'),
  devWaveInput: document.getElementById('dev-wave-input'),
  devWaveGoBtn: document.getElementById('btn-dev-wave-go'),
  devWaveNextBtn: document.getElementById('btn-dev-wave-next'),
  devEnemySelect: document.getElementById('dev-enemy-select'),
  devSpawnEnemyBtn: document.getElementById('btn-dev-spawn-enemy'),
  devHealBtn: document.getElementById('btn-dev-heal'),
  devKillWaveBtn: document.getElementById('btn-dev-kill-wave'),
  devPrestigeAddBtn: document.getElementById('btn-dev-prestige-add'),
  devPrestigeResetBtn: document.getElementById('btn-dev-prestige-reset'),
  devTrophyNextBtn: document.getElementById('btn-dev-trophy-next'),
  devSkyPinataBtn: document.getElementById('btn-dev-sky-pinata'),
  devSkyEggBtn: document.getElementById('btn-dev-sky-egg'),
  devCameoBtn: document.getElementById('btn-dev-cameo'),
  devHonkBtn: document.getElementById('btn-dev-honk'),
  devVictory100Btn: document.getElementById('btn-dev-victory-100'),
  devTelToggleBtn: document.getElementById('btn-dev-tel-toggle'),
  devTelPatchInput: document.getElementById('dev-tel-patch-input'),
  devTelReadout: document.getElementById('dev-tel-readout'),
  devTelSaveBtn: document.getElementById('btn-dev-tel-save'),
  devTelJsonBtn: document.getElementById('btn-dev-tel-json'),
  devTelWavesCsvBtn: document.getElementById('btn-dev-tel-waves-csv'),
  devTelBuildsCsvBtn: document.getElementById('btn-dev-tel-builds-csv'),
  devTelClearBtn: document.getElementById('btn-dev-tel-clear'),
  devBenchSuite: document.getElementById('dev-bench-suite'),
  devBenchTarget: document.getElementById('dev-bench-target'),
  devBenchWave: document.getElementById('dev-bench-wave'),
  devBenchWaveCustom: document.getElementById('dev-bench-wave-custom'),
  devBenchPrestige: document.getElementById('dev-bench-prestige'),
  devBenchSynergy: document.getElementById('dev-bench-synergy'),
  devBenchSynergyLabel: document.getElementById('dev-bench-synergy-label'),
  devBenchRunBtn: document.getElementById('btn-dev-bench-run'),
  devBenchCancelBtn: document.getElementById('btn-dev-bench-cancel'),
  devBenchProgress: document.getElementById('dev-bench-progress'),
  devBenchResultsWrap: document.getElementById('dev-bench-results-wrap'),
  devBenchTableBody: document.getElementById('dev-bench-tbody'),
  devBenchCsvBtn: document.getElementById('btn-dev-bench-csv'),
  devBenchJsonBtn: document.getElementById('btn-dev-bench-json'),
  devBenchMdBtn: document.getElementById('btn-dev-bench-md'),
  devStatus: document.getElementById('dev-status'),
  victoryBackdrop: document.getElementById('victory-backdrop'),
  victoryFxCanvas: document.getElementById('victory-fx-canvas'),
  victoryEyebrow: document.getElementById('victory-eyebrow'),
  victoryStage: document.getElementById('victory-stage'),
  victoryTitle: document.getElementById('victory-title'),
  victorySub: document.getElementById('victory-sub'),
  victoryPayoffTitle: document.getElementById('victory-payoff-title'),
  victoryPayoffDetail: document.getElementById('victory-payoff-detail'),
  victoryCrownBtn: document.getElementById('btn-victory-crown'),
  victoryEndlessBtn: document.getElementById('btn-victory-endless'),
  trophyToast: document.getElementById('trophy-toast'),
  trophyToastEyebrow: document.getElementById('trophy-toast-eyebrow'),
  trophyToastTitle: document.getElementById('trophy-toast-title'),
  trophyToastSub: document.getElementById('trophy-toast-sub'),
  defeatBackdrop: document.getElementById('defeat-backdrop'),
  defeatTitle: document.getElementById('defeat-title'),
  defeatTutorial: document.getElementById('defeat-tutorial'),
  defeatRestartBtn: document.getElementById('btn-defeat-restart'),
  defeatFarmBtn: document.getElementById('btn-defeat-farm'),
  defeatRestartConfirm: document.getElementById('defeat-restart-confirm'),
  defeatRestartCancelBtn: document.getElementById('btn-defeat-restart-cancel'),
  defeatRestartConfirmBtn: document.getElementById('btn-defeat-restart-confirm'),
  autofarmTipBackdrop: document.getElementById('autofarm-tip-backdrop'),
  autofarmTipOkBtn: document.getElementById('btn-autofarm-tip-ok'),
  autofarmTipEnableBtn: document.getElementById('btn-autofarm-tip-enable'),
  offlineBackdrop: document.getElementById('offline-backdrop'),
  offlineDuration: document.getElementById('offline-duration'),
  offlineWaves: document.getElementById('offline-waves'),
  offlineQuip: document.getElementById('offline-quip'),
  offlineGold: document.getElementById('offline-gold'),
  offlineCollectBtn: document.getElementById('btn-offline-collect'),
  exportBtn: document.getElementById('btn-export'),
  importBtn: document.getElementById('btn-import'),
  resetBtn: document.getElementById('btn-reset'),
  fileImport: document.getElementById('file-import'),
  confirmBar: document.getElementById('confirm-bar'),
  confirmCancel: document.getElementById('btn-confirm-cancel'),
  confirmRun: document.getElementById('btn-confirm-run'),
  confirmWipe: document.getElementById('btn-confirm-wipe'),
  victoryBar: document.getElementById('victory-bar'),
  victoryBarText: document.getElementById('victory-bar-text'),
  victoryDismiss: document.getElementById('btn-victory-dismiss'),
  respawnBar: document.getElementById('respawn-bar'),
  respawnBarText: document.getElementById('respawn-bar-text'),
  noticeBar: document.getElementById('notice-bar'),
  stage: document.getElementById('stage'),
  canvas: document.getElementById('game-canvas'),
  towerBadgesLayer: document.getElementById('tower-badges-layer'),
  hudGold: document.getElementById('hud-gold'),
  replayTourBtn: document.getElementById('btn-replay-tour'),
  tourOverlay: document.getElementById('ui-tour-overlay'),
  tourSpot: document.getElementById('ui-tour-spot'),
  tourCard: document.getElementById('ui-tour-card'),
  tourStep: document.getElementById('ui-tour-step'),
  tourTitle: document.getElementById('ui-tour-title'),
  tourBody: document.getElementById('ui-tour-body'),
  tourSkipBtn: document.getElementById('btn-tour-skip'),
  tourNextBtn: document.getElementById('btn-tour-next'),
  welcomeOverlay: document.getElementById('welcome-overlay'),
  welcomeVersion: document.getElementById('welcome-version'),
  welcomeTagline: document.getElementById('welcome-tagline'),
  welcomeContinueBtn: document.getElementById('btn-welcome-continue'),
  welcomeContinueMeta: document.getElementById('welcome-continue-meta'),
  welcomeNewGameBtn: document.getElementById('btn-welcome-newgame'),
  welcomeCreditsBtn: document.getElementById('btn-welcome-credits'),
  welcomeNewGameBackdrop: document.getElementById('welcome-newgame-backdrop'),
  welcomeNewGameCancel: document.getElementById('btn-welcome-newgame-cancel'),
  welcomeNewGameConfirm: document.getElementById('btn-welcome-newgame-confirm'),
  creditsBackdrop: document.getElementById('credits-backdrop'),
  creditsBody: document.getElementById('credits-body'),
  creditsVersion: document.getElementById('credits-version'),
  creditsClose: document.getElementById('btn-credits-close'),
  creditsFooterClose: document.getElementById('btn-credits-footer-close'),
  pauseBadge: document.getElementById('pause-badge'),
  shopBackdrop: document.getElementById('shop-backdrop'),
  shopDrawer: document.getElementById('shop-drawer'),
  shopGold: document.getElementById('shop-gold'),
  shopkeeperAvatar: document.getElementById('shopkeeper-avatar'),
  shopkeeperQuip: document.getElementById('shopkeeper-quip'),
  shopClose: document.getElementById('btn-shop-close'),
  shopQtyBar: document.getElementById('shop-qty-bar'),
  hudQtyBar: document.getElementById('hud-qty-bar'),
  shopAutoBuyBtn: document.getElementById('btn-shop-autobuy'),
  tabArsenal: document.getElementById('tab-arsenal'),
  tabDefenses: document.getElementById('tab-defenses'),
  tabTowers: document.getElementById('tab-towers'),
  tabWardrobe: document.getElementById('tab-wardrobe'),
  tabTreasury: document.getElementById('tab-treasury'),
  tabCrown: document.getElementById('tab-crown'),
  tabTrophies: document.getElementById('tab-trophies'),
  shopBody: document.getElementById('shop-body')
};

var ctx = el.canvas.getContext('2d');
var bridge = null;
var rafId = null;
var lastFrameMs = null;
var noticeTimer = null;
var autosaveTimer = 0;


var shellSleeping = false;
var isMuted = true;
// TODO (DEV ONLY): Sandboxed headless A/B benchmark flags & collector
var devBenchmarkActive = false;
var devBenchmarkKingDisabled = false;
var devBenchCollector = {
  totalDmg: 0,
  kingDmg: 0,
  towerDmg: 0,
  bossDmg: 0,
  kills: 0,
  goldEarned: 0,
  slowEnemySec: 0,
  armorShredBonusDmg: 0,
  buffUptimeSec: 0,
  wallBlockedDmg: 0,
  wallDamageTaken: 0,
  wallThornsDmg: 0,
  lastWaveOutcome: null,
  reset: function () {
    this.totalDmg = 0;
    this.kingDmg = 0;
    this.towerDmg = 0;
    this.bossDmg = 0;
    this.kills = 0;
    this.goldEarned = 0;
    this.slowEnemySec = 0;
    this.armorShredBonusDmg = 0;
    this.buffUptimeSec = 0;
    this.wallBlockedDmg = 0;
    this.wallDamageTaken = 0;
    this.wallThornsDmg = 0;
    this.lastWaveOutcome = null;
  }
};
var audioCtx = null;
var defeatModalOpen = false;
var autofarmTipOpen = false;
var offlineModalOpen = false;
var uiTourOpen = false;
var welcomeScreenOpen = true;
var welcomeHasSave = false;
var welcomeNewGameConfirmOpen = false;
var creditsModalOpen = false;
var welcomeBubble = null;
var welcomeQuipCursor = 0;
var pendingOfflineCheck = false;
var activeShopTab = 'towers';
var crownConfirmOpen = false;
var buyQty = 1;
var autoBuyTimer = 0;
var autoBuyCursor = 0;
var selectedTowerSlot = 0;
var selectedKingWeapon = 'butter-knife';
var arsenalSubTab = 'weapons';
var selectedTalentId = 'bk-double-spread';
var lastShopRenderKey = '';
var uiSyncTimer = 0;
var lastBadgeText = null;
var shopPointerDown = false;
var shopRebuildDeferred = false;
var _talentIconCache = Object.create(null);
var _weaponIconCache = Object.create(null);
var _trophyIconCache = Object.create(null);

function cloneIconCanvas(src, className) {
  var copy = document.createElement('canvas');
  copy.width = src.width;
  copy.height = src.height;
  if (className) copy.className = className;
  var cctx = copy.getContext('2d');
  cctx.imageSmoothingEnabled = false;
  cctx.drawImage(src, 0, 0);
  return copy;
}

var LEGACY_KING_TALENTS_META = PTK_STATIC.LEGACY_KING_TALENTS_META;
var LEGACY_TOWER_TALENTS_META = PTK_STATIC.LEGACY_TOWER_TALENTS_META;
var LEGACY_KING_MASTERY_META = PTK_STATIC.LEGACY_KING_MASTERY_META;

var KING_WEAPON_BY_ID = {};
CONFIG.kingArsenal.forEach(function (w) { KING_WEAPON_BY_ID[w.id] = w; });
var TALENT_TREE_BY_ID = {};
CONFIG.talentTrees.forEach(function (tr) { TALENT_TREE_BY_ID[tr.id] = tr; });
var TALENT_BY_ID = {};
var KING_TALENTS = [];
var KING_TALENT_BY_ID = {};
CONFIG.talents.forEach(function (t) {
  TALENT_BY_ID[t.id] = t;
});
Object.keys(CONFIG.kingWeaponTalents).forEach(function (wid) {
  var list = CONFIG.kingWeaponTalents[wid] || [];
  for (var i = 0; i < list.length; i++) {
    var kt = list[i];
    KING_TALENTS.push(kt);
    KING_TALENT_BY_ID[kt.id] = kt;
    TALENT_BY_ID[kt.id] = kt;
  }
});
var TREASURY_BY_ID = {};
CONFIG.treasury.forEach(function (t) { TREASURY_BY_ID[t.id] = t; });
var TROPHY_BY_ID = {};
CONFIG.trophies.forEach(function (tr) { TROPHY_BY_ID[tr.id] = tr; });
var STAT_KEYS = [
  'gooseSlaps', 'skyClicks', 'ufoClicks', 'spaceGooseClicks', 'moonClicks',
  'torchClicks', 'kingPokes', 'glacialQuacks', 'toastedBursts', 'maxOverkillChain',
  'roombaDeaths', 'sapperDeaths', 'pausedSec', 'critterSaves', 'secretCodes',
  'secretNames', 'bossLowHpKills', 'wallUpgrades', 'butterKnifePuristWave',
  'supportDebuffs', 'royalPardons'
];
function defaultStats() {
  var s = {};
  for (var i = 0; i < STAT_KEYS.length; i++) s[STAT_KEYS[i]] = 0;
  return s;
}
function sanitizeStats(raw) {
  var s = defaultStats();
  if (!raw || typeof raw !== 'object') return s;
  for (var i = 0; i < STAT_KEYS.length; i++) {
    var k = STAT_KEYS[i];
    var v = raw[k];
    if (typeof v === 'number' && Number.isFinite(v) && v > 0) {
      s[k] = Math.min(1e12, Math.floor(v));
    }
  }
  return s;
}
function sanitizeTrophies(raw) {
  var out = {};
  if (!raw || typeof raw !== 'object') return out;
  Object.keys(raw).forEach(function (k) {
    if (TROPHY_BY_ID[k] && raw[k]) out[k] = true;
  });
  return out;
}

function createCombatCounters() {
  return {
    mainShotCount: 0,
    boilingOilCd: 4.0,
    boilingOilFx: 0,
    hypemanCd: 10.0,
    hypemanNoteTimer: 0,
    pigeonFlashCd: 4.5,
    pigeonFlashTimer: 0,
    pigeonFlashIdx: 0,
    honkChoirCd: CONFIG.prestigeRewards.honkChoirIntervalSec,
    honkChoirBuffRemaining: 0,
    honkChoirFlapTimer: 0,
    duckDropCd: CONFIG.prestigeRewards.duckDropIntervalSec,
    skyPinataHasteRemaining: 0,
    honkProtocolHasteRemaining: 0,
    pendingEchoes: [],
    fallingBells: [],
    chorusWaves: [],
    psaBeams: [],
    rallyRings: [],
    highCWaves: [],
    belfryPulses: [],
    tongueLashes: [],
    sporeClouds: [],
    fairyRings: [],
    iglooBlocks: [],
    tetherLines: [],
    breadWalls: [],
    waterGeysers: [],
    soapBubbles: [],
    rakeTornadoes: [],
    gooseNados: [],
    prismBeams: [],
    toasterPods: [],
    storeDoors: [],
    talentFx: [],
    wallRippleTimer: 0,
    compostCd: 0,
    leafSwooshCd: 0,
    rakeFloatCd: 0,
    sealHitCount: 0,
    kingCortadoTimer: 0,
    kingCortadoCrit: false,
    happyHourRemaining: 0,
    happyHourCd: 0,
    baristaCritCount: 0,
    sporeChainDepth: 0
  };
}
var combat = createCombatCounters();

// Purely transient (never saved) Easter-egg scenery, cameos, HONK rain, and toast state
var easterFx = {
  moonClicksSession: 0,
  moonWobbleTimer: 0,
  moonWinkTimer: 0,
  moonRewardCd: 0,
  torchClickTimes: [],
  frontTorchOutTimer: 0,
  kingPokeTimes: [],
  kingRageTimer: 0,
  honkCooldown: 0,
  honkRainTimer: 0,
  honkShockTimer: 0,
  honkFeathers: [],
  keyBuffer: [],
  konamiSeq: ['arrowup', 'arrowup', 'arrowdown', 'arrowdown', 'arrowleft', 'arrowright', 'arrowleft', 'arrowright', 'b', 'a'],
  lateNightQuipShown: false,
  lateNightZTimer: 0,
  lateNightZParticles: []
};
var cameos = [];
var cameoTimer = CONFIG.cameos.minDelaySec + Math.random() * (CONFIG.cameos.maxDelaySec - CONFIG.cameos.minDelaySec);
var trophyToastQueue = [];
var trophyToastTimer = null;

// Purely transient (never saved) prestige spectacle pools
var prestigeFx = {
  goldRain: [],
  laserBeams: [],
  parachuteDucks: [],
  toastBeams: [],
  toastPatches: [],
  comboBursts: [],
  leafVortices: [],
  brunchLasers: []
};
function clearWaveFx() {
  prestigeFx.laserBeams.length = 0;
  prestigeFx.parachuteDucks.length = 0;
  prestigeFx.toastBeams.length = 0;
  prestigeFx.toastPatches.length = 0;
  prestigeFx.comboBursts.length = 0;
  prestigeFx.leafVortices.length = 0;
  prestigeFx.brunchLasers.length = 0;
  if (combat) {
    if (combat.pendingEchoes) combat.pendingEchoes.length = 0;
    if (combat.fallingBells) combat.fallingBells.length = 0;
    if (combat.chorusWaves) combat.chorusWaves.length = 0;
    if (combat.psaBeams) combat.psaBeams.length = 0;
    if (combat.rallyRings) combat.rallyRings.length = 0;
    if (combat.highCWaves) combat.highCWaves.length = 0;
    if (combat.belfryPulses) combat.belfryPulses.length = 0;
    if (combat.tongueLashes) combat.tongueLashes.length = 0;
    if (combat.sporeClouds) combat.sporeClouds.length = 0;
    if (combat.fairyRings) combat.fairyRings.length = 0;
    if (combat.iglooBlocks) combat.iglooBlocks.length = 0;
    if (combat.tetherLines) combat.tetherLines.length = 0;
    if (combat.breadWalls) combat.breadWalls.length = 0;
    if (combat.waterGeysers) combat.waterGeysers.length = 0;
    if (combat.soapBubbles) combat.soapBubbles.length = 0;
    if (combat.rakeTornadoes) combat.rakeTornadoes.length = 0;
    if (combat.gooseNados) combat.gooseNados.length = 0;
    if (combat.prismBeams) combat.prismBeams.length = 0;
    if (combat.toasterPods) combat.toasterPods.length = 0;
    if (combat.storeDoors) combat.storeDoors.length = 0;
    if (combat.talentFx) combat.talentFx.length = 0;
    combat.wallRippleTimer = 0;
    combat.compostCd = 0;
    combat.leafSwooshCd = 0;
    combat.rakeFloatCd = 0;
    combat.sporeChainDepth = 0;
  }
}
function resetPrestigeFx() {
  prestigeFx.goldRain.length = 0;
  clearWaveFx();
  if (combat) {
    combat.mainShotCount = 0;
    combat.boilingOilCd = 4.0;
    combat.boilingOilFx = 0;
    combat.hypemanCd = 10.0;
    combat.hypemanNoteTimer = 0;
    combat.pigeonFlashCd = 4.5;
    combat.pigeonFlashTimer = 0;
    combat.pigeonFlashIdx = 0;
    combat.honkChoirCd = CONFIG.prestigeRewards.honkChoirIntervalSec;
    combat.honkChoirBuffRemaining = 0;
    combat.honkChoirFlapTimer = 0;
    combat.duckDropCd = CONFIG.prestigeRewards.duckDropIntervalSec;
    combat.skyPinataHasteRemaining = 0;
    combat.honkProtocolHasteRemaining = 0;
    combat.sealHitCount = 0;
    combat.kingCortadoTimer = 0;
    combat.kingCortadoCrit = false;
    combat.happyHourRemaining = 0;
    combat.happyHourCd = 0;
    combat.baristaCritCount = 0;
  }
}
function pushCappedTarZone(zone) {
  if (state.tarZones.length >= 24) state.tarZones.shift();
  state.tarZones.push(zone);
}
function pushCappedProjectile(proj) {
  if (state.projectiles.length >= 150) return false;
  state.projectiles.push(proj);
  return true;
}
function pushCappedComboBurst(cb) {
  if (prestigeFx.comboBursts.length >= 24) return false;
  prestigeFx.comboBursts.push(cb);
  return true;
}
function pushTalentFx(fx) {
  if (!combat) return;
  if (!combat.talentFx) combat.talentFx = [];
  if (combat.talentFx.length >= 40) combat.talentFx.shift();
  combat.talentFx.push(fx);
}

function spawnWeaponImpactFx(weaponId, x, y, size) {
  if (!weaponId || !KING_WEAPON_BY_ID[weaponId]) return;
  pushTalentFx({
    kind: 'weapon-impact',
    weaponId: weaponId,
    x: x,
    y: y,
    size: size || 16,
    life: 0.15,
    maxLife: 0.15
  });
}

// Static viewport transform (no zoom or pan)
var cachedStageW = 0;
var cachedStageH = 0;
var stageSizeDirty = true;
function measureStageSize() {
  if (!stageSizeDirty && cachedStageW >= 1 && cachedStageH >= 1) return;
  var rect = el.canvas.getBoundingClientRect();
  if (rect.width < 1 || rect.height < 1) {
    rect = el.stage.getBoundingClientRect();
  }
  cachedStageW = Math.max(1, Math.floor(rect.width));
  cachedStageH = Math.max(1, Math.floor(rect.height));
  stageSizeDirty = false;
}
var cam = {
  scale: 1,
  offsetX: 0,
  offsetY: 0,
  cw: 640,
  ch: 280,
  rightWorldX: CONFIG.world.baseWidth
};

var theme = readThemeTokens();
var anim = {
  time: 0,
  bounce: 0,
  hitFlash: 0,
  cringe: 0,
  waveClearTimer: 0,
  bannerTimer: 0,
  bannerText: '',
  bannerSub: '',
  bannerIsBoss: false,
  bossBannerWave: 0,
  bossHitStopTimer: 0,
  bossFlashTimer: 0,
  bossFlashDur: 0.34,
  blinkTimer: 3.0,
  blinkOpen: 1,
  weaponRecoil: 0,
  handThrow: 0,
  kingAnimTimer: 0,
  kingAnimType: 'butter-knife',
  bubblePop: 0,
  shakeMag: 0,
  shakeX: 0,
  shakeY: 0
};
var particles = [];
var floatTexts = [];
var enemyProjectiles = [];
var songbirds = [];
var lastLowHpWarned = false;
var wallHitLineCooldown = 0;

// Transient (non-saved) Mortal Kombat-style "VS." boss/miniboss intro overlay state
var bossIntro = {
  active: false,
  timer: 0,
  duration: 2.8,
  wave: 1,
  archId: 'boss',
  bossType: 'boss',
  bossCount: 1,
  title: '',
  sub: '',
  slammed: false
};
var bossIntroKingCanvas = document.createElement('canvas');
bossIntroKingCanvas.width = 48;
bossIntroKingCanvas.height = 48;
var bossIntroKingCtx = bossIntroKingCanvas.getContext('2d');
var bossIntroEnemyCanvas = document.createElement('canvas');
bossIntroEnemyCanvas.width = 36;
bossIntroEnemyCanvas.height = 30;
var bossIntroEnemyCtx = bossIntroEnemyCanvas.getContext('2d');

// Transient (non-saved) Wave 100 Campaign Victory celebration overlay state
var victoryCelebration = {
  active: false,
  preview: false,
  pendingNextWave: false,
  timer: 0,
  fireworkTimer: 0,
  particles: [],
  bonusGold: 0
};

function getActiveRightWorldX() {
  var minViewLane = (CONFIG.pixel.viewWidth || CONFIG.pixel.width) / WORLD_TO_PX;
  var baseLane = Math.max(CONFIG.world.baseWidth, minViewLane);
  if (!cam.cw || !cam.scale) return baseLane;
  var rightWorldX = (cam.cw - cam.offsetX) / (cam.scale * WORLD_TO_PX);
  return Math.max(baseLane, rightWorldX);
}

function getActiveLaneWidth() {
  return getActiveRightWorldX();
}

function getVisibleRightPx() {
  if (!cam.cw || !cam.scale) return BUF_W;
  return Math.max(BUF_W, Math.ceil((cam.cw - cam.offsetX) / cam.scale));
}

function getSpawnX() {
  return getActiveRightWorldX() + 36;
}

function getKnockbackMaxX() {
  var cc = CONFIG.combatCC || {};
  var margin = typeof cc.kbRightEdgeMargin === 'number' ? cc.kbRightEdgeMargin : 60;
  return Math.max(CONFIG.world.wallFrontX + 40, getActiveRightWorldX() - margin);
}

function applyEnemyKnockback(enemy, rawImpulse, opts) {
  if (!enemy || !rawImpulse || rawImpulse <= 0) return 0;
  if (isBossEnemy(enemy)) return 0;
  var o = opts || {};
  var kbMaxX = getKnockbackMaxX();
  if (enemy.x >= kbMaxX) return 0;
  var cc = CONFIG.combatCC || {};
  var drMult = typeof cc.kbDrMult === 'number' ? cc.kbDrMult : 0.50;
  var drWindow = typeof cc.kbDrWindowSec === 'number' ? cc.kbDrWindowSec : 3.0;
  var drFloor = typeof cc.kbDrFloor === 'number' ? cc.kbDrFloor : 0.15;
  var stacks = (enemy.kbDrTimer || 0) > 0 ? (enemy.kbDrStacks || 0) : 0;
  var drFactor = Math.max(drFloor, Math.pow(drMult, stacks));
  var resistMult = o.ignoreResist ? 1 : (1 - (enemy.slowResist || 0));
  var heavyKbMult = (!o.ignoreResist && isHeavyEnemy(enemy)) ? 0.45 : 1;
  var djKbMult = (!o.ignoreResist && (enemy.djBuffTimer || 0) > 0) ? 0.50 : 1;
  var appliedKb = rawImpulse * resistMult * heavyKbMult * djKbMult * drFactor;
  if (appliedKb <= 0) return 0;
  var nextX = Math.min(kbMaxX, enemy.x + appliedKb);
  var moved = Math.max(0, nextX - enemy.x);
  if (moved > 0) {
    enemy.x = nextX;
    enemy.kbDrStacks = stacks + 1;
    enemy.kbDrTimer = drWindow;
  }
  return moved;
}

function defaultOwnedItems() {
  return { head: ['none'], outfit: ['none'], face: ['none'], prop: ['none'] };
}
function defaultEquipped() {
  return { head: 'none', outfit: 'none', face: 'none', prop: 'none' };
}

function defaultTowerSlots() {
  var slots = [];
  for (var i = 0; i < CONFIG.towerSlots.length; i++) slots.push(null);
  return slots;
}

function createDefaultState(keepMeta) {
  var meta = keepMeta || {};
  var owned = meta.ownedItems ? sanitizeOwnedItems(meta.ownedItems) : defaultOwnedItems();
  var prestigeLevel = Math.floor(clamp(meta.prestigeLevel, 0, CONFIG.prestige.maxPrestige, 0));
  var bestWave = typeof meta.bestWave === 'number' && meta.bestWave >= 1 ? Math.floor(meta.bestWave) : 1;
  var prestigeBestWave = Math.floor(clamp(meta.prestigeBestWave, bestWave, CONFIG.ranking.maxWave, bestWave));
  var totalAbdications = Math.floor(clamp(meta.totalAbdications, 0, CONFIG.prestige.maxAbdications, 0));
  var startGold = getPrestigeStartGold(prestigeLevel);
  return {
    wave: 1,
    bestWave: bestWave,
    prestigeLevel: prestigeLevel,
    prestigeBestWave: prestigeBestWave,
    totalAbdications: totalAbdications,
    prestigeAnnounced: false,
    gold: startGold,
    wallHp: CONFIG.walls[0].maxHp,
    weaponLevel: 0,
    kingWeapons: { 'butter-knife': 1 },
    equippedKingWeapon: 'butter-knife',
    kingRank: 1,
    kingTalents: {},
    wallLevel: 0,
    wallRank: 1,
    towerSlots: defaultTowerSlots(),
    speed: 1,
    userPaused: true,
    autoNextWave: true,
    autoFarmOnDefeat: false,
    seenFarmTutorial: Boolean(meta.seenFarmTutorial),
    seenAutoFarmTip: Boolean(meta.seenAutoFarmTip),
    uiTourSeen: Boolean(meta.uiTourSeen),
    autoBuyEnabled: false,
    autoBuyKing: false,
    autoBuyWall: false,
    lastSeenAt: Date.now(),
    farmingMode: false,
    respawnTimer: 0,
    waveInProgress: false,
    waveArchetype: 'scout',
    waveEnemyGold: 15,
    campaignCleared: Boolean(meta.campaignCleared),
    endlessMode: false,
    victoryBanner: false,
    farmLoops: 0,
    activeBuff: null,
    ownedItems: owned,
    equipped: meta.equipped ? sanitizeEquipped(meta.equipped, owned) : defaultEquipped(),
    nameUnlocked: Boolean(meta.nameUnlocked),
    kingName: meta.nameUnlocked ? sanitizeName(meta.kingName) : CONFIG.defaultName,
    talents: {},
    treasury: meta.treasury ? sanitizeIdMap(meta.treasury, TREASURY_BY_ID) : {},
    treasuryDisabled: meta.treasuryDisabled ? sanitizeTreasuryDisabled(meta.treasuryDisabled) : [],
    bestiary: meta.bestiary ? sanitizeBestiary(meta.bestiary) : {},
    trophies: meta.trophies ? sanitizeTrophies(meta.trophies) : {},
    stats: meta.stats ? sanitizeStats(meta.stats) : defaultStats(),
    enemies: [],
    projectiles: [],
    tarZones: [],
    spawnQueue: [],
    spawnTimer: 0,
    weaponCooldown: 0.3,
    focusEnemyId: null,
    nextEntityId: 1,
    gameOver: false,
    bubble: null
  };
}

var state = createDefaultState();

function readThemeTokens() {
  var cs = window.getComputedStyle(document.documentElement);
  function tok(name, fallback) {
    var val = cs.getPropertyValue(name);
    return val && val.trim() ? val.trim() : fallback;
  }
  return {
    bg: tok('--bg', '#0e1116'),
    surface: tok('--surface', '#161b22'),
    surfaceElevated: tok('--surface-elevated', '#1c222b'),
    border: tok('--border', '#2a313c'),
    text: tok('--text', '#e6edf3'),
    textMuted: tok('--text-muted', '#8b949e'),
    accent: tok('--accent', '#58a6ff'),
    success: tok('--success', '#3fb950'),
    danger: tok('--danger', '#f85149'),
    fontUi: tok('--font-ui', 'system-ui, -apple-system, sans-serif'),
    fontMono: tok('--font-mono', 'ui-monospace, SFMono-Regular, monospace')
  };
}

function clamp(num, min, max, fallback) {
  if (typeof num !== 'number' || !Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, num));
}

function cleanNum(num) {
  if (typeof num !== 'number' || Number.isNaN(num)) return 0;
  if (!Number.isFinite(num)) return num > 0 ? CONFIG.ranking.maxStatClamp : 0;
  if (Math.abs(num) > 1e15) return num;
  return Math.round(num);
}

function getRankVisualLevel(rank) {
  var r = Math.max(1, Math.floor(rank || 1));
  var thresholds = CONFIG.ranking.visualRanks;
  var lvl = 1;
  for (var i = thresholds.length - 1; i >= 0; i--) {
    if (r >= thresholds[i]) { lvl = i + 1; break; }
  }
  return Math.min(4, Math.max(1, lvl));
}

function getWallVisualLevel(rank) {
  var r = Math.max(1, Math.floor(rank || 1));
  var thresholds = CONFIG.ranking.wallVisualRanks;
  var lvl = 0;
  for (var i = thresholds.length - 1; i >= 0; i--) {
    if (r >= thresholds[i]) { lvl = i; break; }
  }
  return Math.min(CONFIG.walls.length - 1, Math.max(0, lvl));
}

function getRankPowerMult(rank) {
  var r = Math.max(1, Math.floor(rank || 1));
  return Math.min(
    CONFIG.ranking.maxStatClamp,
    Math.pow(CONFIG.ranking.powerGrowth, r - 1)
      * Math.pow(CONFIG.ranking.milestoneMult, Math.floor(r / CONFIG.ranking.milestoneEvery))
  );
}

function getWallPowerMult(rank) {
  var r = Math.max(1, Math.floor(rank || 1));
  return Math.min(
    CONFIG.ranking.maxStatClamp,
    Math.pow(CONFIG.ranking.wallPowerGrowth, r - 1)
      * Math.pow(CONFIG.ranking.wallMilestoneMult, Math.floor(r / CONFIG.ranking.milestoneEvery))
  );
}

function getRankBadgeTier(rank) {
  var r = Math.max(1, Math.floor(rank || 1));
  var tiers = CONFIG.ranking.badgeTiers;
  for (var i = 0; i < tiers.length; i++) {
    if (r >= tiers[i].minRank) return tiers[i];
  }
  return tiers[tiers.length - 1];
}

function getRankCost(firstCost, growth, qty) {
  if (qty <= 0 || !Number.isFinite(firstCost) || firstCost <= 0) return 0;
  if (growth === 1) {
    var lin = firstCost * qty;
    return !Number.isFinite(lin) ? Infinity : cleanNum(lin);
  }
  var raw = firstCost * (Math.pow(growth, qty) - 1) / (growth - 1);
  if (!Number.isFinite(raw)) return Infinity;
  return raw > 1e15 ? raw : Math.round(raw);
}

function getMaxAffordableRanks(gold, firstCost, growth) {
  if (!Number.isFinite(gold) || !Number.isFinite(firstCost) || firstCost <= 0) return 0;
  if (gold < getRankCost(firstCost, growth, 1)) return 0;
  if (growth <= 1) return Math.min(10000, Math.floor(gold / firstCost));
  var ratio = (gold * (growth - 1)) / firstCost + 1;
  if (!Number.isFinite(ratio) || ratio <= 1) return 0;
  var maxQty = Math.floor(Math.log(ratio) / Math.log(growth));
  maxQty = Math.max(0, Math.min(10000, maxQty));
  while (maxQty > 0 && getRankCost(firstCost, growth, maxQty) > gold) {
    maxQty -= 1;
  }
  while (maxQty < 10000 && getRankCost(firstCost, growth, maxQty + 1) <= gold) {
    maxQty += 1;
  }
  return maxQty;
}

function getBuyPlan(gold, firstCost, growth, mode) {
  if (mode === 'max') {
    var afford = getMaxAffordableRanks(gold, firstCost, growth);
    if (afford >= 1) {
      return { qty: afford, cost: getRankCost(firstCost, growth, afford), affordable: true, isMax: true };
    }
    return { qty: 0, cost: getRankCost(firstCost, growth, 1), affordable: false, isMax: true };
  }
  var q = Math.max(1, Math.floor(Number(mode) || 1));
  var cost = getRankCost(firstCost, growth, q);
  return { qty: q, cost: cost, affordable: Number.isFinite(cost) && gold >= cost, isMax: false };
}

function formatRankBuyLabel(plan) {
  if (plan.isMax) {
    return 'MAX +' + plan.qty + ' (' + formatGold(plan.cost) + ')';
  }
  return 'RANK +' + plan.qty + ' (' + formatGold(plan.cost) + ')';
}

function getTowerBaseRankCost(type) {
  var spec = CONFIG.towerTypes[type];
  var buildBase = (spec && spec.levels && spec.levels[1]) ? spec.levels[1].cost : 90;
  return Math.max(CONFIG.ranking.minBaseRankCost, Math.round(buildBase * CONFIG.ranking.towerBaseCostRatio));
}

function getTowerRankFirstCost(type, currentRank) {
  var r = Math.max(1, Math.floor(currentRank || 1));
  return Math.max(1, getTowerBaseRankCost(type) * Math.pow(CONFIG.ranking.costGrowth, r - 1) * getPrestigeRankCostDiscount());
}

function getWallRankFirstCost(currentRank) {
  var r = Math.max(1, Math.floor(currentRank || 1));
  return Math.max(1, CONFIG.ranking.wallBaseCost * Math.pow(CONFIG.ranking.wallCostGrowth, r - 1) * getPrestigeRankCostDiscount());
}

function getPrestigeLevel() {
  return (state && typeof state.prestigeLevel === 'number' && Number.isFinite(state.prestigeLevel))
    ? Math.floor(clamp(state.prestigeLevel, 0, CONFIG.prestige.maxPrestige, 0))
    : 0;
}
function isPrestigeReady() {
  if (!state) return false;
  if (getPrestigeLevel() >= CONFIG.prestige.maxPrestige) return false;
  return (state.bestWave || 1) > CONFIG.prestige.minBestWave;
}
function maybeAnnouncePrestigeReady() {
  if (!state || state.prestigeAnnounced) return;
  if (isPrestigeReady()) {
    state.prestigeAnnounced = true;
    say('WAVE 100 CLEARED! THE CROWN TAB IS OPEN FOR ABDICATION!', { sticky: false });
  }
}
function getPrestigeDamageMult(pOverride) {
  var p = typeof pOverride === 'number' ? Math.max(0, Math.floor(pOverride)) : getPrestigeLevel();
  if (p <= 0) return 1;
  return Math.min(CONFIG.ranking.maxStatClamp, Math.pow(CONFIG.prestige.dmgMultBase, p));
}
function getPrestigeGoldMult(pOverride) {
  var p = typeof pOverride === 'number' ? Math.max(0, Math.floor(pOverride)) : getPrestigeLevel();
  if (p <= 0) return 1;
  return Math.min(CONFIG.ranking.maxStatClamp, Math.pow(CONFIG.prestige.goldMultBase, p));
}
function getPrestigeRankCostDiscount(pOverride) {
  var p = typeof pOverride === 'number' ? Math.max(0, Math.floor(pOverride)) : getPrestigeLevel();
  if (p <= 0) return 1;
  return Math.max(CONFIG.prestige.rankCostDiscountFloor, Math.pow(CONFIG.prestige.rankCostDiscountBase, p));
}
function getPrestigeStartGold(pOverride) {
  var p = typeof pOverride === 'number' ? Math.max(0, Math.floor(pOverride)) : getPrestigeLevel();
  var raw = CONFIG.prestige.startGoldBase * Math.pow(CONFIG.prestige.startGoldMultBase, p);
  if (!Number.isFinite(raw)) return CONFIG.ranking.maxStatClamp;
  return Math.min(CONFIG.ranking.maxStatClamp, Math.round(raw));
}
function getPrestigeCrownInfo(pOverride) {
  var p = typeof pOverride === 'number' ? Math.max(0, Math.floor(pOverride)) : getPrestigeLevel();
  var list = CONFIG.prestige.crowns;
  var chosen = list[0];
  for (var i = 0; i < list.length; i++) {
    if (p >= list[i].minP) chosen = list[i];
  }
  var title = chosen.title;
  if (p >= 6 && p <= 9) {
    title = chosen.title + ' (' + (p - 4) + ' Satellites)';
  } else if (p >= CONFIG.prestigeRewards.infiniteChaosStartP) {
    var prefixes = CONFIG.prestigeRewards.infiniteTitlePrefixes;
    var pref = prefixes[(p - CONFIG.prestigeRewards.infiniteChaosStartP) % prefixes.length];
    var extraOrbiters = p - 14;
    title = pref + ' \u00b7 P' + p + ' (+' + extraOrbiters + ' Orbitals)';
  }
  return { level: p, title: title, flavor: chosen.flavor };
}
function hasPrestigePerk(minP) {
  return getPrestigeLevel() >= minP;
}
function syncPrestigeBestWave() {
  if (!state) return;
  var curBest = Math.max(state.bestWave || 1, state.wave || 1);
  if (curBest > (state.prestigeBestWave || 1)) state.prestigeBestWave = curBest;
}

function getWallMaxHpForRank(rank, visualLevelOverride) {
  var r = Math.max(1, Math.floor(rank || 1));
  var vLvl = typeof visualLevelOverride === 'number'
    ? visualLevelOverride
    : Math.max((state && state.wallLevel) || 0, getWallVisualLevel(r));
  var safeLvl = Math.min(CONFIG.walls.length - 1, Math.max(0, vLvl));
  var scaled = CONFIG.walls[0].maxHp * getWallPowerMult(r);
  var tierFloor = CONFIG.walls[safeLvl].maxHp;
  return Math.min(CONFIG.ranking.maxStatClamp, cleanNum(Math.max(tierFloor, scaled)));
}

function getTarSlowCap(tower) {
  if (tower && typeof tower === 'object') {
    return hasTowerTalent(tower, 'chunky-gravy') ? CONFIG.economy.tarSlowTalentCap : CONFIG.economy.tarSlowCap;
  }
  return findBestTowerWithTalent('chunky-gravy') ? CONFIG.economy.tarSlowTalentCap : CONFIG.economy.tarSlowCap;
}

function formatNum(n) {
  if (typeof n !== 'number' || !Number.isFinite(n)) return '0';
  var neg = n < 0;
  var v = Math.abs(n);
  if (v < 1000) return (neg ? '-' : '') + String(Math.floor(v));
  var suffixes = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi'];
  var tier = Math.floor(Math.log10(v) / 3);
  if (tier < suffixes.length) {
    var scaled = v / Math.pow(1000, tier);
    if (scaled >= 999.95 && tier + 1 < suffixes.length) {
      tier += 1;
      scaled = v / Math.pow(1000, tier);
    } else if (scaled >= 999.95 && tier + 1 >= suffixes.length) {
      tier = suffixes.length;
    }
    if (tier < suffixes.length) {
      var decs = scaled < 10 ? 2 : 1;
      var str = scaled.toFixed(decs).replace(/\.0+$/, '').replace(/(\.\d*[1-9])0+$/, '$1');
      return (neg ? '-' : '') + str + suffixes[tier];
    }
  }
  var exp = Math.floor(Math.log10(v));
  var mant = v / Math.pow(10, exp);
  if (mant >= 9.95) {
    exp += 1;
    mant = 1;
  }
  var mStr = mant.toFixed(1).replace(/\.0+$/, '');
  return (neg ? '-' : '') + mStr + 'e' + exp;
}

function formatDuration(totalSec) {
  var s = Math.max(0, Math.floor(totalSec));
  var h = Math.floor(s / 3600);
  var m = Math.floor((s % 3600) / 60);
  var rem = s % 60;
  if (h > 0) return h + 'h ' + m + 'm';
  if (m > 0) return m + 'm ' + rem + 's';
  return rem + 's';
}

function findCatalogItem(slot, id) {
  var list = CONFIG.WARDROBE_CATALOG[slot] || [];
  for (var i = 0; i < list.length; i++) {
    if (list[i].id === id) return list[i];
  }
  return null;
}

function sanitizeName(raw) {
  if (typeof raw !== 'string') return CONFIG.defaultName;
  return raw.replace(/\s+/g, ' ').trim().slice(0, CONFIG.maxNameLength) || CONFIG.defaultName;
}

function sanitizeOwnedItems(raw) {
  var base = defaultOwnedItems();
  if (!raw || typeof raw !== 'object') return base;
  SLOT_ORDER.forEach(function (slot) {
    var arr = Array.isArray(raw[slot]) ? raw[slot] : [];
    var starter = base[slot][0];
    var set = [starter];
    arr.forEach(function (id) {
      if (id !== starter && findCatalogItem(slot, id) && set.indexOf(id) === -1) set.push(id);
    });
    base[slot] = set;
  });
  return base;
}

function sanitizeEquipped(raw, owned) {
  var def = defaultEquipped();
  var safeOwned = sanitizeOwnedItems(owned);
  if (!raw || typeof raw !== 'object') return def;
  SLOT_ORDER.forEach(function (slot) {
    var id = raw[slot];
    if (typeof id === 'string' && safeOwned[slot].indexOf(id) !== -1 && findCatalogItem(slot, id)) {
      def[slot] = id;
    }
  });
  return def;
}

function sanitizeIdMap(raw, validMap) {
  var out = {};
  if (!raw || typeof raw !== 'object') return out;
  Object.keys(raw).forEach(function (k) {
    if (raw[k] && validMap[k]) out[k] = true;
  });
  return out;
}

function sanitizeRankMap(raw, validMap) {
  var out = {};
  if (!raw || typeof raw !== 'object') return out;
  Object.keys(raw).forEach(function (k) {
    var spec = validMap[k];
    if (!spec) return;
    var val = raw[k];
    var maxR = (typeof spec.maxRank === 'number' && Number.isFinite(spec.maxRank)) ? Math.floor(spec.maxRank) : 999;
    var rank = 0;
    if (val === true) {
      rank = 1;
    } else if (typeof val === 'number' && Number.isFinite(val)) {
      rank = Math.floor(val);
    }
    rank = Math.max(0, Math.min(maxR, rank));
    if (rank >= 1) out[k] = rank;
  });
  return out;
}

function isBossEnemy(enemy) {
  if (!enemy) return false;
  var spec = CONFIG.enemies[enemy.type];
  return Boolean(enemy.boss || (spec && spec.boss) || enemy.type === 'boss');
}

function isHeavyEnemy(enemy) {
  if (!enemy) return false;
  if (isBossEnemy(enemy)) return true;
  return enemy.type === 'brute' || enemy.type === 'ram' || enemy.type === 'shielder' || enemy.type === 'raccoon-tank' || enemy.type === 'cart-rush' || enemy.type === 'hawk-rider';
}

function sanitizeBestiary(raw) {
  var out = {};
  if (!raw || typeof raw !== 'object') return out;
  Object.keys(raw).forEach(function (k) {
    if (!CONFIG.enemies[k]) return;
    var entry = raw[k];
    if (!entry || typeof entry !== 'object') return;
    var kills = Math.max(0, Math.floor(clamp(entry.kills, 0, 1e12, 0)));
    var seen = Boolean(entry.seen) || kills > 0;
    if (seen) out[k] = { seen: true, kills: kills };
  });
  return out;
}

function recordBestiarySeen(type) {
  if (devBenchmarkActive) return;
  if (!CONFIG.enemies[type]) return;
  if (!state.bestiary || typeof state.bestiary !== 'object') state.bestiary = {};
  if (!state.bestiary[type]) {
    state.bestiary[type] = { seen: true, kills: 0 };
  } else {
    state.bestiary[type].seen = true;
  }
}

function recordBestiaryKill(type) {
  if (devBenchmarkActive) return;
  if (!CONFIG.enemies[type]) return;
  if (!state.bestiary || typeof state.bestiary !== 'object') state.bestiary = {};
  if (!state.bestiary[type]) {
    state.bestiary[type] = { seen: true, kills: 1 };
  } else {
    state.bestiary[type].seen = true;
    state.bestiary[type].kills = Math.min(1e12, (state.bestiary[type].kills || 0) + 1);
  }
}

function sanitizeEnemy(raw) {
  if (!raw || typeof raw !== 'object') return null;
  var type = CONFIG.enemies[raw.type] ? raw.type : 'footman';
  var spec = CONFIG.enemies[type];
  var maxClamp = CONFIG.ranking.maxStatClamp;
  var maxHp = clamp(raw.maxHp, 1, maxClamp, spec.hp);
  var poppedBalloon = Boolean(raw.poppedBalloon);
  var poppedMount = Boolean(raw.poppedMount);
  var landed = Boolean(raw.landed);
  var ninjaSurged = Boolean(raw.ninjaSurged);
  var droppedBomb = Boolean(raw.droppedBomb);
  var disguiseBlown = Boolean(raw.disguiseBlown);
  var isFlying = Boolean(spec.flying) && !poppedBalloon && !poppedMount && !landed;
  var hoverHeight = typeof spec.hoverHeight === 'number' ? spec.hoverHeight : 19;
  var moveStyle = spec.moveStyle || (isFlying ? 'glide' : 'march');
  var isBurrow = moveStyle === 'burrow';
  var popped = Boolean(raw.popped);
  var rawLaneOff = typeof raw.laneOffsetY === 'number' && Number.isFinite(raw.laneOffsetY)
    ? raw.laneOffsetY
    : (((Math.max(1, Math.floor(clamp(raw.id, 1, 1e9, 1))) * 37) % 23) - 10);
  var laneOffsetY = spec.boss ? clamp(rawLaneOff, -4, 4, 0) : clamp(rawLaneOff, -11, 13, 0);
  return {
    id: Math.max(1, Math.floor(clamp(raw.id, 1, 1e9, 1))),
    type: type,
    x: clamp(raw.x, CONFIG.world.wallFrontX - 4, Math.max(CONFIG.world.maxLaneWidth + 480, getSpawnX() + 80), getSpawnX()),
    y: isFlying ? CONFIG.world.groundY - hoverHeight : CONFIG.world.groundY,
    laneOffsetY: laneOffsetY,
    hp: clamp(raw.hp, 1, maxHp, maxHp),
    maxHp: maxHp,
    speed: clamp(raw.speed, 4, 150, spec.speed),
    damage: clamp(raw.damage, 1, maxClamp, spec.damage),
    attackCd: clamp(raw.attackCd, 0.2, 5, spec.attackCd),
    attackTimer: clamp(raw.attackTimer, 0, 5, 0.4),
    gold: Math.max(1, cleanNum(clamp(raw.gold, 1, maxClamp, spec.gold))),
    armor: clamp(raw.armor, 0, 0.75, spec.armor),
    slowResist: clamp(typeof raw.slowResist === 'number' ? raw.slowResist : spec.slowResist, 0, 0.9, spec.slowResist || 0),
    radius: spec.radius,
    flying: isFlying,
    hoverHeight: hoverHeight,
    ranged: Boolean(spec.ranged),
    throwRange: spec.throwRange || 0,
    projStyle: spec.projStyle || 'acorn',
    boss: Boolean(spec.boss),
    moveStyle: moveStyle,
    sapper: Boolean(spec.sapper),
    hopY: 0,
    moveTimer: clamp(raw.moveTimer, 0, 20, 0),
    burrowed: isBurrow && !popped && (typeof raw.burrowed === 'boolean' ? raw.burrowed : true),
    popped: popped,
    poppedBalloon: poppedBalloon,
    poppedMount: poppedMount,
    landed: landed,
    ninjaSurged: ninjaSurged,
    ninjaSurgeTimer: clamp(raw.ninjaSurgeTimer, 0, 5, 0),
    droppedBomb: droppedBomb,
    disguiseBlown: disguiseBlown,
    vaultTimer: 0,
    vaultCd: 0,
    bardTimer: clamp(raw.bardTimer, 0, 5, 1.2),
    bardPulseFx: 0,
    bardBuffTimer: clamp(raw.bardBuffTimer, 0, 5, 0),
    wizardShieldCd: clamp(raw.wizardShieldCd, 0, 6, spec.shieldAuraCd ? 1.4 : 0),
    wizardShieldTimer: clamp(raw.wizardShieldTimer, 0, 6, 0),
    wizardShieldPulseFx: 0,
    djTimer: clamp(raw.djTimer, 0, 6, spec.djAuraCd ? 1.4 : 0),
    djPulseFx: 0,
    djBuffTimer: clamp(raw.djBuffTimer, 0, 6, 0),
    stepShakeCd: clamp(raw.stepShakeCd, 0, 5, spec.stepShakeInterval ? 0.8 : 0),
    contrailTimer: 0,
    hopYellCd: 0,
    burstLeft: 0,
    burstTimer: 0,
    burrowDustTimer: 0,
    slowTimer: clamp(raw.slowTimer, 0, 10, 0),
    slowFactor: clamp(raw.slowFactor, 0, CONFIG.economy.tarSlowTalentCap, 0),
    chillTimer: clamp(raw.chillTimer, 0, 10, 0),
    chillSlow: clamp(raw.chillSlow, 0, 0.75, 0),
    chillVuln: clamp(raw.chillVuln, 0, 0.6, 0),
    cryoBrittle: Boolean(raw.cryoBrittle),
    cryoBrittleMult: clamp(raw.cryoBrittleMult, 1, 3, 1),
    cryoBrittleCrack: clamp(raw.cryoBrittleCrack, 0, 0.5, 0),
    frostbiteDps: clamp(raw.frostbiteDps, 0, maxClamp, 0),
    frostbiteDroolMult: clamp(raw.frostbiteDroolMult, 1, 5, 2.0),
    frostbiteArmorPierce: clamp(raw.frostbiteArmorPierce, 0, 1, 0.5),
    freezeTimer: clamp(raw.freezeTimer, 0, 5, 0),
    freezeBumpSlow: Boolean(raw.freezeBumpSlow),
    acidStacks: Math.floor(clamp(raw.acidStacks, 0, 5, 0)),
    acidTimer: clamp(raw.acidTimer, 0, 15, 0),
    acidShred: clamp(raw.acidShred, 0, CONFIG.ranking.alchemistShredCap, 0),
    stunTimer: clamp(raw.stunTimer, 0, 5, 0),
    ccImmuneTimer: 0,
    kbDrTimer: 0,
    kbDrStacks: 0,
    thermalShockKbCd: 0,
    plungerTimer: clamp(raw.plungerTimer, 0, 10, 0),
    plungerDmgRed: clamp(raw.plungerDmgRed, 0, 0.75, 0),
    songbirdTagged: Boolean(raw.songbirdTagged),
    taxTagged: Boolean(raw.taxTagged),
    taxGoldBonus: clamp(raw.taxGoldBonus, 0, 2, 0),
    inTar: false,
    inFlamingTar: false,
    inBogTar: false,
    hitFlash: 0,
    bobPhase: clamp(raw.bobPhase, 0, 100, Math.random() * 6.28)
  };
}

function sanitizeProjectile(raw) {
  if (!raw || typeof raw !== 'object') return null;
  var maxClamp = CONFIG.ranking.maxStatClamp;
  var style = typeof raw.style === 'string' ? raw.style : 'bolt';
  var src = typeof raw.source === 'string' ? raw.source : (style === 'arrow' ? 'arrow' : (style === 'tar' ? 'tar' : (style === 'boulder' ? 'trebuchet' : (style === 'mortar' ? 'mortar' : 'main'))));
  return {
    x: clamp(raw.x, -40, Math.max(CONFIG.world.maxLaneWidth + 460, getActiveRightWorldX() + 120), CONFIG.world.wallFrontX),
    y: clamp(raw.y, -40, CONFIG.world.height + 40, CONFIG.world.parapetY),
    vx: clamp(raw.vx, -800, 800, 260),
    vy: clamp(raw.vy, -800, 800, 0),
    gravity: clamp(raw.gravity, 0, 600, 0),
    damage: clamp(raw.damage, 0, maxClamp, 8),
    splashRadius: clamp(raw.splashRadius, 0, 120, 0),
    color: typeof raw.color === 'string' && /^#[0-9a-fA-F]{6}$/.test(raw.color) ? raw.color : '#9cc4e8',
    style: style,
    source: src,
    towerLvl: Math.floor(clamp(raw.towerLvl, 1, 4, 1)),
    mutated50: Boolean(raw.mutated50),
    isBomblet: Boolean(raw.isBomblet),
    extraBomblets: Math.floor(clamp(raw.extraBomblets, 0, 10, 0)),
    pierceLeft: Math.floor(clamp(raw.pierceLeft, 0, 20, 0)),
    piercedCount: Math.floor(clamp(raw.piercedCount, 0, 20, 0)),
    bounceLeft: Math.floor(clamp(raw.bounceLeft, 0, 6, 0)),
    hitIds: Array.isArray(raw.hitIds) ? raw.hitIds.filter(function (id) { return typeof id === 'number'; }).slice(0, 24) : [],
    knockback: clamp(raw.knockback, 0, 80, 0),
    armorPierce: clamp(raw.armorPierce, 0, 1, 0),
    heavyBonus: clamp(raw.heavyBonus, 1, 5, 1),
    isCrit: Boolean(raw.isCrit),
    isSuperCrit: Boolean(raw.isSuperCrit),
    critMult: clamp(raw.critMult, 1, 1000, 1.8),
    canRicochet: Boolean(raw.canRicochet),
    ricochetLeft: Math.floor(clamp(raw.ricochetLeft, 0, 12, raw.canRicochet ? 1 : 0)),
    isDiamond: Boolean(raw.isDiamond),
    plungerSec: clamp(raw.plungerSec, 0, 15, 0),
    stunDur: clamp(raw.stunDur, 0, 5, 0),
    bossStunDur: clamp(raw.bossStunDur, 0, 3, 0),
    weaponId: typeof raw.weaponId === 'string' && KING_WEAPON_BY_ID[raw.weaponId] ? raw.weaponId : null,
    chillSlow: clamp(raw.chillSlow, 0, 0.75, 0),
    chillDur: clamp(raw.chillDur, 0, 15, 0),
    chillVuln: clamp(raw.chillVuln, 0, 0.6, 0),
    freezeDur: clamp(raw.freezeDur, 0, 5, 0),
    acidShred: clamp(raw.acidShred, 0, CONFIG.ranking.alchemistShredCap, 0),
    acidDur: clamp(raw.acidDur, 0, 20, 0),
    acidMaxStacks: Math.floor(clamp(raw.acidMaxStacks, 0, 5, 0)),
    perPierceBonus: clamp(raw.perPierceBonus, 0, 1000, 0),
    spin: clamp(raw.spin, 0, 100, 0),
    trail: [],
    tarSpec: style === 'tar' || (raw.tarSpec && typeof raw.tarSpec === 'object') ? {
      slow: clamp(raw.tarSpec && raw.tarSpec.slow, 0.1, 0.75, 0.34),
      dps: clamp(raw.tarSpec && raw.tarSpec.dps, 1, maxClamp, 7),
      radius: clamp(raw.tarSpec && raw.tarSpec.radius, 20, 90, 40),
      duration: clamp(raw.tarSpec && raw.tarSpec.duration, 1, 15, 4.4),
      mutated50: Boolean(raw.tarSpec && raw.tarSpec.mutated50),
      slowCap: clamp(raw.tarSpec && raw.tarSpec.slowCap, 0.2, 0.75, CONFIG.economy.tarSlowCap),
      chunkyGravy: Boolean(raw.tarSpec && raw.tarSpec.chunkyGravy),
      chunkyCoatDur: clamp(raw.tarSpec && raw.tarSpec.chunkyCoatDur, 0, 10, 0),
      flamingCroutons: Boolean(raw.tarSpec && raw.tarSpec.flamingCroutons),
      burnDpsMult: clamp(raw.tarSpec && raw.tarSpec.burnDpsMult, 0, 3, 0),
      refluxDmg: clamp(raw.tarSpec && raw.tarSpec.refluxDmg, 0, maxClamp, 0),
      refluxRadius: clamp(raw.tarSpec && raw.tarSpec.refluxRadius, 0, 120, 48),
      refluxCd: clamp(raw.tarSpec && raw.tarSpec.refluxCd, 0.1, 5, 0.60),
      monsoonRootDur: clamp(raw.tarSpec && raw.tarSpec.monsoonRootDur, 0, 5, 0),
      monsoonRootImmuneCd: clamp(raw.tarSpec && raw.tarSpec.monsoonRootImmuneCd, 0, 15, 3.5),
      bogAcidMult: clamp(raw.tarSpec && raw.tarSpec.bogAcidMult, 1, 4, 1)
    } : null,
    life: clamp(raw.life, 0.05, 8, 3)
  };
}

function computeDefaultTowerInvested(type, level, branch) {
  var spec = CONFIG.towerTypes[type];
  if (!spec) return 0;
  var total = 0;
  for (var l = 1; l <= level; l++) {
    if (l >= 3 && branch && spec.branches && spec.branches[branch] && spec.branches[branch].levels[l]) {
      total += spec.branches[branch].levels[l].cost;
    } else if (spec.levels[l]) {
      total += spec.levels[l].cost;
    }
  }
  return total;
}

function sanitizeTowerTalentsMap(rawMap, towerType) {
  var clean = {};
  if (!rawMap || typeof rawMap !== 'object' || !towerType) return clean;
  var keys = Object.keys(rawMap);
  for (var i = 0; i < keys.length; i++) {
    var tid = keys[i];
    var tObj = TALENT_BY_ID[tid];
    if (!tObj || tObj.tree !== towerType) continue;
    var val = rawMap[tid];
    if (val === true || (typeof val === 'number' && Number.isFinite(val) && Math.floor(val) >= 1)) {
      clean[tid] = 1;
    }
  }
  return clean;
}

function sanitizeTowerSlot(raw) {
  if (!raw || typeof raw !== 'object') return null;
  var type = CONFIG.towerTypes[raw.type] ? raw.type : null;
  if (!type) return null;
  var typeSpec = CONFIG.towerTypes[type];
  var rank = Math.floor(clamp(raw.rank, 1, CONFIG.ranking.maxRank, 1));
  var savedLevel = Math.floor(clamp(raw.level, 1, 4, 1));
  var level = Math.max(savedLevel, getRankVisualLevel(rank));
  var branch = (typeSpec.branches && (raw.branch === 'a' || raw.branch === 'b')) ? raw.branch : null;
  if (rank < 25 && level < 3) branch = null;
  if ((rank >= 25 || level >= 3) && typeSpec.branches && !branch) branch = 'a';
  var targetMode = TARGET_MODES.indexOf(raw.targetMode) !== -1 ? raw.targetMode : 'first';
  var fallbackInvested = computeDefaultTowerInvested(type, level, branch);
  var investedGold = typeof raw.investedGold === 'number' && Number.isFinite(raw.investedGold) && raw.investedGold >= 0
    ? Math.min(CONFIG.ranking.maxStatClamp, cleanNum(raw.investedGold))
    : fallbackInvested;
  return {
    type: type,
    level: level,
    rank: rank,
    branch: branch,
    targetMode: targetMode,
    autoBuy: Boolean(raw.autoBuy),
    investedGold: investedGold,
    talents: sanitizeTowerTalentsMap(raw.talents, type),
    cooldown: clamp(raw.cooldown, 0, 12, 0.3),
    burstLeft: Math.floor(clamp(raw.burstLeft, 0, 12, 0)),
    burstTimer: clamp(raw.burstTimer, 0, 3, 0),
    panicCd: clamp(raw.panicCd, 0, 20, 0),
    recoil: clamp(raw.recoil, 0, 1, 0),
    hasteTimer: clamp(raw.hasteTimer, 0, 20, 0),
    hasteBonus: clamp(raw.hasteBonus, 0, 1.5, 0),
    hasteCrit: clamp(raw.hasteCrit, 0, 1.0, 0),
    hasteCritMult: clamp(raw.hasteCritMult, 0, 5, 0),
    hasteJittery: Boolean(raw.hasteJittery),
    hasteHappyHour: Boolean(raw.hasteHappyHour),
    silenceTimer: clamp(raw.silenceTimer, 0, 10, 0),
    shotCount: Math.floor(clamp(raw.shotCount, 0, 1e9, 0)),
    sealHitCount: Math.floor(clamp(raw.sealHitCount, 0, 1e9, 0)),
    iglooCd: clamp(raw.iglooCd, 0, 30, 0),
    boilingOilCd: clamp(raw.boilingOilCd, 0, 20, 4.0),
    belchCd: clamp(raw.belchCd, 0, 10, 0),
    facing: raw.facing === -1 ? -1 : 1
  };
}

function sanitizeTowerSlots(raw) {
  var slots = defaultTowerSlots();
  if (Array.isArray(raw.towerSlots)) {
    for (var i = 0; i < slots.length; i++) {
      slots[i] = sanitizeTowerSlot(raw.towerSlots[i]);
    }
    return slots;
  }
  // Seamless v1 migration from single archerLevel / tarLevel into Wall 1 & Wall 2
  var oldArcher = Math.floor(clamp(raw.archerLevel, 0, 4, 0));
  var oldTar = Math.floor(clamp(raw.tarLevel, 0, 4, 0));
  if (oldArcher > 0) {
    slots[0] = {
      type: 'archer',
      level: oldArcher,
      rank: 1,
      branch: null,
      targetMode: 'first',
      autoBuy: false,
      investedGold: computeDefaultTowerInvested('archer', oldArcher),
      talents: {},
      cooldown: clamp(raw.archerCooldown, 0, 5, 0.4),
      burstLeft: 0,
      burstTimer: 0,
      panicCd: 0,
      recoil: 0,
      hasteTimer: 0,
      hasteBonus: 0,
      hasteCrit: 0,
      hasteCritMult: 0,
      hasteJittery: false,
      hasteHappyHour: false,
      silenceTimer: 0,
      shotCount: 0,
      sealHitCount: 0,
      iglooCd: 0,
      boilingOilCd: 4.0,
      belchCd: 0,
      facing: 1
    };
  }
  if (oldTar > 0) {
    slots[1] = {
      type: 'tar',
      level: oldTar,
      rank: 1,
      branch: null,
      targetMode: 'first',
      autoBuy: false,
      investedGold: computeDefaultTowerInvested('tar', oldTar),
      talents: {},
      cooldown: clamp(raw.tarCooldown, 0, 10, 1.0),
      burstLeft: 0,
      burstTimer: 0,
      panicCd: 0,
      recoil: 0,
      hasteTimer: 0,
      hasteBonus: 0,
      hasteCrit: 0,
      hasteCritMult: 0,
      hasteJittery: false,
      hasteHappyHour: false,
      silenceTimer: 0,
      shotCount: 0,
      sealHitCount: 0,
      iglooCd: 0,
      boilingOilCd: 4.0,
      belchCd: 0,
      facing: 1
    };
  }
  return slots;
}

function sanitizeTarZone(raw) {
  if (!raw || typeof raw !== 'object') return null;
  var isUtilityZeroDps = Boolean(raw.coffeePuddle || raw.garlicButter || raw.aisleSpill);
  var zone = {
    x: clamp(raw.x, CONFIG.world.wallFrontX + 10, Math.max(CONFIG.world.maxLaneWidth + 380, getActiveRightWorldX() - 10), 320),
    radius: clamp(raw.radius, 20, 90, 38),
    slow: clamp(raw.slow, 0, 0.75, raw.coffeePuddle ? 0 : 0.34),
    dps: clamp(raw.dps, 0, CONFIG.ranking.maxStatClamp, isUtilityZeroDps ? 0 : 5),
    remaining: clamp(raw.remaining, 0.1, 15, 3)
  };
  if (raw.coffeePuddle) {
    zone.coffeePuddle = true;
    zone.acidShred = clamp(raw.acidShred, 0.05, 0.75, 0.14);
    zone.acidDur = clamp(raw.acidDur, 0.5, 15, 4.0);
    zone.acidMaxStacks = Math.floor(clamp(raw.acidMaxStacks, 1, 10, 3));
  }
  if (raw.garlicButter) zone.garlicButter = true;
  if (raw.soapZone) zone.soapZone = true;
  if (raw.aisleSpill) zone.aisleSpill = true;
  if (raw.mutated50) zone.mutated50 = true;
  if (typeof raw.slowCap === 'number' && Number.isFinite(raw.slowCap)) {
    zone.slowCap = clamp(raw.slowCap, 0.2, 0.75, CONFIG.economy.tarSlowCap);
  }
  if (raw.chunkyGravy) {
    zone.chunkyGravy = true;
    zone.chunkyCoatDur = clamp(raw.chunkyCoatDur, 0.5, 10, 2.8);
  }
  if (raw.flamingCroutons) {
    zone.flamingCroutons = true;
    zone.burnDpsMult = clamp(raw.burnDpsMult, 0, 3, 0.65);
    zone.refluxDmg = clamp(raw.refluxDmg, 0, CONFIG.ranking.maxStatClamp, 0);
    zone.refluxRadius = clamp(raw.refluxRadius, 16, 120, 48);
    zone.refluxCd = clamp(raw.refluxCd, 0.1, 5, 0.60);
  }
  if (typeof raw.monsoonRootDur === 'number' && raw.monsoonRootDur > 0) {
    zone.monsoonRootDur = clamp(raw.monsoonRootDur, 0, 5, 0.80);
    zone.monsoonRootImmuneCd = clamp(raw.monsoonRootImmuneCd, 0, 15, 3.5);
  }
  if (typeof raw.bogAcidMult === 'number' && raw.bogAcidMult > 1) {
    zone.bogAcidMult = clamp(raw.bogAcidMult, 1, 4, 2.0);
  }
  if (typeof raw.jacuzziTimer === 'number' && raw.jacuzziTimer > 0) {
    zone.jacuzziTimer = clamp(raw.jacuzziTimer, 0, 15, 0);
    zone.jacuzziTick = clamp(raw.jacuzziTick, 0, 2, 0.35);
    zone.jacuzziDmg = clamp(raw.jacuzziDmg, 0, CONFIG.ranking.maxStatClamp, 0);
  }
  return zone;
}

function sanitizeSpawnEntry(raw) {
  if (typeof raw === 'string' && CONFIG.enemies[raw]) {
    return { type: raw, delay: 3.0 };
  }
  if (raw && typeof raw === 'object' && CONFIG.enemies[raw.type]) {
    return {
      type: raw.type,
      delay: clamp(raw.delay, 0.15, 20, 3.0)
    };
  }
  return null;
}

function isKingWeaponPrestigeUnlocked(weaponOrId, prestigeOverride) {
  var spec = typeof weaponOrId === 'string' ? KING_WEAPON_BY_ID[weaponOrId] : weaponOrId;
  if (!spec) return false;
  var req = spec.requiresPrestige || 0;
  if (req <= 0) return true;
  var pLvl = typeof prestigeOverride === 'number' ? prestigeOverride : getPrestigeLevel();
  return pLvl >= req;
}

function sanitizeKingWeapons(rawMap, prestigeLevel) {
  var clean = { 'butter-knife': 1 };
  var hasPLvl = typeof prestigeLevel === 'number' && Number.isFinite(prestigeLevel);
  if (rawMap && typeof rawMap === 'object') {
    var keys = Object.keys(rawMap);
    for (var i = 0; i < keys.length; i++) {
      var id = keys[i];
      var spec = KING_WEAPON_BY_ID[id];
      if (!spec) continue;
      if (hasPLvl && (spec.requiresPrestige || 0) > prestigeLevel) continue;
      var saved = Math.floor(clamp(rawMap[id], 0, CONFIG.ranking.maxRank, 0));
      // Migrate legacy rank-based saves: rank >= 25 -> 2 (Augmented), 1..24 -> 1 (Unlocked);
      // new saves store 0 (locked), 1 (unlocked), or 2 (augmented).
      if (saved === 2 || saved >= 25) clean[id] = 2;
      else if (saved >= 1) clean[id] = 1;
    }
  }
  if (!clean['butter-knife'] || clean['butter-knife'] < 1) clean['butter-knife'] = 1;
  return clean;
}

function sanitizeState(raw) {
  if (!raw || typeof raw !== 'object') return createDefaultState();
  var maxClamp = CONFIG.ranking.maxStatClamp;
  var wallRank = Math.floor(clamp(raw.wallRank, 1, CONFIG.ranking.maxRank, 1));
  var savedWallLevel = Math.floor(clamp(raw.wallLevel, 0, CONFIG.walls.length - 1, 0));
  var wallLevel = Math.max(savedWallLevel, getWallVisualLevel(wallRank));
  var maxHp = getWallMaxHpForRank(wallRank, wallLevel);
  var wave = Math.floor(clamp(raw.wave, 1, CONFIG.ranking.maxWave, 1));
  var bestWave = Math.floor(clamp(raw.bestWave, wave, CONFIG.ranking.maxWave, wave));
  var prestigeLevel = Math.floor(clamp(raw.prestigeLevel, 0, CONFIG.prestige.maxPrestige, 0));
  var prestigeBestWave = Math.floor(clamp(raw.prestigeBestWave, bestWave, CONFIG.ranking.maxWave, bestWave));
  var totalAbdications = Math.floor(clamp(raw.totalAbdications, 0, CONFIG.prestige.maxAbdications, 0));
  var owned = sanitizeOwnedItems(raw.ownedItems);
  var equipped = sanitizeEquipped(raw.equipped, owned);
  var nameUnlocked = Boolean(raw.nameUnlocked);
  var defaultArch = getWaveArchetype(wave).id;
  var migratedWallHp = clamp(raw.wallHp, 0, maxHp, maxHp);
  var wasDefeated = Boolean(raw.gameOver) || migratedWallHp <= 0;
  var kingWeapons = sanitizeKingWeapons(raw.kingWeapons, prestigeLevel);
  var equippedKingWeapon = (typeof raw.equippedKingWeapon === 'string' && kingWeapons[raw.equippedKingWeapon] >= 1)
    ? raw.equippedKingWeapon
    : 'butter-knife';
  var kingRank = Math.floor(clamp(raw.kingRank, 1, CONFIG.ranking.maxRank, 1));
  var kingTalents = {};
  var rawKt = (raw.kingTalents && typeof raw.kingTalents === 'object') ? raw.kingTalents : {};
  var rawTal = (raw.talents && typeof raw.talents === 'object') ? raw.talents : {};
  var migratedRefund = 0;
  Object.keys(rawKt).forEach(function (tid) {
    var val = rawKt[tid];
    var r = val === true ? 1 : (typeof val === 'number' && Number.isFinite(val) && val > 0 ? Math.floor(val) : 0);
    if (r <= 0) return;
    if (KING_TALENT_BY_ID[tid]) {
      kingTalents[tid] = 1;
    } else if (LEGACY_KING_TALENTS_META[tid]) {
      if (tid === 'bread-fund' && raw.kingMasteryGold !== undefined) return;
      var meta = LEGACY_KING_TALENTS_META[tid];
      var legRef = getRankCost(meta.cost, meta.costGrowth, Math.min(999, r));
      if (Number.isFinite(legRef) && legRef > 0) {
        migratedRefund = Math.min(maxClamp, migratedRefund + legRef);
      }
    }
  });
  // Also migrate any ultra-legacy arsenal keys stored in raw.talents
  Object.keys(rawTal).forEach(function (tid) {
    if (!LEGACY_KING_TALENTS_META[tid]) return;
    var val = rawTal[tid];
    var r = val === true ? 1 : (typeof val === 'number' && Number.isFinite(val) && val > 0 ? Math.floor(val) : 0);
    if (r <= 0) return;
    if (tid === 'bread-fund' && raw.kingMasteryGold !== undefined) return;
    if (!rawKt[tid]) {
      var meta = LEGACY_KING_TALENTS_META[tid];
      var legRef2 = getRankCost(meta.cost, meta.costGrowth, Math.min(999, r));
      if (Number.isFinite(legRef2) && legRef2 > 0) {
        migratedRefund = Math.min(maxClamp, migratedRefund + legRef2);
      }
    }
  });
  // Lossless v1 migration: refund 100% of gold spent on legacy King Mastery (per-weapon dmg/spd/crit + global Bread Fund)
  var legacyMasteryGoldRanks = Math.floor(clamp(raw.kingMasteryGold, 0, 999, 0));
  if (legacyMasteryGoldRanks > 0) {
    var gmSpec = LEGACY_KING_MASTERY_META.gold;
    var gmRef = getRankCost(gmSpec.cost, gmSpec.costGrowth, legacyMasteryGoldRanks);
    if (Number.isFinite(gmRef) && gmRef > 0) {
      migratedRefund = Math.min(maxClamp, migratedRefund + gmRef);
    }
  }
  if (raw.kingMastery && typeof raw.kingMastery === 'object') {
    var legacyStatKeys = ['dmg', 'spd', 'crit'];
    Object.keys(raw.kingMastery).forEach(function (wid) {
      var weaponSpec = KING_WEAPON_BY_ID[wid];
      if (!weaponSpec) return;
      var entry = raw.kingMastery[wid];
      if (!entry || typeof entry !== 'object') return;
      for (var lsi = 0; lsi < legacyStatKeys.length; lsi++) {
        var sk = legacyStatKeys[lsi];
        var lRank = Math.floor(clamp(entry[sk], 0, 999, 0));
        if (lRank <= 0) continue;
        var lSpec = LEGACY_KING_MASTERY_META[sk];
        var lBaseCost = Math.max(lSpec.cost, Math.round((weaponSpec.unlockCost || 0) * 0.30));
        var lRef = getRankCost(lBaseCost, lSpec.costGrowth, lRank);
        if (Number.isFinite(lRef) && lRef > 0) {
          migratedRefund = Math.min(maxClamp, migratedRefund + lRef);
        }
      }
    });
  }
  // Migrate legacy multi-rank tower talents (rank > 1): clamp to 1 and refund removed ranks 2..oldRank
  Object.keys(rawTal).forEach(function (tid) {
    var tObj = TALENT_BY_ID[tid];
    if (!tObj || tObj.tree === 'arsenal') return;
    var val = rawTal[tid];
    if (typeof val === 'number' && Number.isFinite(val) && Math.floor(val) > 1) {
      var oldRank = Math.floor(val);
      var lMeta = LEGACY_TOWER_TALENTS_META[tid];
      var capOld = lMeta ? lMeta.maxRank : 999;
      var extraRanks = Math.max(0, Math.min(capOld, oldRank) - 1);
      if (extraRanks > 0 && lMeta) {
        var extraRefund = getRankCost(lMeta.cost * lMeta.costGrowth, lMeta.costGrowth, extraRanks);
        if (Number.isFinite(extraRefund) && extraRefund > 0) {
          migratedRefund = Math.min(maxClamp, migratedRefund + extraRefund);
        }
      }
    }
  });
  var rawTowerTalents = sanitizeRankMap(raw.talents, TALENT_BY_ID);
  var legacyTowerTalents = {};
  Object.keys(rawTowerTalents).forEach(function (tid) {
    var tObj = TALENT_BY_ID[tid];
    if (tObj && tObj.tree !== 'arsenal') legacyTowerTalents[tid] = 1;
  });
  var towerSlots = sanitizeTowerSlots(raw);
  // One-time v1 migration: move legacy shared tower talents from global state.talents into per-tower tower.talents
  // (or refund exact talent.cost if 0 towers of that type are currently placed).
  var legacyTalentIds = Object.keys(legacyTowerTalents);
  if (legacyTalentIds.length > 0) {
    var placedByType = {};
    for (var msi = 0; msi < towerSlots.length; msi++) {
      var mTw = towerSlots[msi];
      if (!mTw) continue;
      if (!placedByType[mTw.type]) placedByType[mTw.type] = [];
      placedByType[mTw.type].push(mTw);
    }
    for (var lti = 0; lti < legacyTalentIds.length; lti++) {
      var lTid = legacyTalentIds[lti];
      var lTObj = TALENT_BY_ID[lTid];
      if (!lTObj || lTObj.tree === 'arsenal') continue;
      var matchingTowers = placedByType[lTObj.tree];
      if (matchingTowers && matchingTowers.length > 0) {
        for (var mti = 0; mti < matchingTowers.length; mti++) {
          if (!matchingTowers[mti].talents) matchingTowers[mti].talents = {};
          matchingTowers[mti].talents[lTid] = 1;
        }
      } else if (typeof lTObj.cost === 'number' && Number.isFinite(lTObj.cost) && lTObj.cost > 0) {
        migratedRefund = Math.min(maxClamp, migratedRefund + lTObj.cost);
      }
    }
  }
  var cleanTowerTalents = {};
  var lastSeenAt = (typeof raw.lastSeenAt === 'number' && Number.isFinite(raw.lastSeenAt) && raw.lastSeenAt > 0)
    ? raw.lastSeenAt
    : 0;
  var baseGold = cleanNum(clamp(raw.gold, 0, maxClamp, getPrestigeStartGold(prestigeLevel)));
  var finalGold = migratedRefund > 0 ? Math.min(maxClamp, cleanNum(baseGold + migratedRefund)) : baseGold;
  var hasExistingProgress = wave > 1 || bestWave > 1 || towerSlots.some(Boolean);
  var uiTourSeen = typeof raw.uiTourSeen === 'boolean' ? raw.uiTourSeen : hasExistingProgress;

  var clean = {
    wave: wave,
    bestWave: bestWave,
    prestigeLevel: prestigeLevel,
    prestigeBestWave: prestigeBestWave,
    totalAbdications: totalAbdications,
    prestigeAnnounced: Boolean(raw.prestigeAnnounced),
    gold: finalGold,
    wallHp: wasDefeated ? maxHp : migratedWallHp,
    weaponLevel: Math.floor(clamp(raw.weaponLevel, 0, 5, 0)),
    kingWeapons: kingWeapons,
    equippedKingWeapon: equippedKingWeapon,
    kingRank: kingRank,
    kingTalents: kingTalents,
    wallLevel: wallLevel,
    wallRank: wallRank,
    towerSlots: towerSlots,
    // TODO (DEV ONLY): Remove 3x speed before final release
    speed: raw.speed === 3 ? 3 : (raw.speed === 2 ? 2 : 1),
    userPaused: raw.userPaused !== false,
    autoNextWave: raw.autoNextWave !== false,
    autoFarmOnDefeat: Boolean(raw.autoFarmOnDefeat),
    seenFarmTutorial: Boolean(raw.seenFarmTutorial),
    seenAutoFarmTip: Boolean(raw.seenAutoFarmTip),
    uiTourSeen: uiTourSeen,
    autoBuyEnabled: Boolean(raw.autoBuyEnabled),
    autoBuyKing: Boolean(raw.autoBuyKing),
    autoBuyWall: Boolean(raw.autoBuyWall),
    lastSeenAt: lastSeenAt,
    farmingMode: Boolean(raw.farmingMode) || (wasDefeated && wave < bestWave),
    respawnTimer: clamp(raw.respawnTimer, 0, CONFIG.economy.farmRespawnSec, 0),
    waveInProgress: wasDefeated ? false : Boolean(raw.waveInProgress),
    waveArchetype: CONFIG.waveArchetypes[raw.waveArchetype] ? raw.waveArchetype : defaultArch,
    waveEnemyGold: Math.max(1, cleanNum(clamp(raw.waveEnemyGold, 1, maxClamp, 15))),
    campaignCleared: Boolean(raw.campaignCleared) || bestWave > CONFIG.campaignWaves,
    endlessMode: Boolean(raw.endlessMode) || wave > CONFIG.campaignWaves,
    victoryBanner: Boolean(raw.victoryBanner),
    farmLoops: Math.floor(clamp(raw.farmLoops, 0, 999999, 0)),
    activeBuff: raw.activeBuff && typeof raw.activeBuff === 'object' && raw.activeBuff.remaining > 0 ? {
      label: typeof raw.activeBuff.label === 'string' ? raw.activeBuff.label.slice(0, 16) : 'Haste',
      mult: clamp(raw.activeBuff.mult, 1.05, 2.0, 1.3),
      remaining: clamp(raw.activeBuff.remaining, 0.1, 60, 8)
    } : null,
    ownedItems: owned,
    equipped: equipped,
    nameUnlocked: nameUnlocked,
    kingName: nameUnlocked ? sanitizeName(raw.kingName) : CONFIG.defaultName,
    talents: cleanTowerTalents,
    treasury: sanitizeIdMap(raw.treasury, TREASURY_BY_ID),
    treasuryDisabled: sanitizeTreasuryDisabled(raw.treasuryDisabled),
    bestiary: sanitizeBestiary(raw.bestiary),
    trophies: sanitizeTrophies(raw.trophies),
    stats: sanitizeStats(raw.stats),
    enemies: wasDefeated ? [] : (Array.isArray(raw.enemies) ? raw.enemies.map(sanitizeEnemy).filter(Boolean) : []),
    projectiles: wasDefeated ? [] : (Array.isArray(raw.projectiles) ? raw.projectiles.map(sanitizeProjectile).filter(Boolean) : []),
    tarZones: wasDefeated ? [] : (Array.isArray(raw.tarZones) ? raw.tarZones.map(sanitizeTarZone).filter(Boolean) : []),
    spawnQueue: wasDefeated ? [] : (Array.isArray(raw.spawnQueue) ? raw.spawnQueue.map(sanitizeSpawnEntry).filter(Boolean).slice(0, 300) : []),
    spawnTimer: clamp(raw.spawnTimer, 0, 20, 0),
    weaponCooldown: clamp(raw.weaponCooldown, 0, 5, 0.3),
    focusEnemyId: wasDefeated ? null : (typeof raw.focusEnemyId === 'number' ? raw.focusEnemyId : null),
    nextEntityId: Math.max(1, Math.floor(clamp(raw.nextEntityId, 1, 1e9, 1))),
    gameOver: false,
    bubble: raw.bubble && typeof raw.bubble === 'object' && typeof raw.bubble.text === 'string' ? {
      text: raw.bubble.text.slice(0, 140),
      remaining: clamp(raw.bubble.remaining, 0, 10, CONFIG.bubbleDurationSec),
      sticky: Boolean(raw.bubble.sticky)
    } : null
  };
  if (clean.wave < clean.bestWave && raw.farmingMode === undefined && !wasDefeated) clean.farmingMode = false;
  var maxId = 0;
  for (var i = 0; i < clean.enemies.length; i++) {
    if (clean.enemies[i].id > maxId) maxId = clean.enemies[i].id;
  }
  if (clean.nextEntityId <= maxId) clean.nextEntityId = maxId + 1;
  if (clean.focusEnemyId !== null && !clean.enemies.some(function (e) { return e.id === clean.focusEnemyId; })) {
    clean.focusEnemyId = null;
  }
  return clean;
}

function isSimPaused() {
  return welcomeScreenOpen || state.userPaused || shellSleeping || document.hidden || defeatModalOpen || offlineModalOpen || autofarmTipOpen || uiTourOpen;
}
function isAmbiancePaused() {
  if (welcomeScreenOpen && !shellSleeping && !document.hidden) return false;
  return isSimPaused();
}
function getWallSpec() {
  var base = CONFIG.walls[state.wallLevel] || CONFIG.walls[0];
  return {
    name: base.name,
    cost: base.cost,
    maxHp: getWallMaxHpForRank(state.wallRank, state.wallLevel),
    armor: base.armor,
    style: base.style,
    wallColor: base.wallColor,
    trimColor: base.trimColor
  };
}
function getTalentMaxRank(talent) {
  if (!talent) return 1;
  return typeof talent.maxRank === 'number' ? talent.maxRank : 1;
}
function getKingTalentRank(id) {
  var v = state.kingTalents && state.kingTalents[id];
  if (v === true) return 1;
  return (typeof v === 'number' && Number.isFinite(v) && v > 0) ? 1 : 0;
}
function resolveTowerInstance(towerOrSlotIdx) {
  if (typeof towerOrSlotIdx === 'number') {
    return (state && state.towerSlots && state.towerSlots[towerOrSlotIdx]) || null;
  }
  return (towerOrSlotIdx && typeof towerOrSlotIdx === 'object') ? towerOrSlotIdx : null;
}
function hasTowerTalent(towerOrSlotIdx, talentId) {
  var tw = resolveTowerInstance(towerOrSlotIdx);
  if (!tw || !tw.talents || !talentId) return false;
  var tal = TALENT_BY_ID[talentId];
  if (!tal || tal.tree !== tw.type) return false;
  var v = tw.talents[talentId];
  return v === true || (typeof v === 'number' && Number.isFinite(v) && v > 0);
}
function getTowerTalentCount(towerOrSlotIdx) {
  var tw = resolveTowerInstance(towerOrSlotIdx);
  if (!tw || !tw.talents) return 0;
  var count = 0;
  var keys = Object.keys(tw.talents);
  for (var i = 0; i < keys.length; i++) {
    if (hasTowerTalent(tw, keys[i])) count++;
  }
  return count;
}
function getTowerTalentSpend(towerOrSlotIdx) {
  var tw = resolveTowerInstance(towerOrSlotIdx);
  if (!tw || !tw.talents) return 0;
  var total = 0;
  var keys = Object.keys(tw.talents);
  for (var i = 0; i < keys.length; i++) {
    var tid = keys[i];
    if (!hasTowerTalent(tw, tid)) continue;
    var tal = TALENT_BY_ID[tid];
    if (tal && typeof tal.cost === 'number' && Number.isFinite(tal.cost) && tal.cost > 0) {
      total += tal.cost;
    }
  }
  return Math.min(CONFIG.ranking.maxStatClamp, cleanNum(total));
}
function findBestTowerWithTalent(talentId) {
  var tal = TALENT_BY_ID[talentId];
  if (!tal || tal.tree === 'arsenal' || !state || !state.towerSlots) return null;
  var best = null;
  var bestRank = -1;
  for (var i = 0; i < CONFIG.towerSlots.length; i++) {
    var tw = state.towerSlots[i];
    if (!tw || tw.type !== tal.tree) continue;
    if (!hasTowerTalent(tw, talentId)) continue;
    var r = Math.max(1, Math.floor(tw.rank || 1));
    if (r > bestRank) {
      bestRank = r;
      best = { slotIdx: i, tower: tw };
    }
  }
  return best;
}
function getTalentRank(id, towerOrSlotIdx) {
  if (KING_TALENT_BY_ID[id]) return getKingTalentRank(id);
  if (towerOrSlotIdx !== undefined && towerOrSlotIdx !== null) {
    return hasTowerTalent(towerOrSlotIdx, id) ? 1 : 0;
  }
  return findBestTowerWithTalent(id) ? 1 : 0;
}
function hasKingTalent(id) {
  return getKingTalentRank(id) > 0;
}
function hasTalent(id, towerOrSlotIdx) {
  return getTalentRank(id, towerOrSlotIdx) > 0;
}
function getTalentNextCost(talent, fromRank) {
  if (!talent) return Infinity;
  var r = Math.max(0, Math.floor(fromRank || 0));
  var maxR = getTalentMaxRank(talent);
  if (r >= maxR) return Infinity;
  if (maxR <= 1 || !talent.costGrowth) return talent.cost;
  return talent.cost * Math.pow(talent.costGrowth, r);
}
function getTalentBuyBundle(talent, mode, gold) {
  if (!talent) return { qty: 0, cost: 0, affordable: false, isMax: mode === 'max', capped: true, nextRank: 0 };
  var curRank = getTalentRank(talent.id);
  var maxRank = getTalentMaxRank(talent);
  var remaining = Number.isFinite(maxRank) ? Math.max(0, maxRank - curRank) : 1;
  if (remaining <= 0) {
    return { qty: 0, cost: 0, affordable: false, isMax: mode === 'max', capped: true, nextRank: curRank };
  }
  if (maxRank <= 1) {
    var oneCost = talent.cost;
    var canOne = Number.isFinite(oneCost) && gold >= oneCost;
    return { qty: canOne ? 1 : (mode === 'max' ? 0 : 1), cost: oneCost, affordable: canOne, isMax: false, capped: false, nextRank: 1 };
  }
  var firstCost = getTalentNextCost(talent, curRank);
  var growth = talent.costGrowth || 1.22;
  if (mode === 'max') {
    var afford = Math.min(remaining, getMaxAffordableRanks(gold, firstCost, growth));
    if (afford >= 1) {
      return { qty: afford, cost: getRankCost(firstCost, growth, afford), affordable: true, isMax: true, capped: false, nextRank: curRank + afford };
    }
    return { qty: 0, cost: getRankCost(firstCost, growth, 1), affordable: false, isMax: true, capped: false, nextRank: curRank + 1 };
  }
  var want = Math.max(1, Math.floor(Number(mode) || 1));
  var q = Math.min(remaining, want);
  var cost = getRankCost(firstCost, growth, q);
  return { qty: q, cost: cost, affordable: Number.isFinite(cost) && gold >= cost, isMax: false, capped: false, nextRank: curRank + q };
}
function getTalentSpentGold(talent, rank) {
  var r = Math.max(0, Math.floor(rank || 0));
  if (!talent || r <= 0) return 0;
  if (getTalentMaxRank(talent) <= 1 || !talent.costGrowth) return talent.cost;
  return getRankCost(talent.cost, talent.costGrowth, r);
}
function formatTalentRankBadge(talent, rank) {
  var maxR = getTalentMaxRank(talent);
  if (maxR <= 1) return rank > 0 ? '\u2713' : '';
  if (rank >= maxR) return 'MAX';
  if (!Number.isFinite(maxR) || maxR >= 999) return 'R' + rank + '/\u221e';
  return 'R' + rank + '/' + maxR;
}
function formatMultShort(m) {
  if (!Number.isFinite(m)) return '\u221ex';
  if (m >= 1000) return formatNum(m) + 'x';
  if (m >= 100) return m.toFixed(0) + 'x';
  if (m >= 10) return m.toFixed(1).replace(/\.0$/, '') + 'x';
  return m.toFixed(2).replace(/\.00$/, '').replace(/(\.\d)0$/, '$1') + 'x';
}
function getHighestTowerRank(towerType) {
  var maxR = getMaxTowerRank(towerType);
  return maxR > 0 ? maxR : 1;
}
function getTowerTalentScale(towerOrType, rankOverride) {
  var rank = 1;
  if (typeof rankOverride === 'number' && Number.isFinite(rankOverride)) {
    rank = Math.max(1, Math.floor(rankOverride));
  } else if (towerOrType && typeof towerOrType === 'object' && typeof towerOrType.rank === 'number') {
    rank = Math.max(1, Math.floor(towerOrType.rank));
  } else if (typeof towerOrType === 'string') {
    rank = getHighestTowerRank(towerOrType);
  }
  var milestones = Math.floor(rank / 25);
  return {
    rank: rank,
    milestones: milestones,
    tierStep: Math.min(6, milestones),
    powerMult: getRankPowerMult(rank),
    gentleMult: 1 + Math.min(8, milestones) * 0.15
  };
}
function getTowerTalentEffect(towerOrSlotIdx, id, rankOverride) {
  var tw = resolveTowerInstance(towerOrSlotIdx);
  if (!tw || !hasTowerTalent(tw, id)) return null;
  var rank = (typeof rankOverride === 'number' && Number.isFinite(rankOverride))
    ? Math.max(1, Math.floor(rankOverride))
    : Math.max(1, Math.floor(tw.rank || 1));
  return getTalentEffect(id, { preview: true, rank: rank });
}
function getTalentEffect(id, towerOrOpts) {
  var tal = TALENT_BY_ID[id];
  if (!tal) return null;
  var isObj = Boolean(towerOrOpts && typeof towerOrOpts === 'object');
  var preview = Boolean(isObj && towerOrOpts.preview);
  var isTowerObj = Boolean(isObj && typeof towerOrOpts.type === 'string' && towerOrOpts.talents !== undefined);
  var scaleRank = null;
  if (!preview) {
    if (isTowerObj) {
      if (!hasTowerTalent(towerOrOpts, id)) return null;
      scaleRank = Math.max(1, Math.floor(towerOrOpts.rank || 1));
    } else {
      var bestOwner = findBestTowerWithTalent(id);
      if (!bestOwner) return null;
      scaleRank = Math.max(1, Math.floor(bestOwner.tower.rank || 1));
    }
  }
  if (typeof towerOrOpts === 'number' && Number.isFinite(towerOrOpts)) {
    scaleRank = Math.max(1, Math.floor(towerOrOpts));
  } else if (isObj && typeof towerOrOpts.rank === 'number' && Number.isFinite(towerOrOpts.rank)) {
    scaleRank = Math.max(1, Math.floor(towerOrOpts.rank));
  }
  var scale = getTowerTalentScale(tal.tree, scaleRank);
  var tRank = scale.rank;
  var ms = scale.milestones;
  switch (id) {
    // Songbird Perch (archer) — 3 x 3 x 2
    case 'caffeinated-archers': return {
      burstCount: Math.min(7, (tal.baseBurstCount || 4) + Math.floor(tRank / 25)),
      burstGap: tal.burstGap || 0.10,
      cdMult: tal.cdMult || 1.55,
      dmgMult: 1.0
    };
    case 'ricochet-feathers': return {
      range: tal.range || 85,
      bounces: Math.min(5, 2 + Math.floor(tRank / 25)),
      dmgMult: 0.65
    };
    case 'dive-bomber-flock': return {
      markDur: 3.0,
      markCritBonus: 0.25,
      flyerDropPx: 20
    };
    case 'plunger-arrows': return {
      duration: 5.0,
      dmgReduction: Math.min(tal.redCap || 0.55, 0.35 + Math.floor(tRank / 25) * 0.05),
      interruptSec: 0.35
    };
    case 'tax-collection': return {
      goldBonus: Math.min(0.85, 0.45 + Math.floor(tRank / 5) * 0.01),
      critChipFrac: 0.08,
      maxYoinksPerEnemy: 3
    };
    case 'synergy-songbird-chill': return {
      twinDmgMult: 0.70,
      refreshSec: 2.5
    };
    case 'panic-volley': {
      var pArrows = Math.min(12, 6 + Math.floor(tRank / 25));
      return {
        triggerDist: tal.triggerDist || 120,
        arrowCount: pArrows,
        renderArrows: pArrows,
        overflowDmgMult: 1,
        knockback: 22,
        cooldown: 3.5
      };
    }
    case 'symphony-of-feathers': return {
      everyN: 8,
      waveDmgMult: 1.50,
      cdShaveSec: 0.60,
      shaveRange: 170
    };
    // Caustic Toad (tar) — 3 x 3 x 2
    case 'chunky-gravy': return {
      radiusMult: 1.35,
      bonusDuration: 2.5,
      bonusSlow: 0.14,
      slowCap: 0.60,
      coatDur: 2.8
    };
    case 'spite-spikes': return {
      wallHpFrac: Math.min(0.18, 0.08 + Math.floor(tRank / 25) * 0.025),
      flatMult: 1 + Math.min(8, ms) * 0.30,
      droolDur: 2.5
    };
    case 'tongue-snatch': return {
      everyN: 2,
      yankPx: 35
    };
    case 'flaming-croutons': return {
      burnDpsMult: 0.65,
      splashDmgMult: 0.45,
      splashRadius: 48,
      detonateCd: 0.60
    };
    case 'duct-tape-masonry': return {
      blockChance: Math.min(0.40, 0.25 + Math.floor(tRank / 25) * 0.03)
    };
    case 'synergy-toad-barista': return {
      acidDurMult: 2.0,
      belchCd: 1.5
    };
    case 'boiling-oil-surplus': return {
      cooldown: 8.0,
      triggerDist: tal.triggerDist || 100,
      wallHpFrac: 0.06,
      dmgMult: 1.65 + Math.min(8, ms) * 0.25,
      knockback: tal.knockback || 40
    };
    case 'ribbit-monsoon': return {
      everyN: 3,
      globCount: 3,
      rootDur: 1.10,
      rootImmuneCd: 3.0
    };
    // Toadstool Bombardier (mortar) — 3 x 3 x 2
    case 'extra-gunpowder': return {
      cloudDur: 3.0,
      cloudRadiusMult: 1.35,
      splashSoftCap: tal.splashSoftCap || 95,
      cloudDpsMult: 0.35,
      wallAtkSlow: 0.20
    };
    case 'shrapnel-shells': return {
      bounces: 2,
      bounceDmgMults: [1.0, 0.70, 0.45],
      armorCrack: 0.10,
      armorCrackDur: 4.0
    };
    case 'mortar-arc-barrage': return {
      shellCount: 3,
      dmgMult: 0.55,
      spreadPx: 38
    };
    case 'concussive-blast': return {
      stunDur: 0.90,
      bossStunDur: 0.30
    };
    case 'rapid-loader': return {
      primeDur: 4.0,
      chainDmgMult: 0.65,
      chainRadius: 52,
      maxChainDepth: 2
    };
    case 'synergy-mortar-frost': return {
      bonusDmgMult: 0.60,
      ringRadius: tal.ringRadius || 58,
      knockback: tal.knockback || 14,
      procCd: 0.80,
      kbCd: tal.kbCd || 1.5
    };
    case 'cluster-bombard': return {
      bombletCount: Math.min(8, 4 + Math.floor(tRank / 25)),
      bombletDmgMult: 0.52,
      bombletSplashMult: tal.bombletSplashMult || 0.55
    };
    case 'fairy-ring-artillery': return {
      everyN: 5,
      ringDur: 5.0,
      maxRings: 2,
      ringRadius: 34,
      miniDmgMult: 0.40,
      internalCd: 0.35
    };
    // Seal Sentry (frost) — 3 x 3 x 2
    case 'deep-chill': return {
      pierce: 4,
      bonusDur: typeof tal.bonusDur === 'number' ? tal.bonusDur : 1.2,
      bonusSlow: 0.16,
      slowCap: tal.slowCap || 0.40
    };
    case 'cryo-brittle': return {
      bonusMult: 1.35,
      armorCrack: 0.15
    };
    case 'icicle-hail': return {
      icicleCount: 3,
      dmgMult: 0.55
    };
    case 'frostbite-bite': return {
      dpsMult: 0.65,
      droolRateMult: 2.0,
      armorPierce: tal.armorPierce || 0.50
    };
    case 'flash-freeze': return {
      everyN: 3,
      freezeDur: 1.1,
      bossFreezeDur: 0.35,
      bumpSlow: 0.35,
      bumpDur: 0.45
    };
    case 'synergy-seal-songbird': return {
      bonusMult: 0.35,
      sealDmgMult: 0.65,
      radius: 68,
      chillSlow: 0.28,
      chillDur: 3.0,
      procCd: 0.40
    };
    case 'shatter-storm': return {
      shardCount: Math.min(10, 5 + Math.floor(tRank / 25)),
      sealDmgMult: 0.55,
      chillSlow: tal.chillSlow || 0.25,
      chillDur: tal.chillDur || 1.0
    };
    case 'glacier-barricade': return {
      interval: 14.0,
      duration: 4.5,
      novaDmgMult: 1.80,
      novaRadius: 72,
      chillSlow: 0.35,
      chillDur: 3.0
    };
    // Badger Barista (alchemist) — 3 x 3 x 2
    case 'double-corked': return {
      puddleDur: 3.5,
      puddleRadius: 34,
      bonusDur: 2.0
    };
    case 'corrosive-mix': return {
      maxSplashTargets: 0,
      splashRadius: 52,
      dmgMult: 1.25,
      shredCap: 0.65,
      bonusShred: 0.14
    };
    case 'iced-coffee-tonic': return {
      chillSlow: 0.20,
      chillDur: 2.5
    };
    case 'liquid-courage': return {
      critBonus: 0.25,
      critMult: 1.8,
      sparkShred: 0.08,
      sparkDur: 3.0
    };
    case 'splash-brew': return {
      buffTargets: tRank >= 50 ? CONFIG.towerSlots.length : 3
    };
    case 'synergy-barista-king': return {
      everyN: 3,
      kingAtkSpdBonus: 0.35,
      kingDur: 4.0
    };
    case 'philosophers-keg': return {
      everyN: tRank >= 50 ? 1 : 2,
      fallbackHaste: 0.30,
      fallbackHasteDur: tal.fallbackHasteDur || 3.5,
      fallbackAcidShred: 0.14,
      fallbackAcidStacks: 3
    };
    case 'espresso-overdrive': return {
      critEvery: 6,
      duration: 3.5,
      fireRateBonus: 0.30,
      goldBonus: 0.25,
      cooldown: 8.0
    };
    // Quill Marksman (ballista) — 3 x 3 x 2
    case 'barbed-tips': return {
      bleedDpsFrac: 0.45,
      bleedDur: 3.0,
      fastTickMult: 1.5
    };
    case 'quick-crank': return {
      quillCount: 3,
      dmgMult: 0.55
    };
    case 'harpooning-tether': return {
      yankFrac: 0.65,
      slowFactor: 0.30,
      slowDur: 1.5
    };
    case 'piercing-momentum': return {
      perPierceBonus: 0.35 + Math.floor(tRank / 25) * 0.05
    };
    case 'heavy-bolts': return {
      bonusPierce: 2,
      bonusKnockback: 16
    };
    case 'synergy-marksman-debuff': return {
      minEffects: 2,
      armorPierce: 0.60
    };
    case 'siege-skewer': return {
      everyN: 3,
      dmgMult: 2.5,
      pierce: tal.pierce || 99,
      speed: tal.speed || 700
    };
    case 'quill-storm-execute': return {
      hpThreshold: 0.20,
      bossThreshold: 0.10,
      miniCount: 6,
      miniDmgMult: 0.60
    };
    default: return null;
  }
}
function getTalentStatSummary(tal, towerRankOverride) {
  if (!tal) return '';
  if (KING_TALENT_BY_ID[tal.id]) {
    return hasKingTalent(tal.id) ? 'Active (Equipped)' : 'One-time unlock';
  }
  var tRank = (typeof towerRankOverride === 'number' && Number.isFinite(towerRankOverride))
    ? Math.max(1, Math.floor(towerRankOverride))
    : getHighestTowerRank(tal.tree);
  var eff = getTalentEffect(tal.id, { preview: true, rank: tRank });
  if (!eff) return '';
  switch (tal.id) {
    case 'caffeinated-archers':
      return eff.burstCount + '-drop rapid burst swoop';
    case 'ricochet-feathers':
      return eff.bounces + ' bounces (85px) @ 65% DMG';
    case 'dive-bomber-flock':
      return 'Anti-air dive + MARKED! (+25% Crit, 3s)';
    case 'plunger-arrows':
      return '-' + Math.round(eff.dmgReduction * 100) + '% Wall DMG + first-hit interrupt';
    case 'tax-collection':
      return '+' + Math.round(eff.goldBonus * 100) + '% tagged kill gold + Crit YOINK!';
    case 'synergy-songbird-chill':
      return 'Twin 70% dive-bird + refresh Chill/Acid';
    case 'panic-volley':
      return eff.renderArrows + '-bird KB fan (120px, 3.5s CD)';
    case 'symphony-of-feathers':
      return 'Every 8th: 150% wave + -0.6s nearby CD';
    case 'chunky-gravy':
      return '+35% wide, +2.5s dur, 60% slow, anti-hop';
    case 'spite-spikes':
      return Math.round(eff.wallHpFrac * 100) + '% Wall HP thorns + drool coat';
    case 'tongue-snatch':
      return 'Every 2nd: yank closest foe 35px back';
    case 'flaming-croutons':
      return 'Ember burn + 45% fiery splash (King/Toadstool)';
    case 'duct-tape-masonry':
      return Math.round(eff.blockChance * 100) + '% BOING! wall-hit block';
    case 'synergy-toad-barista':
      return '2x Acid-Shred dur + Barista buff BURP!';
    case 'boiling-oil-surplus':
      return '8s wall wave (' + formatMultShort(eff.dmgMult) + ' + 6% Wall HP)';
    case 'ribbit-monsoon':
      return 'Every 4th: 3 globs + 0.8s puddle root';
    case 'extra-gunpowder':
      return '3s Spore Cloud (+35% rad, -20% enemy atk spd)';
    case 'shrapnel-shells':
      return '2 bounces (100%\u219270%\u219245%) + -10% armor';
    case 'mortar-arc-barrage':
      return '3-shroom carpet spread (55% DMG each)';
    case 'concussive-blast':
      return '0.9s stun (0.3s boss) + strip Bard buff';
    case 'rapid-loader':
      return '4s Spore-Prime \u2192 65% DMG death POP!';
    case 'synergy-mortar-frost':
      return '+60% steam-shatter ring vs Chilled/Frozen';
    case 'cluster-bombard':
      return eff.bombletCount + ' mini-shrooms @ 52% DMG';
    case 'fairy-ring-artillery':
      return 'Every 5th: 5s ring pops 40% mini-shells';
    case 'deep-chill':
      return 'Rolling snowboulder: 4 pierce, +1.2s chill, 40% slow';
    case 'cryo-brittle':
      return '+35% Toadstool/Marksman DMG & -15% armor';
    case 'icicle-hail':
      return '3 arcing icicles @ 55% DMG (pops balloons)';
    case 'frostbite-bite':
      return formatNum(cleanNum(CONFIG.towerTypes.frost.levels[1].damage * getRankPowerMult(tRank) * getPrestigeDamageMult() * eff.dpsMult)) + ' frost DPS (2x in drool)';
    case 'flash-freeze':
      return 'Every 3rd hit: 1.1s freeze (0.35s boss) + ice block';
    case 'synergy-seal-songbird':
      return '+25% ice windburst on Songbird/Marksman hits';
    case 'shatter-storm':
      return eff.shardCount + ' ice shards @ 55% Seal DMG on chilled kill';
    case 'glacier-barricade':
      return 'Every 14s: 4.5s Igloo stall \u2192 180% Seal nova';
    case 'double-corked':
      return '3.5s Acid coffee puddle & +2s Haste dur';
    case 'corrosive-mix':
      return '4-foe foam splash, -65% shred, strips buffs';
    case 'iced-coffee-tonic':
      return '20% chill (2.5s) + Acid-Shred simultaneously';
    case 'liquid-courage':
      return '+25% Crit (1.8x) + jittery armor-shred sparks';
    case 'splash-brew':
      return 'Buffs ' + eff.buffTargets + ' towers (all ' + CONFIG.towerSlots.length + ' at R50+)';
    case 'synergy-barista-king':
      return 'Every 3rd: +35% King Atk Spd (4s) + Crit';
    case 'philosophers-keg':
      return (eff.everyN === 1 ? 'Every action' : 'Every 2nd') + ': Roast Splash + Haste Elixir';
    case 'espresso-overdrive':
      return '3.5s Happy Hour: +30% fire rate & +25% gold';
    case 'barbed-tips':
      return '45% shot DMG/s bleed (3s, AP, 1.5x vs fast)';
    case 'quick-crank':
      return '3-quill horizontal fan @ 55% DMG each';
    case 'harpooning-tether':
      return 'Vine-tethers pierced foes & yanks leader back';
    case 'piercing-momentum':
      return '+' + Math.round(eff.perPierceBonus * 100) + '% DMG per pierce';
    case 'heavy-bolts':
      return '+2 pierce, +16 KB & rebounds backward once';
    case 'synergy-marksman-debuff':
      return 'Guaranteed Crit & 60% AP vs 2+ status effects';
    case 'siege-skewer':
      return 'Every 3rd shot: 2.5x lane-piercing rail-quill';
    case 'quill-storm-execute':
      return 'Execute <20% HP (10% boss) \u2192 6 mini-quills';
    default:
      return '';
  }
}
function sanitizeTreasuryDisabled(rawList) {
  if (!Array.isArray(rawList)) return [];
  var out = [];
  var seen = {};
  for (var i = 0; i < rawList.length; i++) {
    var id = rawList[i];
    if (typeof id === 'string' && TREASURY_BY_ID[id] && !seen[id]) {
      seen[id] = true;
      out.push(id);
    }
  }
  return out;
}
function hasTreasury(id) {
  return Boolean(state.treasury && state.treasury[id]);
}
function isTreasuryActive(id) {
  if (!hasTreasury(id)) return false;
  return !Array.isArray(state.treasuryDisabled) || state.treasuryDisabled.indexOf(id) === -1;
}
function getKingWeaponRank(weaponId) {
  var v = (state.kingWeapons && state.kingWeapons[weaponId]) ? Math.floor(state.kingWeapons[weaponId]) : 0;
  return v >= 2 ? 2 : (v >= 1 ? 1 : 0);
}
function isKingWeaponAugmented(weaponId) {
  return getKingWeaponRank(weaponId) >= 2;
}
function getKingWeaponLevel(weaponId) {
  return getKingWeaponRank(weaponId);
}
function getEquippedKingWeaponSpec() {
  var w = KING_WEAPON_BY_ID[state.equippedKingWeapon];
  if (w && isKingWeaponPrestigeUnlocked(w)) return w;
  return CONFIG.kingArsenal[0];
}
function getKingWeaponShortName(weaponId) {
  var wid = weaponId || state.equippedKingWeapon || 'butter-knife';
  if (CONFIG.kingWeaponShortNames && CONFIG.kingWeaponShortNames[wid]) {
    return CONFIG.kingWeaponShortNames[wid];
  }
  var spec = KING_WEAPON_BY_ID[wid];
  return spec ? spec.name : 'Butter Knife';
}
function getWeaponTalentsList(weaponId) {
  var wid = weaponId || state.equippedKingWeapon || 'butter-knife';
  return CONFIG.kingWeaponTalents[wid] || [];
}
function hasEquippedKingTalent(id) {
  var kt = KING_TALENT_BY_ID[id];
  if (!kt) return false;
  return kt.weaponId === state.equippedKingWeapon && hasKingTalent(id);
}
function hasWeaponTalentFor(weaponId, id) {
  var kt = KING_TALENT_BY_ID[id];
  if (!kt || kt.weaponId !== weaponId) return false;
  return hasKingTalent(id);
}
function getKingRankFirstCost(rank) {
  var r = Math.max(1, Math.floor(rank || 1));
  return Math.max(1, CONFIG.kingRanking.baseCost * Math.pow(CONFIG.kingRanking.costGrowth, r - 1) * getPrestigeRankCostDiscount());
}
function getKingRankPowerMult(rank) {
  var r = Math.max(1, Math.floor(rank || 1));
  return Math.min(
    CONFIG.ranking.maxStatClamp,
    Math.pow(CONFIG.kingRanking.powerGrowth, r - 1)
      * Math.pow(CONFIG.kingRanking.milestoneMult, Math.floor(r / CONFIG.kingRanking.milestoneEvery))
  );
}
function getKingRankGoldMult(rankOverride) {
  var r = typeof rankOverride === 'number'
    ? Math.max(1, Math.floor(rankOverride))
    : Math.max(1, Math.floor((state && state.kingRank) || 1));
  var milestones = Math.floor(r / CONFIG.kingRanking.milestoneEvery);
  return 1 + milestones * CONFIG.kingRanking.goldPerMilestone;
}
function getKingRankBuyPlan(mode, goldOverride) {
  var curRank = Math.max(1, Math.floor((state && state.kingRank) || 1));
  var maxRank = CONFIG.ranking.maxRank;
  var remaining = Math.max(0, maxRank - curRank);
  var g = typeof goldOverride === 'number' ? goldOverride : state.gold;
  var useMode = mode !== undefined ? mode : buyQty;
  if (remaining <= 0) {
    return { qty: 0, cost: 0, affordable: false, isMax: useMode === 'max', capped: true };
  }
  var firstCost = getKingRankFirstCost(curRank);
  var growth = CONFIG.kingRanking.costGrowth;
  if (useMode === 'max') {
    var afford = Math.min(remaining, getMaxAffordableRanks(g, firstCost, growth));
    if (afford >= 1) {
      return { qty: afford, cost: getRankCost(firstCost, growth, afford), affordable: true, isMax: true, capped: false };
    }
    return { qty: 0, cost: getRankCost(firstCost, growth, 1), affordable: false, isMax: true, capped: false };
  }
  var want = Math.max(1, Math.floor(Number(useMode) || 1));
  var q = Math.min(remaining, want);
  var cost = getRankCost(firstCost, growth, q);
  return { qty: q, cost: cost, affordable: Number.isFinite(cost) && g >= cost, isMax: false, capped: false };
}
function buyKingRank(mode, opts) {
  var o = opts || {};
  if (state.gameOver) return false;
  var useMode = mode !== undefined ? mode : (typeof o.qtyOverride === 'number' ? o.qtyOverride : buyQty);
  var plan = getKingRankBuyPlan(useMode, state.gold);
  if (plan.capped || !plan.affordable || plan.qty < 1 || state.gold < plan.cost) return false;
  var curRank = Math.max(1, Math.floor(state.kingRank || 1));
  state.gold = Math.max(0, state.gold - plan.cost);
  state.kingRank = Math.min(CONFIG.ranking.maxRank, curRank + plan.qty);
  if (typeof devTelemetry !== 'undefined' && devTelemetry) {
    devTelemetry.onKingRankPurchased(plan.cost);
  }
  if (o.silent) {
    spawnParticles(CONFIG.world.kingX, CONFIG.world.kingY - 18, '#ffe89a', 4, 'spark', 0.5);
    checkTrophies();
  } else {
    sfxBuyWardrobe();
    spawnParticles(CONFIG.world.kingX, CONFIG.world.kingY - 18, '#f5c94c', plan.qty >= 10 ? 12 : 7, 'spark', 0.65);
    sayTrigger('upgrade', { sticky: isSimPaused() });
    checkTrophies();
    saveState(); syncUI(); render(true);
  }
  return true;
}
function getKingCombatStats(weaponIdOverride, tierOverride) {
  var spec = (weaponIdOverride && KING_WEAPON_BY_ID[weaponIdOverride]) ? KING_WEAPON_BY_ID[weaponIdOverride] : getEquippedKingWeaponSpec();
  var tier = typeof tierOverride === 'number' ? Math.max(1, Math.min(2, Math.floor(tierOverride))) : Math.max(1, getKingWeaponRank(spec.id) || 1);
  var isAugmented = tier >= 2 && Boolean(spec.augment);
  var aug = isAugmented ? spec.augment : null;
  var augDmgMult = aug ? (aug.dmgMult || 1.65) : 1;

  var kingRank = Math.max(1, Math.floor((state && state.kingRank) || 1));
  var rankSteps = kingRank - 1;
  var goldMult = getKingRankGoldMult(kingRank);

  var tDmgMult = getKingRankPowerMult(kingRank);

  var tAtkSpdBonus = rankSteps * CONFIG.kingRanking.atkSpdPerRank;
  var rankCrit = rankSteps * CONFIG.kingRanking.critPerRank;
  var rawCrit = rankCrit;
  var critChance = Math.min(1.0, rawCrit);
  var superCritChance = Math.min(1.0, Math.max(0, rawCrit - 1.0));
  var critCapSteps = Math.round(1 / CONFIG.kingRanking.critPerRank);
  var overflowCritSteps = Math.max(0, rankSteps - critCapSteps);
  var critMult = 1.75 + (overflowCritSteps / 10) * 0.20;

  var atkSpdMult = 1 + tAtkSpdBonus;
  var rawCooldown = spec.baseCooldown / Math.max(0.01, atkSpdMult);
  var minCd = CONFIG.ranking.kingMinCooldown;
  var cooldown = Math.max(minCd, rawCooldown);
  var cdOverflowMult = rawCooldown < minCd ? (minCd / rawCooldown) : 1;
  var damage = Math.min(
    CONFIG.ranking.maxStatClamp,
    Math.max(1, cleanNum(spec.baseDamage * augDmgMult * tDmgMult * cdOverflowMult * getPrestigeDamageMult()))
  );
  var projectileSpeed = Math.min(900, Math.round(spec.projectileSpeed));
  var baseSplash = spec.splashRadius || 0;
  var splashMult = (aug && aug.splashMult ? aug.splashMult : 1);
  if (hasWeaponTalentFor(spec.id, 'cb-liberty-bell')) splashMult *= 1.50;
  if (hasWeaponTalentFor(spec.id, 'bl-crust-frag')) splashMult *= 1.45;
  if (hasWeaponTalentFor(spec.id, 'rd-bath-salts')) splashMult *= 1.55;
  if (hasWeaponTalentFor(spec.id, 'ot-setting-ten')) splashMult *= 1.45;
  var splashRadius = Math.round((baseSplash + (aug && aug.bonusSplash ? aug.bonusSplash : 0)) * splashMult);
  var pierce = (spec.pierce || 0) + (aug && aug.bonusPierce ? aug.bonusPierce : 0);
  if (hasWeaponTalentFor(spec.id, 'yg-heavy-gander')) pierce = 99;
  var bounceCount = (spec.bounceCount || 0) + (aug && aug.bonusBounce ? aug.bonusBounce : 0);
  if (hasWeaponTalentFor(spec.id, 'rr-slapstick')) bounceCount += 3;
  var knockback = (spec.knockback || 0) + (aug && aug.bonusKnockback ? aug.bonusKnockback : 0);
  if (hasWeaponTalentFor(spec.id, 'bk-cold-butter')) knockback += 12;
  if (hasWeaponTalentFor(spec.id, 'hm-subwoofer')) knockback += 18;
  if (hasWeaponTalentFor(spec.id, 'bl-heavy-shell')) knockback += 18;
  if (hasWeaponTalentFor(spec.id, 'pc-blindfolded')) knockback += 8;
  if (hasWeaponTalentFor(spec.id, 'rd-squeaker-wave')) knockback += 16;
  if (hasWeaponTalentFor(spec.id, 'rr-into-lake')) knockback += 22;
  if (hasWeaponTalentFor(spec.id, 'yg-heavy-gander')) knockback = Math.max(22, knockback * 2);
  if (hasWeaponTalentFor(spec.id, 'dc-bulk-payload')) knockback += 24;
  var weaponStunSec = (aug && typeof aug.stunSec === 'number') ? aug.stunSec : (spec.stunSec || 0);
  var weaponBossStunSec = (aug && typeof aug.bossStunSec === 'number') ? aug.bossStunSec : (spec.bossStunSec || 0);
  if (hasWeaponTalentFor(spec.id, 'cb-liberty-bell')) {
    weaponStunSec += 0.40;
    weaponBossStunSec += 0.14;
  }
  if (hasWeaponTalentFor(spec.id, 'rr-slapstick')) {
    weaponStunSec = Math.max(weaponStunSec, 0.55);
    weaponBossStunSec = Math.max(weaponBossStunSec, 0.20);
  }
  if (hasWeaponTalentFor(spec.id, 'dc-squeaky-drift')) {
    weaponStunSec = Math.max(weaponStunSec, 0.60);
    weaponBossStunSec = Math.max(weaponBossStunSec, 0.22);
  }
  var plungerSec = (aug && typeof aug.plungerSec === 'number') ? aug.plungerSec : (spec.plungerSec || 0);

  return {
    spec: spec,
    level: tier,
    rank: tier,
    augmented: isAugmented,
    augment: aug,
    damage: damage,
    cooldown: cooldown,
    atkSpdMult: atkSpdMult,
    cdOverflowMult: cdOverflowMult,
    projectileSpeed: projectileSpeed,
    splashRadius: splashRadius,
    pierce: pierce,
    bounceCount: bounceCount,
    knockback: knockback,
    weaponStunSec: weaponStunSec,
    weaponBossStunSec: weaponBossStunSec,
    plungerSec: plungerSec,
    critChance: critChance,
    superCritChance: superCritChance,
    critMult: critMult,
    goldMult: goldMult
  };
}
function formatGold(n) {
  return formatNum(n) + 'g';
}
function isTreeUnlocked(treeId) {
  var tree = TALENT_TREE_BY_ID[treeId];
  if (!tree) return false;
  if (!tree.towerType) return true;
  return countTowersOfType(tree.towerType) > 0;
}
function getMaxPicksForTier(tier, prestigeOverride) {
  var p = typeof prestigeOverride === 'number' ? Math.max(0, Math.floor(prestigeOverride)) : getPrestigeLevel();
  if (tier === 1) {
    if (p >= 3) return 3;
    if (p >= 1) return 2;
    return 1;
  }
  if (tier === 2) {
    if (p >= 4) return 3;
    if (p >= 2) return 2;
    return 1;
  }
  if (tier === 3) {
    return p >= 5 ? 2 : 1;
  }
  return 1;
}
function getTierNodes(treeId, tier, weaponId) {
  if (treeId === 'arsenal') {
    var wid = weaponId || state.equippedKingWeapon || 'butter-knife';
    var wList = CONFIG.kingWeaponTalents[wid] || [];
    var outW = [];
    for (var wi = 0; wi < wList.length; wi++) {
      if (wList[wi].tier === tier) outW.push(wList[wi]);
    }
    return outW;
  }
  var out = [];
  for (var i = 0; i < CONFIG.talents.length; i++) {
    var t = CONFIG.talents[i];
    if (t.tree === treeId && t.tier === tier) out.push(t);
  }
  return out;
}
function getTowerOwnedCountInTier(towerOrSlotIdx, tier) {
  var tw = resolveTowerInstance(towerOrSlotIdx);
  if (!tw) return 0;
  var nodes = getTierNodes(tw.type, tier);
  var owned = 0;
  for (var i = 0; i < nodes.length; i++) {
    if (hasTowerTalent(tw, nodes[i].id)) owned++;
  }
  return owned;
}
function isTowerTierFull(towerOrSlotIdx, tier, prestigeOverride) {
  var tw = resolveTowerInstance(towerOrSlotIdx);
  if (!tw) return true;
  var cap = getTierPickCap(tw.type, tier, null, prestigeOverride);
  if (cap <= 0) return true;
  return getTowerOwnedCountInTier(tw, tier) >= cap;
}
function isTowerTalentExcluded(towerOrSlotIdx, talent, prestigeOverride) {
  var tw = resolveTowerInstance(towerOrSlotIdx);
  if (!tw || !talent || talent.tree !== tw.type) return false;
  if (hasTowerTalent(tw, talent.id)) return false;
  return isTowerTierFull(tw, talent.tier, prestigeOverride);
}
function isTowerTalentUnlocked(towerOrSlotIdx, talent) {
  var tw = resolveTowerInstance(towerOrSlotIdx);
  if (!tw || !talent || talent.tree !== tw.type) return false;
  if (isTowerTalentExcluded(tw, talent)) return false;
  if (talent.tier <= 1) return true;
  return getTowerOwnedCountInTier(tw, talent.tier - 1) > 0;
}
function getOwnedCountInTier(treeId, tier, weaponIdOrTower) {
  if (treeId === 'arsenal') {
    var wNodes = getTierNodes('arsenal', tier, weaponIdOrTower);
    var wOwned = 0;
    for (var wi = 0; wi < wNodes.length; wi++) {
      if (hasKingTalent(wNodes[wi].id)) wOwned++;
    }
    return wOwned;
  }
  var tw = resolveTowerInstance(weaponIdOrTower);
  if (tw && tw.type === treeId) {
    return getTowerOwnedCountInTier(tw, tier);
  }
  return 0;
}
function getTierPickCap(treeId, tier, weaponId, prestigeOverride) {
  var nodes = getTierNodes(treeId, tier, weaponId);
  return Math.min(nodes.length, getMaxPicksForTier(tier, prestigeOverride));
}
function getTreeMaxPossiblePicks(treeId, weaponId, prestigeOverride) {
  if (treeId === 'arsenal') {
    return getTierPickCap('arsenal', 1, weaponId, prestigeOverride)
      + getTierPickCap('arsenal', 2, weaponId, prestigeOverride)
      + getTierPickCap('arsenal', 3, weaponId, prestigeOverride);
  }
  return getMaxPicksForTier(1, prestigeOverride)
    + getMaxPicksForTier(2, prestigeOverride)
    + getMaxPicksForTier(3, prestigeOverride);
}
function isTierFull(treeId, tier, weaponIdOrTower) {
  if (treeId !== 'arsenal') {
    var tw = resolveTowerInstance(weaponIdOrTower);
    return tw ? isTowerTierFull(tw, tier) : false;
  }
  var cap = getTierPickCap(treeId, tier, weaponIdOrTower);
  if (cap <= 0) return true;
  return getOwnedCountInTier(treeId, tier, weaponIdOrTower) >= cap;
}
function isTalentExcludedByTier(talent, towerOrSlotIdx) {
  if (!talent) return false;
  if (talent.tree === 'arsenal') {
    if (hasKingTalent(talent.id)) return false;
    return isTierFull('arsenal', talent.tier, talent.weaponId);
  }
  return isTowerTalentExcluded(towerOrSlotIdx, talent);
}
function getTierFullUnlockHint(tier, prestigeLevel, tierNodeCount) {
  var p = typeof prestigeLevel === 'number' ? prestigeLevel : getPrestigeLevel();
  var nodeCount = typeof tierNodeCount === 'number' ? tierNodeCount : (tier === 3 ? 2 : 3);
  if (tier === 1) {
    if (p < 1 && nodeCount >= 2) return 'Tier 1 full \u2014 Prestige 1 unlocks +1 T1 choice!';
    if (p < 3 && nodeCount >= 3) return 'Tier 1 full \u2014 Prestige 3 unlocks +2 T1 choices!';
    return 'Tier 1 full.';
  }
  if (tier === 2) {
    if (p < 2 && nodeCount >= 2) return 'Tier 2 full \u2014 Prestige 2 unlocks +1 T2 choice!';
    if (p < 4 && nodeCount >= 3) return 'Tier 2 full \u2014 Prestige 4 unlocks +2 T2 choices!';
    return 'Tier 2 full.';
  }
  if (tier === 3) {
    if (p < 5 && nodeCount >= 2) return 'Tier 3 full \u2014 Prestige 5 unlocks +1 T3 choice!';
    return 'Tier 3 full.';
  }
  return 'Tier full.';
}
function isTalentUnlocked(talent, towerOrSlotIdx) {
  if (!talent) return false;
  if (talent.tree === 'arsenal') {
    var wid = talent.weaponId || state.equippedKingWeapon || 'butter-knife';
    if (!isKingWeaponPrestigeUnlocked(wid) || getKingWeaponRank(wid) < 1) return false;
    if (isTalentExcludedByTier(talent)) return false;
    if (talent.tier <= 1) return true;
    return getOwnedCountInTier('arsenal', talent.tier - 1, talent.weaponId) > 0;
  }
  return isTowerTalentUnlocked(towerOrSlotIdx, talent);
}
function canAffordAnyTalentForTower(slotOrTower) {
  if (!state || state.gameOver) return false;
  var tw = resolveTowerInstance(slotOrTower);
  if (!tw) return false;
  for (var i = 0; i < CONFIG.talents.length; i++) {
    var tal = CONFIG.talents[i];
    if (tal.tree !== tw.type) continue;
    if (hasTowerTalent(tw, tal.id)) continue;
    if (!isTowerTalentUnlocked(tw, tal)) continue;
    if (state.gold >= tal.cost) return true;
  }
  return false;
}
function getKingTalentRefundTotal(weaponId) {
  var wid = weaponId || state.equippedKingWeapon || 'butter-knife';
  var list = CONFIG.kingWeaponTalents[wid] || [];
  var total = 0;
  for (var i = 0; i < list.length; i++) {
    var kt = list[i];
    var r = getKingTalentRank(kt.id);
    if (r > 0) total += getTalentSpentGold(kt, r);
  }
  return Math.min(CONFIG.ranking.maxStatClamp, total);
}
function getTalentRefundTotal(towerOrSlotIdx) {
  if (towerOrSlotIdx !== undefined && towerOrSlotIdx !== null) {
    return getTowerTalentSpend(towerOrSlotIdx);
  }
  var total = 0;
  var slots = (state && state.towerSlots) || [];
  for (var i = 0; i < CONFIG.towerSlots.length; i++) {
    if (slots[i]) total += getTowerTalentSpend(slots[i]);
  }
  return Math.min(CONFIG.ranking.maxStatClamp, cleanNum(total));
}
function countOwnedKingTalents(weaponId) {
  var wid = weaponId || state.equippedKingWeapon || 'butter-knife';
  var list = CONFIG.kingWeaponTalents[wid] || [];
  var count = 0;
  for (var i = 0; i < list.length; i++) {
    if (hasKingTalent(list[i].id)) count++;
  }
  return count;
}
function countOwnedTalents(treeId, towerOrSlotIdx) {
  if (treeId === 'arsenal') return countOwnedKingTalents(state.equippedKingWeapon);
  if (towerOrSlotIdx !== undefined && towerOrSlotIdx !== null) {
    return getTowerTalentCount(towerOrSlotIdx);
  }
  var count = 0;
  var slots = (state && state.towerSlots) || [];
  for (var i = 0; i < CONFIG.towerSlots.length; i++) {
    var tw = slots[i];
    if (tw && (!treeId || tw.type === treeId)) count += getTowerTalentCount(tw);
  }
  return count;
}
function getFireRateMult() {
  var mult = state.activeBuff && state.activeBuff.remaining > 0 ? state.activeBuff.mult : 1;
  if (combat.skyPinataHasteRemaining > 0) mult *= (1 + CONFIG.skyEvents.pinataHasteBonus);
  if (combat.honkProtocolHasteRemaining > 0) mult *= 1.35;
  if (combat.happyHourRemaining > 0) mult *= 1.30;
  return mult;
}
function getEquippedItem(slot) {
  return findCatalogItem(slot, state.equipped[slot]) || CONFIG.WARDROBE_CATALOG[slot][0];
}
function getAutoPersonality() {
  var score = getEquippedItem('head').tier + getEquippedItem('outfit').tier + getEquippedItem('face').tier + getEquippedItem('prop').tier;
  return score >= 10 ? 'royal' : (score >= 4 ? 'smug' : 'humble');
}
function countExtraOwnedItems() {
  var extras = 0;
  SLOT_ORDER.forEach(function (slot) { extras += Math.max(0, state.ownedItems[slot].length - 1); });
  return extras;
}
function countTowersOfType(type) {
  var count = 0;
  var slots = state.towerSlots || [];
  for (var i = 0; i < slots.length; i++) {
    if (slots[i] && slots[i].type === type) count++;
  }
  return count;
}
function getMaxTowerLevel(type) {
  var maxLvl = 0;
  var slots = state.towerSlots || [];
  for (var i = 0; i < slots.length; i++) {
    if (slots[i] && slots[i].type === type && slots[i].level > maxLvl) maxLvl = slots[i].level;
  }
  return maxLvl;
}
function getMaxTowerRank(type) {
  var maxRank = 0;
  var slots = state.towerSlots || [];
  for (var i = 0; i < slots.length; i++) {
    if (slots[i] && slots[i].type === type) {
      var r = slots[i].rank || 1;
      if (r > maxRank) maxRank = r;
    }
  }
  return maxRank;
}
function getTowerBuildCost(type) {
  var spec = CONFIG.towerTypes[type];
  if (!spec || !spec.levels[1]) return 0;
  var existing = countTowersOfType(type);
  return cleanNum(spec.levels[1].cost * Math.pow(spec.repeatBuildMult, existing));
}
function getTowerTierName(tower) {
  if (!tower) return '';
  var typeSpec = CONFIG.towerTypes[tower.type];
  if (!typeSpec) return '';
  var lvl = Math.min(4, Math.max(1, tower.level || getRankVisualLevel(tower.rank || 1)));
  if (lvl >= 3 && typeSpec.branches) {
    var bKey = tower.branch === 'b' ? 'b' : 'a';
    var bSpec = typeSpec.branches[bKey] && typeSpec.branches[bKey].levels[lvl];
    if (bSpec && bSpec.name) return bSpec.name;
  }
  return (typeSpec.levels[lvl] && typeSpec.levels[lvl].name) || typeSpec.name;
}
function getTowerLevelSpec(tower, rankOverride) {
  if (!tower) return null;
  var typeSpec = CONFIG.towerTypes[tower.type];
  if (!typeSpec || !typeSpec.levels[1]) return null;
  var rank = typeof rankOverride === 'number' ? Math.max(1, Math.floor(rankOverride)) : Math.max(1, Math.floor(tower.rank || 1));
  var lvl = Math.max(tower.level || 1, getRankVisualLevel(rank));
  var baseLv1 = typeSpec.levels[1];
  var powerMult = getRankPowerMult(rank);
  var atkSpdMult = 1 + (rank - 1) * CONFIG.ranking.towerAtkSpdPerRank;
  var minCd = CONFIG.ranking.towerMinCooldown;
  var maxClamp = CONFIG.ranking.maxStatClamp;
  var activeBranch = (rank >= 25 || lvl >= 3) && typeSpec.branches
    ? (tower.branch === 'b' ? 'b' : 'a')
    : null;
  var tierName = getTowerTierName({ type: tower.type, level: lvl, rank: rank, branch: activeBranch });

  var baseCd = baseLv1.cooldown;
  if (tower.type === 'alchemist' && activeBranch === 'b') baseCd = 3.6;
  else if (tower.type === 'alchemist' && activeBranch === 'a') baseCd = 1.95;

  var rawCd = baseCd / Math.max(0.01, atkSpdMult);
  var cd = Math.max(minCd, rawCd);
  var cdOverflowMult = rawCd < minCd ? (minCd / rawCd) : 1;
  var prestigeDmgMult = getPrestigeDamageMult();

  if (tower.type === 'archer') {
    var rawVolleys = 1 + Math.floor(rank / CONFIG.ranking.archerVolleyEvery);
    var volleys = Math.min(CONFIG.ranking.archerVolleyCap, rawVolleys);
    var volleyOverflow = rawVolleys > volleys ? (rawVolleys / volleys) : 1;
    return {
      name: tierName,
      rank: rank,
      level: lvl,
      damage: Math.min(maxClamp, Math.max(1, cleanNum(baseLv1.damage * powerMult * cdOverflowMult * volleyOverflow * prestigeDmgMult))),
      cooldown: cd,
      volleys: volleys,
      rawVolleys: rawVolleys
    };
  }

  if (tower.type === 'tar') {
    var tarSlowCap = getTarSlowCap(tower);
    var gravyEff = getTowerTalentEffect(tower, 'chunky-gravy', rank);
    var rawTarSlow = baseLv1.slow + Math.floor(rank / 5) * 0.02 + (gravyEff ? gravyEff.bonusSlow : 0);
    var tarSlow = Math.min(tarSlowCap, rawTarSlow);
    var baseTarRadius = Math.min(68, baseLv1.radius + Math.floor(rank / 8) * 2);
    var tarRadius = gravyEff ? Math.min(90, Math.round(baseTarRadius * gravyEff.radiusMult)) : baseTarRadius;
    var baseTarDur = Math.min(7.5, baseLv1.duration + Math.floor(rank / 10) * 0.3);
    var tarDur = baseTarDur + (gravyEff ? gravyEff.bonusDuration : 0);
    return {
      name: tierName,
      rank: rank,
      level: lvl,
      slow: tarSlow,
      dps: Math.min(maxClamp, Math.max(1, cleanNum(baseLv1.dps * powerMult * cdOverflowMult * prestigeDmgMult))),
      radius: tarRadius,
      duration: tarDur,
      cooldown: cd
    };
  }

  if (tower.type === 'mortar') {
    var splash = Math.min(CONFIG.ranking.mortarSplashCap, Math.round(baseLv1.splashRadius + Math.floor(rank / 4) * 2));
    var rawExtraB = Math.floor(rank / CONFIG.ranking.mortarBombletEvery);
    var extraB = Math.min(CONFIG.ranking.mortarBombletCap, rawExtraB);
    var bOverflow = rawExtraB > extraB ? (1 + (rawExtraB - extraB) * 0.18) : 1;
    return {
      name: tierName,
      rank: rank,
      level: lvl,
      damage: Math.min(maxClamp, Math.max(1, cleanNum(baseLv1.damage * powerMult * cdOverflowMult * bOverflow * prestigeDmgMult))),
      cooldown: cd,
      splashRadius: splash,
      extraBomblets: extraB
    };
  }

  if (tower.type === 'frost') {
    var fBranchMult = activeBranch === 'a' ? 2.65 : (activeBranch === 'b' ? 1.15 : 1.0);
    var fSlow = Math.min(CONFIG.ranking.frostSlowCap, baseLv1.slow + Math.floor(rank / 6) * 0.02);
    var fSlowDur = Math.min(5.0, baseLv1.slowDur + Math.floor(rank / 15) * 0.2);
    return {
      name: tierName,
      rank: rank,
      level: lvl,
      damage: Math.min(maxClamp, Math.max(1, cleanNum(baseLv1.damage * fBranchMult * powerMult * cdOverflowMult * prestigeDmgMult))),
      cooldown: cd,
      slow: fSlow,
      slowDur: fSlowDur,
      freezeDur: activeBranch === 'a' ? (rank >= 50 ? 1.4 : 1.1) : 0,
      chillAuraRadius: activeBranch === 'b' ? (rank >= 50 ? 118 : 92) : 0,
      chillVuln: activeBranch === 'b' ? (rank >= 50 ? 0.28 : 0.22) : 0
    };
  }

  if (tower.type === 'alchemist') {
    var aBranchMult = activeBranch === 'a' ? 1.5 : (activeBranch === 'b' ? 0.85 : 1.0);
    var acidShred = 0;
    var acidDur = 0;
    var acidMaxStacks = 0;
    var alSplash = 0;
    var hasteBonus = 0;
    var hasteDur = 0;
    if (activeBranch === 'a') {
      acidMaxStacks = 3;
      var totalShred = Math.min(CONFIG.ranking.alchemistShredCap, 0.36 + Math.floor(rank / 10) * 0.04);
      acidShred = totalShred / acidMaxStacks;
      acidDur = Math.min(10.0, 5.0 + Math.floor(rank / 20) * 0.5);
      alSplash = rank >= 50 ? 34 : 0;
    } else if (activeBranch === 'b') {
      var rawHaste = 0.25 + Math.floor(rank / 8) * 0.04;
      hasteBonus = Math.min(CONFIG.ranking.alchemistHasteCap, rawHaste);
      var excessHaste = Math.max(0, rawHaste - CONFIG.ranking.alchemistHasteCap);
      hasteDur = Math.min(15.0, (rank >= 50 ? 5.0 : 4.0) + excessHaste * 6.0);
    } else {
      acidMaxStacks = rank >= 10 ? 2 : 1;
      var hybTotal = Math.min(CONFIG.ranking.alchemistShredCap, baseLv1.acidShred * acidMaxStacks + Math.floor(rank / 10) * 0.03);
      acidShred = hybTotal / acidMaxStacks;
      acidDur = 4.0 + (rank >= 10 ? 0.5 : 0);
      var rawHybHaste = baseLv1.hasteBonus + Math.floor(rank / 10) * 0.04;
      hasteBonus = Math.min(CONFIG.ranking.alchemistHasteCap, rawHybHaste);
      hasteDur = 3.0 + (rank >= 10 ? 0.5 : 0);
    }
    return {
      name: tierName,
      rank: rank,
      level: lvl,
      damage: Math.min(maxClamp, Math.max(1, cleanNum(baseLv1.damage * aBranchMult * powerMult * cdOverflowMult * prestigeDmgMult))),
      cooldown: cd,
      acidShred: acidShred,
      acidDur: acidDur,
      acidMaxStacks: acidMaxStacks,
      splashRadius: alSplash,
      hasteBonus: hasteBonus,
      hasteDur: hasteDur
    };
  }

  // ballista
  var bBranchMult = activeBranch === 'b' ? 1.35 : 1.0;
  var basePierce = activeBranch === 'a' ? (rank >= 50 ? 7 : 6) : (activeBranch === 'b' ? 1 : (baseLv1.pierce || 2));
  var rawPierce = basePierce + Math.floor(rank / CONFIG.ranking.ballistaPierceEvery);
  var pierce = Math.min(CONFIG.ranking.ballistaPierceCap, rawPierce);
  var pierceOverflow = rawPierce > pierce ? (1 + (rawPierce - pierce) * CONFIG.ranking.ballistaExcessPierceDmg) : 1;
  return {
    name: tierName,
    rank: rank,
    level: lvl,
    damage: Math.min(maxClamp, Math.max(1, cleanNum(baseLv1.damage * bBranchMult * powerMult * cdOverflowMult * pierceOverflow * prestigeDmgMult))),
    cooldown: cd,
    pierce: pierce,
    rawPierce: rawPierce,
    knockback: activeBranch === 'a' ? (rank >= 50 ? 11 : 8) : 0,
    critChance: activeBranch === 'b' ? (rank >= 50 ? 0.30 : 0.25) : 0,
    critMult: activeBranch === 'b' ? (rank >= 50 ? 1.9 : 1.8) : 1.8,
    heavyBonus: activeBranch === 'b' ? (rank >= 50 ? 1.40 : 1.30) : 1
  };
}
function getTowerRange(slotIdx, towerOrType) {
  var slot = CONFIG.towerSlots[slotIdx];
  var type = typeof towerOrType === 'string' ? towerOrType : (towerOrType && towerOrType.type);
  var spec = CONFIG.towerTypes[type];
  if (!slot || !spec) return 0;
  return slot.zone === 'wall' ? spec.wallRange : spec.range;
}
function getTowerRankSellRefund(tower) {
  if (!tower) return 0;
  return Math.min(CONFIG.ranking.maxStatClamp, cleanNum((tower.investedGold || 0) * CONFIG.economy.towerSellRefund));
}
function getTowerSellRefund(tower) {
  if (!tower) return 0;
  return Math.min(CONFIG.ranking.maxStatClamp, cleanNum(getTowerRankSellRefund(tower) + getTowerTalentSpend(tower)));
}
function canAffordAnythingNew() {
  if (isPrestigeReady()) return true;
  for (var kwi = 0; kwi < CONFIG.kingArsenal.length; kwi++) {
    var kwSpec = CONFIG.kingArsenal[kwi];
    if (!isKingWeaponPrestigeUnlocked(kwSpec)) continue;
    var kwTier = getKingWeaponRank(kwSpec.id);
    if (kwTier <= 0) {
      if (state.gold >= kwSpec.unlockCost) return true;
    } else if (kwTier === 1 && kwSpec.augment) {
      if (state.gold >= kwSpec.augment.cost) return true;
    }
  }
  var wallPlan = getBuyPlan(state.gold, getWallRankFirstCost(state.wallRank), CONFIG.ranking.wallCostGrowth, buyQty);
  if (wallPlan.affordable) return true;
  var slots = state.towerSlots || [];
  var hasEmptySlot = false;
  for (var tsi = 0; tsi < slots.length; tsi++) {
    var placed = slots[tsi];
    if (!placed) {
      hasEmptySlot = true;
    } else {
      var tPlan = getBuyPlan(state.gold, getTowerRankFirstCost(placed.type, placed.rank || 1), CONFIG.ranking.costGrowth, buyQty);
      if (tPlan.affordable) return true;
    }
  }
  if (hasEmptySlot) {
    for (var tti = 0; tti < TOWER_TYPE_ORDER.length; tti++) {
      if (state.gold >= getTowerBuildCost(TOWER_TYPE_ORDER[tti])) return true;
    }
  }
  for (var tsi2 = 0; tsi2 < CONFIG.towerSlots.length; tsi2++) {
    var placedTalTw = slots[tsi2];
    if (placedTalTw && canAffordAnyTalentForTower(placedTalTw)) return true;
  }
  for (var kwi2 = 0; kwi2 < CONFIG.kingArsenal.length; kwi2++) {
    var kwOwned = CONFIG.kingArsenal[kwi2];
    if (!isKingWeaponPrestigeUnlocked(kwOwned) || getKingWeaponRank(kwOwned.id) < 1) continue;
    var ownedWTals = getWeaponTalentsList(kwOwned.id);
    for (var kti = 0; kti < ownedWTals.length; kti++) {
      var ktal = ownedWTals[kti];
      if (!hasKingTalent(ktal.id) && isTalentUnlocked(ktal) && state.gold >= ktal.cost) return true;
    }
  }
  var kingRankPlan = getKingRankBuyPlan(buyQty, state.gold);
  if (!kingRankPlan.capped && kingRankPlan.affordable && kingRankPlan.qty >= 1) return true;
  for (var tri = 0; tri < CONFIG.treasury.length; tri++) {
    var tr = CONFIG.treasury[tri];
    if (!hasTreasury(tr.id) && state.gold >= tr.cost) return true;
  }
  for (var s = 0; s < SLOT_ORDER.length; s++) {
    var slot = SLOT_ORDER[s];
    var list = CONFIG.WARDROBE_CATALOG[slot];
    for (var i = 0; i < list.length; i++) {
      if (state.ownedItems[slot].indexOf(list[i].id) === -1 && state.gold >= list[i].cost) return true;
    }
  }
  return false;
}

// Static pixel-buffer projection helpers (360 x 220 -> main canvas)
function screenToWorld(clientX, clientY) {
  var rect = el.canvas.getBoundingClientRect();
  var sx = clientX - rect.left;
  var sy = clientY - rect.top;
  var bx = (sx - cam.offsetX) / cam.scale;
  var by = (sy - cam.offsetY) / cam.scale;
  return {
    x: bx / WORLD_TO_PX,
    y: CONFIG.world.groundY + (by - BUF_GY) / WORLD_TO_PX
  };
}

function worldToScreen(wx, wy) {
  var bx = wx * WORLD_TO_PX;
  var by = BUF_GY + (wy - CONFIG.world.groundY) * WORLD_TO_PX;
  return {
    x: bx * cam.scale + cam.offsetX,
    y: by * cam.scale + cam.offsetY
  };
}

function updateCameraTransform() {
  var targetW = CONFIG.pixel.viewWidth || BUF_W;
  var targetH = CONFIG.pixel.viewHeight || BUF_H;
  cam.scale = Math.max(0.5, Math.min(cam.cw / targetW, cam.ch / targetH));
  // Anchor the playfield flush left so the keep stays crisp and locked to the left edge
  cam.offsetX = 0;
  // Anchor the ground buffer cleanly to the bottom edge so no black bar sits beneath the dirt
  cam.offsetY = Math.max(0, Math.floor(cam.ch - BUF_H * cam.scale));
  cam.rightWorldX = getActiveRightWorldX();
}

// Silent-by-default Web Audio
function ensureAudio() {
  if (isMuted) return null;
  if (!audioCtx) {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try { audioCtx = new AC(); } catch (_err) { return null; }
  }
  if (audioCtx.state === 'suspended') audioCtx.resume().catch(function () {});
  return audioCtx;
}
function playTone(f1, f2, dur, type, vol) {
  if (devBenchmarkActive) return;
  var ac = ensureAudio();
  if (!ac) return;
  try {
    var now = ac.currentTime;
    var osc = ac.createOscillator();
    var gain = ac.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(f1, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, f2), now + dur);
    gain.gain.setValueAtTime(vol || 0.045, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain); gain.connect(ac.destination);
    osc.start(now); osc.stop(now + dur + 0.01);
  } catch (_err) {}
}
function sfxShoot(style) {
  if (style === 'cannon' || style === 'baguette-launcher') playTone(125, 44, 0.17, 'triangle', 0.07);
  else if (style === 'honk-megaphone') playTone(380, 290, 0.14, 'sawtooth', 0.04);
  else if (style === 'chaos-bell') playTone(880, 660, 0.15, 'triangle', 0.045);
  else if (style === 'rubber-duck-trebuchet') playTone(740, 960, 0.12, 'sine', 0.045);
  else if (style === 'plunger-crossbow') playTone(290, 140, 0.09, 'square', 0.032);
  else if (style === 'butter-knife') playTone(520, 320, 0.06, 'triangle', 0.03);
  else if (style === 'bread-slingshot') playTone(310, 180, 0.075, 'sine', 0.032);
  else if (style === 'royal-rake') playTone(460, 210, 0.11, 'sawtooth', 0.038);
  else if (style === 'yeet-a-goose') playTone(420, 640, 0.12, 'sawtooth', 0.042);
  else if (style === 'orbital-toast') playTone(760, 220, 0.20, 'triangle', 0.055);
  else if (style === 'destiny-cart') playTone(560, 380, 0.14, 'square', 0.036);
  else if (style === 'arcane') playTone(620, 260, 0.13, 'sine', 0.045);
  else if (style === 'pebble') playTone(260, 140, 0.055, 'sine', 0.025);
  else playTone(340, 150, 0.07, 'triangle', 0.032);
}
function sfxCoin() { playTone(780, 1140, 0.08, 'sine', 0.032); }
function sfxClick() { playTone(440, 320, 0.04, 'triangle', 0.028); }
function sfxBuyWardrobe() {
  if (devBenchmarkActive) return;
  playTone(523, 659, 0.09, 'sine', 0.045);
  window.setTimeout(function () { playTone(659, 880, 0.12, 'sine', 0.04); }, 70);
}
function sfxTalk() {
  if (devBenchmarkActive) return;
  var p = getAutoPersonality();
  var base = p === 'royal' ? 320 : (p === 'smug' ? 280 : 220);
  playTone(base, base * 1.15, 0.06, 'sine', 0.028);
}
function sfxWallHit(heavy) { playTone(heavy ? 88 : 112, 42, heavy ? 0.16 : 0.1, 'square', heavy ? 0.04 : 0.024); }
function sfxBossIntro() {
  if (devBenchmarkActive) return;
  playTone(110, 82, 0.34, 'sawtooth', 0.055);
  window.setTimeout(function () { playTone(82, 55, 0.45, 'sawtooth', 0.065); }, 110);
  window.setTimeout(function () { playTone(165, 110, 0.28, 'triangle', 0.045); }, 390);
}
function sfxBossDefeat() {
  if (devBenchmarkActive) return;
  playTone(130.81, 196.0, 0.22, 'sawtooth', 0.055);
  playTone(261.63, 261.63, 0.16, 'triangle', 0.055);
  window.setTimeout(function () {
    playTone(196.0, 261.63, 0.24, 'sawtooth', 0.05);
    playTone(329.63, 392.0, 0.20, 'triangle', 0.058);
  }, 95);
  window.setTimeout(function () {
    playTone(523.25, 659.25, 0.28, 'sine', 0.062);
    playTone(783.99, 1046.5, 0.34, 'triangle', 0.052);
  }, 195);
}
function sfxPrestigeFanfare() {
  if (devBenchmarkActive) return;
  playTone(392, 392, 0.12, 'triangle', 0.055);
  window.setTimeout(function () { playTone(523.25, 523.25, 0.14, 'triangle', 0.06); }, 100);
  window.setTimeout(function () { playTone(659.25, 659.25, 0.16, 'triangle', 0.065); }, 210);
  window.setTimeout(function () { playTone(783.99, 1046.5, 0.38, 'triangle', 0.075); }, 330);
}
function sfxPinataChime() {
  if (devBenchmarkActive) return;
  playTone(587.33, 783.99, 0.09, 'sine', 0.048);
  window.setTimeout(function () { playTone(880, 1174.66, 0.11, 'triangle', 0.05); }, 65);
  window.setTimeout(function () { playTone(1174.66, 1567.98, 0.18, 'sine', 0.052); }, 135);
}
function sfxTrophyUnlock() {
  if (devBenchmarkActive) return;
  playTone(523.25, 659.25, 0.10, 'triangle', 0.052);
  window.setTimeout(function () { playTone(659.25, 783.99, 0.11, 'triangle', 0.055); }, 85);
  window.setTimeout(function () { playTone(783.99, 1046.5, 0.22, 'sine', 0.06); }, 175);
}
function sfxHonkChord() {
  if (devBenchmarkActive) return;
  playTone(293.66, 261.63, 0.14, 'sawtooth', 0.045);
  playTone(369.99, 329.63, 0.16, 'triangle', 0.04);
  window.setTimeout(function () {
    playTone(329.63, 293.66, 0.22, 'sawtooth', 0.05);
    playTone(440, 392, 0.24, 'square', 0.032);
  }, 110);
}
function sfxWelcomeHonk() {
  if (devBenchmarkActive || isMuted) return;
  playTone(360, 275, 0.12, 'sawtooth', 0.038);
  window.setTimeout(function () {
    playTone(315, 255, 0.10, 'triangle', 0.032);
  }, 75);
}

function ensureStats() {
  if (!state.stats || typeof state.stats !== 'object') state.stats = defaultStats();
  return state.stats;
}
function incStat(key, delta) {
  if (devBenchmarkActive) return 0;
  var s = ensureStats();
  var d = typeof delta === 'number' && Number.isFinite(delta) ? delta : 1;
  s[key] = Math.min(1e12, Math.max(0, Math.floor((s[key] || 0) + d)));
  return s[key];
}
function getUnlockedTrophyCount() {
  if (!state.trophies || typeof state.trophies !== 'object') return 0;
  var count = 0;
  for (var i = 0; i < CONFIG.trophies.length; i++) {
    if (state.trophies[CONFIG.trophies[i].id]) count++;
  }
  return count;
}
function getTrophyGoldMult() {
  return 1 + getUnlockedTrophyCount() * CONFIG.trophyGoldBonusEach;
}
function getWaveGoldScale(waveNum) {
  var w = Math.max(1, waveNum || 1);
  var campaignW = Math.min(w, CONFIG.campaignWaves);
  var endlessW = Math.max(0, w - CONFIG.campaignWaves);
  return Math.pow(CONFIG.economy.goldScalePerWave, campaignW - 1)
    * Math.pow(CONFIG.economy.endlessGoldScalePerWave || CONFIG.economy.goldScalePerWave, endlessW);
}
function getScaledWaveBonusGold(waveMult) {
  var w = Math.max(1, state.wave || 1);
  var fullQueue = buildWaveQueue(w, getWaveArchetype(w).id);
  var baseWaveGold = computeWaveEnemyGold(fullQueue, w);
  var pMult = getPrestigeGoldMult();
  var bfMult = getKingRankGoldMult();
  return Math.min(
    CONFIG.ranking.maxStatClamp,
    Math.max(10, cleanNum(baseWaveGold * waveMult * pMult * bfMult * getTrophyGoldMult()))
  );
}
function getTrophyBountyGold(tr) {
  if (!tr) return 100;
  var rewards = CONFIG.trophyRewards || {};
  var tierSpec = rewards[tr.tier || 'bronze'] || { waveMult: 3, minGold: 100 };
  var waveMult = typeof tr.rewardWaveMult === 'number' ? tr.rewardWaveMult : tierSpec.waveMult;
  var minGold = typeof tr.minGold === 'number' ? tr.minGold : tierSpec.minGold;
  var scaled = getScaledWaveBonusGold(waveMult);
  return Math.min(CONFIG.ranking.maxStatClamp, Math.max(minGold, scaled));
}
function countUnlockedKingWeapons() {
  var c = 0;
  for (var i = 0; i < CONFIG.kingArsenal.length; i++) {
    if (getKingWeaponRank(CONFIG.kingArsenal[i].id) >= 1) c++;
  }
  return c;
}
function countAugmentedKingWeapons() {
  var c = 0;
  for (var i = 0; i < CONFIG.kingArsenal.length; i++) {
    if (getKingWeaponRank(CONFIG.kingArsenal[i].id) >= 2) c++;
  }
  return c;
}
function countDistinctPlacedTowerTypes() {
  var seen = {};
  var count = 0;
  var slots = (state && state.towerSlots) || [];
  for (var i = 0; i < CONFIG.towerSlots.length; i++) {
    var tw = slots[i];
    if (tw && tw.type && !seen[tw.type]) {
      seen[tw.type] = true;
      count++;
    }
  }
  return count;
}
function getMaxPlacedTowerRank() {
  var best = 0;
  var slots = (state && state.towerSlots) || [];
  for (var i = 0; i < CONFIG.towerSlots.length; i++) {
    var tw = slots[i];
    if (tw) {
      var r = Math.max(1, Math.floor(tw.rank || 1));
      if (r > best) best = r;
    }
  }
  return best;
}
function countCompletedWeaponTrees() {
  var done = 0;
  for (var i = 0; i < CONFIG.kingArsenal.length; i++) {
    var wid = CONFIG.kingArsenal[i].id;
    var list = CONFIG.kingWeaponTalents[wid] || [];
    var t1 = 0, t2 = 0, t3 = 0;
    for (var j = 0; j < list.length; j++) {
      if (hasKingTalent(list[j].id)) {
        if (list[j].tier === 1) t1++;
        else if (list[j].tier === 2) t2++;
        else if (list[j].tier === 3) t3++;
      }
    }
    if (t1 >= 1 && t2 >= 1 && t3 >= 1) done++;
  }
  return done;
}
function countCompletedTowerTrees() {
  var done = 0;
  var slots = (state && state.towerSlots) || [];
  for (var i = 0; i < CONFIG.towerSlots.length; i++) {
    var tw = slots[i];
    if (!tw || !tw.talents) continue;
    if (getTowerOwnedCountInTier(tw, 1) >= 1 && getTowerOwnedCountInTier(tw, 2) >= 1 && getTowerOwnedCountInTier(tw, 3) >= 1) {
      done++;
    }
  }
  return done;
}
function hasDualPathLearned() {
  var slots = (state && state.towerSlots) || [];
  for (var si = 0; si < CONFIG.towerSlots.length; si++) {
    var tw = slots[si];
    if (!tw || !tw.talents) continue;
    for (var tier = 1; tier <= 3; tier++) {
      if (getTowerOwnedCountInTier(tw, tier) >= 2) return true;
    }
  }
  var counts = {};
  for (var ki = 0; ki < KING_TALENTS.length; ki++) {
    var kt = KING_TALENTS[ki];
    if (hasKingTalent(kt.id)) {
      var kKey = 'arsenal:' + kt.weaponId + ':' + kt.tier;
      counts[kKey] = (counts[kKey] || 0) + 1;
      if (counts[kKey] >= 2) return true;
    }
  }
  return false;
}
function countNonStarterWardrobeSlots() {
  var c = 0;
  SLOT_ORDER.forEach(function (slot) {
    if ((state.ownedItems[slot] || []).length > 1) c++;
  });
  return c;
}
function getTrophyProgress(tr) {
  if (!tr) return 0;
  var s = ensureStats();
  var k = tr.progressKey;
  if (k === 'kingRank') return Math.max(1, Math.floor(state.kingRank || 1));
  if (k === 'augmentedWeapons') return countAugmentedKingWeapons();
  if (k === 'unlockedWeapons') return countUnlockedKingWeapons();
  if (k === 'distinctTowersPlaced') return countDistinctPlacedTowerTypes();
  if (k === 'maxTowerRank') return getMaxPlacedTowerRank();
  if (k === 'completedWeaponTrees') return countCompletedWeaponTrees();
  if (k === 'completedTowerTrees') return countCompletedTowerTrees();
  if (k === 'butterKnifePuristWave') return Math.max(0, Math.floor(s.butterKnifePuristWave || 0));
  if (k === 'prestigeLevel') return getPrestigeLevel();
  if (k === 'dualPathCount') return hasDualPathLearned() ? 1 : 0;
  if (k === 'buyEnemyArmy') return hasTreasury('buy-enemy-army') ? 1 : 0;
  if (k === 'bestWaveAllTime') return Math.max(state.wave || 1, state.bestWave || 1, state.prestigeBestWave || 1);
  if (k === 'fashionistaLv0') return state.wallLevel === 0 ? countNonStarterWardrobeSlots() : (state.trophies && state.trophies[tr.id] ? 4 : 0);
  if (k === 'hoarderGoldLv0') return state.wallLevel === 0 ? Math.floor(state.gold || 0) : (state.trophies && state.trophies[tr.id] ? 1000000 : 0);
  if (k === 'midnightPlay') {
    var h = new Date().getHours();
    return (h >= 0 && h < 4) ? 1 : (state.trophies && state.trophies[tr.id] ? 1 : 0);
  }
  return Math.max(0, Math.floor(s[k] || 0));
}
function showNextTrophyToast() {
  if (!el.trophyToast) return;
  if (!trophyToastQueue.length) {
    el.trophyToast.classList.remove('is-visible');
    window.setTimeout(function () {
      if (!trophyToastQueue.length && el.trophyToast) el.trophyToast.hidden = true;
    }, 240);
    trophyToastTimer = null;
    return;
  }
  var item = trophyToastQueue.shift();
  var bonusPct = Math.round(CONFIG.trophyGoldBonusEach * 100);
  if (el.trophyToastEyebrow) {
    el.trophyToastEyebrow.textContent = item.bounty > 0
      ? ('Royal Trophy · +' + formatGold(item.bounty) + ' Gold · +' + bonusPct + '% Global Gold')
      : ('Royal Trophy Unlocked · +' + bonusPct + '% Global Gold');
  }
  if (el.trophyToastTitle) el.trophyToastTitle.textContent = item.name;
  if (el.trophyToastSub) el.trophyToastSub.textContent = item.desc;
  el.trophyToast.hidden = false;
  // Force reflow for crisp slide-in transition
  void el.trophyToast.offsetWidth;
  el.trophyToast.classList.add('is-visible');
  trophyToastTimer = window.setTimeout(function () {
    el.trophyToast.classList.remove('is-visible');
    trophyToastTimer = window.setTimeout(function () {
      showNextTrophyToast();
    }, 240);
  }, 4400);
}
function unlockTrophy(id, opts) {
  if (devBenchmarkActive) return false;
  var tr = TROPHY_BY_ID[id];
  if (!tr) return false;
  if (!state.trophies || typeof state.trophies !== 'object') state.trophies = {};
  if (state.trophies[id]) return false;
  var bounty = getTrophyBountyGold(tr);
  state.trophies[id] = true;
  state.gold = Math.min(CONFIG.ranking.maxStatClamp, (state.gold || 0) + bounty);
  var silent = opts && opts.silent;
  if (!silent) {
    trophyToastQueue.push({ name: tr.name, desc: tr.desc, bounty: bounty });
    if (!trophyToastTimer) showNextTrophyToast();
    var kx = CONFIG.world.kingX;
    var ky = CONFIG.world.kingY - 26;
    spawnParticles(kx, ky, '#fde047', 10, 'firework', 0.95);
    spawnParticles(kx, ky, '#f5c94c', 8, 'spark', 0.85);
    addFloatText(kx, ky - 8, 'TROPHY! +' + formatGold(bounty), '#fde047', false);
    sfxTrophyUnlock();
  }
  saveState();
  if (typeof syncUI === 'function') syncUI();
  if (typeof renderShop === 'function' && el.shopBackdrop && !el.shopBackdrop.hidden && activeShopTab === 'trophies') {
    renderShop(true);
  }
  return true;
}
function checkTrophies(opts) {
  if (devBenchmarkActive) return false;
  var unlockedAny = false;
  for (var i = 0; i < CONFIG.trophies.length; i++) {
    var tr = CONFIG.trophies[i];
    if (state.trophies && state.trophies[tr.id]) continue;
    // Secret action-gated trophies that require specific triggers (not raw stat threshold alone)
    if (tr.id === 'dont-poke-goose' || tr.id === 'lights-out' || tr.id === 'space-goose-hunter' || tr.id === 'say-my-name' || tr.id === 'honk-protocol' || tr.id === 'coin-security') {
      continue;
    }
    if (getTrophyProgress(tr) >= tr.target) {
      if (unlockTrophy(tr.id, opts)) unlockedAny = true;
    }
  }
  return unlockedAny;
}

function addShake(amount) {
  anim.shakeMag = Math.min(8, Math.max(anim.shakeMag, amount));
}

function pickLine(trigger) {
  var pLvl = getPrestigeLevel();
  if (trigger === 'prestige') {
    var pLines = CONFIG.KING_LINES.prestige;
    if (pLvl === 5) return 'Bow before my fifth crown, fuzzballs!';
    if (pLvl === 4) return 'Physics resigned. I am the chandelier now.';
    if (pLvl === 1) return 'Two paths per tier? Finally, proper governance.';
    return pLines[Math.floor(Math.random() * pLines.length)];
  }
  if (pLvl >= 1 && trigger === 'poke' && Math.random() < 0.5) {
    if (pLvl === 4 && Math.random() < 0.5) return 'Physics resigned. I am the chandelier now.';
    if (pLvl >= 5 && Math.random() < 0.45) return 'Bow before my ' + (pLvl === 5 ? 'fifth' : ('P' + pLvl)) + ' crown, fuzzballs!';
    var ppList = CONFIG.KING_LINES.prestigePoke;
    return ppList[Math.floor(Math.random() * ppList.length)];
  }
  if (pLvl >= 1 && trigger === 'start' && Math.random() < 0.35) {
    var psList = CONFIG.KING_LINES.prestigeStart;
    return psList[Math.floor(Math.random() * psList.length)];
  }
  if (isTreasuryActive('buy-enemy-army') && (trigger === 'start' || trigger === 'poke' || trigger === 'waveClear' || trigger === 'boss') && Math.random() < 0.45) {
    var payList = CONFIG.KING_LINES.payroll;
    return payList[Math.floor(Math.random() * payList.length)];
  }
  var headTier = getEquippedItem('head').tier;
  var outfitTier = getEquippedItem('outfit').tier;
  if ((trigger === 'poke' || trigger === 'waveClear') && outfitTier <= 1 && state.wallLevel >= 3 && Math.random() < 0.45) {
    var drabList = CONFIG.KING_LINES.drabOnFancyCastle;
    return drabList[Math.floor(Math.random() * drabList.length)];
  }
  if ((trigger === 'poke' || trigger === 'start' || trigger === 'waveClear') && headTier >= 4 && state.wallLevel <= 1 && Math.random() < 0.45) {
    var crownList = CONFIG.KING_LINES.crownOnPlankFence;
    return crownList[Math.floor(Math.random() * crownList.length)];
  }
  var bucket = CONFIG.KING_LINES[trigger];
  if (!bucket) return '';
  if (Array.isArray(bucket)) return bucket[Math.floor(Math.random() * bucket.length)];
  var list = bucket[getAutoPersonality()] || bucket.humble || [];
  return list.length ? list[Math.floor(Math.random() * list.length)] : '';
}

function say(text, opts) {
  if (devBenchmarkActive) return;
  if (!text) return;
  var options = opts || {};
  state.bubble = {
    text: text,
    remaining: CONFIG.bubbleDurationSec,
    sticky: Boolean(options.sticky || isSimPaused())
  };
  anim.bubblePop = 1;
  if (options.bounce !== false) anim.bounce = 1;
  if (options.sound !== false) sfxTalk();
}
function sayTrigger(trigger, opts) { say(pickLine(trigger), opts); }

function showNotice(msg, isOk) {
  if (noticeTimer !== null) { window.clearTimeout(noticeTimer); noticeTimer = null; }
  if (!msg) { el.noticeBar.hidden = true; el.noticeBar.textContent = ''; return; }
  el.noticeBar.textContent = msg;
  el.noticeBar.classList.toggle('ptk-bar-ok', Boolean(isOk));
  el.noticeBar.classList.toggle('ptk-bar-danger', !isOk);
  el.noticeBar.hidden = false;
  noticeTimer = window.setTimeout(function () {
    el.noticeBar.hidden = true; el.noticeBar.textContent = ''; noticeTimer = null;
  }, 3400);
}

function saveState() {
  if (devBenchmarkActive) return;
  if (welcomeScreenOpen && !welcomeHasSave) return;
  state.lastSeenAt = Date.now();
  window.FiggyBridge.saveState(CONFIG.storageKey, state);
  updateBadge();
}
function updateBadge() {
  if (!bridge || typeof bridge.sendBadge !== 'function') return;
  var nextText = welcomeScreenOpen ? '' : ('W' + state.wave + (state.userPaused ? ' \u00b7 \u23f8' : ''));
  if (nextText === lastBadgeText) return;
  lastBadgeText = nextText;
  bridge.sendBadge(nextText);
}

// TODO (DEV ONLY): Multi-Run Balance Telemetry Recorder (isolated storage key, zero impact on v1 save)
var devTelemetry = (function () {
  var STORAGE_KEY = 'fidget.protect-the-king.dev.telemetry.v1';
  var MAX_RUNS = 30;
  var enabled = true;
  var store = { schemaVersion: 1, patchTag: 'baseline', runs: [] };
  var activeRun = null;
  var nextInstanceSeq = 1;
  var slotInstanceMap = {};
  var towerBuffSource = {};
  var enemyDebuffSources = {};
  var waveAcc = null;

  function round2(n) {
    return Math.round((Number(n) || 0) * 100) / 100;
  }

  function makeRunId() {
    return 'r_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6);
  }

  function sanitizePatchTag(raw) {
    var s = String(raw || '').trim().slice(0, 32);
    return s || 'baseline';
  }

  function loadStore() {
    try {
      var raw = window.localStorage ? window.localStorage.getItem(STORAGE_KEY) : null;
      if (!raw) return;
      var parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        store.schemaVersion = 1;
        store.patchTag = sanitizePatchTag(parsed.patchTag || 'baseline');
        store.runs = Array.isArray(parsed.runs) ? parsed.runs.slice(-MAX_RUNS) : [];
      }
    } catch (e) {
      store = { schemaVersion: 1, patchTag: 'baseline', runs: [] };
    }
  }

  function saveStore() {
    if (!window.localStorage) return false;
    while (store.runs.length > MAX_RUNS) {
      store.runs.shift();
    }
    var payload = {
      schemaVersion: 1,
      patchTag: store.patchTag,
      runs: store.runs
    };
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      return true;
    } catch (e) {
      // Handle QuotaExceededError by trimming oldest wave logs first, then oldest runs
      try {
        for (var i = 0; i < store.runs.length; i++) {
          if (store.runs[i] && Array.isArray(store.runs[i].waves) && store.runs[i].waves.length > 0) {
            store.runs[i].waves = [];
            try {
              window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
                schemaVersion: 1,
                patchTag: store.patchTag,
                runs: store.runs
              }));
              return true;
            } catch (e2) { /* continue trimming */ }
          }
        }
        while (store.runs.length > 1) {
          store.runs.shift();
          try {
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
              schemaVersion: 1,
              patchTag: store.patchTag,
              runs: store.runs
            }));
            return true;
          } catch (e3) { /* continue dropping */ }
        }
      } catch (e4) { /* ignore */ }
      return false;
    }
  }

  function resetWaveAcc() {
    waveAcc = {
      startSec: activeRun ? activeRun.durationSec : 0,
      goldEarned: 0,
      kingDmg: 0,
      towerDmg: 0,
      wallThornsDmg: 0
    };
  }

  function getOwnedKingTalentsForWeapon(weaponId) {
    var out = [];
    if (!state || !state.kingTalents || !CONFIG || !CONFIG.kingWeaponTalents) return out;
    var list = CONFIG.kingWeaponTalents[weaponId] || [];
    for (var i = 0; i < list.length; i++) {
      if (state.kingTalents[list[i].id]) out.push(list[i].id);
    }
    return out;
  }

  function getOwnedTowerTalents(tower) {
    if (!tower || !tower.talents || typeof tower.talents !== 'object') return [];
    return Object.keys(tower.talents).filter(function (k) { return Boolean(tower.talents[k]); }).sort();
  }

  function ensureKingWeaponEntry(weaponId) {
    if (!activeRun) return null;
    var wid = weaponId || (state && state.equippedKingWeapon) || 'butter-knife';
    var entry = activeRun.kingWeapons[wid];
    if (!entry) {
      entry = {
        weaponId: wid,
        augmented: typeof isKingWeaponAugmented === 'function' ? Boolean(isKingWeaponAugmented(wid)) : false,
        kingRank: state ? Math.max(1, Math.floor(state.kingRank || 1)) : 1,
        kingTalents: getOwnedKingTalentsForWeapon(wid),
        goldInvested: 0,
        goldRefunded: 0,
        totalDmg: 0,
        kills: 0,
        bossDmg: 0,
        crits: 0,
        superCrits: 0,
        dmgPer1kGold: 0
      };
      activeRun.kingWeapons[wid] = entry;
    }
    return entry;
  }

  function createTowerInstance(slotIdx, tower, initialGold) {
    if (!activeRun || !tower) return null;
    var slotMeta = CONFIG.towerSlots[slotIdx];
    var rec = {
      instanceId: 't' + (nextInstanceSeq++),
      slotIdx: slotIdx,
      slotId: slotMeta ? slotMeta.id : ('slot-' + slotIdx),
      type: tower.type,
      rank: Math.max(1, Math.floor(tower.rank || 1)),
      branch: tower.branch || null,
      targetMode: tower.targetMode || 'first',
      talents: getOwnedTowerTalents(tower),
      sold: false,
      goldInvested: Math.max(0, Number(initialGold) || 0),
      goldRefunded: 0,
      totalDmg: 0,
      kills: 0,
      bossDmg: 0,
      dmgPer1kGold: 0,
      slowEnemySec: 0,
      armorShredBonusDmg: 0,
      buffUptimeSec: 0
    };
    activeRun.towers.push(rec);
    slotInstanceMap[slotIdx] = rec;
    return rec;
  }

  function syncTowerInstanceMeta(slotIdx) {
    if (!activeRun || !state || !state.towerSlots) return null;
    var tower = state.towerSlots[slotIdx];
    var rec = slotInstanceMap[slotIdx];
    if (!tower) return null;
    if (!rec || rec.sold || rec.type !== tower.type) {
      var estInvest = (tower.investedGold || 0) + (typeof getTowerTalentSpend === 'function' ? getTowerTalentSpend(tower) : 0);
      rec = createTowerInstance(slotIdx, tower, estInvest);
    } else {
      rec.rank = Math.max(rec.rank, Math.max(1, Math.floor(tower.rank || 1)));
      rec.branch = tower.branch || rec.branch;
      rec.targetMode = tower.targetMode || rec.targetMode;
      rec.talents = getOwnedTowerTalents(tower);
    }
    return rec;
  }

  function findTowerInstance(slotIdx, towerType) {
    if (!activeRun || !state || !state.towerSlots) return null;
    if (typeof slotIdx === 'number' && slotIdx >= 0 && slotIdx < CONFIG.towerSlots.length) {
      var t = state.towerSlots[slotIdx];
      if (t && (!towerType || t.type === towerType)) {
        return syncTowerInstanceMeta(slotIdx);
      }
      if (slotInstanceMap[slotIdx] && (!towerType || slotInstanceMap[slotIdx].type === towerType)) {
        return slotInstanceMap[slotIdx];
      }
    }
    if (towerType) {
      var bestIdx = -1;
      var bestRank = -1;
      for (var i = 0; i < CONFIG.towerSlots.length; i++) {
        var st = state.towerSlots[i];
        if (st && st.type === towerType) {
          var r = Math.max(1, Math.floor(st.rank || 1));
          if (r > bestRank) {
            bestRank = r;
            bestIdx = i;
          }
        }
      }
      if (bestIdx >= 0) return syncTowerInstanceMeta(bestIdx);
    }
    return null;
  }

  function sourceToTowerType(source) {
    if (source === 'arrow') return 'archer';
    if (source === 'tar' || source === 'oil') return 'tar';
    if (source === 'mortar') return 'mortar';
    if (source === 'frost') return 'frost';
    if (source === 'alchemist') return 'alchemist';
    if (source === 'ballista') return 'ballista';
    return null;
  }

  function computeRunTotals(run) {
    if (!run) return { kingDmg: 0, towerDmg: 0, wallThornsDmg: 0, totalDmg: 0, kingSharePct: 0 };
    var kDmg = 0;
    var tDmg = 0;
    var wKeys = Object.keys(run.kingWeapons || {});
    for (var i = 0; i < wKeys.length; i++) {
      var kw = run.kingWeapons[wKeys[i]];
      if (kw) kDmg += (kw.totalDmg || 0);
    }
    var tList = run.towers || [];
    for (var j = 0; j < tList.length; j++) {
      if (tList[j]) tDmg += (tList[j].totalDmg || 0);
    }
    var thDmg = (run.wall && run.wall.wallThornsDmg) || 0;
    var total = kDmg + tDmg + thDmg;
    return {
      kingDmg: kDmg,
      towerDmg: tDmg,
      wallThornsDmg: thDmg,
      totalDmg: total,
      kingSharePct: total > 0 ? round2((kDmg / total) * 100) : 0
    };
  }

  function buildSnapshotRun(endReason) {
    if (!activeRun) return null;
    // Sync latest metadata from current state
    if (state) {
      activeRun.bestWave = Math.max(activeRun.bestWave || 1, state.bestWave || 1, state.wave || 1);
      activeRun.endGoldBalance = Math.round(state.gold || 0);
      if (activeRun.wall) {
        activeRun.wall.wallLevel = Math.max(activeRun.wall.wallLevel || 0, state.wallLevel || 0);
        activeRun.wall.wallRank = Math.max(activeRun.wall.wallRank || 1, state.wallRank || 1);
      }
      var eqW = ensureKingWeaponEntry(state.equippedKingWeapon);
      if (eqW) {
        eqW.augmented = typeof isKingWeaponAugmented === 'function' ? Boolean(isKingWeaponAugmented(eqW.weaponId)) : eqW.augmented;
        eqW.kingRank = Math.max(eqW.kingRank || 1, Math.floor(state.kingRank || 1));
        eqW.kingTalents = getOwnedKingTalentsForWeapon(eqW.weaponId);
      }
      for (var i = 0; i < CONFIG.towerSlots.length; i++) {
        if (state.towerSlots && state.towerSlots[i]) syncTowerInstanceMeta(i);
      }
    }
    var snap = JSON.parse(JSON.stringify(activeRun));
    snap.patchTag = store.patchTag;
    snap.durationSec = round2(snap.durationSec);
    snap.totalGoldEarned = Math.round(snap.totalGoldEarned || 0);
    snap.totalGoldSpent = Math.round(snap.totalGoldSpent || 0);
    snap.endReason = endReason || 'active';
    snap.endedAt = endReason && endReason !== 'active' ? new Date().toISOString() : null;

    var wKeys = Object.keys(snap.kingWeapons || {});
    for (var wi = 0; wi < wKeys.length; wi++) {
      var kw = snap.kingWeapons[wKeys[wi]];
      kw.totalDmg = Math.round(kw.totalDmg || 0);
      kw.bossDmg = Math.round(kw.bossDmg || 0);
      kw.goldInvested = Math.round(kw.goldInvested || 0);
      kw.goldRefunded = Math.round(kw.goldRefunded || 0);
      kw.dmgPer1kGold = kw.goldInvested > 0 ? round2((kw.totalDmg / kw.goldInvested) * 1000) : 0;
    }
    for (var ti = 0; ti < snap.towers.length; ti++) {
      var tw = snap.towers[ti];
      tw.totalDmg = Math.round(tw.totalDmg || 0);
      tw.bossDmg = Math.round(tw.bossDmg || 0);
      tw.goldInvested = Math.round(tw.goldInvested || 0);
      tw.goldRefunded = Math.round(tw.goldRefunded || 0);
      tw.slowEnemySec = round2(tw.slowEnemySec || 0);
      tw.armorShredBonusDmg = Math.round(tw.armorShredBonusDmg || 0);
      tw.buffUptimeSec = round2(tw.buffUptimeSec || 0);
      tw.dmgPer1kGold = tw.goldInvested > 0 ? round2((tw.totalDmg / tw.goldInvested) * 1000) : 0;
    }
    if (snap.wall) {
      snap.wall.wallGoldInvested = Math.round(snap.wall.wallGoldInvested || 0);
      snap.wall.wallDamageTaken = Math.round(snap.wall.wallDamageTaken || 0);
      snap.wall.wallBlockedDmg = Math.round(snap.wall.wallBlockedDmg || 0);
      snap.wall.wallThornsDmg = Math.round(snap.wall.wallThornsDmg || 0);
      snap.wall.wallRepairGold = Math.round(snap.wall.wallRepairGold || 0);
    }
    var totals = computeRunTotals(snap);
    snap.kingSharePct = totals.kingSharePct;
    return snap;
  }

  function startNewRun() {
    slotInstanceMap = {};
    towerBuffSource = {};
    enemyDebuffSources = {};
    nextInstanceSeq = 1;
    var startWave = state ? Math.max(1, Math.floor(state.wave || 1)) : 1;
    var pLvl = state ? Math.max(0, Math.floor(state.prestigeLevel || 0)) : 0;
    activeRun = {
      runId: makeRunId(),
      patchTag: store.patchTag,
      startedAt: new Date().toISOString(),
      endedAt: null,
      endReason: 'active',
      prestigeLevel: pLvl,
      startWave: startWave,
      bestWave: state ? Math.max(startWave, Math.floor(state.bestWave || 1)) : startWave,
      durationSec: 0,
      wavesCleared: 0,
      breaches: 0,
      farmingWavesCount: 0,
      totalGoldEarned: 0,
      totalGoldSpent: 0,
      endGoldBalance: state ? Math.round(state.gold || 0) : 0,
      kingSharePct: 0,
      kingWeapons: {},
      towers: [],
      wall: {
        wallLevel: state ? (state.wallLevel || 0) : 0,
        wallRank: state ? (state.wallRank || 1) : 1,
        wallGoldInvested: 0,
        wallDamageTaken: 0,
        wallBlockedDmg: 0,
        wallThornsDmg: 0,
        wallRepairsCount: 0,
        wallRepairGold: 0
      },
      waves: []
    };
    if (state) {
      ensureKingWeaponEntry(state.equippedKingWeapon);
      if (state.towerSlots) {
        for (var i = 0; i < CONFIG.towerSlots.length; i++) {
          if (state.towerSlots[i]) {
            var est = (state.towerSlots[i].investedGold || 0)
              + (typeof getTowerTalentSpend === 'function' ? getTowerTalentSpend(state.towerSlots[i]) : 0);
            createTowerInstance(i, state.towerSlots[i], est);
          }
        }
      }
    }
    resetWaveAcc();
  }

  function ensureActive() {
    if (!enabled) return false;
    if (!activeRun) startNewRun();
    return true;
  }

  function isRunEmpty(run) {
    if (!run) return true;
    var totals = computeRunTotals(run);
    return (run.wavesCleared || 0) === 0 && totals.totalDmg <= 0;
  }

  function archiveActiveRun(endReason) {
    if (!activeRun) return { archived: false, reason: 'empty' };
    var snap = buildSnapshotRun(endReason || 'manual');
    if (!snap || isRunEmpty(snap)) {
      startNewRun();
      return { archived: false, reason: 'empty' };
    }
    store.runs.push(snap);
    saveStore();
    startNewRun();
    return { archived: true, run: snap };
  }

  loadStore();

  return {
    STORAGE_KEY: STORAGE_KEY,
    init: function () {
      loadStore();
      if (enabled && !activeRun) startNewRun();
    },
    isEnabled: function () { return enabled; },
    setEnabled: function (val) {
      enabled = Boolean(val);
      if (enabled && !activeRun) startNewRun();
    },
    getPatchTag: function () { return store.patchTag; },
    setPatchTag: function (tag) {
      store.patchTag = sanitizePatchTag(tag);
      if (activeRun) activeRun.patchTag = store.patchTag;
      saveStore();
    },
    getSavedRunsCount: function () { return store.runs.length; },
    getStoreData: function () {
      var activeSnap = activeRun && !isRunEmpty(activeRun) ? buildSnapshotRun('active') : null;
      return {
        schemaVersion: 1,
        exportedAt: new Date().toISOString(),
        patchTag: store.patchTag,
        activeRun: activeSnap,
        runs: store.runs.slice()
      };
    },
    getAllRunsForExport: function () {
      var list = store.runs.slice();
      if (activeRun && !isRunEmpty(activeRun)) {
        list.push(buildSnapshotRun('active'));
      }
      return list;
    },
    getLiveSummary: function () {
      var run = activeRun;
      var totals = computeRunTotals(run);
      var dur = run ? (run.durationSec || 0) : 0;
      var earned = run ? (run.totalGoldEarned || 0) : 0;
      var gpm = dur > 0 ? (earned / dur) * 60 : 0;
      var towerShare = totals.totalDmg > 0 ? round2((totals.towerDmg / totals.totalDmg) * 100) : 0;
      return {
        wave: state ? (state.wave || 1) : 1,
        durationSec: dur,
        kingSharePct: totals.kingSharePct,
        towerSharePct: towerShare,
        goldPerMin: gpm,
        savedRuns: store.runs.length
      };
    },
    saveRunManual: function () {
      return archiveActiveRun('manual');
    },
    onPrestige: function () {
      return archiveActiveRun('prestige');
    },
    onRunReset: function () {
      return archiveActiveRun('reset');
    },
    resetActiveRun: function () {
      if (enabled) startNewRun();
      else activeRun = null;
    },
    clearHistory: function () {
      store.runs = [];
      saveStore();
    },
    onSimTick: function (dt) {
      if (devBenchmarkActive) return;
      if (!ensureActive()) return;
      if (typeof isSimPaused === 'function' && isSimPaused()) return;
      if (typeof document !== 'undefined' && document.hidden) return;
      if (!Number.isFinite(dt) || dt <= 0) return;
      activeRun.durationSec += dt;
    },
    onWaveStart: function () {
      if (devBenchmarkActive) return;
      if (!ensureActive()) return;
      enemyDebuffSources = {};
      resetWaveAcc();
    },
    onWaveEnd: function (outcome) {
      if (devBenchmarkActive) {
        devBenchCollector.lastWaveOutcome = outcome === 'breach' ? 'breach' : 'clear';
        return;
      }
      if (!ensureActive() || !state) return;
      if (!waveAcc) resetWaveAcc();
      var waveDur = Math.max(0.01, (activeRun.durationSec || 0) - (waveAcc.startSec || 0));
      var wGold = Math.round(waveAcc.goldEarned || 0);
      var wKing = Math.round(waveAcc.kingDmg || 0);
      var wTower = Math.round(waveAcc.towerDmg || 0);
      var wThorns = Math.round(waveAcc.wallThornsDmg || 0);
      var wTotal = Math.max(1, wKing + wTower + wThorns);
      var activeTowers = 0;
      for (var i = 0; i < CONFIG.towerSlots.length; i++) {
        if (state.towerSlots && state.towerSlots[i]) activeTowers++;
      }
      var maxWallHp = typeof getWallSpec === 'function' ? Math.max(1, getWallSpec().maxHp) : 1;
      var snap = {
        wave: state.wave || 1,
        archetype: state.waveArchetype || 'scout',
        outcome: outcome === 'breach' ? 'breach' : 'clear',
        farmingMode: Boolean(state.farmingMode),
        durationSec: round2(waveDur),
        goldEarned: wGold,
        goldPerMin: round2((wGold / waveDur) * 60),
        goldBalanceEnd: Math.round(state.gold || 0),
        wallHpPct: Math.round((Math.max(0, state.wallHp || 0) / maxWallHp) * 1000) / 10,
        kingRank: Math.max(1, Math.floor(state.kingRank || 1)),
        equippedWeapon: state.equippedKingWeapon || 'butter-knife',
        activeTowerCount: activeTowers,
        waveKingDmg: wKing,
        waveTowerDmg: wTower,
        kingSharePct: round2((wKing / wTotal) * 100)
      };
      activeRun.waves.push(snap);
      if (snap.outcome === 'clear') {
        activeRun.wavesCleared = (activeRun.wavesCleared || 0) + 1;
        if (snap.farmingMode) activeRun.farmingWavesCount = (activeRun.farmingWavesCount || 0) + 1;
      } else {
        activeRun.breaches = (activeRun.breaches || 0) + 1;
      }
      activeRun.bestWave = Math.max(activeRun.bestWave || 1, state.bestWave || 1, state.wave || 1);
      activeRun.endGoldBalance = Math.round(state.gold || 0);
      resetWaveAcc();
    },
    onGoldEarned: function (amount) {
      if (devBenchmarkActive) {
        var bVal = Number(amount) || 0;
        if (bVal > 0) devBenchCollector.goldEarned += bVal;
        return;
      }
      if (!ensureActive()) return;
      var val = Number(amount) || 0;
      if (val <= 0) return;
      activeRun.totalGoldEarned += val;
      if (waveAcc) waveAcc.goldEarned += val;
    },
    onDebuffApplied: function (enemyId, debuffType, slotIdx) {
      if (devBenchmarkActive) return;
      if (!enabled || !activeRun || enemyId == null) return;
      if (!enemyDebuffSources[enemyId]) enemyDebuffSources[enemyId] = {};
      if (typeof slotIdx === 'number') {
        enemyDebuffSources[enemyId][debuffType] = slotIdx;
      }
    },
    onArmorShredBonus: function (enemyId, debuffType, bonusDmg) {
      if (devBenchmarkActive) {
        var bShred = Number(bonusDmg) || 0;
        if (bShred > 0) devBenchCollector.armorShredBonusDmg += bShred;
        return;
      }
      if (!ensureActive()) return;
      var val = Number(bonusDmg) || 0;
      if (val <= 0) return;
      var towerType = debuffType === 'acid' ? 'alchemist' : (debuffType === 'truffle' ? 'mortar' : 'frost');
      var srcSlot = (enemyDebuffSources[enemyId] && typeof enemyDebuffSources[enemyId][debuffType] === 'number')
        ? enemyDebuffSources[enemyId][debuffType]
        : null;
      var rec = findTowerInstance(srcSlot, towerType);
      if (rec) rec.armorShredBonusDmg += val;
    },
    onDamage: function (source, dmg, killed, isBoss, opts) {
      if (devBenchmarkActive) {
        var bAmt = Number(dmg) || 0;
        if (bAmt <= 0) return;
        devBenchCollector.totalDmg += bAmt;
        if (killed) devBenchCollector.kills += 1;
        if (isBoss) devBenchCollector.bossDmg += bAmt;
        if (source === 'thorns') {
          devBenchCollector.wallThornsDmg += bAmt;
        } else {
          var btType = sourceToTowerType(source);
          if (!btType && source === 'combo' && opts) {
            if (opts.isIglooNova) btType = 'frost';
            else if (opts.isSporeChain) btType = 'mortar';
          }
          if (btType) devBenchCollector.towerDmg += bAmt;
          else devBenchCollector.kingDmg += bAmt;
        }
        return;
      }
      if (!ensureActive()) return;
      var amount = Number(dmg) || 0;
      if (amount <= 0) return;
      var o = opts || {};
      if (source === 'thorns') {
        activeRun.wall.wallThornsDmg += amount;
        if (waveAcc) waveAcc.wallThornsDmg += amount;
        return;
      }
      var tType = sourceToTowerType(source);
      if (!tType && source === 'combo') {
        if (o.isIglooNova) tType = 'frost';
        else if (o.isSporeChain) tType = 'mortar';
      }
      if (tType) {
        var slotHint = typeof o.sourceSlotIdx === 'number' ? o.sourceSlotIdx : null;
        if (slotHint === null && o.enemyId != null && enemyDebuffSources[o.enemyId]) {
          var dKey = tType === 'frost' ? 'frost' : (tType === 'alchemist' ? 'acid' : (tType === 'tar' ? 'tar' : null));
          if (dKey && typeof enemyDebuffSources[o.enemyId][dKey] === 'number') {
            slotHint = enemyDebuffSources[o.enemyId][dKey];
          }
        }
        var rec = findTowerInstance(slotHint, tType);
        if (rec) {
          rec.totalDmg += amount;
          if (killed) rec.kills += 1;
          if (isBoss) rec.bossDmg += amount;
        }
        if (waveAcc) waveAcc.towerDmg += amount;
        return;
      }
      // King / prestige King effects ('main', 'laser', 'duck-drop', 'trebuchet', King combos)
      var kw = ensureKingWeaponEntry(state ? state.equippedKingWeapon : 'butter-knife');
      if (kw) {
        kw.totalDmg += amount;
        if (killed) kw.kills += 1;
        if (isBoss) kw.bossDmg += amount;
        if (o.isSuperCrit) kw.superCrits += 1;
        else if (o.isCrit) kw.crits += 1;
      }
      if (waveAcc) waveAcc.kingDmg += amount;
    },
    onSlowTick: function (towerType, slotIdx, dt, enemyId) {
      if (devBenchmarkActive) {
        if (Number.isFinite(dt) && dt > 0) devBenchCollector.slowEnemySec += dt;
        return;
      }
      if (!ensureActive() || !Number.isFinite(dt) || dt <= 0) return;
      var sIdx = typeof slotIdx === 'number' ? slotIdx : null;
      if (sIdx === null && enemyId != null && enemyDebuffSources[enemyId]) {
        var dKey = towerType === 'frost' ? 'frost' : (towerType === 'tar' ? 'tar' : null);
        if (dKey && typeof enemyDebuffSources[enemyId][dKey] === 'number') {
          sIdx = enemyDebuffSources[enemyId][dKey];
        }
      }
      var rec = (sIdx !== null ? findTowerInstance(sIdx, null) : null) || findTowerInstance(sIdx, towerType);
      if (rec) rec.slowEnemySec += dt;
    },
    onTowerBuffApplied: function (targetSlotIdx, bufferSlotIdx) {
      if (devBenchmarkActive) return;
      if (!enabled || !activeRun) return;
      towerBuffSource[targetSlotIdx] = bufferSlotIdx;
    },
    onTowerBuffTick: function (targetSlotIdx, dt) {
      if (devBenchmarkActive) {
        if (Number.isFinite(dt) && dt > 0) devBenchCollector.buffUptimeSec += dt;
        return;
      }
      if (!ensureActive() || !Number.isFinite(dt) || dt <= 0) return;
      var bufSlot = typeof towerBuffSource[targetSlotIdx] === 'number' ? towerBuffSource[targetSlotIdx] : null;
      var rec = findTowerInstance(bufSlot, 'alchemist');
      if (rec) rec.buffUptimeSec += dt;
    },
    onWallHit: function (dmgTaken, blockedDmg) {
      if (devBenchmarkActive) {
        if (dmgTaken > 0) devBenchCollector.wallDamageTaken += dmgTaken;
        if (blockedDmg > 0) devBenchCollector.wallBlockedDmg += blockedDmg;
        return;
      }
      if (!ensureActive()) return;
      if (dmgTaken > 0) activeRun.wall.wallDamageTaken += dmgTaken;
      if (blockedDmg > 0) activeRun.wall.wallBlockedDmg += blockedDmg;
    },
    onWallUpgraded: function (cost) {
      if (!ensureActive()) return;
      var c = Number(cost) || 0;
      if (c > 0) {
        activeRun.wall.wallGoldInvested += c;
        activeRun.totalGoldSpent += c;
      }
      if (state) {
        activeRun.wall.wallLevel = Math.max(activeRun.wall.wallLevel || 0, state.wallLevel || 0);
        activeRun.wall.wallRank = Math.max(activeRun.wall.wallRank || 1, state.wallRank || 1);
      }
    },
    onWallRepaired: function (cost) {
      if (!ensureActive()) return;
      var c = Number(cost) || 0;
      activeRun.wall.wallRepairsCount += 1;
      if (c > 0) {
        activeRun.wall.wallRepairGold += c;
        activeRun.totalGoldSpent += c;
      }
    },
    onTowerBuilt: function (slotIdx, cost) {
      if (!ensureActive() || !state || !state.towerSlots) return;
      var tower = state.towerSlots[slotIdx];
      if (!tower) return;
      var c = Number(cost) || 0;
      if (slotInstanceMap[slotIdx] && !slotInstanceMap[slotIdx].sold) {
        slotInstanceMap[slotIdx].sold = true;
      }
      createTowerInstance(slotIdx, tower, c);
      if (c > 0) activeRun.totalGoldSpent += c;
    },
    onTowerUpgraded: function (slotIdx, cost) {
      if (!ensureActive()) return;
      var rec = syncTowerInstanceMeta(slotIdx);
      var c = Number(cost) || 0;
      if (rec && c > 0) rec.goldInvested += c;
      if (c > 0) activeRun.totalGoldSpent += c;
    },
    onTowerMetaChanged: function (slotIdx) {
      if (!ensureActive()) return;
      syncTowerInstanceMeta(slotIdx);
    },
    onTowerTalentBought: function (slotIdx, cost) {
      if (!ensureActive()) return;
      var rec = syncTowerInstanceMeta(slotIdx);
      var c = Number(cost) || 0;
      if (rec && c > 0) rec.goldInvested += c;
      if (c > 0) activeRun.totalGoldSpent += c;
    },
    onTowerSold: function (slotIdx, refund) {
      if (!ensureActive()) return;
      var rec = slotInstanceMap[slotIdx];
      if (rec) {
        rec.sold = true;
        rec.goldRefunded += Math.max(0, Number(refund) || 0);
      }
      delete slotInstanceMap[slotIdx];
      delete towerBuffSource[slotIdx];
    },
    onTowerTalentsRespecced: function (slotIdx, refund) {
      if (!ensureActive()) return;
      var rec = syncTowerInstanceMeta(slotIdx);
      if (rec) rec.goldRefunded += Math.max(0, Number(refund) || 0);
    },
    onKingWeaponUnlockedOrAugmented: function (weaponId, cost, isAugment) {
      if (!ensureActive()) return;
      var kw = ensureKingWeaponEntry(weaponId);
      var c = Number(cost) || 0;
      if (kw) {
        if (isAugment) kw.augmented = true;
        if (c > 0) kw.goldInvested += c;
        kw.kingRank = Math.max(kw.kingRank || 1, state ? Math.floor(state.kingRank || 1) : 1);
      }
      if (c > 0) activeRun.totalGoldSpent += c;
    },
    onKingWeaponEquipped: function (weaponId) {
      if (!ensureActive()) return;
      var kw = ensureKingWeaponEntry(weaponId);
      if (kw && state) {
        kw.kingRank = Math.max(kw.kingRank || 1, Math.floor(state.kingRank || 1));
        kw.augmented = typeof isKingWeaponAugmented === 'function' ? Boolean(isKingWeaponAugmented(weaponId)) : kw.augmented;
        kw.kingTalents = getOwnedKingTalentsForWeapon(weaponId);
      }
    },
    onKingRankPurchased: function (cost) {
      if (!ensureActive()) return;
      var kw = ensureKingWeaponEntry(state ? state.equippedKingWeapon : 'butter-knife');
      var c = Number(cost) || 0;
      if (kw) {
        if (c > 0) kw.goldInvested += c;
        kw.kingRank = Math.max(kw.kingRank || 1, state ? Math.floor(state.kingRank || 1) : 1);
      }
      if (c > 0) activeRun.totalGoldSpent += c;
    },
    onKingTalentBought: function (weaponId, cost) {
      if (!ensureActive()) return;
      var kw = ensureKingWeaponEntry(weaponId);
      var c = Number(cost) || 0;
      if (kw) {
        if (c > 0) kw.goldInvested += c;
        kw.kingTalents = getOwnedKingTalentsForWeapon(weaponId);
      }
      if (c > 0) activeRun.totalGoldSpent += c;
    },
    onKingTalentsRespecced: function (weaponId, refund) {
      if (!ensureActive()) return;
      var kw = ensureKingWeaponEntry(weaponId);
      if (kw) {
        kw.goldRefunded += Math.max(0, Number(refund) || 0);
        kw.kingTalents = getOwnedKingTalentsForWeapon(weaponId);
      }
    }
  };
})();

function addFloatText(x, y, text, color, isCoin) {
  if (devBenchmarkActive) return;
  floatTexts.push({ x: x, y: y, text: text, color: color, isCoin: Boolean(isCoin), life: 1.05, maxLife: 1.05, spin: 0 });
  if (floatTexts.length > 30) floatTexts.shift();
}

function spawnParticles(x, y, color, count, kind, speedScale) {
  if (devBenchmarkActive) return;
  var spdMult = speedScale || 1;
  for (var i = 0; i < count; i++) {
    var angle = kind === 'firework' ? (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.2 : Math.random() * Math.PI * 2;
    var spd = (kind === 'smoke' ? 14 : (kind === 'firework' ? 56 : 32)) + Math.random() * (kind === 'smoke' ? 24 : 62);
    spd *= spdMult;
    particles.push({
      x: x, y: y,
      vx: Math.cos(angle) * spd,
      vy: Math.sin(angle) * spd - (kind === 'smoke' ? 22 : (kind === 'firework' ? 18 : 28)),
      color: color,
      kind: kind || 'spark',
      size: kind === 'smoke' ? (4 + Math.random() * 5) : (kind === 'splinter' ? (3 + Math.random() * 3) : (1.8 + Math.random() * 2.2)),
      rot: Math.random() * 6.28,
      vrot: (Math.random() - 0.5) * 12,
      life: (kind === 'smoke' ? 0.55 : (kind === 'firework' ? 0.85 : 0.34)) + Math.random() * 0.25,
      maxLife: kind === 'smoke' ? 0.8 : (kind === 'firework' ? 1.1 : 0.58)
    });
  }
  if (particles.length > 160) particles.splice(0, particles.length - 160);
}

function getBossHordeForWave(waveNum, archId) {
  var w = Math.max(1, Math.floor(waveNum || 1));
  var hordes = CONFIG.bossHordes;
  if (!hordes) return null;
  if (hordes[w]) return hordes[w];
  var resolvedArch = archId || getWaveArchetype(w).id;
  if (w > CONFIG.campaignWaves && resolvedArch === 'miniboss' && Array.isArray(hordes.endlessMiniboss) && hordes.endlessMiniboss.length) {
    var idx = Math.floor((w - CONFIG.campaignWaves - 5) / 10);
    if (idx < 0) idx = 0;
    return hordes.endlessMiniboss[idx % hordes.endlessMiniboss.length];
  }
  return null;
}

function getMinibossCopyForWave(waveNum) {
  var w = Math.max(1, Math.floor(waveNum || 1));
  var bossCfg = (CONFIG.bossIntros && CONFIG.bossIntros.boss) || {};
  var titles = Array.isArray(bossCfg.minibossTitles) && bossCfg.minibossTitles.length
    ? bossCfg.minibossTitles
    : [bossCfg.minibossTitle || 'ABSOLUTE CHONK'];
  var subs = Array.isArray(bossCfg.minibossSubtitles) && bossCfg.minibossSubtitles.length
    ? bossCfg.minibossSubtitles
    : ['CERTIFIED HEFTY RODENT'];
  var slot = Math.max(0, Math.floor((w - 5) / 10));
  return {
    title: titles[slot % titles.length],
    sub: subs[slot % subs.length]
  };
}

function getBossTypeForWave(waveNum) {
  var w = Math.max(1, Math.floor(waveNum || 1));
  var horde = getBossHordeForWave(w);
  if (horde && horde.bossType && CONFIG.enemies[horde.bossType]) return horde.bossType;
  if (w <= 10) return 'boss';
  if (w === 20) return 'birdfeeder-mech';
  if (w === 30) return 'squirrelzilla';
  if (w === 40) return 'hoa-president';
  if (w === 50) return 'baron-nutcracker';
  if (w === 60 || w === 75) return 'roomba-bear';
  if (w === 70) return 'scooter-squad';
  if (w === 80) return 'squirrelzilla';
  if (w === 90) return 'baron-nutcracker';
  if (w === 100) return 'biblically-accurate-squirrel';
  if (w > 100) {
    var endlessBosses = [
      'biblically-accurate-squirrel',
      'birdfeeder-mech',
      'squirrelzilla',
      'hoa-president',
      'baron-nutcracker',
      'roomba-bear',
      'scooter-squad',
      'boss'
    ];
    var slot = Math.floor((w - 100) / 10) % endlessBosses.length;
    return endlessBosses[slot];
  }
  return 'boss';
}

function countRemainingBosses(excludeEnemyId) {
  var count = 0;
  for (var i = 0; i < state.enemies.length; i++) {
    var en = state.enemies[i];
    if (!en || en.id === excludeEnemyId || en.hp <= 0) continue;
    if (isBossEnemy(en)) count += 1;
  }
  for (var q = 0; q < state.spawnQueue.length; q++) {
    var qt = state.spawnQueue[q] && state.spawnQueue[q].type;
    if (qt && CONFIG.enemies[qt] && CONFIG.enemies[qt].boss) count += 1;
  }
  return count;
}

function getWaveArchetype(waveNum) {
  var w = Math.max(1, Math.floor(waveNum || 1));
  if (w === 75) return CONFIG.waveArchetypes.boss;
  var sched = CONFIG.waveSchedule;
  var id = sched[(w - 1) % sched.length];
  return CONFIG.waveArchetypes[id] || CONFIG.waveArchetypes.scout;
}

function getComedyPoolForWave(waveNum) {
  var pool = [];
  if (waveNum >= 12) pool.push('trenchcoat');
  if (waveNum >= 14) pool.push('skater');
  if (waveNum >= 15) pool.push('airplane-squirrel');
  if (waveNum >= 16) pool.push('balloonist');
  if (waveNum >= 18) pool.push('bard');
  if (waveNum >= 22) pool.push('hawk-rider');
  if (waveNum >= 24) pool.push('cart-rush');
  if (waveNum >= 26) pool.push('pogo-squirrel');
  if (waveNum >= 28) pool.push('raccoon-tank');
  if (waveNum >= 30) pool.push('wizard-squirrel');
  if (waveNum >= 32) pool.push('traitor-goose');
  if (waveNum >= 34) pool.push('ninja-squirrel');
  if (waveNum >= 36) pool.push('drone');
  if (waveNum >= 42) pool.push('paratrooper-squirrel');
  if (waveNum >= 48) pool.push('dj-squirrel');
  return pool;
}

function buildWaveQueue(waveNum, archetypeId) {
  var arch = CONFIG.waveArchetypes[archetypeId] || getWaveArchetype(waveNum);
  var queue = [];
  var w = Math.max(1, waveNum);
  var cycle = Math.floor((w - 1) / CONFIG.waveSchedule.length);
  var densityMult = 1 + Math.floor((w - 1) / 3) * 0.24;
  var intervalScale = Math.max(0.45, 1 - Math.floor((w - 1) / 10) * 0.06);
  var maxSpawnsPerWave = 110;
  var bursts = arch.bursts || [{ gap: 0.35, interval: 1.1, items: ['footman', 'footman', 'footman'] }];
  var horde = getBossHordeForWave(w, arch.id);
  var bossType = horde ? horde.bossType : (arch.id === 'boss' ? getBossTypeForWave(w) : 'boss');
  var hordeCount = horde ? Math.max(1, horde.count || 1) : 1;
  var hordePlaced = 0;
  var comedyPool = w >= 12 ? getComedyPoolForWave(w) : [];
  var comedyIdx = (w * 3) % Math.max(1, comedyPool.length);

  for (var b = 0; b < bursts.length; b++) {
    if (queue.length >= maxSpawnsPerWave) break;
    var burst = bursts[b];
    var baseItems = burst.items.slice();
    // Swap milestone/horde boss on W20+ boss waves or multi-boss horde waves (W1-W10 untouched)
    if ((w > 10 && arch.id === 'boss') || horde) {
      for (var bi = 0; bi < baseItems.length; bi++) {
        if (baseItems[bi] === 'boss') {
          baseItems[bi] = bossType;
          if (horde) hordePlaced += 1;
        }
      }
      // Stagger extra horde bosses cleanly across bursts so they never overlap on the same pixel
      if (horde && hordePlaced < hordeCount) {
        if ((b === 0 && hordeCount >= 3) || (b === bursts.length - 1 && hordePlaced < hordeCount)) {
          var insertAt = Math.min(2, baseItems.length);
          baseItems.splice(insertAt, 0, bossType);
          hordePlaced += 1;
        }
      }
    }
    // Scale burst headcount continuously with densityMult without duplicating bosses
    var nonBossPool = [];
    var items = [];
    for (var si = 0; si < baseItems.length; si++) {
      items.push(baseItems[si]);
      if (!(CONFIG.enemies[baseItems[si]] && CONFIG.enemies[baseItems[si]].boss)) {
        nonBossPool.push(baseItems[si]);
      }
    }
    var extraCount = Math.max(0, Math.round(nonBossPool.length * (densityMult - 1)));
    for (var ex = 0; ex < extraCount; ex++) {
      if (nonBossPool.length > 0) {
        items.push(nonBossPool[(ex + b) % nonBossPool.length]);
      } else {
        items.push('footman');
      }
    }
    // Weave newly unlocked W12+ comedy enemies cleanly into non-boss slots
    if (comedyPool.length > 0) {
      var newestType = comedyPool[comedyPool.length - 1];
      for (var ci = 0; ci < items.length; ci++) {
        var cur = items[ci];
        if (CONFIG.enemies[cur] && CONFIG.enemies[cur].boss) continue;
        if ((b + ci) % 3 === 1) {
          items[ci] = (b === 0 && ci === 1) ? newestType : comedyPool[comedyIdx % comedyPool.length];
          comedyIdx += 1;
        }
      }
    }
    var scaledInterval = Math.max(0.18, Number((burst.interval * intervalScale).toFixed(2)));
    var scaledGap = b === 0 ? burst.gap : Math.max(1.4, Number((burst.gap * Math.max(0.65, intervalScale)).toFixed(2)));
    for (var i = 0; i < items.length; i++) {
      if (queue.length >= maxSpawnsPerWave) break;
      queue.push({
        type: items[i],
        delay: i === 0 ? scaledGap : scaledInterval
      });
    }
  }
  // Guarantee any remaining horde bosses are staggered cleanly near the end of the wave
  while (horde && hordePlaced < hordeCount && queue.length < maxSpawnsPerWave) {
    queue.push({ type: bossType, delay: 2.2 });
    hordePlaced += 1;
  }
  // For Royal Boss Siege in cycle 2+ (W20+) add an extra heavy escort if below cap
  if (arch.id === 'boss' && cycle >= 1 && queue.length < maxSpawnsPerWave) {
    queue.push({ type: w >= 28 ? 'raccoon-tank' : 'brute', delay: 1.5 });
  }
  return queue;
}

function computeWaveEnemyGold(queue, waveNum) {
  var w = Math.max(1, waveNum || 1);
  var goldScale = getWaveGoldScale(w);
  var densityMult = 1 + Math.floor((w - 1) / 3) * 0.24;
  var densityDiv = Math.pow(densityMult, 0.72);
  var horde = getBossHordeForWave(w);
  var total = 0;
  for (var i = 0; i < queue.length; i++) {
    var spec = CONFIG.enemies[queue[i].type] || CONFIG.enemies.footman;
    var bossGoldMult = (spec.boss && horde && typeof horde.goldMult === 'number') ? horde.goldMult : 1;
    total += Math.max(1, cleanNum((spec.gold * goldScale * bossGoldMult) / densityDiv));
  }
  return Math.min(CONFIG.ranking.maxStatClamp, Math.max(1, cleanNum(total)));
}

function beginWave() {
  if (state.waveInProgress || state.respawnTimer > 0) return;
  state.wallHp = getWallSpec().maxHp;
  lastLowHpWarned = false;
  var arch = getWaveArchetype(state.wave);
  state.waveArchetype = arch.id;
  state.spawnQueue = buildWaveQueue(state.wave, arch.id);
  state.waveEnemyGold = computeWaveEnemyGold(state.spawnQueue, state.wave);
  state.spawnTimer = state.spawnQueue.length > 0 ? state.spawnQueue[0].delay : 0.4;
  state.waveInProgress = true;
  if (typeof devTelemetry !== 'undefined' && devTelemetry) {
    devTelemetry.onWaveStart();
  }
  var horde = getBossHordeForWave(state.wave, arch.id);
  var isBossWave = arch.id === 'boss' || arch.id === 'miniboss' || Boolean(horde);
  var waveBossType = horde ? horde.bossType : (arch.id === 'boss' ? getBossTypeForWave(state.wave) : 'boss');
  var waveBossSpec = CONFIG.enemies[waveBossType] || CONFIG.enemies.boss;
  var waveBossIntro = (CONFIG.bossIntros && CONFIG.bossIntros[waveBossType]) || CONFIG.bossIntros.boss;
  var miniCopy = arch.id === 'miniboss' ? getMinibossCopyForWave(state.wave) : null;
  if (isBossWave && !state.farmingMode && !devBenchmarkActive) {
    bossIntro.active = true;
    bossIntro.timer = bossIntro.duration;
    bossIntro.wave = state.wave;
    bossIntro.archId = horde ? 'horde' : arch.id;
    bossIntro.bossType = waveBossType;
    bossIntro.bossCount = horde ? Math.max(1, horde.count || 1) : 1;
    bossIntro.title = horde
      ? horde.title
      : (arch.id === 'boss' ? waveBossIntro.title : (miniCopy ? miniCopy.title : (waveBossIntro.minibossTitle || 'ABSOLUTE CHONK')));
    var bossSubName = horde
      ? (horde.subName || horde.title)
      : (arch.id === 'boss' ? waveBossSpec.name.toUpperCase() : (miniCopy ? miniCopy.sub : arch.name.toUpperCase()));
    bossIntro.sub = 'WAVE ' + state.wave + ' \u00b7 ' + bossSubName;
    bossIntro.slammed = false;
    anim.bannerIsBoss = false;
    anim.bossBannerWave = 0;
    anim.bannerText = '';
    anim.bannerSub = '';
    anim.bannerTimer = 0;
    sfxBossIntro();
    sayTrigger('boss', { sticky: false });
  } else {
    var keepBossDefeatBanner = anim.bannerIsBoss && anim.bannerTimer > 0.2 && !state.farmingMode;
    if (!keepBossDefeatBanner) {
      anim.bannerIsBoss = false;
      anim.bossBannerWave = 0;
      var prefix = state.wave > CONFIG.campaignWaves ? 'ENDLESS WAVE ' + state.wave : 'WAVE ' + state.wave;
      anim.bannerText = prefix + (isBossWave ? '!' : '');
      var fallbackSub = horde
        ? (horde.waveLabel || horde.title)
        : (arch.id === 'boss' ? waveBossSpec.name : (miniCopy ? miniCopy.title : arch.name));
      anim.bannerSub = fallbackSub + (state.farmingMode ? ' \u00b7 Farming' : '');
      anim.bannerTimer = 2.4;
      sayTrigger(isBossWave ? 'boss' : 'start', { sticky: false });
    }
    if (isBossWave) addShake(3.0);
  }
  saveState();
}

function spawnEnemy(type, opts) {
  var o = opts || {};
  var safeType = CONFIG.enemies[type] ? type : 'footman';
  var spec = CONFIG.enemies[safeType];
  var arch = CONFIG.waveArchetypes[state.waveArchetype] || getWaveArchetype(state.wave);
  var w = Math.max(1, state.wave);
  var horde = getBossHordeForWave(w, arch.id);
  var hpScale = Math.pow(CONFIG.economy.hpScalePerWave, Math.min(w, CONFIG.campaignWaves) - 1)
    * Math.pow(CONFIG.economy.endlessHpScalePerWave, Math.max(0, w - CONFIG.campaignWaves));
  var dmgScale = Math.pow(CONFIG.economy.dmgScalePerWave, w - 1);
  var bossGoldMult = 1;
  if (spec.boss) {
    if (horde) {
      if (typeof horde.hpMult === 'number') hpScale *= horde.hpMult;
      if (typeof horde.dmgMult === 'number') dmgScale *= horde.dmgMult;
      if (typeof horde.goldMult === 'number') bossGoldMult = horde.goldMult;
    } else if (typeof arch.bossHpMult === 'number') {
      hpScale *= arch.bossHpMult;
    }
  }
  var goldScale = getWaveGoldScale(w);
  var densityMult = 1 + Math.floor((w - 1) / 3) * 0.24;
  var densityDiv = Math.pow(densityMult, 0.72);
  var maxClamp = CONFIG.ranking.maxStatClamp;
  var maxHp = Math.min(maxClamp, Math.max(1, cleanNum(spec.hp * hpScale)));
  var isFlying = Boolean(spec.flying);
  var hoverHeight = typeof spec.hoverHeight === 'number' ? spec.hoverHeight : 19;
  var moveStyle = spec.moveStyle || (isFlying ? 'glide' : 'march');
  var spawnX = typeof o.x === 'number'
    ? clamp(o.x, CONFIG.world.wallFrontX + 16, getSpawnX(), getSpawnX())
    : getSpawnX();
  recordBestiarySeen(safeType);
  var laneSpread;
  if (spec.boss && horde && horde.count > 1) {
    var existingBosses = 0;
    for (var bi = 0; bi < state.enemies.length; bi++) {
      if (isBossEnemy(state.enemies[bi])) existingBosses += 1;
    }
    var hordeLanes = horde.count >= 3 ? [-7, 1, 8] : [-6, 6];
    laneSpread = hordeLanes[existingBosses % hordeLanes.length];
  } else {
    laneSpread = spec.boss
      ? Math.round((Math.random() * 2 - 1) * 3)
      : Math.round(-11 + Math.random() * 24);
  }
  var spawned = {
    id: state.nextEntityId++,
    type: safeType,
    x: spawnX,
    y: isFlying ? CONFIG.world.groundY - hoverHeight : CONFIG.world.groundY,
    laneOffsetY: typeof o.laneOffsetY === 'number' ? clamp(o.laneOffsetY, -11, 13, 0) : laneSpread,
    hp: maxHp,
    maxHp: maxHp,
    speed: spec.speed,
    damage: Math.min(maxClamp, Math.max(1, cleanNum(spec.damage * dmgScale))),
    attackCd: spec.attackCd,
    attackTimer: 0.35,
    gold: Math.min(maxClamp, Math.max(1, cleanNum(((spec.gold * goldScale * bossGoldMult) / densityDiv) * (o.splitChild ? 0.25 : 1)))),
    armor: spec.armor,
    slowResist: spec.slowResist || 0,
    radius: spec.radius,
    flying: isFlying,
    hoverHeight: hoverHeight,
    ranged: Boolean(spec.ranged),
    throwRange: spec.throwRange || 0,
    projStyle: spec.projStyle || 'acorn',
    boss: Boolean(spec.boss),
    moveStyle: moveStyle,
    sapper: Boolean(spec.sapper),
    hopY: 0,
    moveTimer: moveStyle === 'hop' ? ((state.nextEntityId * 0.23) % 0.5) : 0,
    burrowed: moveStyle === 'burrow',
    popped: false,
    poppedBalloon: false,
    poppedMount: false,
    landed: false,
    ninjaSurged: false,
    ninjaSurgeTimer: 0,
    droppedBomb: false,
    disguiseBlown: false,
    vaultTimer: 0,
    vaultCd: 0,
    bardTimer: spec.bardAuraCd ? 1.2 : 0,
    bardPulseFx: 0,
    bardBuffTimer: 0,
    wizardShieldCd: spec.shieldAuraCd ? 1.4 : 0,
    wizardShieldTimer: 0,
    wizardShieldPulseFx: 0,
    djTimer: spec.djAuraCd ? 1.4 : 0,
    djPulseFx: 0,
    djBuffTimer: 0,
    stepShakeCd: spec.stepShakeInterval ? 0.8 : 0,
    contrailTimer: 0,
    hopYellCd: 0.4,
    burstLeft: 0,
    burstTimer: 0,
    burrowDustTimer: 0,
    slowTimer: 0,
    slowFactor: 0,
    chillTimer: 0,
    chillSlow: 0,
    chillVuln: 0,
    freezeTimer: 0,
    acidStacks: 0,
    acidTimer: 0,
    acidShred: 0,
    stunTimer: 0,
    plungerTimer: 0,
    inTar: false,
    hitFlash: 0,
    bobPhase: (state.nextEntityId * 1.1) % 6.28
  };
  state.enemies.push(spawned);
  if (spec.spawnYell) {
    addFloatText(Math.min(getActiveLaneWidth() - 32, spawnX), CONFIG.world.groundY - 40, spec.spawnYell, '#fbbf24', false);
  }
  return spawned;
}

function pickTargetEnemy() {
  if (!state.enemies.length) return null;
  if (state.focusEnemyId !== null) {
    for (var i = 0; i < state.enemies.length; i++) {
      if (state.enemies[i].id === state.focusEnemyId) return state.enemies[i];
    }
    state.focusEnemyId = null;
  }
  var closest = state.enemies[0];
  for (var j = 1; j < state.enemies.length; j++) {
    if (state.enemies[j].x < closest.x) closest = state.enemies[j];
  }
  return closest;
}

function computeKillGold(enemy, source) {
  var base = Math.max(1, enemy.gold);
  var mult = getPrestigeGoldMult() * getKingRankGoldMult();
  var total = Math.max(1, cleanNum(base * mult * getTrophyGoldMult()));
  if (enemy.rakeSabotaged) {
    total = Math.max(1, cleanNum(total * 1.35));
  }
  if (enemy.birdseedTagged) {
    total = Math.max(1, cleanNum(total * 1.25));
  }
  if ((enemy.taxGoldBonus || 0) > 0) {
    total += Math.max(1, cleanNum(total * enemy.taxGoldBonus));
  }
  if (combat.happyHourRemaining > 0) {
    total = Math.max(1, cleanNum(total * 1.25));
  }
  return Math.min(CONFIG.ranking.maxStatClamp, total);
}

function awardEnemyKill(enemy, source) {
  var earned = computeKillGold(enemy, source);
  var spec = CONFIG.enemies[enemy.type] || CONFIG.enemies.footman;
  var bossFlag = isBossEnemy(enemy);
  recordBestiaryKill(enemy.type);
  state.gold = Math.min(CONFIG.ranking.maxStatClamp, state.gold + earned);
  if (typeof devTelemetry !== 'undefined' && devTelemetry) {
    devTelemetry.onGoldEarned(earned);
  }
  addFloatText(enemy.x, enemy.y - enemy.radius * 2 - 6, '+' + formatGold(earned), '#f5c94c', true);
  spawnParticles(enemy.x, enemy.y - enemy.radius, spec.color, bossFlag ? 22 : 10, 'splinter');
  if (enemy.type === 'traitor-goose' && !enemy.disguiseBlown) {
    enemy.disguiseBlown = true;
    addFloatText(enemy.x, enemy.y - enemy.radius * 2 - 18, 'DISGUISE BLOWN!', '#fde047', false);
    spawnParticles(enemy.x, enemy.y - enemy.radius, '#f8fafc', 7, 'spark', 0.85);
  }
  if (spec.confettiKill) {
    ['#fde047', '#f472b6', '#38bdf8', '#4ade80', '#cbd5e1'].forEach(function (cc) {
      spawnParticles(enemy.x, enemy.y - enemy.radius, cc, 4, 'firework', 1.0);
    });
  }
  if (spec.splitInto && spec.splitCount > 0) {
    var count = spec.splitCount;
    addFloatText(enemy.x, enemy.y - enemy.radius * 2 - 18, 'POP! \u00d7' + count, '#fde047', false);
    spawnParticles(enemy.x, enemy.y - enemy.radius, '#d9c298', 10, 'dust', 0.9);
    for (var si = 0; si < count; si++) {
      var offset = (si - (count - 1) * 0.5) * 11;
      spawnEnemy(spec.splitInto, { x: enemy.x + offset, splitChild: true });
    }
  }
  if (bossFlag) {
    if (state.wallHp > 0 && state.wallHp / Math.max(1, getWallSpec().maxHp) < 0.05) {
      incStat('bossLowHpKills', 1);
    }
    if (!state.farmingMode) {
      var remainingBosses = countRemainingBosses(enemy.id);
      var bFan = CONFIG.bossDefeatFanfare || {};
      var bMap = bFan.byType || {};
      var bEntry = bMap[enemy.type] || bMap.boss;
      var activeHorde = getBossHordeForWave(state.wave, state.waveArchetype);
      if (remainingBosses > 0) {
        // Multi-boss wave: punchy mini-pop until the final boss falls
        addShake(3.4);
        spawnParticles(enemy.x, enemy.y - enemy.radius, '#f5c94c', 8, 'spark', 0.95);
        spawnParticles(enemy.x, enemy.y - enemy.radius, '#fef08a', 6, 'firework', 0.9);
        addFloatText(
          enemy.x,
          enemy.y - enemy.radius * 2 - (spec.splitInto ? 34 : 22),
          remainingBosses + ' LEFT!',
          '#fef08a',
          false
        );
      } else {
        anim.bossHitStopTimer = bFan.hitStopSec || 0.30;
        anim.bossFlashDur = bFan.flashSec || 0.34;
        anim.bossFlashTimer = anim.bossFlashDur;
        addShake(bFan.shakeMag || 6.5);
        var confCols = ['#f5c94c', '#fef08a', '#ffffff', '#f472b6', '#38bdf8', '#4ade80'];
        for (var bci = 0; bci < confCols.length; bci++) {
          spawnParticles(enemy.x, enemy.y - enemy.radius, confCols[bci], 4, bci < 3 ? 'spark' : 'firework', 1.05);
        }
        var popLabel = (activeHorde && activeHorde.defeatPop)
          ? activeHorde.defeatPop
          : ((bEntry && bEntry.pop) || 'DEFEATED!');
        addFloatText(
          enemy.x,
          enemy.y - enemy.radius * 2 - (spec.splitInto ? 34 : 22),
          popLabel,
          (bEntry && bEntry.popColor) || '#fde047',
          false
        );
        sfxBossDefeat();
        var isMiniBossWave = state.waveArchetype === 'miniboss' && enemy.type === 'boss' && !activeHorde;
        var miniBannerTitle = isMiniBossWave ? (getMinibossCopyForWave(state.wave).title + ' TOPPLED!') : '';
        anim.bannerText = (activeHorde && activeHorde.defeatBanner)
          ? activeHorde.defeatBanner
          : (isMiniBossWave ? miniBannerTitle : ((bEntry && bEntry.title) || 'BOSS DEFEATED!'));
        anim.bannerSub = '+' + formatGold(earned) + ' Bounty';
        anim.bannerTimer = bFan.bannerSec || 2.8;
        anim.bannerIsBoss = true;
        anim.bossBannerWave = state.wave;
        var quipPool = (activeHorde && activeHorde.defeatQuips && activeHorde.defeatQuips.length)
          ? activeHorde.defeatQuips
          : (bEntry && bEntry.quips);
        if (quipPool && quipPool.length) {
          var bQuip = quipPool[Math.floor(Math.random() * quipPool.length)];
          say(bQuip, { sticky: false });
        }
      }
    } else {
      addShake(5.5);
    }
  }
  sfxCoin();
  if (state.focusEnemyId === enemy.id) state.focusEnemyId = null;
  checkTrophies();
}

function pickTowerTarget(slotIdx, tower) {
  if (!state.enemies.length || !tower) return null;
  var slot = CONFIG.towerSlots[slotIdx];
  if (!slot) return null;
  var range = getTowerRange(slotIdx, tower);
  var laneW = getActiveLaneWidth();
  var candidates = [];
  for (var i = 0; i < state.enemies.length; i++) {
    var en = state.enemies[i];
    if (Math.abs(en.x - slot.x) > range) continue;
    if (tower.type === 'tar' && en.x >= laneW - 10) continue;
    candidates.push(en);
  }
  if (!candidates.length) return null;
  if (state.focusEnemyId !== null) {
    for (var fi = 0; fi < candidates.length; fi++) {
      if (candidates[fi].id === state.focusEnemyId) return candidates[fi];
    }
  }
  // Songbird Sky-Watchers: prioritize flying/airborne threats
  if (tower.type === 'archer' && hasTowerTalent(tower, 'dive-bomber-flock')) {
    var flyers = [];
    for (var fli = 0; fli < candidates.length; fli++) {
      var flc = candidates[fli];
      var isAirborne = Boolean(flc.flying)
        || (flc.moveStyle === 'hop' && (flc.hopY || 0) > 2)
        || (flc.moveStyle === 'skate' && (flc.vaultTimer || 0) > 0);
      if (isAirborne) flyers.push(flc);
    }
    if (flyers.length > 0) candidates = flyers;
  }
  var mode = tower.targetMode || 'first';
  var best = candidates[0];
  for (var j = 1; j < candidates.length; j++) {
    var c = candidates[j];
    if (mode === 'strong') {
      if (c.hp > best.hp || (c.hp === best.hp && c.x < best.x)) best = c;
    } else if (mode === 'close') {
      var cd = Math.abs(c.x - slot.x);
      var bd = Math.abs(best.x - slot.x);
      if (cd < bd || (cd === bd && c.x < best.x)) best = c;
    } else if (mode === 'last') {
      if (c.x > best.x) best = c;
    } else {
      if (c.x < best.x) best = c;
    }
  }
  return best;
}

function countEnemyStatusEffects(enemy) {
  if (!enemy) return 0;
  var count = 0;
  if (enemy.inTar || (enemy.droolCoated || 0) > 0) count++;
  if ((enemy.chillTimer || 0) > 0 || (enemy.freezeTimer || 0) > 0) count++;
  if ((enemy.acidTimer || 0) > 0 && (enemy.acidStacks || 0) > 0) count++;
  if ((enemy.plungerTimer || 0) > 0) count++;
  if ((enemy.markedTimer || 0) > 0) count++;
  if ((enemy.sporePrimedTimer || 0) > 0) count++;
  if ((enemy.truffleCrackTimer || 0) > 0) count++;
  if ((enemy.bleedTimer || 0) > 0) count++;
  if ((enemy.burnTimer || 0) > 0) count++;
  if ((enemy.stunTimer || 0) > 0 || (enemy.rootTimer || 0) > 0) count++;
  if ((enemy.slowTimer || 0) > 0 && !enemy.inTar) count++;
  if ((enemy.earRingingTimer || 0) > 0 || (enemy.migraineTimer || 0) > 0 || (enemy.featherMoltTimer || 0) > 0 || (enemy.jamTimer || 0) > 0) count++;
  return count;
}

function triggerHappyHour(hhEffOverride) {
  var hhEff = hhEffOverride;
  if (!hhEff) {
    var bestHH = findBestTowerWithTalent('espresso-overdrive');
    hhEff = bestHH ? getTowerTalentEffect(bestHH.tower, 'espresso-overdrive') : null;
  }
  if (!hhEff) return;
  combat.happyHourRemaining = hhEff.duration || 3.5;
  combat.happyHourCd = hhEff.cooldown || 8.0;
  combat.baristaCritCount = 0;
  var cx = CONFIG.world.wallFrontX + 90;
  var cy = CONFIG.world.groundY - 72;
  addFloatText(cx, cy, 'HAPPY HOUR!', '#fde047', true);
  spawnParticles(cx, cy + 12, '#fde047', 10, 'spark', 0.9);
  spawnParticles(cx, cy + 16, '#86efac', 6, 'spark', 0.8);
  playTone(659, 988, 0.14, 'triangle', 0.042);
}

function removeEnemy(enemy) {
  if (!enemy) return false;
  var idx = state.enemies.indexOf(enemy);
  if (idx !== -1) {
    state.enemies.splice(idx, 1);
    return true;
  }
  return false;
}

function damageEnemy(enemy, rawDmg, color, style, source, opts) {
  if (!enemy || enemy.hp <= 0) return false;
  var o = opts || {};
  var spec = CONFIG.enemies[enemy.type] || CONFIG.enemies.footman;
  var bossFlag = isBossEnemy(enemy);
  var heavyFlag = isHeavyEnemy(enemy);
  var effectiveRaw = rawDmg;
  if (source === 'main' && spec.kingBonusMult && spec.kingBonusMult > 1) {
    effectiveRaw *= spec.kingBonusMult;
  }
  // Caustic Toad T2 (Spicy Acid Reflux): King or Toadstool hitting a drool-soaked enemy detonates a fiery AoE splash
  if (!o.isCombo && enemy.inFlamingTar && (enemy.flamingRefluxDmg || 0) > 0 && (source === 'main' || source === 'mortar') && !(enemy.refluxCd > 0)) {
    enemy.refluxCd = enemy.flamingRefluxCd || 0.60;
    var refluxDmg = Math.min(CONFIG.ranking.maxStatClamp, Math.max(1, cleanNum(enemy.flamingRefluxDmg)));
    var refluxRad = enemy.flamingRefluxRad || 48;
    spawnParticles(enemy.x, enemy.y - enemy.radius, '#f97316', 7, 'spark', 0.9);
    spawnParticles(enemy.x, enemy.y - enemy.radius, '#bef264', 4, 'spark', 0.8);
    if (floatTexts.length < 22) {
      addFloatText(enemy.x, enemy.y - enemy.radius * 2 - 18, 'SIZZLE!', '#fb923c', false);
    }
    pushCappedComboBurst({
      x: enemy.x,
      radius: refluxRad,
      dmg: refluxDmg,
      color: '#f97316'
    });
    pushTalentFx({
      kind: 'ring',
      style: 'fire-lime',
      x: enemy.x,
      y: enemy.y - enemy.radius * 0.5,
      maxR: refluxRad,
      color: '#f97316',
      color2: '#bef264',
      life: 0.34,
      maxLife: 0.34
    });
  }
  // Elemental Combo #2 — TOASTED!: baguette-launcher or orbital-toast hitting an enemy inTar deals +40% instant burst DMG
  var triggeredToasted = false;
  if (!o.isCombo && enemy.inTar && (style === 'baguette-launcher' || style === 'orbital-toast')) {
    effectiveRaw *= 1.40;
    triggeredToasted = true;
  }
  if (o.heavyBonus && o.heavyBonus > 1 && heavyFlag) {
    effectiveRaw *= o.heavyBonus;
  }
  if (o.heavyOrBossBonus && o.heavyOrBossBonus > 1 && (heavyFlag || bossFlag)) {
    effectiveRaw *= o.heavyOrBossBonus;
  }
  if (o.armoredOrBossBonus && o.armoredOrBossBonus > 1 && (bossFlag || (enemy.armor || 0) > 0)) {
    effectiveRaw *= o.armoredOrBossBonus;
  }
  if (o.pcDrainGuaranteedCrit && (heavyFlag || bossFlag) && !o.isCrit) {
    o.isCrit = true;
    effectiveRaw *= (o.critMult || 1.75);
  }
  if (o.solarCrumbCrit && (heavyFlag || bossFlag) && !o.isCrit) {
    o.isCrit = true;
    effectiveRaw *= (o.critMult || 1.75);
  }
  // Shopping Cart of Destiny T2C (Clearance Aisle Frenzy): Quill Marksman gets guaranteed Crits on bowled foes
  if (!o.isCombo && source === 'ballista' && (enemy.bowledTimer || 0) > 0 && hasEquippedKingTalent('dc-clearance-sale')) {
    if (!o.isCrit) {
      o.isCrit = true;
      effectiveRaw *= (o.critMult || 1.8);
    }
    if (floatTexts.length < 22 && Math.random() < 0.55) {
      addFloatText(enemy.x, enemy.y - enemy.radius * 2 - 18, 'CLEARANCE!', '#fde047', false);
    }
  }
  // Plunger Crossbow T2C (Red Rubber Bullseye): Songbird & Quill Marksman shots vs plungered foes guarantee Crits & refresh plunger timer
  if (!o.isCombo && (enemy.plungerTimer || 0) > 0 && hasEquippedKingTalent('pc-quill-magnet') && (source === 'ballista' || source === 'arrow')) {
    if (!o.isCrit) {
      o.isCrit = true;
      effectiveRaw *= (o.critMult || 1.8);
    }
    enemy.plungerTimer = Math.max(enemy.plungerTimer || 0, 4.0);
    enemy.markedTimer = Math.max(enemy.markedTimer || 0, 4.0);
    if (floatTexts.length < 22) {
      addFloatText(enemy.x, enemy.y - enemy.radius * 2 - 18, 'BULLSEYE!', '#fca5a5', false);
    }
  }
  if (o.bathSaltsBonus && !o.isCombo && !(enemy.bathFizzCd > 0) && (enemy.inTar || (enemy.chillTimer || 0) > 0 || (enemy.freezeTimer || 0) > 0)) {
    enemy.bathFizzCd = 0.65;
    spawnParticles(enemy.x, enemy.y - enemy.radius, '#67e8f9', 8, 'spark', 0.95);
    spawnParticles(enemy.x, enemy.y - enemy.radius, '#e879f9', 6, 'firework', 0.9);
    if (floatTexts.length < 22) {
      addFloatText(enemy.x, enemy.y - enemy.radius * 2 - 20, 'FIZZ!', '#67e8f9', false);
    }
    pushCappedComboBurst({
      x: enemy.x,
      radius: 58,
      dmg: Math.min(CONFIG.ranking.maxStatClamp, Math.max(1, cleanNum((o.kingShotDmg || effectiveRaw) * 0.65))),
      color: '#67e8f9',
      chillSlow: 0.20,
      chillDur: 2.0
    });
  }
  if (o.rakeSabotage) {
    enemy.rakeSabotaged = true;
  }
  if (enemy.rakeSabotaged && (o.isCrit || o.isSuperCrit)) {
    effectiveRaw *= 1.25;
  }
  if (o.stripBardBuff) {
    if ((enemy.bardBuffTimer || 0) > 0) enemy.bardBuffTimer = 0;
    if ((enemy.djBuffTimer || 0) > 0) enemy.djBuffTimer = 0;
    if ((enemy.wizardShieldTimer || 0) > 0) enemy.wizardShieldTimer = 0;
    if (o.stripShieldBuff && (enemy.armor || 0) > 0) {
      enemy.acidStacks = Math.max(enemy.acidStacks || 0, 1);
      enemy.acidShred = Math.max(enemy.acidShred || 0, 0.18);
      enemy.acidTimer = Math.max(enemy.acidTimer || 0, 4.0);
    }
  }
  if ((enemy.earRingingTimer || 0) > 0 && (enemy.earRingingVuln || 0) > 0) {
    effectiveRaw *= (1 + enemy.earRingingVuln);
  }
  if ((enemy.migraineTimer || 0) > 0 && (enemy.migraineVuln || 0) > 0 && source !== 'main' && source !== 'sapper' && source !== 'duck-drop') {
    effectiveRaw *= (1 + enemy.migraineVuln);
  }
  if ((enemy.featherMoltTimer || 0) > 0 && (enemy.featherMoltVuln || 0) > 0) {
    effectiveRaw *= (1 + enemy.featherMoltVuln);
  }
  if ((enemy.jamTimer || 0) > 0 && (enemy.jamVuln || 0) > 0) {
    effectiveRaw *= (1 + enemy.jamVuln);
  }
  var wasChilledBeforeHit = (enemy.chillTimer || 0) > 0 || (enemy.freezeTimer || 0) > 0;
  if (enemy.chillTimer > 0) {
    if (enemy.chillVuln > 0 && style !== 'tar' && style !== 'shard') {
      effectiveRaw *= (1 + enemy.chillVuln);
    }
    if ((source === 'mortar' || source === 'ballista') && enemy.cryoBrittle) {
      effectiveRaw *= (enemy.cryoBrittleMult || 1.35);
    }
  }
  if (o.chillSlow && o.chillSlow > 0) {
    if (typeof devTelemetry !== 'undefined' && devTelemetry && typeof o.sourceSlotIdx === 'number') {
      devTelemetry.onDebuffApplied(enemy.id, 'frost', o.sourceSlotIdx);
    }
    if (typeof o.sourceSlotIdx === 'number' || source === 'frost') {
      incStat('supportDebuffs', 1);
    }
    var effChill = o.chillSlow * (1 - (enemy.slowResist || 0));
    enemy.chillTimer = Math.max(enemy.chillTimer || 0, o.chillDur || 2.5);
    enemy.chillSlow = Math.max(enemy.chillSlow || 0, effChill);
    if (o.chillVuln && o.chillVuln > 0) {
      enemy.chillVuln = Math.max(enemy.chillVuln || 0, o.chillVuln);
    }
    if (o.cryoBrittle) {
      enemy.cryoBrittle = true;
      enemy.cryoBrittleMult = Math.max(enemy.cryoBrittleMult || 1, o.cryoBrittleMult || 1.35);
      enemy.cryoBrittleCrack = Math.max(enemy.cryoBrittleCrack || 0, o.cryoBrittleCrack || 0.15);
      if (!wasChilledBeforeHit && floatTexts.length < 22) {
        addFloatText(enemy.x, enemy.y - enemy.radius * 2 - 14, 'CRACK!', '#7dd3fc', false);
      }
    }
    if (o.frostbiteDps && o.frostbiteDps > 0) {
      enemy.frostbiteDps = Math.max(enemy.frostbiteDps || 0, o.frostbiteDps);
      enemy.frostbiteDroolMult = Math.max(enemy.frostbiteDroolMult || 1, o.frostbiteDroolMult || 2.0);
      enemy.frostbiteArmorPierce = Math.max(enemy.frostbiteArmorPierce || 0, o.frostbiteArmorPierce || 0.50);
    }
    if (o.chillTailwind) {
      if (!enemy.chillTailwind || (o.chillTailwind.sealDmg || 0) >= (enemy.chillTailwind.sealDmg || 0)) {
        enemy.chillTailwind = o.chillTailwind;
      }
    }
    if (o.shatterSpec) {
      if (!enemy.shatterSpec || (o.shatterSpec.shardDmg || 0) >= (enemy.shatterSpec.shardDmg || 0)) {
        enemy.shatterSpec = o.shatterSpec;
      }
    }
  }
  // Seal Sentry T2 (Brain Freeze): every 3rd Seal hit reliably flash-freezes (1.1s non-boss, 0.35s boss)
  var appliedFreezeDur = 0;
  var fromBrainFreeze = false;
  if (o.freezeDur && o.freezeDur > 0) {
    appliedFreezeDur = bossFlag ? (o.bossFreezeDur || 0) : o.freezeDur;
  }
  if (source === 'frost' && style !== 'shard' && !o.isCombo && !o.isIglooNova && o.flashFreeze) {
    var ffEveryN = o.flashFreezeEveryN || 3;
    var ffTw = (typeof o.sourceSlotIdx === 'number' && state.towerSlots) ? state.towerSlots[o.sourceSlotIdx] : null;
    var ffCount;
    if (ffTw && ffTw.type === 'frost') {
      ffTw.sealHitCount = (ffTw.sealHitCount || 0) + 1;
      ffCount = ffTw.sealHitCount;
    } else {
      combat.sealHitCount = (combat.sealHitCount || 0) + 1;
      ffCount = combat.sealHitCount;
    }
    if (ffCount % ffEveryN === 0) {
      appliedFreezeDur = Math.max(appliedFreezeDur, bossFlag ? (o.flashFreezeBossDur || 0.35) : (o.flashFreezeDur || 1.1));
      fromBrainFreeze = true;
    }
  }
  if (o.soakedDur && o.soakedDur > 0) {
    enemy.soakedTimer = Math.max(enemy.soakedTimer || 0, o.soakedDur);
  }
  // Plunger Crossbow T3B (Backflow Geyser): soaked foes are automatically flash-frozen by Seal Sentry hits
  if (source === 'frost' && !o.isCombo && (enemy.soakedTimer || 0) > 0) {
    appliedFreezeDur = Math.max(appliedFreezeDur, bossFlag ? 0.35 : 1.1);
  }
  if (appliedFreezeDur > 0 && !(enemy.freezeTimer > 0) && !(enemy.ccImmuneTimer > 0)) {
    enemy.freezeTimer = appliedFreezeDur;
    if (fromBrainFreeze) enemy.freezeBumpSlow = true;
    if (floatTexts.length < 22) {
      addFloatText(enemy.x, enemy.y - enemy.radius * 2 - 14, 'FROZEN!', '#a5f3fc', false);
    }
  }
  if (o.stunDur && o.stunDur > 0 && !(enemy.stunTimer > 0) && !(enemy.ccImmuneTimer > 0)) {
    var appliedStun = bossFlag ? (o.bossStunDur || 0) : o.stunDur;
    if (appliedStun > 0) {
      enemy.stunTimer = appliedStun;
    }
  }
  if (o.plungerSec && o.plungerSec > 0) {
    enemy.plungerTimer = Math.max(enemy.plungerTimer || 0, o.plungerSec);
    if (o.plungerAug) enemy.plungerAug = true;
    if (o.plungerBlind) enemy.plungerBlind = true;
    if (hasEquippedKingTalent('pc-quill-magnet')) {
      enemy.markedTimer = Math.max(enemy.markedTimer || 0, o.plungerSec);
    }
  }
  if (o.earRingingDur && o.earRingingDur > 0) {
    enemy.earRingingTimer = Math.max(enemy.earRingingTimer || 0, o.earRingingDur);
    enemy.earRingingVuln = Math.max(enemy.earRingingVuln || 0, o.earRingingVuln || 0.15);
    var erSlow = 0.25 * (1 - (enemy.slowResist || 0));
    enemy.slowFactor = Math.max(enemy.slowFactor || 0, erSlow);
    enemy.slowTimer = Math.max(enemy.slowTimer || 0, o.earRingingDur);
  }
  if (o.migraineDur && o.migraineDur > 0) {
    enemy.migraineTimer = Math.max(enemy.migraineTimer || 0, o.migraineDur);
    enemy.migraineVuln = Math.max(enemy.migraineVuln || 0, o.migraineVuln || 0.22);
  }
  if (o.featherMoltDur && o.featherMoltDur > 0) {
    enemy.featherMoltTimer = Math.max(enemy.featherMoltTimer || 0, o.featherMoltDur);
    enemy.featherMoltVuln = Math.max(enemy.featherMoltVuln || 0, o.featherMoltVuln || 0.25);
    var fmSlow = 0.35 * (1 - (enemy.slowResist || 0));
    enemy.slowFactor = Math.max(enemy.slowFactor || 0, fmSlow);
    enemy.slowTimer = Math.max(enemy.slowTimer || 0, o.featherMoltDur);
  }
  if (o.terrorDur && o.terrorDur > 0 && !bossFlag) {
    enemy.terrorTimer = Math.max(enemy.terrorTimer || 0, o.terrorDur);
  }
  if (o.bowledDur && o.bowledDur > 0) {
    enemy.bowledTimer = Math.max(enemy.bowledTimer || 0, o.bowledDur);
  }
  // Orbital Toast T2C (Flash-Thaw Breakfast): striking Chilled/Frozen or Drool-soaked foes triggers a TOASTED! steam shockwave chain
  if (o.otThermalMelt && !o.isCombo && !(enemy.flashThawCd > 0) && ((enemy.chillTimer || 0) > 0 || (enemy.freezeTimer || 0) > 0 || enemy.inTar)) {
    enemy.flashThawCd = 0.75;
    spawnParticles(enemy.x, enemy.y - enemy.radius, '#e0f2fe', 9, 'smoke', 0.95);
    spawnParticles(enemy.x, enemy.y - enemy.radius, '#fb923c', 8, 'spark', 0.95);
    if (floatTexts.length < 22) {
      addFloatText(enemy.x, enemy.y - enemy.radius * 2 - 22, 'FLASH-THAW!', '#7dd3fc', true);
    }
    if (prestigeFx.comboBursts.length < 18) {
      pushCappedComboBurst({
        x: enemy.x,
        radius: 95,
        dmg: Math.min(CONFIG.ranking.maxStatClamp, Math.max(1, cleanNum((o.kingShotDmg || effectiveRaw) * 0.85))),
        color: '#7dd3fc',
        debuffedOnly: true,
        maxTargets: 4
      });
    }
  }
  if (o.jamDur && o.jamDur > 0) {
    enemy.jamTimer = Math.max(enemy.jamTimer || 0, o.jamDur);
    enemy.jamVuln = Math.max(enemy.jamVuln || 0, o.jamVuln || 0.25);
    var jmSlow = 0.40 * (1 - (enemy.slowResist || 0));
    enemy.slowFactor = Math.max(enemy.slowFactor || 0, jmSlow);
    enemy.slowTimer = Math.max(enemy.slowTimer || 0, o.jamDur);
  }
  if (o.burnDps && o.burnDps > 0 && o.burnDur > 0) {
    enemy.burnDps = Math.max(enemy.burnDps || 0, o.burnDps);
    enemy.burnTimer = Math.max(enemy.burnTimer || 0, o.burnDur);
    if (typeof enemy.burnTick !== 'number') enemy.burnTick = 0.4;
  }
  if (o.bleedDps && o.bleedDps > 0 && o.bleedDur > 0) {
    enemy.bleedDps = Math.max(enemy.bleedDps || 0, o.bleedDps);
    enemy.bleedTimer = Math.max(enemy.bleedTimer || 0, o.bleedDur);
    if (typeof enemy.bleedTick !== 'number') enemy.bleedTick = 0.45;
  }
  if (o.jitterySparks && !(enemy.jitteryCd > 0)) {
    enemy.jitteryCd = 0.45;
    enemy.acidStacks = Math.min(3, (enemy.acidStacks || 0) + 1);
    enemy.acidShred = Math.max(enemy.acidShred || 0, 0.08);
    enemy.acidTimer = Math.max(enemy.acidTimer || 0, 3.0);
    spawnParticles(enemy.x, enemy.y - enemy.radius, '#fde047', 4, 'spark', 0.7);
    if (o.isCrit && floatTexts.length < 22) {
      addFloatText(enemy.x, enemy.y - enemy.radius * 2 - 18, 'JITTERY!', '#fde047', false);
    }
  }
  if (o.augSlowFactor && o.augSlowFactor > 0 && o.augSlowDur > 0) {
    var resSlow = o.augSlowFactor * (1 - (enemy.slowResist || 0));
    enemy.slowFactor = Math.max(enemy.slowFactor || 0, resSlow);
    enemy.slowTimer = Math.max(enemy.slowTimer || 0, o.augSlowDur);
  }
  if (o.acidShred && o.acidShred > 0) {
    if (typeof devTelemetry !== 'undefined' && devTelemetry && typeof o.sourceSlotIdx === 'number') {
      devTelemetry.onDebuffApplied(enemy.id, 'acid', o.sourceSlotIdx);
    }
    if (typeof o.sourceSlotIdx === 'number' || source === 'alchemist') {
      incStat('supportDebuffs', 1);
    }
    var maxAcid = o.acidMaxStacks || 3;
    enemy.acidStacks = Math.min(maxAcid, (enemy.acidStacks || 0) + 1);
    enemy.acidShred = Math.max(enemy.acidShred || 0, o.acidShred);
    var baseAcidDur = o.acidDur || 4.0;
    if (enemy.inBogTar) {
      baseAcidDur *= (enemy.bogAcidMult || 2.0);
    }
    enemy.acidTimer = Math.max(enemy.acidTimer || 0, baseAcidDur);
  }
  if (o.truffleCrack && o.truffleCrack > 0) {
    if (typeof devTelemetry !== 'undefined' && devTelemetry && typeof o.sourceSlotIdx === 'number') {
      devTelemetry.onDebuffApplied(enemy.id, 'truffle', o.sourceSlotIdx);
    }
    if (typeof o.sourceSlotIdx === 'number' || source === 'mortar') {
      incStat('supportDebuffs', 1);
    }
    enemy.truffleCrackAmt = Math.max(enemy.truffleCrackAmt || 0, o.truffleCrack);
    enemy.truffleCrackTimer = Math.max(enemy.truffleCrackTimer || 0, o.truffleCrackDur || 4.0);
  }
  if (o.sourdoughCrack && o.sourdoughCrack > 0) {
    enemy.sourdoughCrackAmt = Math.max(enemy.sourdoughCrackAmt || 0, o.sourdoughCrack);
    enemy.sourdoughCrackTimer = Math.max(enemy.sourdoughCrackTimer || 0, o.sourdoughCrackDur || 3.5);
  }
  if (o.bsBirdseedTag) {
    enemy.birdseedTagged = true;
  }
  if (o.sporePrimeDmg && o.sporePrimeDmg > 0) {
    enemy.sporePrimedTimer = Math.max(enemy.sporePrimedTimer || 0, o.sporePrimeDur || 4.0);
    enemy.sporePrimedDmg = Math.max(enemy.sporePrimedDmg || 0, o.sporePrimeDmg);
    enemy.sporePrimedRadius = Math.max(enemy.sporePrimedRadius || 0, o.sporePrimeRadius || 52);
  }
  // Quill Marksman T2 (Spotter's Scope): guaranteed Crit & 60% armor pierce vs 2+ status effects
  var effArmorPierce = clamp(o.armorPierce, 0, 1, 0);
  if (source === 'ballista' && !o.isMiniQuill && !o.isCombo && o.spottersScope) {
    if (countEnemyStatusEffects(enemy) >= (o.scopeMinEffects || 2)) {
      effArmorPierce = Math.max(effArmorPierce, o.scopeArmorPierce || 0.60);
      if (!o.isCrit) {
        o.isCrit = true;
        effectiveRaw *= (o.critMult || 1.8);
      }
      if (typeof o.originX === 'number' && typeof o.originY === 'number') {
        pushTalentFx({
          kind: 'line',
          kind2: 'sniper',
          x1: o.originX,
          y1: o.originY,
          x2: enemy.x,
          y2: enemy.y - enemy.radius,
          color: '#ef4444',
          color2: '#fde047',
          life: 0.24,
          maxLife: 0.24
        });
      }
      if (floatTexts.length < 22) {
        addFloatText(enemy.x, enemy.y - enemy.radius * 2 - 20, 'BULLSEYE!', '#fde047', false);
      }
    }
  }
  var totalAcidShred = Math.min(CONFIG.ranking.alchemistShredCap, (enemy.acidStacks || 0) * (enemy.acidShred || 0));
  var truffleShred = (enemy.truffleCrackTimer || 0) > 0 ? (enemy.truffleCrackAmt || 0) : 0;
  var sourdoughShred = (enemy.sourdoughCrackTimer || 0) > 0 ? (enemy.sourdoughCrackAmt || 0) : 0;
  var brittleShred = ((enemy.chillTimer || 0) > 0 && enemy.cryoBrittle) ? (enemy.cryoBrittleCrack || 0.15) : 0;
  var wizardBonus = (enemy.wizardShieldTimer || 0) > 0 ? 0.15 : 0;
  var cappedBaseArmor = Math.min(0.65, (enemy.armor || 0) + wizardBonus);
  var baseShreddedArmor = Math.max(0, cappedBaseArmor - totalAcidShred - truffleShred - sourdoughShred - brittleShred);
  var effArmor = Math.max(0, baseShreddedArmor * (1 - effArmorPierce));
  var dmg = Math.min(CONFIG.ranking.maxStatClamp, Math.max(1, cleanNum(effectiveRaw * (1 - effArmor))));
  if (typeof devTelemetry !== 'undefined' && devTelemetry && (devBenchmarkActive || devTelemetry.isEnabled())) {
    var shredTotal = totalAcidShred + truffleShred + sourdoughShred + brittleShred;
    if (shredTotal > 0 && cappedBaseArmor > 0) {
      var unshreddedArmor = Math.max(0, cappedBaseArmor * (1 - effArmorPierce));
      var armorDelta = Math.max(0, unshreddedArmor - effArmor);
      var totalShredBonus = effectiveRaw * armorDelta;
      if (totalShredBonus > 0) {
        if (totalAcidShred > 0) devTelemetry.onArmorShredBonus(enemy.id, 'acid', totalShredBonus * (totalAcidShred / shredTotal));
        if (truffleShred > 0) devTelemetry.onArmorShredBonus(enemy.id, 'truffle', totalShredBonus * (truffleShred / shredTotal));
        if (brittleShred > 0) devTelemetry.onArmorShredBonus(enemy.id, 'frost', totalShredBonus * (brittleShred / shredTotal));
      }
    }
    if (enemy.chillTimer > 0) {
      var frostVulnBonus = 0;
      if (enemy.chillVuln > 0 && style !== 'tar' && style !== 'shard') {
        frostVulnBonus += dmg * (enemy.chillVuln / (1 + enemy.chillVuln));
      }
      if ((source === 'mortar' || source === 'ballista') && enemy.cryoBrittle) {
        var cbm = enemy.cryoBrittleMult || 1.35;
        if (cbm > 1) frostVulnBonus += dmg * ((cbm - 1) / cbm);
      }
      if (frostVulnBonus > 0) devTelemetry.onArmorShredBonus(enemy.id, 'frost', frostVulnBonus);
    }
  }
  var prevHp = enemy.hp;
  enemy.hp -= dmg;
  // Goose-Suit Squirrel: pop "DISGUISE BLOWN!" when hit hard
  if (enemy.type === 'traitor-goose' && !enemy.disguiseBlown && (source === 'main' || dmg >= enemy.maxHp * 0.25 || enemy.hp <= enemy.maxHp * 0.5)) {
    enemy.disguiseBlown = true;
    spawnParticles(enemy.x, enemy.y - enemy.radius, '#f8fafc', 7, 'spark', 0.85);
    if (floatTexts.length < 22) {
      addFloatText(enemy.x, enemy.y - enemy.radius * 2 - 18, 'DISGUISE BLOWN!', '#fde047', false);
    }
  }
  // Butter Knife T3B (Sunday Roast Carving): execute non-bosses below 18% HP
  if (o.bkCarvingExecute && !bossFlag && enemy.hp > 0 && enemy.hp <= enemy.maxHp * 0.18) {
    enemy.hp = 0;
    spawnParticles(enemy.x, enemy.y - enemy.radius, '#fef08a', 10, 'spark', 0.95);
    if (floatTexts.length < 22) {
      addFloatText(enemy.x, enemy.y - enemy.radius * 2 - 20, 'CARVED!', '#fef08a', true);
    }
  }
  // Butter Knife T2C (Sizzling Skillet Synergy): slicing drool-soaked or Acid-Shredded foe ignites a greasy butter flare
  if (o.bkHotSkillet && !o.isCombo && !(enemy.skilletCd > 0) && (enemy.inTar || ((enemy.acidTimer || 0) > 0 && (enemy.acidStacks || 0) > 0))) {
    enemy.skilletCd = 0.65;
    var skilletDmg = Math.min(CONFIG.ranking.maxStatClamp, Math.max(1, cleanNum((o.kingShotDmg || effectiveRaw) * 0.75)));
    spawnParticles(enemy.x, enemy.y - enemy.radius, '#f97316', 8, 'spark', 0.95);
    spawnParticles(enemy.x, enemy.y - enemy.radius, '#fde047', 6, 'spark', 0.85);
    if (floatTexts.length < 22) {
      addFloatText(enemy.x, enemy.y - enemy.radius * 2 - 20, 'SIZZLE!', '#fb923c', false);
    }
    pushCappedComboBurst({
      x: enemy.x,
      radius: 54,
      dmg: skilletDmg,
      color: '#fb923c'
    });
  }
  // Honk Megaphone T1A (Wide-Angle Feedback): pop Party Balloons instantly
  if (o.hmWidePop && enemy.type === 'balloonist' && !enemy.poppedBalloon) {
    enemy.poppedBalloon = true;
    enemy.flying = false;
    enemy.y = CONFIG.world.groundY;
    enemy.stunTimer = Math.max(enemy.stunTimer || 0, 0.8);
    spawnParticles(enemy.x, enemy.y - 36, '#fde047', 8, 'spark', 0.85);
    if (floatTexts.length < 22) {
      addFloatText(enemy.x, enemy.y - 30, 'EEEE!', '#fef08a', false);
    }
  }
  // Honk Megaphone T1B (Subwoofer Honk): knock back aerial swoopers
  if (o.hmSubAerial && enemy.flying) {
    enemy.y = Math.min(CONFIG.world.groundY, enemy.y + 18);
    enemy.diveKnockTimer = Math.max(enemy.diveKnockTimer || 0, 1.2);
    if (!bossFlag) {
      applyEnemyKnockback(enemy, 14, { ignoreResist: true });
    }
  }
  // Bread Slingshot T1C (Twisted Pretzel Sling): ground airborne squirrels
  if (o.bsPretzelGround && enemy.flying) {
    if (enemy.type === 'balloonist' && !enemy.poppedBalloon) {
      enemy.poppedBalloon = true;
    } else if (enemy.type === 'hawk-rider' && !enemy.poppedMount) {
      enemy.poppedMount = true;
    } else if (enemy.type === 'paratrooper-squirrel' && !enemy.landed) {
      enemy.landed = true;
    }
    enemy.flying = false;
    enemy.y = CONFIG.world.groundY;
    enemy.diveKnockTimer = Math.max(enemy.diveKnockTimer || 0, 2.5);
    spawnParticles(enemy.x, enemy.y - 16, '#d99b52', 6, 'splinter', 0.8);
    if (floatTexts.length < 22) {
      addFloatText(enemy.x, enemy.y - 26, 'PRETZEL!', '#fde68a', false);
    }
  }
  // Baguette Launcher T2B (Boulangerie Heavy Shell): knock flyers straight down to ground level
  if (o.blHeavyGround && enemy.flying) {
    if (enemy.type === 'balloonist' && !enemy.poppedBalloon) {
      enemy.poppedBalloon = true;
    } else if (enemy.type === 'hawk-rider' && !enemy.poppedMount) {
      enemy.poppedMount = true;
    } else if (enemy.type === 'paratrooper-squirrel' && !enemy.landed) {
      enemy.landed = true;
    }
    enemy.flying = false;
    enemy.y = CONFIG.world.groundY;
    enemy.diveKnockTimer = Math.max(enemy.diveKnockTimer || 0, 2.5);
    spawnParticles(enemy.x, enemy.y - 16, '#fde68a', 7, 'splinter', 0.85);
    if (floatTexts.length < 22) {
      addFloatText(enemy.x, enemy.y - 26, 'SOURDOUGH!', '#fde68a', false);
    }
  }
  // Baguette Launcher T2C (Stuffed Truffle Loaf): instantly detonate Spore-Primed foes without consuming prime
  if (o.blTruffle && !o.isCombo && (enemy.sporePrimedTimer || 0) > 0 && !(enemy.truffleDetCd > 0)) {
    enemy.truffleDetCd = 0.55;
    var trfDmg = Math.min(CONFIG.ranking.maxStatClamp, Math.max(1, cleanNum(Math.max(enemy.sporePrimedDmg || 0, (o.kingShotDmg || effectiveRaw) * 0.85))));
    spawnParticles(enemy.x, enemy.y - enemy.radius, '#c084fc', 8, 'spark', 0.95);
    spawnParticles(enemy.x, enemy.y - enemy.radius, '#fde68a', 5, 'splinter', 0.85);
    if (floatTexts.length < 22) {
      addFloatText(enemy.x, enemy.y - enemy.radius * 2 - 22, 'TRUFFLE LOAF!', '#e879f9', false);
    }
    pushCappedComboBurst({
      x: enemy.x,
      radius: 54,
      dmg: trfDmg,
      color: '#c084fc'
    });
  }
  // Royal Rake T1C (Groundskeeper's Sweep): pops Party Balloons & drags burrowed squirrels out of the dirt
  if (o.rrHedgeTrim) {
    if (enemy.type === 'balloonist' && !enemy.poppedBalloon) {
      enemy.poppedBalloon = true;
      enemy.flying = false;
      enemy.y = CONFIG.world.groundY;
      enemy.stunTimer = Math.max(enemy.stunTimer || 0, 0.8);
      spawnParticles(enemy.x, enemy.y - 34, '#4ade80', 8, 'spark', 0.85);
      if (floatTexts.length < 22) addFloatText(enemy.x, enemy.y - 28, 'TRIMMED!', '#86efac', false);
    }
    if (enemy.burrowed) {
      enemy.burrowed = false;
      enemy.popped = true;
      spawnParticles(enemy.x, CONFIG.world.groundY - 4, '#4ade80', 8, 'dust', 0.85);
      if (floatTexts.length < 22) addFloatText(enemy.x, CONFIG.world.groundY - 26, 'TRIMMED!', '#86efac', false);
    }
  }
  // Royal Rake T2C (Compost Synergy): primes enemies with Spore-Primed & triggers nearby Toadstool Bombardier mini-shroom (1.5s CD)
  if (o.rrCompost && !o.isCombo) {
    var compDmg = Math.min(CONFIG.ranking.maxStatClamp, Math.max(1, cleanNum((o.kingShotDmg || effectiveRaw) * 0.55)));
    enemy.sporePrimedTimer = Math.max(enemy.sporePrimedTimer || 0, 4.0);
    enemy.sporePrimedDmg = Math.max(enemy.sporePrimedDmg || 0, compDmg);
    spawnParticles(enemy.x, enemy.y - enemy.radius, '#84cc16', 5, 'spark', 0.75);
    if (!(combat.compostCd > 0)) {
      var nearMortarIdx = -1;
      var nearMortarDist = Infinity;
      for (var cmi = 0; cmi < CONFIG.towerSlots.length; cmi++) {
        var cmTw = state.towerSlots[cmi];
        if (cmTw && cmTw.type === 'mortar') {
          var cmd = Math.abs(CONFIG.towerSlots[cmi].x - enemy.x);
          if (cmd < nearMortarDist) { nearMortarDist = cmd; nearMortarIdx = cmi; }
        }
      }
      if (nearMortarIdx >= 0) {
        combat.compostCd = 1.5;
        var mSlot = CONFIG.towerSlots[nearMortarIdx];
        var mTw = state.towerSlots[nearMortarIdx];
        var msx = mSlot.x;
        var msy = getTowerFireY(mSlot, mTw) - 8;
        var mdx = enemy.x - msx;
        var mdy = (enemy.y - enemy.radius) - msy;
        var mdist = Math.max(1, Math.hypot(mdx, mdy));
        var mFlight = Math.max(0.28, mdist / 260);
        var mvy = (mdy / mFlight) - 0.5 * 300 * mFlight;
        pushCappedProjectile({
          x: msx, y: msy,
          vx: (mdx / mdist) * 260,
          vy: mvy,
          gravity: 300,
          damage: compDmg,
          splashRadius: 32,
          color: '#a3e635',
          style: 'mortar',
          source: 'mortar',
          towerLvl: Math.min(4, Math.max(1, mTw.level || getRankVisualLevel(mTw.rank || 1))),
          isBomblet: true,
          extraBomblets: 0,
          pierceLeft: 0,
          hitIds: [],
          knockback: 4,
          armorPierce: 0.45,
          heavyBonus: 1,
          stunDur: 0,
          isCrit: false,
          canRicochet: false,
          ricochetLeft: 0,
          isDiamond: false,
          spin: 0,
          trail: [],
          tarSpec: null,
          life: 1.5
        });
        if (floatTexts.length < 22) {
          addFloatText(enemy.x, enemy.y - enemy.radius * 2 - 20, 'COMPOST!', '#a3e635', false);
        }
      }
    }
  }
  // Quill Marksman T3 (Crowned Executioner): execute enemies below 20% HP (10% Bosses) in a radial burst of 6 mini-quills
  var triggeredExecute = false;
  if (source === 'ballista' && !o.isMiniQuill && !o.isCombo && enemy.hp > 0 && o.executeSpec) {
    var execThresh = bossFlag ? (o.executeSpec.bossThreshold || 0.10) : (o.executeSpec.hpThreshold || 0.20);
    if (enemy.hp <= enemy.maxHp * execThresh) {
      enemy.hp = 0;
      triggeredExecute = true;
    }
  }
  enemy.hitFlash = 0.14;
  spawnParticles(enemy.x, enemy.y - enemy.radius, o.isSuperCrit ? '#f472b6' : (color || '#f5d08a'), o.isSuperCrit ? 10 : (o.isCrit ? 7 : 4), o.isSuperCrit || style === 'arcane' || style === 'frost' || style === 'shard' || o.isDiamond ? 'spark' : 'dust');
  // Treasury: Diamond Pebbles — crisp capped 3-spark diamond-shard twinkle burst on enemy impact
  if (o.isDiamond && particles.length < 154) {
    var dCols = ['#ffffff', '#a5f3fc', '#5eead4', '#f5c94c'];
    var dCol = dCols[Math.floor(Math.random() * dCols.length)];
    spawnParticles(enemy.x, enemy.y - enemy.radius, dCol, 3, 'diamond', 0.72);
  }

  if (triggeredToasted) {
    incStat('toastedBursts', 1);
    spawnParticles(enemy.x, enemy.y - enemy.radius, '#f97316', 8, 'spark', 0.95);
    spawnParticles(enemy.x, enemy.y - enemy.radius, '#fde047', 5, 'spark', 0.85);
    if (!(enemy.toastedTextCd > 0)) {
      enemy.toastedTextCd = 0.35;
      addFloatText(enemy.x, enemy.y - enemy.radius * 2 - 20, 'TOASTED!', '#fb923c', false);
    }
  }

  // Elemental Combo #1 — GLACIAL QUACK!: rubber-duck-trebuchet or mortar hitting a chilled/frozen enemy bursts +35% bonus AoE ice-duck confetti
  var isChilledOrFrozen = (enemy.chillTimer || 0) > 0 || (enemy.freezeTimer || 0) > 0;
  if (!o.isCombo && isChilledOrFrozen && (style === 'rubber-duck-trebuchet' || style === 'mortar') && !(enemy.glacialQuackCd > 0)) {
    enemy.glacialQuackCd = 1.2;
    incStat('glacialQuacks', 1);
    ['#a5f3fc', '#fde047', '#38bdf8'].forEach(function (cc) {
      spawnParticles(enemy.x, enemy.y - enemy.radius, cc, 4, 'firework', 0.9);
    });
    addFloatText(enemy.x, enemy.y - enemy.radius * 2 - 24, 'GLACIAL QUACK!', '#67e8f9', false);
    pushCappedComboBurst({
      x: enemy.x,
      radius: 46,
      dmg: Math.min(CONFIG.ranking.maxStatClamp, Math.max(1, cleanNum(dmg * 0.35))),
      color: '#a5f3fc'
    });
  }

  // Toadstool T2 (Thermal Shock Truffles): blasting a Chilled/Frozen enemy triggers +60% steam-shatter ring + icy shrapnel knockback (gated by 1.5s per-enemy KB cooldown)
  if (!o.isCombo && isChilledOrFrozen && source === 'mortar' && !(enemy.thermalShockCd > 0) && o.thermalShock) {
    enemy.thermalShockCd = o.thermalShockCd || 0.80;
    var thmRad = o.thermalShockRad || 58;
    var thmKb = 0;
    if (!(enemy.thermalShockKbCd > 0)) {
      thmKb = o.thermalShockKb || 14;
      enemy.thermalShockKbCd = o.thermalShockKbCd || 1.5;
    }
    spawnParticles(enemy.x, enemy.y - enemy.radius, '#e0f2fe', 8, 'spark', 1.0);
    spawnParticles(enemy.x, enemy.y - enemy.radius, '#38bdf8', 6, 'firework', 0.95);
    if (floatTexts.length < 22) {
      addFloatText(enemy.x, enemy.y - enemy.radius * 2 - 22, 'SHATTER-BOOM!', '#67e8f9', false);
    }
    pushCappedComboBurst({
      x: enemy.x,
      radius: thmRad,
      dmg: Math.min(CONFIG.ranking.maxStatClamp, Math.max(1, cleanNum(effectiveRaw * (o.thermalShockMult || 0.60)))),
      color: '#67e8f9',
      knockback: thmKb
    });
    pushTalentFx({
      kind: 'ring',
      style: 'steam',
      x: enemy.x,
      y: enemy.y - enemy.radius * 0.6,
      maxR: thmRad,
      color: '#e0f2fe',
      color2: '#38bdf8',
      life: 0.38,
      maxLife: 0.38
    });
  }

  // Seal Sentry T2 (Arctic Tailwind): Songbird or Quill Marksman hitting a chilled enemy kicks up a freezing windburst
  if (!o.isCombo && isChilledOrFrozen && (source === 'arrow' || source === 'ballista' || source === 'main') && !(enemy.chillWindCd > 0) && enemy.chillTailwind) {
    var twSpec = enemy.chillTailwind;
    enemy.chillWindCd = twSpec.procCd || 0.55;
    var windDmg = Math.min(CONFIG.ranking.maxStatClamp, Math.max(1, cleanNum(Math.max(effectiveRaw * (twSpec.bonusMult || 0.25), twSpec.sealDmg || 1))));
    spawnParticles(enemy.x, enemy.y - enemy.radius, '#7dd3fc', 7, 'spark', 0.9);
    spawnParticles(enemy.x, enemy.y - enemy.radius, '#e0f2fe', 5, 'spark', 0.8);
    if (floatTexts.length < 22) {
      addFloatText(enemy.x, enemy.y - enemy.radius * 2 - 20, 'CHILL WIND!', '#7dd3fc', false);
    }
    pushCappedComboBurst({
      x: enemy.x,
      radius: twSpec.radius || 56,
      dmg: windDmg,
      color: '#7dd3fc',
      chillSlow: twSpec.chillSlow || 0.24,
      chillDur: twSpec.chillDur || 2.5
    });
    pushTalentFx({
      kind: 'ring',
      style: 'wind',
      x: enemy.x,
      y: enemy.y - enemy.radius * 0.7,
      maxR: twSpec.radius || 56,
      color: '#7dd3fc',
      color2: '#e0f2fe',
      life: 0.34,
      maxLife: 0.34
    });
  }

  // Seal Sentry T1 (Sleety Hailstorm): icicles instantly pop Party Balloons & knock flyers down
  if (o.icicleHail) {
    if (enemy.type === 'balloonist' && !enemy.poppedBalloon) {
      var iciclePopY = enemy.y;
      enemy.poppedBalloon = true;
      enemy.flying = false;
      enemy.y = CONFIG.world.groundY;
      enemy.stunTimer = Math.max(enemy.stunTimer || 0, 0.8);
      addFloatText(enemy.x, enemy.y - 30, 'PLOP!', '#f472b6', false);
      spawnParticles(enemy.x, iciclePopY - 16, '#38bdf8', 8, 'spark', 0.85);
    } else if (enemy.flying) {
      enemy.y = Math.min(CONFIG.world.groundY, enemy.y + 24);
      enemy.diveKnockTimer = 1.2;
    }
  }

  // Badger Barista T3 (Rush-Hour Frenzy): count Crits by Rush-Hour-Barista-buffed towers toward Happy Hour
  if (o.fromHappyHourBuff && o.isCrit && !(combat.happyHourCd > 0)) {
    var hhBestCrit = findBestTowerWithTalent('espresso-overdrive');
    var hhCritEff = hhBestCrit ? getTowerTalentEffect(hhBestCrit.tower, 'espresso-overdrive') : null;
    if (hhCritEff) {
      combat.baristaCritCount = (combat.baristaCritCount || 0) + 1;
      if (combat.baristaCritCount >= (hhCritEff.critEvery || 6)) {
        triggerHappyHour(hhCritEff);
      }
    }
  }

  // Songbird T1 (Sky-Watchers): diving strike knocks flyers downward & applies MARKED! (+25% Crit chance for 3s)
  if (o.diveStrike && source === 'arrow') {
    var wasMarked = (enemy.markedTimer || 0) > 0;
    enemy.markedTimer = Math.max(enemy.markedTimer || 0, o.diveMarkDur || 3.0);
    if (enemy.flying) {
      enemy.y = Math.min(CONFIG.world.groundY, enemy.y + (o.diveFlyerDropPx || 20));
      enemy.diveKnockTimer = 1.1;
    }
    if (!wasMarked && floatTexts.length < 22) {
      addFloatText(enemy.x, enemy.y - enemy.radius * 2 - 14, 'MARKED!', '#fde047', false);
    }
  }

  // Party Balloon Squirrel: at <= 50% HP, balloons pop and it drops to ground with PLOP! + 0.8s stun
  if (enemy.type === 'balloonist' && enemy.hp > 0 && !enemy.poppedBalloon && enemy.hp <= enemy.maxHp * 0.5) {
    var balloonPopY = enemy.y;
    enemy.poppedBalloon = true;
    enemy.flying = false;
    enemy.y = CONFIG.world.groundY;
    enemy.stunTimer = Math.max(enemy.stunTimer || 0, 0.8);
    addFloatText(enemy.x, enemy.y - 30, 'PLOP!', '#f472b6', false);
    spawnParticles(enemy.x - 4, balloonPopY - 16, '#f472b6', 4, 'spark', 0.8);
    spawnParticles(enemy.x, balloonPopY - 18, '#fde047', 4, 'spark', 0.8);
    spawnParticles(enemy.x + 4, balloonPopY - 16, '#38bdf8', 4, 'spark', 0.8);
  }
  // Hawk-Rider Squirrel: at <= 50% HP, hawk gets spooked and flies off with SQUAWK!, dropping squirrel on foot
  if (enemy.type === 'hawk-rider' && enemy.hp > 0 && !enemy.poppedMount && enemy.hp <= enemy.maxHp * 0.5) {
    enemy.poppedMount = true;
    enemy.flying = false;
    enemy.y = CONFIG.world.groundY;
    enemy.stunTimer = Math.max(enemy.stunTimer || 0, 0.7);
    addFloatText(enemy.x, enemy.y - 34, 'SQUAWK!', '#fbbf24', false);
    spawnParticles(enemy.x, enemy.y - 34, '#8f5633', 7, 'spark', 0.9);
    spawnParticles(enemy.x + 4, enemy.y - 38, '#ebd1a7', 5, 'dust', 0.85);
  }
  // Shadow-Tail Ninja: brief smoke-puff blink & high-speed surge on first hit
  if (enemy.type === 'ninja-squirrel' && enemy.hp > 0 && !enemy.ninjaSurged) {
    enemy.ninjaSurged = true;
    enemy.ninjaSurgeTimer = 1.1;
    var ninjaStopX = CONFIG.world.wallFrontX + enemy.radius * 0.75;
    enemy.x = Math.max(ninjaStopX, enemy.x - 14);
    spawnParticles(enemy.x + 12, enemy.y - enemy.radius, '#cbd5e1', 8, 'smoke', 0.85);
    if (floatTexts.length < 22) {
      addFloatText(enemy.x, enemy.y - enemy.radius * 2 - 14, 'POOF!', '#e2e8f0', false);
    }
  }

  if (o.knockback && o.knockback > 0 && !bossFlag) {
    applyEnemyKnockback(enemy, o.knockback);
  }
  if (o.isSuperCrit && source === 'main') {
    addFloatText(enemy.x, enemy.y - enemy.radius * 2 - 14, 'SUPER CRIT!', '#f472b6', false);
  } else if (o.isCrit && (source === 'ballista' || source === 'main')) {
    addFloatText(enemy.x, enemy.y - enemy.radius * 2 - 12, 'CRIT!', '#ffe89a', false);
  }
  if (source === 'arrow') {
    enemy.songbirdTagged = true;
    if (o.plungerArrows) {
      enemy.plungerTimer = Math.max(enemy.plungerTimer || 0, o.plungerArrowsDur || 5.0);
      enemy.plungerDmgRed = Math.max(enemy.plungerDmgRed || 0, o.plungerArrowsRed || 0.35);
      if (!enemy.plungerInterrupted && !bossFlag) {
        enemy.plungerInterrupted = true;
        enemy.stunTimer = Math.max(enemy.stunTimer || 0, o.plungerArrowsInterrupt || 0.35);
      }
    }
    // Magpie Tax Collectors: tag for bonus kill gold & instant coin chip on Crits (capped per enemy)
    if ((o.taxGoldBonus || 0) > 0) {
      enemy.taxTagged = true;
      enemy.taxGoldBonus = Math.max(enemy.taxGoldBonus || 0, o.taxGoldBonus);
      if (o.isCrit && (enemy.yoinkCount || 0) < (o.taxMaxYoinks || 3)) {
        enemy.yoinkCount = (enemy.yoinkCount || 0) + 1;
        var chipGold = Math.max(1, cleanNum(computeKillGold(enemy, 'arrow') * (o.taxCritChipFrac || 0.08)));
        state.gold = Math.min(CONFIG.ranking.maxStatClamp, state.gold + chipGold);
        if (typeof devTelemetry !== 'undefined' && devTelemetry) {
          devTelemetry.onGoldEarned(chipGold);
        }
        spawnParticles(enemy.x, enemy.y - enemy.radius, '#f5c94c', 4, 'spark', 0.7);
        var kArcAnchor = (typeof getKingAnchorWorld === 'function') ? getKingAnchorWorld() : { x: CONFIG.world.kingX, y: CONFIG.world.kingY };
        pushTalentFx({
          kind: 'arc',
          item: 'coin',
          x1: enemy.x,
          y1: enemy.y - enemy.radius,
          x2: kArcAnchor.x + 10,
          y2: kArcAnchor.y - 12,
          arcH: 38,
          color: '#f5c94c',
          life: 0.45,
          maxLife: 0.45
        });
        if (floatTexts.length < 22) {
          addFloatText(enemy.x, enemy.y - enemy.radius * 2 - 16, 'YOINK!', '#fde047', false);
        }
      }
    }
    // Migratory Pecking Order: hitting Chilled or Acid-Shredded enemy summons twin dive-bird & refreshes timer
    if (o.peckingOrder && !o.isTwinBird && !(enemy.tweetComboCd > 0) && ((enemy.chillTimer || 0) > 0 || (enemy.freezeTimer || 0) > 0 || ((enemy.acidTimer || 0) > 0 && (enemy.acidStacks || 0) > 0))) {
      enemy.tweetComboCd = 0.45;
      var twinCol = ((enemy.chillTimer || 0) > 0 || (enemy.freezeTimer || 0) > 0) ? '#7dd3fc' : '#a3e635';
      if ((enemy.chillTimer || 0) > 0) enemy.chillTimer = Math.max(enemy.chillTimer, o.peckingRefreshSec || 2.5);
      if ((enemy.acidTimer || 0) > 0) enemy.acidTimer = Math.max(enemy.acidTimer, o.peckingRefreshSec || 2.5);
      var twinDmg = Math.min(CONFIG.ranking.maxStatClamp, Math.max(1, cleanNum(rawDmg * (o.peckingTwinMult || 0.70))));
      var twinLvl = Math.min(4, Math.max(1, o.sourceTowerLvl || 1));
      spawnAttackSongbird(enemy.x - 42, Math.max(24, enemy.y - 78), enemy.x, enemy.y - enemy.radius, twinLvl, 0, twinCol);
      pushCappedProjectile({
        x: enemy.x - 28, y: Math.max(26, enemy.y - 54),
        vx: 220, vy: 340,
        gravity: 60,
        damage: twinDmg,
        splashRadius: 0,
        color: '#7dd3fc',
        style: 'arrow',
        source: 'arrow',
        isTwinBird: true,
        towerLvl: twinLvl,
        plungerArrows: Boolean(o.plungerArrows),
        plungerArrowsDur: o.plungerArrowsDur || 0,
        plungerArrowsRed: o.plungerArrowsRed || 0,
        plungerArrowsInterrupt: o.plungerArrowsInterrupt || 0,
        taxGoldBonus: o.taxGoldBonus || 0,
        taxCritChipFrac: o.taxCritChipFrac || 0,
        taxMaxYoinks: o.taxMaxYoinks || 0,
        pierceLeft: 0,
        hitIds: [],
        knockback: 0,
        armorPierce: 0,
        heavyBonus: 1,
        isCrit: false,
        isSuperCrit: false,
        canRicochet: false,
        ricochetLeft: 0,
        isDiamond: false,
        spin: 0,
        trail: [],
        tarSpec: null,
        life: 0.55
      });
      if (floatTexts.length < 22) {
        addFloatText(enemy.x, enemy.y - enemy.radius * 2 - 22, 'TWEET-COMBO!', '#7dd3fc', false);
      }
    }
  }
  if (typeof devTelemetry !== 'undefined' && devTelemetry) {
    devTelemetry.onDamage(source, dmg, enemy.hp <= 0, bossFlag, {
      sourceSlotIdx: o.sourceSlotIdx,
      enemyId: enemy.id,
      isCrit: Boolean(o.isCrit),
      isSuperCrit: Boolean(o.isSuperCrit),
      isIglooNova: Boolean(o.isIglooNova),
      isSporeChain: Boolean(o.isSporeChain)
    });
  }
  if (enemy.hp <= 0) {
    if (opts) opts.overkill = Math.max(0, dmg - prevHp);
    var wasChilled = (enemy.chillTimer || 0) > 0 || (enemy.freezeTimer || 0) > 0;
    var wasPlungered = (enemy.plungerTimer || 0) > 0;
    var wasSporePrimed = (enemy.sporePrimedTimer || 0) > 0 && (enemy.sporePrimedDmg || 0) > 0;
    var primedBoomDmg = enemy.sporePrimedDmg || 0;
    var primedBoomRad = enemy.sporePrimedRadius || 52;
    var shatterSnap = enemy.shatterSpec || null;
    var dieX = enemy.x;
    var dieY = enemy.y - enemy.radius;
    var dieMaxHp = enemy.maxHp;
    awardEnemyKill(enemy, source);
    // Badger Barista T3 (Rush-Hour Frenzy): Heavy/Boss kill while Barista-buffed rings Happy Hour immediately!
    if (o.fromHappyHourBuff && (heavyFlag || bossFlag) && !(combat.happyHourCd > 0)) {
      triggerHappyHour();
    }
    // Quill Marksman T3 (Crowned Executioner): radial burst of 6 mini-quills on execute!
    if (triggeredExecute && o.executeSpec) {
      var miniCnt = o.executeSpec.miniCount || 6;
      var miniDmg = Math.min(CONFIG.ranking.maxStatClamp, Math.max(1, cleanNum(rawDmg * (o.executeSpec.miniDmgMult || 0.60))));
      addFloatText(dieX, dieY - 18, 'SNIPED!', '#fde047', true);
      spawnParticles(dieX, dieY, '#fde047', 12, 'spark', 1.0);
      pushTalentFx({
        kind: 'ring',
        style: 'execute',
        x: dieX,
        y: dieY,
        maxR: 34,
        color: '#ef4444',
        color2: '#fde047',
        life: 0.34,
        maxLife: 0.34
      });
      for (var mqi = 0; mqi < miniCnt; mqi++) {
        var mqAng = (mqi / miniCnt) * Math.PI * 2;
        pushCappedProjectile({
          x: dieX, y: dieY,
          vx: Math.cos(mqAng) * 340,
          vy: Math.sin(mqAng) * 200 - 20,
          gravity: 60,
          damage: miniDmg,
          splashRadius: 0,
          color: '#fde047',
          style: 'bolt',
          source: 'ballista',
          isMiniQuill: true,
          towerLvl: Math.min(4, Math.max(1, o.executeSpec.towerLvl || 1)),
          pierceLeft: 1,
          piercedCount: 0,
          hitIds: [enemy.id],
          knockback: 4,
          armorPierce: 0.25,
          heavyBonus: 1,
          isCrit: false,
          isSuperCrit: false,
          critMult: 1,
          canRicochet: false,
          ricochetLeft: 0,
          isDiamond: false,
          spin: 0,
          trail: [],
          tarSpec: null,
          life: 0.65
        });
      }
    }
    // Toadstool T2 (Mycelium Chain-Fuse): Spore-Primed enemies explode on death (max 2 chain depth per frame)
    if (wasSporePrimed && (combat.sporeChainDepth || 0) < 2) {
      combat.sporeChainDepth = (combat.sporeChainDepth || 0) + 1;
      spawnParticles(dieX, dieY, '#c084fc', 8, 'spark', 0.9);
      spawnParticles(dieX, dieY, '#4ade80', 5, 'smoke', 0.75);
      if (floatTexts.length < 22) {
        addFloatText(dieX, dieY - 16, 'POP!', '#e879f9', false);
      }
      pushCappedComboBurst({
        x: dieX,
        radius: primedBoomRad,
        dmg: Math.min(CONFIG.ranking.maxStatClamp, Math.max(1, cleanNum(primedBoomDmg))),
        color: '#c084fc',
        isSporeChain: true
      });
    }
    if (wasPlungered && !o.isSuctionPop && hasEquippedKingTalent('pc-suction-pop')) {
      var spKing = getKingCombatStats();
      var popDmg = Math.min(CONFIG.ranking.maxStatClamp, Math.max(1, cleanNum(spKing.damage * 1.20)));
      addFloatText(dieX, dieY - 14, 'THWOP!', '#fca5a5', false);
      spawnParticles(dieX, dieY, '#e05a4f', 10, 'spark', 0.95);
      spawnParticles(dieX, dieY, '#fde047', 6, 'spark', 0.8);
      pushCappedComboBurst({
        x: dieX,
        radius: 48,
        dmg: popDmg,
        color: '#e05a4f',
        isSuctionPop: true
      });
    }
    if (wasChilled && style !== 'shard' && shatterSnap) {
      if (floatTexts.length < 22) {
        addFloatText(dieX, dieY - 14, 'SHATTER!', '#67e8f9', false);
      }
      pushTalentFx({
        kind: 'ring',
        style: 'starburst',
        x: dieX,
        y: dieY,
        maxR: 32,
        color: '#7dd3fc',
        color2: '#e0f2fe',
        life: 0.30,
        maxLife: 0.30
      });
      var sDmg = Math.min(CONFIG.ranking.maxStatClamp, Math.max(1, cleanNum(shatterSnap.shardDmg || 1)));
      var sCount = shatterSnap.shardCount || 5;
      for (var si = 0; si < sCount; si++) {
        var ang = (si / sCount) * Math.PI * 2 + Math.PI * 0.25;
        pushCappedProjectile({
          x: dieX, y: dieY,
          vx: Math.cos(ang) * 230,
          vy: Math.sin(ang) * 140 - 30,
          gravity: 90,
          damage: sDmg,
          splashRadius: 24,
          color: '#a5f3fc',
          style: 'shard',
          source: 'frost',
          pierceLeft: 0,
          piercedCount: 0,
          hitIds: [enemy.id],
          knockback: 0,
          armorPierce: 0,
          heavyBonus: 1,
          isCrit: false,
          isSuperCrit: false,
          critMult: 1,
          canRicochet: false,
          ricochetLeft: 0,
          isDiamond: false,
          chillSlow: shatterSnap.chillSlow || 0.25,
          chillDur: shatterSnap.chillDur || 1.0,
          chillVuln: 0,
          freezeDur: 0,
          acidShred: 0,
          acidDur: 0,
          acidMaxStacks: 0,
          perPierceBonus: 0,
          spin: 0,
          trail: [],
          tarSpec: null,
          life: 0.65
        });
      }
    }
    return true;
  }
  return false;
}

function fireMainWeapon(target, speedOverflowMult) {
  var stats = getKingCombatStats();
  var spec = stats.spec;
  var isAug = Boolean(stats.augmented);
  var aug = stats.augment;
  var kShotAnchor = (typeof getKingAnchorWorld === 'function') ? getKingAnchorWorld() : { x: CONFIG.world.kingX, y: CONFIG.world.kingY };
  var startX = kShotAnchor.x + 14;
  var startY = kShotAnchor.y - 18;
  var dx = target.x - startX;
  var dy = (target.y - target.radius * 0.9) - startY;
  var dist = Math.max(1, Math.hypot(dx, dy));
  var speed = stats.projectileSpeed;
  var gravity = spec.gravity || 0;
  var flightTime = Math.max(0.18, dist / speed);
  var vy = (dy / flightTime) - 0.5 * gravity * flightTime;

  combat.mainShotCount += 1;
  var hasDiamond = isTreasuryActive('diamond-pebbles');
  var baseDmg = stats.damage * (speedOverflowMult || 1);
  var cortadoCrit = Boolean(combat.kingCortadoCrit);
  if (cortadoCrit) combat.kingCortadoCrit = false;
  var guaranteedCrit = cortadoCrit || (hasPrestigePerk(7) && (combat.mainShotCount % CONFIG.prestigeRewards.lawnSignCritEvery === 0));
  var kingCritChance = stats.critChance + ((target && (target.markedTimer || 0) > 0) ? 0.25 : 0);
  var isCrit = guaranteedCrit || (kingCritChance > 0 && Math.random() < kingCritChance);
  var isSuperCrit = isCrit && stats.superCritChance > 0 && Math.random() < stats.superCritChance;
  if (isSuperCrit) baseDmg = baseDmg * stats.critMult * 1.5;
  else if (isCrit) baseDmg = baseDmg * stats.critMult;
  baseDmg = Math.min(CONFIG.ranking.maxStatClamp, Math.max(1, cleanNum(baseDmg)));

  anim.weaponRecoil = 1;
  anim.handThrow = 1;
  anim.kingAnimTimer = 0.48;
  anim.kingAnimType = spec.animStyle;

  if (spec.animStyle === 'butter-knife') {
    spawnParticles(startX + 4, startY, isAug ? '#f97316' : '#fde047', isAug ? 6 : 4, 'spark', 0.65);
  } else if (spec.animStyle === 'honk-megaphone') {
    addFloatText(startX + 18, startY - 10, isAug ? 'HONK!!' : 'HONK!', '#ffe89a', isAug);
    spawnParticles(startX + 8, startY - 2, '#f5c94c', isAug ? 8 : 5, 'spark', 0.75);
  } else if (spec.animStyle === 'bread-slingshot') {
    spawnParticles(startX + 4, startY, isAug ? '#bef264' : '#d99b52', isAug ? 5 : 3, 'dust', 0.55);
  } else if (spec.animStyle === 'chaos-bell') {
    addFloatText(startX + 12, startY - 14, isAug ? 'BONG!!' : 'CLANG!', '#fbbf24', isAug);
    spawnParticles(startX + 2, startY - 8, '#fde047', isAug ? 8 : 5, 'spark', 0.75);
  } else if (spec.animStyle === 'baguette-launcher') {
    spawnParticles(startX + 10, startY, '#cfd6df', isAug ? 9 : 7, 'smoke', 0.7);
    spawnParticles(startX + 8, startY, '#f5c94c', isAug ? 8 : 5, 'spark', 0.85);
    addShake(isAug ? 2.8 : 2.2);
  } else if (spec.animStyle === 'plunger-crossbow') {
    spawnParticles(startX + 6, startY, isAug ? '#ef4444' : '#fca5a5', isAug ? 6 : 4, 'spark', 0.65);
  } else if (spec.animStyle === 'rubber-duck-trebuchet') {
    spawnParticles(startX + 4, startY - 6, isAug ? '#e879f9' : '#fde047', isAug ? 8 : 6, 'spark', 0.75);
    addShake(isAug ? 2.2 : 1.6);
  } else if (spec.animStyle === 'royal-rake') {
    spawnParticles(startX + 6, startY, isAug ? '#f5c94c' : '#4ade80', isAug ? 8 : 5, 'spark', 0.75);
    if (isAug && Math.random() < 0.35) {
      addFloatText(startX + 24, startY - 16, 'CHAOS!', '#fef08a', true);
    } else if (Math.random() < 0.28) {
      addFloatText(startX + 34, startY - 16, 'PEACE WAS NEVER AN OPTION', '#ffe89a', false);
    }
  } else if (spec.animStyle === 'yeet-a-goose') {
    spawnParticles(startX + 8, startY, '#f8fafc', isAug ? 10 : 6, 'splinter', 0.8);
    addFloatText(startX + 20, startY - 12, isAug ? 'DOUBLE SLAP!' : 'YEET!', '#fef08a', isAug);
  } else if (spec.animStyle === 'orbital-toast') {
    spawnParticles(startX + 6, startY - 6, isAug ? '#f97316' : '#fde047', isAug ? 9 : 6, 'spark', 0.8);
    addShake(isAug ? 3.2 : 2.6);
  } else if (spec.animStyle === 'destiny-cart') {
    spawnParticles(CONFIG.world.wallFrontX + 8, CONFIG.world.groundY - 8, '#fde047', isAug ? 12 : 8, 'spark', 0.9);
    if (isAug) {
      addFloatText(CONFIG.world.wallFrontX + 32, CONFIG.world.groundY - 26, 'CLEANUP!', '#fef08a', true);
    } else if (Math.random() < 0.35) {
      addFloatText(CONFIG.world.wallFrontX + 32, CONFIG.world.groundY - 26, 'CLEANUP ON AISLE 1!', '#fde047', false);
    }
    addShake(isAug ? 2.8 : 2.0);
  }
  if (hasDiamond) {
    spawnParticles(startX + 4, startY, '#a5f3fc', 3, 'diamond', 0.65);
  }

  // Secret P4 Weapon: Orbital Toast Satellite calls down a thick golden sky toaster beam onto the target cluster
  if (spec.orbitalBeam) {
    var otTwin = hasEquippedKingTalent('ot-twin-slot');
    var otSettingTen = hasEquippedKingTalent('ot-setting-ten');
    var otPrism = hasEquippedKingTalent('ot-butter-prism');
    var otJamDrip = hasEquippedKingTalent('ot-jam-drip');
    var otSolarCrumb = hasEquippedKingTalent('ot-solar-crumb');
    var otThermalMelt = hasEquippedKingTalent('ot-thermal-melt');
    var otBrunchLaser = hasEquippedKingTalent('ot-brunch-laser') && (combat.mainShotCount % 4 === 0);
    var otSupernova = hasEquippedKingTalent('ot-sourdough-supernova') && (combat.mainShotCount % 5 === 0);

    var beamX = clamp(target.x, CONFIG.world.wallFrontX + 18, getActiveLaneWidth() - 16, target.x);
    var beamSplash = stats.splashRadius || 58;
    var orbitalExistingIds = {};
    for (var oei = 0; oei < state.enemies.length; oei++) {
      orbitalExistingIds[state.enemies[oei].id] = true;
    }

    var strikeOrbitalBeamAt = function (bx, bRad, bDmg, popLabel, popCol, allowCrit) {
      if (prestigeFx.toastBeams.length >= 6) prestigeFx.toastBeams.shift();
      prestigeFx.toastBeams.push({ x: bx, radius: bRad, life: isAug ? 0.52 : 0.42, maxLife: isAug ? 0.52 : 0.42, isEcho: false, narrow: otTwin });
      spawnWeaponImpactFx('orbital-toast', bx, CONFIG.world.groundY - 10, isAug || otSettingTen ? 22 : 18);
      if (prestigeFx.toastPatches.length >= 8) prestigeFx.toastPatches.shift();
      var patchLife = otSettingTen ? 4.0 : (isAug ? 4.2 : 3.2);
      prestigeFx.toastPatches.push({
        x: bx,
        radius: Math.round(bRad * (isAug || otSettingTen ? 0.80 : 0.65)),
        life: patchLife,
        maxLife: patchLife,
        blazing: otSettingTen,
        dps: otSettingTen ? Math.max(1, cleanNum(bDmg * 0.42)) : 0,
        jamDrip: otJamDrip
      });
      spawnParticles(bx, CONFIG.world.groundY - 12, isAug || otSettingTen ? '#f97316' : '#fde047', isAug ? 14 : 10, 'spark', 1.0);
      spawnParticles(bx, CONFIG.world.groundY - 6, otJamDrip ? '#a855f7' : '#f97316', isAug ? 9 : 6, 'smoke', 0.85);
      addFloatText(bx, CONFIG.world.groundY - 34, popLabel, popCol, isAug || otSettingTen);
      var hitHeavyOrBoss = false;
      for (var obi = state.enemies.length - 1; obi >= 0; obi--) {
        if (obi >= state.enemies.length) obi = state.enemies.length - 1;
        if (obi < 0) break;
        var oen = state.enemies[obi];
        if (!oen || oen.hp <= 0) continue;
        if (!orbitalExistingIds[oen.id]) continue;
        if (Math.abs(oen.x - bx) <= bRad) {
          if (otSolarCrumb && (isHeavyEnemy(oen) || isBossEnemy(oen))) hitHeavyOrBoss = true;
          var oHitOpts = {
            knockback: oen === target ? (stats.knockback || 8) : (stats.knockback || 8) * 0.4,
            armorPierce: otSolarCrumb ? 0.75 : 0,
            heavyBonus: 1,
            solarCrumbCrit: otSolarCrumb,
            critMult: stats.critMult,
            otThermalMelt: otThermalMelt,
            kingShotDmg: bDmg,
            isCrit: allowCrit && oen === target && isCrit,
            isSuperCrit: allowCrit && oen === target && isSuperCrit,
            isDiamond: hasDiamond,
            burnDps: isAug && aug ? Math.max(1, cleanNum(bDmg * (aug.dotDpsRatio || 0.55))) : 0,
            burnDur: isAug && aug ? (aug.dotSec || 3.6) : 0,
            jamDur: otJamDrip ? 3.5 : 0,
            jamVuln: otJamDrip ? 0.25 : 0
          };
          if (damageEnemy(oen, bDmg * (oen === target ? 1 : 0.82), '#fbbf24', 'orbital-toast', 'main', oHitOpts)) {
            removeEnemy(oen);
          }
        }
      }
      // Orbital Toast T1C (Refracted Butter Prism): beam refracts into 3 horizontal golden laser bounces chaining nearby enemies
      if (otPrism && state.enemies.length > 0) {
        if (!combat.prismBeams) combat.prismBeams = [];
        var prismOriginX = bx;
        var prismOriginY = CONFIG.world.groundY - 14;
        var prismVisited = {};
        var prismDmg = Math.min(CONFIG.ranking.maxStatClamp, Math.max(1, cleanNum(bDmg * 0.55)));
        var prismChained = 0;
        for (var pbi = 0; pbi < 3; pbi++) {
          var bestPrismIdx = -1;
          var bestPrismDist = 115;
          for (var pti = 0; pti < state.enemies.length; pti++) {
            var pCand = state.enemies[pti];
            if (!pCand || pCand.hp <= 0 || prismVisited[pCand.id]) continue;
            var pd = Math.abs(pCand.x - prismOriginX);
            if (pd > 4 && pd < bestPrismDist) {
              bestPrismDist = pd;
              bestPrismIdx = pti;
            }
          }
          if (bestPrismIdx < 0) break;
          var pMob = state.enemies[bestPrismIdx];
          prismVisited[pMob.id] = true;
          var pTgtX = pMob.x;
          var pTgtY = pMob.y - pMob.radius;
          if (combat.prismBeams.length >= 9) combat.prismBeams.shift();
          combat.prismBeams.push({ x1: prismOriginX, y1: prismOriginY, x2: pTgtX, y2: pTgtY, life: 0.30, maxLife: 0.30 });
          spawnParticles(pTgtX, pTgtY, '#fde047', 4, 'spark', 0.7);
          prismOriginX = pTgtX;
          prismOriginY = pTgtY;
          prismChained += 1;
          if (damageEnemy(pMob, prismDmg, '#fde047', 'orbital-toast', 'main', {
            armorPierce: otSolarCrumb ? 0.75 : 0,
            solarCrumbCrit: otSolarCrumb,
            critMult: stats.critMult,
            otThermalMelt: otThermalMelt,
            kingShotDmg: bDmg,
            isDiamond: hasDiamond,
            jamDur: otJamDrip ? 3.5 : 0,
            jamVuln: otJamDrip ? 0.25 : 0
          })) {
            removeEnemy(pMob);
          }
        }
        if (prismChained > 0 && floatTexts.length < 22) {
          addFloatText(bx + 14, CONFIG.world.groundY - 46, 'PRISM!', '#fef08a', false);
        }
      }
      if (hitHeavyOrBoss) {
        addFloatText(bx, CONFIG.world.groundY - 48, 'EXTRA CRISPY!', '#fde047', false);
      } else if (otJamDrip && Math.random() < 0.65) {
        addFloatText(bx, CONFIG.world.groundY - 46, 'JAMMED!', '#d8b4fe', false);
      }
    };

    if (otTwin) {
      var twinRad = Math.max(26, Math.round(beamSplash * 0.72));
      var twinDmg = Math.max(1, cleanNum(baseDmg * 0.70));
      var secondBeamX = clamp(beamX + 54, CONFIG.world.wallFrontX + 20, getActiveLaneWidth() - 16, beamX);
      var bestSepDist = 28;
      for (var twi = 0; twi < state.enemies.length; twi++) {
        var twd = Math.abs(state.enemies[twi].x - beamX);
        if (twd > bestSepDist) {
          bestSepDist = twd;
          secondBeamX = clamp(state.enemies[twi].x, CONFIG.world.wallFrontX + 20, getActiveLaneWidth() - 16, secondBeamX);
        }
      }
      strikeOrbitalBeamAt(beamX, twinRad, twinDmg, 'POP-UP!', '#fde047', true);
      strikeOrbitalBeamAt(secondBeamX, twinRad, twinDmg, otSettingTen ? 'BURNT!' : 'POP-UP!', otSettingTen ? '#fb923c' : '#fde047', false);
    } else {
      var mainBeamPop = otSettingTen ? 'BURNT!' : (isAug ? 'CHARRED!' : 'DING!');
      var mainBeamCol = (otSettingTen || isAug) ? '#fb923c' : '#fde047';
      strikeOrbitalBeamAt(beamX, beamSplash, baseDmg, mainBeamPop, mainBeamCol, true);
    }

    // Orbital Toast T3A (Orbital Brunch Strike): creeping golden toaster laser sweeping horizontally across the road
    if (otBrunchLaser) {
      addFloatText(CONFIG.world.wallFrontX + 56, CONFIG.world.groundY - 56, 'BRUNCH LASER!', '#fef08a', true);
      addShake(3.8);
      if (prestigeFx.brunchLasers.length >= 2) prestigeFx.brunchLasers.shift();
      prestigeFx.brunchLasers.push({
        x: CONFIG.world.wallFrontX + 18,
        endX: getActiveLaneWidth() - 12,
        speed: Math.max(210, (getActiveLaneWidth() - CONFIG.world.wallFrontX) / 1.35),
        damage: Math.min(CONFIG.ranking.maxStatClamp, Math.max(1, cleanNum(baseDmg * 1.35))),
        hitIds: [],
        otSolarCrumb: otSolarCrumb,
        otJamDrip: otJamDrip,
        otSettingTen: otSettingTen,
        otThermalMelt: otThermalMelt,
        critMult: stats.critMult,
        isDiamond: hasDiamond,
        life: 1.6
      });
    }

    // Orbital Toast T3B (Sourdough Supernova): drops a glowing orbital toaster pod that charges 0.7s & detonates across lane
    if (otSupernova) {
      if (!combat.toasterPods) combat.toasterPods = [];
      if (combat.toasterPods.length >= 2) combat.toasterPods.shift();
      var podX = clamp(beamX, CONFIG.world.wallFrontX + 32, getActiveLaneWidth() - 28, beamX);
      combat.toasterPods.push({
        x: podX,
        y: CONFIG.world.groundY - 10,
        charge: 0.70,
        maxCharge: 0.70,
        damage: Math.min(CONFIG.ranking.maxStatClamp, Math.max(1, cleanNum(baseDmg * 2.20))),
        otSolarCrumb: otSolarCrumb,
        otJamDrip: otJamDrip,
        otThermalMelt: otThermalMelt,
        critMult: stats.critMult,
        isDiamond: hasDiamond
      });
      spawnParticles(podX, CONFIG.world.groundY - 14, '#fef08a', 8, 'spark', 0.85);
    }

    if (isCrit || isSuperCrit) {
      triggerPrestigeLaserEyes(baseDmg, isSuperCrit);
    }
    // P6 Echo-Goose fires a smaller 35% DMG golden echo beam slightly offset
    if (hasPrestigePerk(6)) {
      var echoBeamX = clamp(beamX + 18, CONFIG.world.wallFrontX + 18, getActiveLaneWidth() - 16, beamX);
      var echoBeamDmg = Math.min(CONFIG.ranking.maxStatClamp, Math.max(1, cleanNum(baseDmg * CONFIG.prestigeRewards.echoGooseDmgMult)));
      var echoBeamRad = Math.max(24, Math.round(beamSplash * 0.65));
      if (prestigeFx.toastBeams.length >= 6) prestigeFx.toastBeams.shift();
      prestigeFx.toastBeams.push({ x: echoBeamX, radius: echoBeamRad, life: 0.30, maxLife: 0.30, isEcho: true });
      spawnWeaponImpactFx('orbital-toast', echoBeamX, CONFIG.world.groundY - 10, 14);
      for (var ebi = state.enemies.length - 1; ebi >= 0; ebi--) {
        if (ebi >= state.enemies.length) ebi = state.enemies.length - 1;
        if (ebi < 0) break;
        var eben = state.enemies[ebi];
        if (!eben || eben.hp <= 0) continue;
        if (!orbitalExistingIds[eben.id]) continue;
        if (Math.abs(eben.x - echoBeamX) <= echoBeamRad) {
          if (damageEnemy(eben, echoBeamDmg, '#fde047', 'orbital-toast', 'main', { isDiamond: hasDiamond })) {
            removeEnemy(eben);
          }
        }
      }
    }
    sfxShoot(spec.animStyle);
    return;
  }

  var projColor = hasDiamond ? '#7dd3fc' : spec.color;
  var projStartX = spec.groundRoll ? (CONFIG.world.wallFrontX + 4) : startX;
  var projStartY = spec.groundRoll ? (CONFIG.world.groundY - 10) : startY;
  var projVx = spec.groundRoll ? speed : ((dx / dist) * speed);
  var projVy = spec.groundRoll ? 0 : vy;

  // Active equipped-weapon talent flags
  var wid = spec.id;
  var kingRank = Math.max(1, Math.floor((state && state.kingRank) || 1));
  var bkSpread = wid === 'butter-knife' && hasEquippedKingTalent('bk-double-spread');
  var bkCold = wid === 'butter-knife' && hasEquippedKingTalent('bk-cold-butter');
  var bkSkim = wid === 'butter-knife' && hasEquippedKingTalent('bk-butter-skim');
  var bkBoomerang = wid === 'butter-knife' && hasEquippedKingTalent('bk-boomerang');
  var bkRicochet = wid === 'butter-knife' && hasEquippedKingTalent('bk-ricochet');
  var bkHotSkillet = wid === 'butter-knife' && hasEquippedKingTalent('bk-hot-skillet');
  var bkBarrage = wid === 'butter-knife' && hasEquippedKingTalent('bk-breakfast-barrage') && (combat.mainShotCount % 5 === 0);
  var bkCarving = wid === 'butter-knife' && hasEquippedKingTalent('bk-royal-carving') && (combat.mainShotCount % 4 === 0);

  var hmWide = wid === 'honk-megaphone' && hasEquippedKingTalent('hm-wide-feedback');
  var hmSub = wid === 'honk-megaphone' && hasEquippedKingTalent('hm-subwoofer');
  var hmPsa = wid === 'honk-megaphone' && hasEquippedKingTalent('hm-heckle-psa');
  var hmEcho = wid === 'honk-megaphone' && hasEquippedKingTalent('hm-echo-chamber') && (combat.mainShotCount % 3 === 0);
  var hmEarRing = wid === 'honk-megaphone' && hasEquippedKingTalent('hm-ear-ringing');
  var hmRally = wid === 'honk-megaphone' && hasEquippedKingTalent('hm-rally-honk') && (combat.mainShotCount % 3 === 0);
  var hmSonicBoom = wid === 'honk-megaphone' && hasEquippedKingTalent('hm-feedback-loop') && (combat.mainShotCount % 6 === 0);
  var hmHighC = wid === 'honk-megaphone' && hasEquippedKingTalent('hm-acoustic-shatter') && (combat.mainShotCount % 4 === 0);

  var bsStale = wid === 'bread-slingshot' && hasEquippedKingTalent('bs-stale-sourdough');
  var bsSesame = wid === 'bread-slingshot' && hasEquippedKingTalent('bs-sesame-scatter');
  var bsPretzel = wid === 'bread-slingshot' && hasEquippedKingTalent('bs-pretzel-knot');
  var bsYeast = wid === 'bread-slingshot' && hasEquippedKingTalent('bs-double-yeast');
  var bsOven = wid === 'bread-slingshot' && hasEquippedKingTalent('bs-oven-fresh');
  var bsBirdseed = wid === 'bread-slingshot' && hasEquippedKingTalent('bs-birdseed-loaf');
  var bsChallah = wid === 'bread-slingshot' && hasEquippedKingTalent('bs-carb-coma') && (combat.mainShotCount % 5 === 0);
  var bsBakery = wid === 'bread-slingshot' && hasEquippedKingTalent('bs-bakery-avalanche') && (combat.mainShotCount % 6 === 0);

  var cbDiscordant = wid === 'chaos-bell' && hasEquippedKingTalent('cb-discordant');
  var cbLiberty = wid === 'chaos-bell' && hasEquippedKingTalent('cb-liberty-bell');
  var cbDinner = wid === 'chaos-bell' && hasEquippedKingTalent('cb-dinner-bell');
  var cbService = wid === 'chaos-bell' && hasEquippedKingTalent('cb-ring-service');
  var cbMigraine = wid === 'chaos-bell' && hasEquippedKingTalent('cb-migraine');
  var cbEspresso = wid === 'chaos-bell' && hasEquippedKingTalent('cb-espresso-chime') && (combat.mainShotCount % 3 === 0);
  var cbCarillon = wid === 'chaos-bell' && hasEquippedKingTalent('cb-carillon') && (combat.mainShotCount % 5 === 0);
  var cbResonance = wid === 'chaos-bell' && hasEquippedKingTalent('cb-cathedral-resonance') && (combat.mainShotCount % 6 === 0);

  var blLance = wid === 'baguette-launcher' && hasEquippedKingTalent('bl-extra-long');
  var blCrust = wid === 'baguette-launcher' && hasEquippedKingTalent('bl-crust-frag');
  var blCroissant = wid === 'baguette-launcher' && hasEquippedKingTalent('bl-croissant-curve');
  var blGarlic = wid === 'baguette-launcher' && hasEquippedKingTalent('bl-garlic-butter');
  var blHeavy = wid === 'baguette-launcher' && hasEquippedKingTalent('bl-heavy-shell');
  var blTruffle = wid === 'baguette-launcher' && hasEquippedKingTalent('bl-toadstool-stuffing');
  var blSalvo = wid === 'baguette-launcher' && hasEquippedKingTalent('bl-french-salvo') && (combat.mainShotCount % 4 === 0);
  var blTower = wid === 'baguette-launcher' && hasEquippedKingTalent('bl-boulangerie-tower') && (combat.mainShotCount % 5 === 0);

  var pcDouble = wid === 'plunger-crossbow' && hasEquippedKingTalent('pc-double-plumber');
  var pcDrain = wid === 'plunger-crossbow' && hasEquippedKingTalent('pc-drain-clearer');
  var pcHarpoon = wid === 'plunger-crossbow' && hasEquippedKingTalent('pc-harpoon-plunger');
  var pcBlind = wid === 'plunger-crossbow' && hasEquippedKingTalent('pc-blindfolded');
  var pcMagnet = wid === 'plunger-crossbow' && hasEquippedKingTalent('pc-quill-magnet');
  var pcToilet = wid === 'plunger-crossbow' && hasEquippedKingTalent('pc-toilet-siege') && (combat.mainShotCount % 5 === 0);
  var pcGeyser = wid === 'plunger-crossbow' && hasEquippedKingTalent('pc-plumbing-geyser') && (combat.mainShotCount % 5 === 0);

  var rdBubble = wid === 'rubber-duck-trebuchet' && hasEquippedKingTalent('rd-bubble-bath');
  var rdDucklings = wid === 'rubber-duck-trebuchet' && hasEquippedKingTalent('rd-duckling-cluster');
  var rdSkipper = wid === 'rubber-duck-trebuchet' && hasEquippedKingTalent('rd-pond-skipper');
  var rdSqueaker = wid === 'rubber-duck-trebuchet' && hasEquippedKingTalent('rd-squeaker-wave');
  var rdBathSalts = wid === 'rubber-duck-trebuchet' && hasEquippedKingTalent('rd-bath-salts');
  var rdJacuzzi = wid === 'rubber-duck-trebuchet' && hasEquippedKingTalent('rd-toad-jacuzzi');
  var rdMegaDuck = wid === 'rubber-duck-trebuchet' && hasEquippedKingTalent('rd-mega-duck') && (combat.mainShotCount % 4 === 0);
  var rdArmada = wid === 'rubber-duck-trebuchet' && hasEquippedKingTalent('rd-bubble-armada') && (combat.mainShotCount % 5 === 0);

  var rrSlapstick = wid === 'royal-rake' && hasEquippedKingTalent('rr-slapstick');
  var rrCyclone = wid === 'royal-rake' && hasEquippedKingTalent('rr-leaf-cyclone');
  var rrHedge = wid === 'royal-rake' && hasEquippedKingTalent('rr-hedge-trimmer');
  var rrIntoLake = wid === 'royal-rake' && hasEquippedKingTalent('rr-into-lake');
  var rrSabotage = wid === 'royal-rake' && hasEquippedKingTalent('rr-garden-sabotage');
  var rrCompost = wid === 'royal-rake' && hasEquippedKingTalent('rr-compost-pile');
  var rrTaskList = wid === 'royal-rake' && hasEquippedKingTalent('rr-task-list') && (combat.mainShotCount % 5 === 0);
  var rrLawnmower = wid === 'royal-rake' && hasEquippedKingTalent('rr-lawnmower-stampede') && (combat.mainShotCount % 5 === 0);

  var ygVForm = wid === 'yeet-a-goose' && hasEquippedKingTalent('yg-v-formation');
  var ygHeavy = wid === 'yeet-a-goose' && hasEquippedKingTalent('yg-heavy-gander');
  var ygHiss = wid === 'yeet-a-goose' && hasEquippedKingTalent('yg-hissing-glide');
  var ygMolt = wid === 'yeet-a-goose' && hasEquippedKingTalent('yg-feather-molt');
  var ygDive = wid === 'yeet-a-goose' && hasEquippedKingTalent('yg-dive-bomb');
  var ygWingmen = wid === 'yeet-a-goose' && hasEquippedKingTalent('yg-songbird-escort') && (combat.mainShotCount % 2 === 0);
  var ygFlock = wid === 'yeet-a-goose' && hasEquippedKingTalent('yg-unleashed-flock') && (combat.mainShotCount % 4 === 0);
  var ygGooseNado = wid === 'yeet-a-goose' && hasEquippedKingTalent('yg-goose-nado') && (combat.mainShotCount % 5 === 0);

  var dcDrift = wid === 'destiny-cart' && hasEquippedKingTalent('dc-squeaky-drift');
  var dcBulk = wid === 'destiny-cart' && hasEquippedKingTalent('dc-bulk-payload');
  var dcExpress = wid === 'destiny-cart' && hasEquippedKingTalent('dc-express-lane');
  var dcSpill = wid === 'destiny-cart' && hasEquippedKingTalent('dc-aisle-spill');
  var dcTax = wid === 'destiny-cart' && hasEquippedKingTalent('dc-checkout-tax');
  var dcClearance = wid === 'destiny-cart' && hasEquippedKingTalent('dc-clearance-sale');
  var dcCorral = wid === 'destiny-cart' && hasEquippedKingTalent('dc-parking-corral') && (combat.mainShotCount % 4 === 0);
  var dcBlackFriday = wid === 'destiny-cart' && hasEquippedKingTalent('dc-black-friday') && (combat.mainShotCount % 5 === 0);

  var makeKingProj = function (overrides) {
    var ov = overrides || {};
    return {
      x: typeof ov.x === 'number' ? ov.x : projStartX,
      y: typeof ov.y === 'number' ? ov.y : projStartY,
      vx: typeof ov.vx === 'number' ? ov.vx : projVx,
      vy: typeof ov.vy === 'number' ? ov.vy : projVy,
      gravity: typeof ov.gravity === 'number' ? ov.gravity : gravity,
      damage: typeof ov.damage === 'number' ? ov.damage : (bsStale ? Math.max(1, cleanNum(baseDmg * 1.30)) : baseDmg),
      splashRadius: typeof ov.splashRadius === 'number' ? ov.splashRadius : stats.splashRadius,
      color: ov.color || projColor,
      style: ov.style || spec.animStyle,
      weaponId: spec.id,
      augmented: isAug,
      source: 'main',
      pierceLeft: typeof ov.pierceLeft === 'number' ? ov.pierceLeft : ((bkBoomerang && !ov.noBoomerang) ? Math.max(2, stats.pierce || 0) : (pcDrain ? Math.max(1, stats.pierce || 0) : (stats.pierce || 0))),
      piercedCount: 0,
      bounceLeft: typeof ov.bounceLeft === 'number' ? ov.bounceLeft : (stats.bounceCount || 0),
      hitIds: [],
      knockback: typeof ov.knockback === 'number' ? ov.knockback : (stats.knockback || 0),
      armorPierce: typeof ov.armorPierce === 'number' ? ov.armorPierce : (bsStale ? 0.55 : (pcDrain ? 0.65 : 0)),
      heavyBonus: typeof ov.heavyBonus === 'number' ? ov.heavyBonus : 1,
      armoredOrBossBonus: (bsStale || pcDrain) ? 1.35 : 1,
      kingShotDmg: baseDmg,
      isCrit: ov.isCrit !== undefined ? ov.isCrit : isCrit,
      isSuperCrit: ov.isSuperCrit !== undefined ? ov.isSuperCrit : isSuperCrit,
      critMult: stats.critMult,
      canRicochet: false,
      ricochetLeft: 0,
      isDiamond: hasDiamond,
      plungerSec: stats.plungerSec || 0,
      plungerBlind: pcBlind,
      stunDur: typeof ov.stunDur === 'number' ? ov.stunDur : (stats.weaponStunSec || 0),
      bossStunDur: typeof ov.bossStunDur === 'number' ? ov.bossStunDur : (stats.weaponBossStunSec || 0),
      bkCold: bkCold,
      bkSkim: Boolean(ov.bkSkim),
      bkHotSkillet: bkHotSkillet,
      bkCarving: Boolean(ov.bkCarving),
      bkBoomerang: bkBoomerang && !ov.noBoomerang,
      boomerangPhase: 0,
      boomerangTimer: clamp((dist / Math.max(120, speed)) + 0.14, 0.38, 1.15, 0.55),
      bkRicochetLeft: (bkRicochet && !ov.noRicochet) ? (kingRank >= 50 ? 3 : 2) : 0,
      hmWide: hmWide,
      hmSub: hmSub,
      hmEarRing: hmEarRing,
      hmSonicBoom: Boolean(ov.hmSonicBoom),
      bsStale: bsStale,
      bsSesame: bsSesame,
      bsPretzel: ov.bsPretzel !== undefined ? Boolean(ov.bsPretzel) : bsPretzel,
      bakeryVariant: typeof ov.bakeryVariant === 'number' ? ov.bakeryVariant : -1,
      yeastBouncesLeft: typeof ov.yeastBouncesLeft === 'number' ? ov.yeastBouncesLeft : ((bsYeast && !ov.noYeast) ? 2 : 0),
      bsOven: bsOven,
      bsBirdseed: bsBirdseed,
      giantChallah: Boolean(ov.giantChallah),
      cbDinner: cbDinner,
      cbService: cbService,
      cbMigraine: cbMigraine,
      blLance: Boolean(ov.blLance),
      blCrust: blCrust,
      blCroissant: Boolean(ov.blCroissant),
      croissantPhase: 0,
      croissantTimer: typeof ov.croissantTimer === 'number' ? ov.croissantTimer : 0.48,
      blGarlic: blGarlic,
      blHeavy: blHeavy,
      blTruffle: blTruffle,
      pcDrain: pcDrain,
      pcHarpoon: pcHarpoon && !ov.noHarpoon,
      pcMagnet: pcMagnet,
      giantPlunger: Boolean(ov.giantPlunger),
      rdBubble: rdBubble,
      rdDucklings: rdDucklings,
      rdSkipper: Boolean(ov.rdSkipper),
      skipBouncesLeft: typeof ov.skipBouncesLeft === 'number' ? ov.skipBouncesLeft : 0,
      rdSqueaker: rdSqueaker,
      rdBathSalts: rdBathSalts,
      rdJacuzzi: rdJacuzzi,
      megaDuck: Boolean(ov.megaDuck),
      rrSlapstick: rrSlapstick,
      rrCyclone: rrCyclone,
      rrHedge: rrHedge,
      rrIntoLake: rrIntoLake,
      rrSabotage: rrSabotage,
      rrCompost: rrCompost,
      smallGoose: Boolean(ov.smallGoose),
      heavyGander: ygHeavy && !ov.smallGoose,
      ygHiss: ov.ygHiss !== undefined ? Boolean(ov.ygHiss) : ygHiss,
      ygMolt: ygMolt,
      ygDive: ygDive,
      strongestHitId: null,
      strongestHitMaxHp: 0,
      dcDrift: dcDrift,
      dcBulk: dcBulk,
      dcExpress: ov.dcExpress !== undefined ? Boolean(ov.dcExpress) : dcExpress,
      expressBounced: false,
      dcSpill: dcSpill,
      dcTax: dcTax,
      dcClearance: dcClearance,
      cansSprayed: false,
      isMiniCart: Boolean(ov.isMiniCart),
      isSoupCan: Boolean(ov.isSoupCan),
      lastSpillX: typeof ov.x === 'number' ? ov.x : projStartX,
      spillPopped: false,
      spin: ov.spin || 0,
      trail: [],
      tarSpec: null,
      life: typeof ov.life === 'number'
        ? ov.life
        : Math.max(spec.groundRoll ? 4.5 : 4.0, (getActiveRightWorldX() - projStartX + 120) / Math.max(120, Math.abs(projVx) || speed || 200))
    };
  };

  // Weapon-specific multi-shot / capstone firing patterns
  if (bkBarrage) {
    if (floatTexts.length < 22) addFloatText(startX + 16, startY - 14, 'BRUNCH!', '#fde047', true);
    spawnParticles(startX + 8, startY, '#fde047', 10, 'spark', 0.9);
    var barCount = Math.min(8, 5 + Math.floor(kingRank / 25));
    var baseAng = Math.atan2(projVy, projVx);
    var magSpd = Math.hypot(projVx, projVy);
    var midIdx = Math.floor(barCount / 2);
    for (var bi = 0; bi < barCount; bi++) {
      var frac = barCount > 1 ? ((bi / (barCount - 1)) * 2 - 1) : 0;
      var a = baseAng + frac * 0.28;
      pushCappedProjectile(makeKingProj({
        vx: Math.cos(a) * magSpd,
        vy: Math.sin(a) * magSpd,
        damage: Math.max(1, cleanNum(baseDmg * 0.78)),
        splashRadius: 28,
        isCrit: bi === midIdx ? isCrit : false,
        isSuperCrit: bi === midIdx ? isSuperCrit : false
      }));
    }
  } else if (bkCarving) {
    if (floatTexts.length < 22) addFloatText(startX + 18, startY - 16, 'CARVED!', '#fef08a', true);
    spawnParticles(startX + 8, startY, '#fef08a', 10, 'spark', 0.95);
    pushCappedProjectile(makeKingProj({
      vx: projVx * 1.12,
      vy: projVy * 0.92,
      gravity: Math.round(gravity * 0.5),
      damage: Math.max(1, cleanNum(baseDmg * 1.35)),
      pierceLeft: 3,
      bkCarving: true,
      noRicochet: true
    }));
  } else if (bkSpread) {
    if (floatTexts.length < 22) addFloatText(startX + 14, startY - 12, 'SPREAD!', '#fde047', false);
    var spAng = Math.atan2(projVy, projVx);
    var spMag = Math.hypot(projVx, projVy);
    var spAngles = kingRank >= 50 ? [-0.12, 0, 0.12] : [-0.10, 0.10];
    spAngles.forEach(function (da, idx) {
      var a = spAng + da;
      pushCappedProjectile(makeKingProj({
        vx: Math.cos(a) * spMag,
        vy: Math.sin(a) * spMag,
        damage: Math.max(1, cleanNum(baseDmg * 0.70)),
        isCrit: idx === 0 ? isCrit : false,
        isSuperCrit: idx === 0 ? isSuperCrit : false
      }));
    });
  } else if (bkSkim) {
    if (floatTexts.length < 22) addFloatText(CONFIG.world.wallFrontX + 26, CONFIG.world.groundY - 22, 'SKIM!', '#e2e8f0', false);
    spawnParticles(CONFIG.world.wallFrontX + 10, CONFIG.world.groundY - 6, '#fde047', 6, 'dust', 0.65);
    pushCappedProjectile(makeKingProj({
      x: CONFIG.world.wallFrontX + 6,
      y: CONFIG.world.groundY - 9,
      vx: speed * 1.08,
      vy: 0,
      gravity: 0,
      pierceLeft: Math.max(2, stats.pierce || 0),
      bkSkim: true
    }));
  } else if (hmSonicBoom) {
    if (floatTexts.length < 22) addFloatText(startX + 26, startY - 16, 'MAX VOLUME!', '#fef08a', true);
    addShake(3.6);
    spawnParticles(startX + 12, startY, '#fde047', 14, 'spark', 1.0);
    pushCappedProjectile(makeKingProj({
      vx: speed * 1.15,
      vy: 0,
      gravity: 0,
      damage: Math.max(1, cleanNum(baseDmg * 1.35)),
      pierceLeft: 99,
      stunDur: 1.1,
      bossStunDur: 0.35,
      hmSonicBoom: true,
      hmWide: true,
      life: 2.6
    }));
  } else if (bsChallah) {
    if (floatTexts.length < 22) addFloatText(startX + 18, startY - 16, 'CARB COMA!', '#fde68a', true);
    spawnParticles(startX + 8, startY, '#d99b52', 8, 'dust', 0.85);
    pushCappedProjectile(makeKingProj({
      damage: Math.max(1, cleanNum(baseDmg * 1.45)),
      splashRadius: Math.max(56, Math.round((stats.splashRadius || 20) * 2.2)),
      giantChallah: true
    }));
  } else if (bsBakery) {
    if (floatTexts.length < 22) addFloatText(startX + 22, startY - 18, 'BAKERY!', '#fde68a', true);
    addShake(2.6);
    spawnParticles(startX + 8, startY, '#d99b52', 10, 'splinter', 0.9);
    for (var bki2 = 0; bki2 < 5; bki2++) {
      var bOff = (bki2 - 2) * 16;
      var bSpd = speed * (0.86 + bki2 * 0.08);
      pushCappedProjectile(makeKingProj({
        x: projStartX - bki2 * 7,
        y: projStartY + (bki2 % 2 === 0 ? -4 : 3),
        vx: Math.max(150, projVx * (0.84 + bki2 * 0.09) + bOff * 0.8),
        vy: projVy - 35 - bki2 * 14,
        damage: Math.max(1, cleanNum(baseDmg * 0.72)),
        splashRadius: Math.max(24, stats.splashRadius || 24),
        yeastBouncesLeft: Math.max(1, bsYeast ? 2 : 1),
        bakeryVariant: bki2 % 3,
        bsPretzel: (bki2 % 3 === 1) || bsPretzel,
        isCrit: bki2 === 2 ? isCrit : false,
        isSuperCrit: bki2 === 2 ? isSuperCrit : false
      }));
    }
  } else if (cbDiscordant) {
    if (floatTexts.length < 22) addFloatText(startX + 18, startY - 16, 'DING-DONG!', '#fde047', false);
    var chordAng = Math.atan2(projVy, projVx);
    var chordSpd = Math.hypot(projVx, projVy);
    [-0.14, 0, 0.14].forEach(function (da, idx) {
      var a = chordAng + da;
      pushCappedProjectile(makeKingProj({
        x: projStartX - idx * 6,
        vx: Math.cos(a) * chordSpd * (0.94 + idx * 0.05),
        vy: Math.sin(a) * chordSpd,
        damage: Math.max(1, cleanNum(baseDmg * 0.60)),
        isCrit: idx === 1 ? isCrit : false,
        isSuperCrit: idx === 1 ? isSuperCrit : false
      }));
    });
  } else if (blSalvo) {
    if (floatTexts.length < 22) addFloatText(startX + 20, startY - 16, 'VIVE LE PAIN!', '#fde68a', true);
    addShake(3.2);
    [-26, 0, 26].forEach(function (offsetX, idx) {
      var salTx = clamp(target.x + offsetX, CONFIG.world.wallFrontX + 24, getActiveLaneWidth() - 16, target.x);
      var sdx = salTx - projStartX;
      var sdy = (target.y - target.radius * 0.9) - projStartY;
      var sdist = Math.max(1, Math.hypot(sdx, sdy));
      var sft = Math.max(0.18, sdist / speed);
      var svy = (sdy / sft) - 0.5 * gravity * sft;
      pushCappedProjectile(makeKingProj({
        x: projStartX - idx * 8,
        vx: (sdx / sdist) * speed,
        vy: blLance ? ((sdy / sdist) * speed * 0.4) : svy,
        gravity: blLance ? 18 : gravity,
        damage: Math.max(1, cleanNum(baseDmg * 0.85)),
        splashRadius: blLance ? 0 : stats.splashRadius,
        pierceLeft: blLance ? 4 : 0,
        blLance: blLance,
        isCrit: idx === 1 ? isCrit : false,
        isSuperCrit: idx === 1 ? isSuperCrit : false
      }));
    });
  } else if (pcToilet) {
    if (floatTexts.length < 22) addFloatText(startX + 18, startY - 16, 'FLUSHED!', '#fde047', true);
    spawnParticles(startX + 8, startY, '#fde047', 10, 'spark', 0.9);
    pushCappedProjectile(makeKingProj({
      damage: Math.max(1, cleanNum(baseDmg * 2.20)),
      stunDur: 1.8,
      bossStunDur: 0.60,
      color: '#f5c94c',
      giantPlunger: true
    }));
  } else if (pcDouble) {
    if (floatTexts.length < 22) addFloatText(startX + 16, startY - 14, 'PLOP x2!', '#fca5a5', false);
    var secondTarget = null;
    for (var pti = 0; pti < state.enemies.length; pti++) {
      var candP = state.enemies[pti];
      if (candP.id === target.id) continue;
      if (!secondTarget || candP.x < secondTarget.x) secondTarget = candP;
    }
    pushCappedProjectile(makeKingProj({}));
    if (secondTarget) {
      var p2dx = secondTarget.x - projStartX;
      var p2dy = (secondTarget.y - secondTarget.radius * 0.9) - projStartY;
      var p2dist = Math.max(1, Math.hypot(p2dx, p2dy));
      var p2ft = Math.max(0.18, p2dist / speed);
      var p2vy = (p2dy / p2ft) - 0.5 * gravity * p2ft;
      pushCappedProjectile(makeKingProj({
        vx: (p2dx / p2dist) * speed,
        vy: p2vy,
        isCrit: false,
        isSuperCrit: false
      }));
    } else {
      pushCappedProjectile(makeKingProj({
        x: projStartX - 8,
        y: projStartY - 5,
        isCrit: false,
        isSuperCrit: false
      }));
    }
  } else if (blLance) {
    if (floatTexts.length < 22) addFloatText(startX + 18, startY - 14, 'HON HON!', '#fde68a', false);
    pushCappedProjectile(makeKingProj({
      vx: speed * 1.25,
      vy: (dy / dist) * speed * 0.45,
      gravity: 16,
      damage: Math.max(1, cleanNum(baseDmg * 1.25)),
      splashRadius: 0,
      pierceLeft: 4,
      blLance: true
    }));
  } else if (blCroissant) {
    if (floatTexts.length < 22) addFloatText(startX + 18, startY - 16, 'CROISSANT!', '#fde047', false);
    var rearTarget = target;
    for (var cri2 = 0; cri2 < state.enemies.length; cri2++) {
      var cre = state.enemies[cri2];
      if (cre.type === 'bard' || cre.type === 'drone' || cre.type === 'sapper') {
        if (!rearTarget || (rearTarget.type !== 'bard' && rearTarget.type !== 'drone' && rearTarget.type !== 'sapper') || cre.x > rearTarget.x) {
          rearTarget = cre;
        }
      } else if (rearTarget.type !== 'bard' && rearTarget.type !== 'drone' && rearTarget.type !== 'sapper' && cre.x > rearTarget.x) {
        rearTarget = cre;
      }
    }
    var crDx = Math.max(80, rearTarget.x - projStartX);
    var crFlight = clamp(crDx / (speed * 1.05), 0.34, 0.85, 0.50);
    var crVy = ((rearTarget.y - rearTarget.radius) - projStartY) / crFlight - 0.5 * 190 * crFlight;
    pushCappedProjectile(makeKingProj({
      vx: crDx / crFlight,
      vy: crVy,
      gravity: 190,
      splashRadius: 0,
      pierceLeft: 6,
      blCroissant: true,
      croissantTimer: crFlight + 0.06,
      life: 2.5
    }));
  } else if (rdMegaDuck) {
    if (floatTexts.length < 22) addFloatText(startX + 20, startY - 18, 'QUACKZILLA!', '#fde047', true);
    addShake(3.6);
    spawnParticles(startX + 6, startY - 4, '#fde047', 10, 'firework', 0.95);
    pushCappedProjectile(makeKingProj({
      damage: Math.min(CONFIG.ranking.maxStatClamp, Math.max(1, cleanNum(baseDmg * 2.5))),
      splashRadius: Math.round((stats.splashRadius || 58) * 1.45),
      megaDuck: true,
      rdSkipper: rdSkipper,
      skipBouncesLeft: rdSkipper ? 3 : 0
    }));
  } else if (rdSkipper) {
    if (floatTexts.length < 22) addFloatText(startX + 18, startY - 14, 'SKIP!', '#7dd3fc', false);
    pushCappedProjectile(makeKingProj({
      vx: Math.max(240, projVx * 1.22),
      vy: Math.max(-120, projVy * 0.65),
      gravity: Math.round(gravity * 0.92),
      rdSkipper: true,
      skipBouncesLeft: 3
    }));
  } else if (rrTaskList) {
    if (floatTexts.length < 22) addFloatText(startX + 22, startY - 16, 'PEACE DENIED!', '#6ee787', true);
    addShake(2.8);
    var rkAng = Math.atan2(projVy, projVx);
    var rkMag = Math.hypot(projVx, projVy);
    [-0.14, 0, 0.14].forEach(function (da, idx) {
      var a = rkAng + da;
      pushCappedProjectile(makeKingProj({
        x: projStartX - idx * 7,
        y: projStartY + (idx - 1) * 5,
        vx: Math.cos(a) * rkMag,
        vy: Math.sin(a) * rkMag,
        damage: Math.max(1, cleanNum(baseDmg * 0.85)),
        isCrit: idx === 1 ? isCrit : false,
        isSuperCrit: idx === 1 ? isSuperCrit : false
      }));
    });
  } else if (ygFlock) {
    addFloatText(startX + 24, startY - 16, 'FLOCK OFF!', '#f8fafc', true);
    addShake(3.2);
    spawnParticles(startX + 10, startY, '#f8fafc', 12, 'splinter', 0.9);
    [-14, -7, 0, 7, 14].forEach(function (yOff, idx) {
      pushCappedProjectile(makeKingProj({
        x: projStartX - idx * 8,
        y: projStartY + yOff,
        vx: projVx * (0.94 + idx * 0.03),
        vy: projVy + yOff * 1.4,
        damage: Math.max(1, cleanNum(baseDmg * 0.78)),
        smallGoose: ygVForm && !ygHeavy,
        isCrit: idx === 2 ? isCrit : false,
        isSuperCrit: idx === 2 ? isSuperCrit : false
      }));
    });
  } else if (ygVForm) {
    addFloatText(startX + 20, startY - 14, 'HONK SQUAD!', '#f8fafc', false);
    var vOffsets = [{ dx: 0, dy: 0, dv: 0 }, { dx: -12, dy: -9, dv: -14 }, { dx: -12, dy: 9, dv: 14 }];
    vOffsets.forEach(function (vo, idx) {
      pushCappedProjectile(makeKingProj({
        x: projStartX + vo.dx,
        y: projStartY + vo.dy,
        vy: projVy + vo.dv,
        damage: Math.max(1, cleanNum(baseDmg * 0.60)),
        smallGoose: true,
        isCrit: idx === 0 ? isCrit : false,
        isSuperCrit: idx === 0 ? isSuperCrit : false
      }));
    });
  } else if (dcCorral) {
    addFloatText(CONFIG.world.wallFrontX + 36, CONFIG.world.groundY - 30, 'CLEANUP ON AISLE 1!', '#fde047', true);
    addShake(3.4);
    [0, -24, -48].forEach(function (xOff, idx) {
      pushCappedProjectile(makeKingProj({
        x: projStartX + xOff,
        vx: dcExpress ? (speed * 1.35) : projVx,
        damage: Math.max(1, cleanNum(baseDmg * 0.82)),
        spin: idx * 1.4,
        dcExpress: dcExpress && idx === 0,
        isCrit: idx === 0 ? isCrit : false,
        isSuperCrit: idx === 0 ? isSuperCrit : false
      }));
    });
  } else if (dcExpress) {
    if (floatTexts.length < 22) addFloatText(CONFIG.world.wallFrontX + 34, CONFIG.world.groundY - 26, 'EXPRESS!', '#e2e8f0', false);
    pushCappedProjectile(makeKingProj({
      vx: speed * 1.45,
      dcExpress: true,
      life: 5.5
    }));
  } else if (ygHiss) {
    if (floatTexts.length < 22) addFloatText(CONFIG.world.wallFrontX + 26, CONFIG.world.groundY - 22, 'HISS!', '#f8fafc', false);
    pushCappedProjectile(makeKingProj({
      x: CONFIG.world.wallFrontX + 8,
      y: CONFIG.world.groundY - 12,
      vx: Math.max(260, speed * 1.05),
      vy: 0,
      gravity: 0,
      ygHiss: true
    }));
  } else {
    if (hmWide && Math.random() < 0.45) addFloatText(startX + 20, startY - 14, 'EEEE!', '#fef08a', false);
    if (hmSub && Math.random() < 0.45) addFloatText(startX + 20, startY - 14, 'BWOMP!', '#fbbf24', false);
    if (ygHeavy && Math.random() < 0.6) addFloatText(startX + 22, startY - 14, 'GET OUT!', '#fef08a', false);
    if (dcDrift && Math.random() < 0.6) addFloatText(CONFIG.world.wallFrontX + 32, CONFIG.world.groundY - 26, 'SQUEEEAK!', '#fde047', false);
    else if (dcBulk && Math.random() < 0.6) addFloatText(CONFIG.world.wallFrontX + 32, CONFIG.world.groundY - 26, 'BULK DEAL!', '#fde68a', false);
    pushCappedProjectile(makeKingProj({}));
  }

  // Butter Knife T1C (Ground-Skimming Butter): if paired with Spread/Barrage/Carving, still skim 1 low knife along the road
  if (bkSkim && (bkSpread || bkBarrage || bkCarving)) {
    if (floatTexts.length < 22 && Math.random() < 0.5) {
      addFloatText(CONFIG.world.wallFrontX + 26, CONFIG.world.groundY - 22, 'SKIM!', '#e2e8f0', false);
    }
    pushCappedProjectile(makeKingProj({
      x: CONFIG.world.wallFrontX + 6,
      y: CONFIG.world.groundY - 9,
      vx: speed * 1.08,
      vy: 0,
      gravity: 0,
      damage: Math.max(1, cleanNum(baseDmg * 0.70)),
      pierceLeft: Math.max(2, stats.pierce || 0),
      bkSkim: true,
      isCrit: false,
      isSuperCrit: false
    }));
  }

  // Butter Knife T3B (Sunday Roast Carving): if coincided with Barrage on shot 20, still hurl the royal carving blade
  if (bkCarving && bkBarrage) {
    if (floatTexts.length < 22) addFloatText(startX + 18, startY - 24, 'CARVED!', '#fef08a', true);
    pushCappedProjectile(makeKingProj({
      vx: projVx * 1.12,
      vy: projVy * 0.92,
      gravity: Math.round(gravity * 0.5),
      damage: Math.max(1, cleanNum(baseDmg * 1.35)),
      pierceLeft: 3,
      bkCarving: true,
      noRicochet: true,
      isCrit: false,
      isSuperCrit: false
    }));
  }

  // Honk Megaphone T1C (Passive-Aggressive PSA): focus beam on strongest/leading threat, strip Bard buffs & apply MARKED!
  if (hmPsa && state.enemies.length > 0) {
    var psaTarget = target;
    for (var psai = 0; psai < state.enemies.length; psai++) {
      var psac = state.enemies[psai];
      if (!psaTarget || (psac.maxHp || 0) > (psaTarget.maxHp || 0) || ((psac.maxHp || 0) === (psaTarget.maxHp || 0) && psac.x < psaTarget.x)) {
        psaTarget = psac;
      }
    }
    if (psaTarget) {
      var wasMarkedPsa = (psaTarget.markedTimer || 0) > 0;
      psaTarget.markedTimer = Math.max(psaTarget.markedTimer || 0, 3.5);
      if ((psaTarget.bardBuffTimer || 0) > 0) psaTarget.bardBuffTimer = 0;
      if (!combat.psaBeams) combat.psaBeams = [];
      if (combat.psaBeams.length >= 4) combat.psaBeams.shift();
      combat.psaBeams.push({
        x1: startX + 8,
        y1: startY - 2,
        x2: psaTarget.x,
        y2: psaTarget.y - psaTarget.radius,
        life: 0.28,
        maxLife: 0.28
      });
      spawnParticles(psaTarget.x, psaTarget.y - psaTarget.radius * 2, '#fde047', 5, 'spark', 0.7);
      if (!wasMarkedPsa && floatTexts.length < 22) {
        addFloatText(psaTarget.x, psaTarget.y - psaTarget.radius * 2 - 16, 'PSA!', '#fde047', false);
      }
    }
  }

  // Honk Megaphone T2A: Echo Chamber schedules a delayed ghost echo ring 0.35s later for 75% DMG
  if (hmEcho) {
    if (!combat.pendingEchoes) combat.pendingEchoes = [];
    if (combat.pendingEchoes.length >= 6) combat.pendingEchoes.shift();
    combat.pendingEchoes.push({
      timer: 0.35,
      x: projStartX,
      y: projStartY,
      vx: projVx,
      vy: projVy,
      damage: Math.max(1, cleanNum(baseDmg * 0.75)),
      pierceLeft: (stats.pierce || 3) + 1,
      hmWide: hmWide,
      hmSub: hmSub,
      hmEarRing: hmEarRing,
      knockback: Math.round((stats.knockback || 0) * 0.7),
      augmented: isAug
    });
  }

  // Honk Megaphone T2C (Parapet Pep-Talk): every 3rd honk hypes the 2 nearest placed towers (+22% fire rate for 2.5s)
  if (hmRally) {
    var placedNearest = [];
    for (var rti = 0; rti < CONFIG.towerSlots.length; rti++) {
      if (state.towerSlots[rti]) {
        placedNearest.push({ idx: rti, dist: Math.abs(CONFIG.towerSlots[rti].x - CONFIG.world.kingX) });
      }
    }
    placedNearest.sort(function (a, b) { return a.dist - b.dist; });
    var boostedCount = Math.min(2, placedNearest.length);
    if (boostedCount > 0) {
      if (!combat.rallyRings) combat.rallyRings = [];
      if (combat.rallyRings.length >= 4) combat.rallyRings.shift();
      combat.rallyRings.push({ x: startX + 8, y: startY, radius: 12, maxRadius: 110, life: 0.42, maxLife: 0.42 });
      if (floatTexts.length < 22) addFloatText(startX + 24, startY - 22, 'PEP TALK!', '#fde047', false);
      for (var rbi = 0; rbi < boostedCount; rbi++) {
        var rIdx = placedNearest[rbi].idx;
        var rTw = state.towerSlots[rIdx];
        rTw.hasteTimer = Math.max(rTw.hasteTimer || 0, 2.5);
        rTw.hasteBonus = Math.max(rTw.hasteBonus || 0, 0.22);
        spawnParticles(CONFIG.towerSlots[rIdx].x, CONFIG.towerSlots[rIdx].y - 16, '#fde047', 5, 'spark', 0.65);
      }
    }
  }

  // Honk Megaphone T3B (Glass-Shattering High C): every 4th honk emits a piercing pitch wave sweeping all foes & shattering Chilled/Frozen/Spore-Primed foes
  if (hmHighC) {
    if (!combat.highCWaves) combat.highCWaves = [];
    if (combat.highCWaves.length >= 3) combat.highCWaves.shift();
    combat.highCWaves.push({
      x: startX + 12,
      vx: 440,
      baseDamage: Math.min(CONFIG.ranking.maxStatClamp, Math.max(1, cleanNum(baseDmg * 1.10))),
      damage: Math.min(CONFIG.ranking.maxStatClamp, Math.max(1, cleanNum(baseDmg * 2.40))),
      hitIds: [],
      life: Math.max(1.6, (getActiveRightWorldX() - startX + 60) / 440)
    });
    if (floatTexts.length < 22) addFloatText(startX + 26, startY - 20, 'HIGH C!', '#67e8f9', true);
    spawnParticles(startX + 12, startY - 4, '#67e8f9', 10, 'spark', 0.9);
    playTone(1046, 1568, 0.14, 'triangle', 0.04);
  }

  // Bread Slingshot T3B (Day-Old Bakery Cart): if coincided with Carb Coma on shot 30, still launch the bakery barrage
  if (bsBakery && bsChallah) {
    if (floatTexts.length < 22) addFloatText(startX + 22, startY - 26, 'BAKERY!', '#fde68a', true);
    for (var bki3 = 0; bki3 < 5; bki3++) {
      pushCappedProjectile(makeKingProj({
        x: projStartX - bki3 * 7,
        y: projStartY + (bki3 % 2 === 0 ? -4 : 3),
        vx: Math.max(150, projVx * (0.84 + bki3 * 0.09) + (bki3 - 2) * 12),
        vy: projVy - 35 - bki3 * 14,
        damage: Math.max(1, cleanNum(baseDmg * 0.72)),
        splashRadius: Math.max(24, stats.splashRadius || 24),
        yeastBouncesLeft: Math.max(1, bsYeast ? 2 : 1),
        bakeryVariant: bki3 % 3,
        bsPretzel: (bki3 % 3 === 1) || bsPretzel,
        isCrit: false,
        isSuperCrit: false
      }));
    }
  }

  // Chaos Bell T2C (Cafe Counter Bell): every 3rd ring shaves 1.0s off all placed Barista CDs + pops jittery crit spark onto nearest tower
  if (cbEspresso) {
    var shavedAny = false;
    var nearBaristaSparkIdx = -1;
    var nearBaristaSparkDist = Infinity;
    for (var eci = 0; eci < CONFIG.towerSlots.length; eci++) {
      var ecTw = state.towerSlots[eci];
      if (!ecTw) continue;
      var ecDist = Math.abs(CONFIG.towerSlots[eci].x - CONFIG.world.kingX);
      if (ecDist < nearBaristaSparkDist) { nearBaristaSparkDist = ecDist; nearBaristaSparkIdx = eci; }
      if (ecTw.type === 'alchemist') {
        ecTw.cooldown = Math.max(0, (ecTw.cooldown || 0) - 1.0);
        shavedAny = true;
        spawnParticles(CONFIG.towerSlots[eci].x, CONFIG.towerSlots[eci].y - 16, '#bef264', 5, 'spark', 0.7);
      }
    }
    if (nearBaristaSparkIdx >= 0) {
      var sparkTw = state.towerSlots[nearBaristaSparkIdx];
      sparkTw.hasteTimer = Math.max(sparkTw.hasteTimer || 0, 2.5);
      sparkTw.hasteCrit = Math.max(sparkTw.hasteCrit || 0, 0.25);
      sparkTw.hasteCritMult = Math.max(sparkTw.hasteCritMult || 0, 1.8);
      sparkTw.hasteJittery = true;
      spawnParticles(CONFIG.towerSlots[nearBaristaSparkIdx].x, CONFIG.towerSlots[nearBaristaSparkIdx].y - 18, '#fde047', 6, 'spark', 0.75);
      if (floatTexts.length < 22) {
        addFloatText(CONFIG.towerSlots[nearBaristaSparkIdx].x, CONFIG.towerSlots[nearBaristaSparkIdx].y - 34, 'LATTE RING!', '#fde047', false);
      }
    } else if (shavedAny && floatTexts.length < 22) {
      addFloatText(startX + 20, startY - 18, 'LATTE RING!', '#fde047', false);
    }
  }

  // Chaos Bell T3A: Midnight Carillon drops a huge phantom golden bell onto the densest cluster for 2.2x AoE DMG
  if (cbCarillon && state.enemies.length > 0) {
    var bestBellX = target.x;
    var bestCluster = -1;
    for (var ci = 0; ci < state.enemies.length; ci++) {
      var cx = state.enemies[ci].x;
      var cnt = 0;
      for (var cj = 0; cj < state.enemies.length; cj++) {
        if (Math.abs(state.enemies[cj].x - cx) <= 64) cnt++;
      }
      if (cnt > bestCluster) { bestCluster = cnt; bestBellX = cx; }
    }
    if (!combat.fallingBells) combat.fallingBells = [];
    if (combat.fallingBells.length >= 4) combat.fallingBells.shift();
    combat.fallingBells.push({
      x: clamp(bestBellX, CONFIG.world.wallFrontX + 24, getActiveLaneWidth() - 18, target.x),
      y: CONFIG.world.groundY - 135,
      vy: 280,
      damage: Math.min(CONFIG.ranking.maxStatClamp, Math.max(1, cleanNum(baseDmg * 2.2))),
      radius: 68,
      stunDur: Math.max(0.65, stats.weaponStunSec || 0.45),
      bossStunDur: Math.max(0.25, stats.weaponBossStunSec || 0.15),
      cbDinner: cbDinner,
      cbService: cbService,
      cbMigraine: cbMigraine
    });
  }

  // Chaos Bell T3B (Grand Belfry Resonance): every 6th ring unleashes 3 expanding golden shockwave pulses
  if (cbResonance) {
    if (!combat.belfryPulses) combat.belfryPulses = [];
    if (floatTexts.length < 22) addFloatText(startX + 24, startY - 22, 'RESONANCE!', '#fde047', true);
    addShake(3.0);
    for (var bpi = 0; bpi < 3; bpi++) {
      if (combat.belfryPulses.length >= 6) combat.belfryPulses.shift();
      combat.belfryPulses.push({
        delay: bpi * 0.22,
        x: CONFIG.world.wallFrontX + 8,
        vx: 360,
        damage: Math.min(CONFIG.ranking.maxStatClamp, Math.max(1, cleanNum(baseDmg * 0.65))),
        reverbDmg: Math.min(CONFIG.ranking.maxStatClamp, Math.max(1, cleanNum(baseDmg * 0.80))),
        hitIds: [],
        life: Math.max(1.8, (getActiveRightWorldX() - CONFIG.world.wallFrontX + 60) / 360)
      });
    }
  }

  // Baguette Launcher T1C (Boomerang Croissant): if paired with Salvo/Lance, still curve 1 crescent over shields
  if (blCroissant && (blSalvo || blLance)) {
    var rearTgt2 = target;
    for (var cri3 = 0; cri3 < state.enemies.length; cri3++) {
      var cre3 = state.enemies[cri3];
      if (cre3.type === 'bard' || cre3.type === 'drone' || cre3.type === 'sapper') {
        rearTgt2 = cre3;
        break;
      }
      if (cre3.x > rearTgt2.x) rearTgt2 = cre3;
    }
    var crDx2 = Math.max(80, rearTgt2.x - projStartX);
    var crFl2 = clamp(crDx2 / (speed * 1.05), 0.34, 0.78, 0.48);
    var crVy2 = ((rearTgt2.y - rearTgt2.radius - 16) - projStartY) / crFl2 - 0.5 * 220 * crFl2;
    pushCappedProjectile(makeKingProj({
      vx: crDx2 / crFl2,
      vy: Math.min(-75, crVy2),
      gravity: 220,
      damage: Math.max(1, cleanNum(baseDmg * 0.80)),
      splashRadius: 0,
      pierceLeft: 5,
      blCroissant: true,
      croissantTimer: crFl2 + 0.08,
      isCrit: false,
      isSuperCrit: false,
      life: 2.2
    }));
  }

  // Baguette Launcher T3B (Leaning Tower of Bread): every 5th shot drops a tall baguette barricade (max 1 active)
  if (blTower) {
    if (!combat.breadWalls) combat.breadWalls = [];
    var wallDropX = clamp(target.x - 16, CONFIG.world.wallFrontX + 38, getActiveLaneWidth() - 36, CONFIG.world.wallFrontX + 90);
    combat.breadWalls.length = 0;
    combat.breadWalls.push({
      x: wallDropX,
      remaining: 3.5,
      maxLife: 3.5,
      damage: Math.min(CONFIG.ranking.maxStatClamp, Math.max(1, cleanNum(baseDmg * 1.80))),
      radius: 68
    });
    spawnParticles(wallDropX, CONFIG.world.groundY - 12, '#fde68a', 10, 'splinter', 0.9);
    if (floatTexts.length < 22) addFloatText(wallDropX, CONFIG.world.groundY - 38, 'LE PAIN WALL!', '#fde68a', true);
    addShake(2.4);
  }

  // Plunger Crossbow T3B (Backflow Geyser): every 5th shot erupts a crisp water geyser launching & soaking foes
  if (pcGeyser) {
    if (!combat.waterGeysers) combat.waterGeysers = [];
    if (combat.waterGeysers.length >= 3) combat.waterGeysers.shift();
    var gysX = clamp(target.x, CONFIG.world.wallFrontX + 24, getActiveLaneWidth() - 24, target.x);
    combat.waterGeysers.push({ x: gysX, life: 0.70, maxLife: 0.70 });
    spawnParticles(gysX, CONFIG.world.groundY - 16, '#38bdf8', 12, 'spark', 1.0);
    spawnParticles(gysX, CONFIG.world.groundY - 24, '#e0f2fe', 8, 'firework', 0.95);
    if (floatTexts.length < 22) addFloatText(gysX, CONFIG.world.groundY - 40, 'GEYSER!', '#38bdf8', true);
    addShake(2.6);
    var gysDmg = Math.min(CONFIG.ranking.maxStatClamp, Math.max(1, cleanNum(baseDmg * 0.90)));
    for (var gyi = state.enemies.length - 1; gyi >= 0; gyi--) {
      if (gyi >= state.enemies.length) gyi = state.enemies.length - 1;
      if (gyi < 0) break;
      var gyen = state.enemies[gyi];
      if (!gyen || gyen.hp <= 0) continue;
      if (Math.abs(gyen.x - gysX) <= 58) {
        var gysOpts = {
          stunDur: 0.90,
          bossStunDur: 0.30,
          soakedDur: 4.5,
          knockback: 10,
          isCombo: true
        };
        if (!isBossEnemy(gyen)) gyen.hopY = 22;
        if (damageEnemy(gyen, gysDmg, '#38bdf8', 'plunger-crossbow', 'main', gysOpts)) {
          removeEnemy(gyen);
        }
      }
    }
  }

  // Rubber Duck Trebuchet T3B (Bath-Time Armada): every 5th lob floats 6 giant pastel soap bubbles down the lane (max 6 active)
  if (rdArmada) {
    if (!combat.soapBubbles) combat.soapBubbles = [];
    if (floatTexts.length < 22) addFloatText(startX + 22, startY - 20, 'BUBBLES!', '#f0abfc', true);
    var bubCols = ['#f472b6', '#7dd3fc', '#c084fc', '#fde047', '#86efac', '#bae6fd'];
    var bubDmg = Math.min(CONFIG.ranking.maxStatClamp, Math.max(1, cleanNum(baseDmg * 0.75)));
    for (var abi = 0; abi < 6; abi++) {
      if (combat.soapBubbles.length >= 6) combat.soapBubbles.shift();
      combat.soapBubbles.push({
        x: CONFIG.world.wallFrontX + 18 + abi * 18,
        y: CONFIG.world.groundY - 16 - (abi % 3) * 8,
        vx: 62 + (abi % 3) * 14,
        phase: abi * 1.1,
        color: bubCols[abi % bubCols.length],
        damage: bubDmg,
        trappedId: null,
        trapTimer: 0,
        life: 4.2,
        maxLife: 4.2
      });
    }
  }

  // Royal Rake T3B (Runaway Lawn-Rake): every 5th throw unleashes a spinning green-and-gold garden tornado (max 2 active)
  if (rrLawnmower) {
    if (!combat.rakeTornadoes) combat.rakeTornadoes = [];
    if (combat.rakeTornadoes.length >= 2) combat.rakeTornadoes.shift();
    var rtLife = Math.max(3.4, (getActiveRightWorldX() - CONFIG.world.wallFrontX + 40) / 155);
    combat.rakeTornadoes.push({
      x: CONFIG.world.wallFrontX + 14,
      vx: 155,
      damage: Math.min(CONFIG.ranking.maxStatClamp, Math.max(1, cleanNum(baseDmg * 0.70))),
      tickTimer: 0.08,
      life: rtLife,
      maxLife: rtLife,
      rrSabotage: rrSabotage,
      rrCompost: rrCompost,
      rrHedge: rrHedge
    });
    if (floatTexts.length < 22) addFloatText(CONFIG.world.wallFrontX + 34, CONFIG.world.groundY - 34, 'LAWNMOWER!', '#4ade80', true);
    addShake(3.0);
  }

  // Yeet-a-Goose T1C (Low-Altitude Hiss): if paired with Flock/V-Formation, still skim 1 hissing goose along the ground
  if (ygHiss && (ygFlock || ygVForm)) {
    if (floatTexts.length < 22 && Math.random() < 0.55) {
      addFloatText(CONFIG.world.wallFrontX + 26, CONFIG.world.groundY - 22, 'HISS!', '#f8fafc', false);
    }
    pushCappedProjectile(makeKingProj({
      x: CONFIG.world.wallFrontX + 8,
      y: CONFIG.world.groundY - 12,
      vx: Math.max(260, speed * 1.05),
      vy: 0,
      gravity: 0,
      damage: Math.max(1, cleanNum(baseDmg * 0.65)),
      ygHiss: true,
      isCrit: false,
      isSuperCrit: false
    }));
  }

  // Yeet-a-Goose T2C (Waterfowl Wingmen): every 2nd launched goose summons 2 swooping Songbird escorts (65% King DMG + refresh MARKED!)
  if (ygWingmen && state.enemies.length > 0) {
    var wmStartX = startX;
    var wmStartY = startY - 12;
    var wmBirdLvl = 3;
    for (var wmi = 0; wmi < CONFIG.towerSlots.length; wmi++) {
      var wmtw = state.towerSlots[wmi];
      if (wmtw && wmtw.type === 'archer') {
        wmStartX = CONFIG.towerSlots[wmi].x;
        wmStartY = getTowerFireY(CONFIG.towerSlots[wmi], wmtw) - 6;
        wmBirdLvl = Math.min(4, Math.max(1, wmtw.level || getRankVisualLevel(wmtw.rank || 1)));
        break;
      }
    }
    if (floatTexts.length < 22) addFloatText(wmStartX + 18, wmStartY - 16, 'WINGMEN!', '#7dd3fc', false);
    var wmDmg = Math.min(CONFIG.ranking.maxStatClamp, Math.max(1, cleanNum(baseDmg * 0.65)));
    for (var wmk = 0; wmk < 2; wmk++) {
      var wmTgt = state.enemies[Math.min(state.enemies.length - 1, wmk)] || target;
      var wmTx = wmTgt.x;
      var wmTy = wmTgt.y - wmTgt.radius;
      spawnAttackSongbird(wmStartX, wmStartY, wmTx, wmTy, wmBirdLvl, wmk === 0 ? -1 : 1);
      var wmdx = wmTx - wmStartX;
      var wmdy = wmTy - wmStartY;
      var wmdist = Math.max(1, Math.hypot(wmdx, wmdy));
      pushCappedProjectile({
        x: wmStartX, y: wmStartY,
        vx: (wmdx / wmdist) * 540,
        vy: (wmdy / wmdist) * 540,
        gravity: 20,
        damage: wmDmg,
        splashRadius: 0,
        color: '#7dd3fc',
        style: 'arrow',
        source: 'arrow',
        towerLvl: wmBirdLvl,
        diveStrike: true,
        markRefresh: true,
        pierceLeft: 0,
        hitIds: [],
        knockback: 4,
        armorPierce: 0,
        heavyBonus: 1,
        isCrit: false,
        isSuperCrit: false,
        critMult: 1.8,
        canRicochet: false,
        ricochetLeft: 0,
        isDiamond: hasDiamond,
        spin: 0,
        trail: [],
        tarSpec: null,
        life: 1.5
      });
    }
  }

  // Yeet-a-Goose T3B (Category-5 Goosenado): every 5th shot whips up a 3.0s feather vortex mid-lane (max 1 active)
  if (ygGooseNado) {
    if (!combat.gooseNados) combat.gooseNados = [];
    combat.gooseNados.length = 0;
    var nadoX = clamp(target.x, CONFIG.world.wallFrontX + 48, getActiveLaneWidth() - 42, CONFIG.world.wallFrontX + 120);
    combat.gooseNados.push({
      x: nadoX,
      life: 3.0,
      maxLife: 3.0,
      tickTimer: 0.12,
      damage: Math.min(CONFIG.ranking.maxStatClamp, Math.max(1, cleanNum(baseDmg * 0.62))),
      ygMolt: ygMolt,
      ygHeavy: ygHeavy,
      isDiamond: hasDiamond
    });
    if (floatTexts.length < 22) addFloatText(nadoX, CONFIG.world.groundY - 46, 'GOOSENADO!', '#f8fafc', true);
    spawnParticles(nadoX, CONFIG.world.groundY - 20, '#f8fafc', 12, 'splinter', 1.0);
    addShake(3.2);
  }

  // Shopping Cart of Destiny T3B (Black Friday Stampede): every 5th launch opens a pixel store doorway sending 5 crisscrossing mini-carts
  if (dcBlackFriday) {
    if (!combat.storeDoors) combat.storeDoors = [];
    if (combat.storeDoors.length >= 2) combat.storeDoors.shift();
    var doorX = CONFIG.world.wallFrontX + 12;
    combat.storeDoors.push({ x: doorX, life: 1.15, maxLife: 1.15 });
    if (floatTexts.length < 22) addFloatText(doorX + 34, CONFIG.world.groundY - 44, 'BLACK FRIDAY!', '#fef08a', true);
    spawnParticles(doorX + 6, CONFIG.world.groundY - 16, '#f472b6', 10, 'firework', 1.0);
    spawnParticles(doorX + 6, CONFIG.world.groundY - 16, '#fde047', 10, 'spark', 1.0);
    addShake(3.4);
    var activeMiniCarts = 0;
    for (var mci = 0; mci < state.projectiles.length; mci++) {
      if (state.projectiles[mci].isMiniCart) activeMiniCarts++;
    }
    var miniCartBudget = Math.max(0, 10 - activeMiniCarts);
    var miniCount = Math.min(5, miniCartBudget);
    for (var bfi = 0; bfi < miniCount; bfi++) {
      var fromRight = bfi % 2 === 1;
      var startMiniX = fromRight ? (getActiveLaneWidth() - 10 + Math.floor(bfi / 2) * 16) : (doorX + 4 - Math.floor(bfi / 2) * 16);
      var miniVx = fromRight ? -(speed * (1.10 + bfi * 0.06)) : (speed * (1.10 + bfi * 0.06));
      pushCappedProjectile(makeKingProj({
        x: startMiniX,
        y: CONFIG.world.groundY - 8 - (bfi % 3) * 4,
        vx: miniVx,
        vy: 0,
        gravity: 0,
        damage: Math.max(1, cleanNum(baseDmg * 0.65)),
        isMiniCart: true,
        dcExpress: false,
        spin: bfi * 1.3,
        isCrit: false,
        isSuperCrit: false,
        life: 3.2
      }));
    }
  }

  // Royal Augment: Cobra-Chicken Squadron launches a 2nd flapping goose in tight formation
  if (isAug && spec.id === 'yeet-a-goose' && !ygFlock) {
    pushCappedProjectile(makeKingProj({
      x: projStartX - 10,
      y: projStartY - 8,
      vx: projVx * 0.96,
      vy: projVy - 6,
      isCrit: false,
      isSuperCrit: false,
      spin: 1
    }));
  }

  // P6: Satellite Echo-Goose fires a smaller 35% DMG golden echo copy of every King shot
  if (hasPrestigePerk(6)) {
    var echoX = CONFIG.world.kingX - 18;
    var echoY = CONFIG.world.kingY - 38;
    var edx = target.x - echoX;
    var edy = (target.y - target.radius * 0.9) - echoY;
    var edist = Math.max(1, Math.hypot(edx, edy));
    var eSpeed = speed * 0.96;
    var eFlight = Math.max(0.18, edist / eSpeed);
    var evy = (edy / eFlight) - 0.5 * gravity * eFlight;
    var echoDmg = Math.min(CONFIG.ranking.maxStatClamp, Math.max(1, cleanNum(baseDmg * CONFIG.prestigeRewards.echoGooseDmgMult)));
    pushCappedProjectile({
      x: echoX, y: echoY,
      vx: (edx / edist) * eSpeed,
      vy: evy,
      gravity: gravity,
      damage: echoDmg,
      splashRadius: stats.splashRadius > 0 ? Math.max(14, Math.round(stats.splashRadius * 0.72)) : 0,
      color: '#fde047',
      style: spec.animStyle,
      weaponId: spec.id,
      source: 'main',
      isEcho: true,
      pierceLeft: Math.min(2, spec.pierce || 0),
      piercedCount: 0,
      bounceLeft: 0,
      hitIds: [],
      knockback: Math.round((spec.knockback || 0) * 0.4),
      armorPierce: 0,
      heavyBonus: 1,
      isCrit: false,
      isSuperCrit: false,
      critMult: 1,
      canRicochet: false,
      ricochetLeft: 0,
      isDiamond: hasDiamond,
      plungerSec: 0,
      stunDur: 0,
      bossStunDur: 0,
      spin: 0,
      trail: [],
      tarSpec: null,
      life: 3.8
    });
    spawnParticles(echoX + 2, echoY, '#fde047', 2, 'spark', 0.45);
  }
  sfxShoot(spec.animStyle);
}

function triggerHonkChoir() {
  var pr = CONFIG.prestigeRewards;
  combat.honkChoirCd = pr.honkChoirIntervalSec;
  combat.honkChoirBuffRemaining = pr.honkChoirDurationSec;
  combat.honkChoirFlapTimer = 1.4;
  var choirX = CONFIG.world.keepX + 24;
  var choirY = CONFIG.world.kingY - 48;
  addFloatText(choirX, choirY, 'HONK! +20% HASTE', '#ffe89a', false);
  spawnParticles(choirX - 8, choirY + 8, '#fde047', 5, 'spark', 0.7);
  spawnParticles(choirX + 8, choirY + 8, '#f8fafc', 4, 'spark', 0.65);
  sfxShoot('honk-megaphone');
}

function triggerPrestigeLaserEyes(shotDamage, isSuperCrit) {
  if (!hasPrestigePerk(8)) return;
  var pr = CONFIG.prestigeRewards;
  var beamDmg = Math.min(CONFIG.ranking.maxStatClamp, Math.max(1, cleanNum(shotDamage * pr.laserEyeDmgMult)));
  var eyeX = CONFIG.world.kingX + 8;
  var eyeY = CONFIG.world.kingY - 34;
  if (prestigeFx.laserBeams.length >= pr.laserEyeMaxActive) {
    prestigeFx.laserBeams.shift();
  }
  prestigeFx.laserBeams.push({
    life: pr.laserEyeDurationSec,
    maxLife: pr.laserEyeDurationSec,
    isSuperCrit: Boolean(isSuperCrit)
  });
  var hitAny = false;
  for (var li = state.enemies.length - 1; li >= 0; li--) {
    if (li >= state.enemies.length) li = state.enemies.length - 1;
    if (li < 0) break;
    var len = state.enemies[li];
    if (!len || len.hp <= 0) continue;
    if (len.x < CONFIG.world.wallFrontX - 6) continue;
    hitAny = true;
    spawnParticles(len.x, len.y - len.radius, isSuperCrit ? '#fde047' : '#38bdf8', 3, 'spark', 0.6);
    if (damageEnemy(len, beamDmg, '#38bdf8', 'arcane', 'laser', { isCrit: false, isSuperCrit: false })) {
      removeEnemy(len);
    }
  }
  if (hitAny) {
    addFloatText(eyeX + 54, eyeY - 6, 'ZAP!', isSuperCrit ? '#fde047' : '#38bdf8', false);
  }
  spawnParticles(eyeX + 4, eyeY, '#38bdf8', 4, 'spark', 0.55);
  sfxShoot('arcane');
}

function spawnPrestigeDuckDrop() {
  var pr = CONFIG.prestigeRewards;
  combat.duckDropCd = pr.duckDropIntervalSec;
  var count = pr.duckDropMinCount + Math.floor(Math.random() * (pr.duckDropMaxCount - pr.duckDropMinCount + 1));
  var laneW = getActiveLaneWidth();
  var minX = CONFIG.world.wallFrontX + 34;
  var maxX = Math.max(minX + 60, laneW - 36);
  var kingStats = getKingCombatStats();
  var duckDmg = Math.min(CONFIG.ranking.maxStatClamp, Math.max(1, cleanNum(kingStats.damage * pr.duckDropDmgMult)));
  for (var di = 0; di < count; di++) {
    if (prestigeFx.parachuteDucks.length >= pr.duckDropMaxActive) break;
    var targetX;
    if (state.enemies.length > 0 && di < state.enemies.length) {
      var pickEn = state.enemies[(di * 3) % state.enemies.length];
      targetX = clamp(pickEn.x + (Math.random() - 0.5) * 44, minX, maxX, minX + 80);
    } else {
      targetX = minX + ((di + 0.5) / count) * (maxX - minX) + (Math.random() - 0.5) * 28;
    }
    prestigeFx.parachuteDucks.push({
      x: clamp(targetX, minX, maxX, minX + 60),
      y: -14 - di * 18 - Math.random() * 14,
      vy: 42 + Math.random() * 14,
      swayPhase: Math.random() * Math.PI * 2,
      swayAmp: 12 + Math.random() * 8,
      damage: duckDmg,
      splashRadius: pr.duckDropSplashRadius
    });
  }
  addFloatText(CONFIG.world.wallFrontX + 120, 44, 'QUACK INCOMING!', '#fde047', false);
}

function updateTowerFacing(tower, slot, target) {
  if (!tower || !slot || !target || typeof target.x !== 'number') return;
  if (target.x < slot.x - 2) tower.facing = -1;
  else if (target.x > slot.x + 2) tower.facing = 1;
}

function getTowerFireY(slot, tower) {
  var baseY = (slot && typeof slot.y === 'number') ? slot.y : CONFIG.world.groundY;
  if (tower.type === 'archer') {
    return baseY - (32 + tower.level * 4);
  }
  if (tower.type === 'tar') {
    return baseY - 20;
  }
  if (tower.type === 'frost') {
    return baseY - 28;
  }
  if (tower.type === 'alchemist') {
    return baseY - 22;
  }
  if (tower.type === 'ballista') {
    return baseY - 20;
  }
  return baseY - 20;
}

function spawnAttackSongbird(startX, startY, targetX, targetY, lvl, spreadIdx, ghostColor) {
  var maxBirds = SONGBIRD_SPRITE_META.maxSwoopBirds;
  if (songbirds.length >= maxBirds) {
    var dropped = false;
    for (var si = 0; si < songbirds.length; si++) {
      if (songbirds[si].phase === 'return') {
        songbirds.splice(si, 1);
        dropped = true;
        break;
      }
    }
    if (!dropped) songbirds.shift();
  }
  var dropX = clamp(targetX + (spreadIdx || 0) * 10, CONFIG.world.wallFrontX + 8, getActiveLaneWidth() - 12, targetX);
  var dropY = clamp(targetY - 30 - Math.abs(spreadIdx || 0) * 4, 24, CONFIG.world.groundY - 26, CONFIG.world.groundY - 46);
  var arcH = 14 + Math.min(18, Math.abs(dropX - startX) * 0.08);
  songbirds.push({
    lvl: Math.min(4, Math.max(1, Math.floor(lvl || 1))),
    startX: startX,
    startY: startY,
    dropX: dropX,
    dropY: dropY,
    x: startX,
    y: startY,
    arcH: arcH,
    dir: dropX >= startX ? 1 : -1,
    phase: 'swoop',
    t: 0,
    swoopDur: 0.28,
    returnDur: 0.44,
    exitHigh: Math.abs(dropX - startX) > 220,
    ghostColor: ghostColor || null,
    seed: Math.random() * 6.28
  });
}

function fireArcherTower(slotIdx, tower, target, fanCount, speedOverflowMult) {
  var slot = CONFIG.towerSlots[slotIdx];
  var spec = getTowerLevelSpec(tower);
  if (!slot || !spec || spec.volleys <= 0) return;
  updateTowerFacing(tower, slot, target);
  var facing = tower.facing === -1 ? -1 : 1;
  tower.recoil = 1;
  if (!fanCount) tower.shotCount = (tower.shotCount || 0) + 1;
  var count = fanCount || spec.volleys;
  var towerLvl = Math.min(4, Math.max(1, tower.level || getRankVisualLevel(tower.rank || 1)));
  var ricEff = getTowerTalentEffect(tower, 'ricochet-feathers');
  var cafEff = getTowerTalentEffect(tower, 'caffeinated-archers');
  var skyEff = getTowerTalentEffect(tower, 'dive-bomber-flock');
  var plgEff = getTowerTalentEffect(tower, 'plunger-arrows');
  var taxEff = getTowerTalentEffect(tower, 'tax-collection');
  var pkoEff = getTowerTalentEffect(tower, 'synergy-songbird-chill');
  var panicEff = fanCount ? getTowerTalentEffect(tower, 'panic-volley') : null;
  var chorusEff = !fanCount ? getTowerTalentEffect(tower, 'symphony-of-feathers') : null;
  var baseY = getTowerFireY(slot, tower);
  var critChance = ((tower.hasteTimer > 0 && tower.hasteCrit) ? tower.hasteCrit : 0)
    + ((target && (target.markedTimer || 0) > 0) ? 0.25 : 0)
    + (taxEff ? 0.12 : 0);
  var isCrit = critChance > 0 && Math.random() < critChance;
  var aCritMult = (tower.hasteTimer > 0 && tower.hasteCritMult) ? tower.hasteCritMult : 1.5;
  var baseShotDmg = spec.damage * (speedOverflowMult || 1) * (cafEff ? cafEff.dmgMult : 1)
    * ((skyEff && target && (target.flying || (target.markedTimer || 0) > 0)) ? 1.30 : 1);
  var shotDmg = Math.min(CONFIG.ranking.maxStatClamp, Math.max(1, cleanNum(isCrit ? baseShotDmg * aCritMult : baseShotDmg)));
  var ricDmg = ricEff ? Math.min(CONFIG.ranking.maxStatClamp, Math.max(1, cleanNum(shotDmg * ricEff.dmgMult))) : 0;
  var birdSpawns = fanCount ? Math.min(3, count) : Math.min(2, count);
  for (var bsi = 0; bsi < birdSpawns; bsi++) {
    var bSpread = birdSpawns > 1 ? (bsi - (birdSpawns - 1) * 0.5) : 0;
    spawnAttackSongbird(slot.x + bSpread * 4, baseY - 6, target.x, target.y - target.radius, towerLvl, bSpread);
  }
  for (var i = 0; i < count; i++) {
    var startX = slot.x + ((i % 2) * 5 - 2) * facing;
    var startY = baseY;
    var spreadIdx = count > 1 ? (i - (count - 1) * 0.5) : 0;
    var dx = target.x - startX + spreadIdx * (fanCount ? 14 : 9);
    var dy = (target.y - target.radius) - startY + (fanCount ? spreadIdx * 6 : 0);
    var dist = Math.max(1, Math.hypot(dx, dy));
    var speed = skyEff ? 560 : 465;
    pushCappedProjectile({
      x: startX, y: startY,
      vx: (dx / dist) * speed, vy: (dy / dist) * speed - (skyEff ? 10 : 18) + (fanCount ? spreadIdx * 16 : spreadIdx * 6),
      gravity: skyEff ? 24 : 38,
      damage: shotDmg,
      ricochetDmg: ricDmg,
      ricochetRange: ricEff ? ricEff.range : 85,
      ricochetDmgMult: ricEff ? ricEff.dmgMult : 0.65,
      splashRadius: 0,
      color: isCrit ? '#fde047' : '#dbeafe',
      style: 'arrow',
      source: 'arrow',
      sourceSlotIdx: slotIdx,
      towerLvl: towerLvl,
      mutated50: (tower.rank || 1) >= 50,
      caffeinated: Boolean(cafEff),
      diveStrike: Boolean(skyEff),
      diveMarkDur: skyEff ? skyEff.markDur : 0,
      diveFlyerDropPx: skyEff ? skyEff.flyerDropPx : 0,
      plungerArrows: Boolean(plgEff),
      plungerArrowsDur: plgEff ? plgEff.duration : 0,
      plungerArrowsRed: plgEff ? plgEff.dmgReduction : 0,
      plungerArrowsInterrupt: plgEff ? plgEff.interruptSec : 0,
      taxGoldBonus: taxEff ? taxEff.goldBonus : 0,
      taxCritChipFrac: taxEff ? taxEff.critChipFrac : 0,
      taxMaxYoinks: taxEff ? taxEff.maxYoinksPerEnemy : 0,
      peckingOrder: Boolean(pkoEff),
      peckingTwinMult: pkoEff ? pkoEff.twinDmgMult : 0,
      peckingRefreshSec: pkoEff ? pkoEff.refreshSec : 0,
      pierceLeft: 0,
      hitIds: [],
      knockback: panicEff ? (panicEff.knockback || 22) : 0,
      armorPierce: 0,
      heavyBonus: 1,
      isCrit: isCrit,
      isSuperCrit: false,
      fromBaristaBuff: Boolean(tower.hasteTimer > 0),
      fromHappyHourBuff: Boolean(tower.hasteTimer > 0 && tower.hasteHappyHour),
      jitterySparks: Boolean(tower.hasteTimer > 0 && tower.hasteJittery),
      canRicochet: Boolean(ricEff),
      ricochetLeft: ricEff ? ricEff.bounces : 0,
      isDiamond: false,
      spin: 0,
      trail: [],
      tarSpec: null,
      life: 3.0
    });
  }
  // Dawn Chorus Conductor: every 8th attack sends a golden musical wave down the lane & shaves 0.6s off nearby towers
  if (chorusEff && (tower.shotCount % chorusEff.everyN === 0)) {
    var waveDmg = Math.min(CONFIG.ranking.maxStatClamp, Math.max(1, cleanNum(spec.damage * (speedOverflowMult || 1) * chorusEff.waveDmgMult)));
    if (combat.chorusWaves.length >= 4) combat.chorusWaves.shift();
    combat.chorusWaves.push({
      x: slot.x + 8 * facing,
      y: baseY,
      vx: 380,
      damage: waveDmg,
      hitIds: [],
      life: Math.max(1.8, (getActiveRightWorldX() - slot.x + 60) / 380)
    });
    for (var csi = 0; csi < CONFIG.towerSlots.length; csi++) {
      var otherT = state.towerSlots[csi];
      if (!otherT || csi === slotIdx) continue;
      if (Math.abs(CONFIG.towerSlots[csi].x - slot.x) <= chorusEff.shaveRange) {
        otherT.cooldown = Math.max(0, (otherT.cooldown || 0) - chorusEff.cdShaveSec);
        spawnParticles(CONFIG.towerSlots[csi].x, CONFIG.towerSlots[csi].y - 16, '#fde047', 4, 'spark', 0.6);
        pushTalentFx({
          kind: 'ring',
          style: 'shave',
          x: CONFIG.towerSlots[csi].x,
          y: CONFIG.towerSlots[csi].y - 14,
          maxR: 22,
          color: '#fde047',
          color2: '#fef08a',
          life: 0.34,
          maxLife: 0.34
        });
      }
    }
    spawnParticles(slot.x + 6 * facing, baseY - 6, '#fde047', 8, 'spark', 0.85);
    if (floatTexts.length < 22) {
      addFloatText(slot.x, baseY - 14, 'CHORUS!', '#fde047', false);
    }
  }
  sfxShoot('bolt');
}

function fireTarBrazier(slotIdx, tower, target, speedOverflowMult) {
  var slot = CONFIG.towerSlots[slotIdx];
  var spec = getTowerLevelSpec(tower);
  if (!slot || !spec || spec.radius <= 0) return;
  updateTowerFacing(tower, slot, target);
  var facing = tower.facing === -1 ? -1 : 1;
  tower.recoil = 1;
  tower.shotCount = (tower.shotCount || 0) + 1;
  var startX = slot.x;
  var startY = getTowerFireY(slot, tower);
  var laneW = getActiveLaneWidth();
  var aimX = (target && typeof target.x === 'number' && Number.isFinite(target.x)) ? (target.x - 8) : slot.x;
  var landX = clamp(aimX, CONFIG.world.wallFrontX + 20, laneW - 24, slot.x);
  var g = 320;
  var tongueEff = getTowerTalentEffect(tower, 'tongue-snatch');
  var monsoonEff = getTowerTalentEffect(tower, 'ribbit-monsoon');
  var chunkyEff = getTowerTalentEffect(tower, 'chunky-gravy');
  var fcEff = getTowerTalentEffect(tower, 'flaming-croutons');
  var bogEff = getTowerTalentEffect(tower, 'synergy-toad-barista');
  var toadSlowCap = getTarSlowCap(tower);
  var slowVal = Math.min(toadSlowCap, spec.slow);
  var radVal = Math.min(90, Math.round(spec.radius));
  var durVal = spec.duration;
  var effDps = Math.min(CONFIG.ranking.maxStatClamp, Math.max(1, cleanNum(spec.dps * (speedOverflowMult || 1))));
  var toadLvl = Math.min(4, Math.max(1, getRankVisualLevel(tower.rank || 1)));
  var toadLv1 = CONFIG.towerTypes.tar && CONFIG.towerTypes.tar.levels && CONFIG.towerTypes.tar.levels[1];
  var toadBaseDps = ((toadLv1 && typeof toadLv1.dps === 'number') ? toadLv1.dps : 4) * getRankPowerMult(Math.max(1, Math.floor(tower.rank || 1)));
  var refluxDmgSnap = fcEff ? Math.min(CONFIG.ranking.maxStatClamp, Math.max(1, cleanNum(toadBaseDps * 1.6 * fcEff.splashDmgMult))) : 0;
  spawnParticles(startX, startY - 4, isTreasuryActive('gold-moat') ? '#f5c94c' : '#84cc16', 6, 'spark', 0.65);

  // Sticky Tongue Lash: every 2nd action grabs closest non-boss squirrel to the wall & yanks it 35px back into nearest puddle
  if (tongueEff && (tower.shotCount % tongueEff.everyN === 0)) {
    var toadRange = getTowerRange(slotIdx, tower);
    var closestMob = null;
    for (var tli = 0; tli < state.enemies.length; tli++) {
      var tcand = state.enemies[tli];
      if (isBossEnemy(tcand)) continue;
      if (Math.abs(tcand.x - slot.x) > toadRange + 40) continue;
      if (!closestMob || tcand.x < closestMob.x) closestMob = tcand;
    }
    if (closestMob) {
      var kbMaxX = getKnockbackMaxX();
      var destX = closestMob.x >= kbMaxX ? closestMob.x : Math.min(kbMaxX, closestMob.x + (tongueEff.yankPx || 35));
      var bestPuddleX = null;
      var bestPuddleDist = 70;
      for (var pzi = 0; pzi < state.tarZones.length; pzi++) {
        var pz = state.tarZones[pzi];
        if (pz.x >= closestMob.x + 8 && pz.x <= kbMaxX) {
          var pd = Math.abs(pz.x - destX);
          if (pd < bestPuddleDist) { bestPuddleDist = pd; bestPuddleX = pz.x; }
        }
      }
      if (bestPuddleX !== null) destX = clamp(bestPuddleX, CONFIG.world.wallFrontX + 24, kbMaxX, destX);
      if (combat.tongueLashes.length >= 4) combat.tongueLashes.shift();
      combat.tongueLashes.push({
        x1: startX + 4 * facing, y1: startY - 2,
        x2: closestMob.x, y2: closestMob.y - closestMob.radius,
        life: 0.24, maxLife: 0.24
      });
      if (destX > closestMob.x) {
        applyEnemyKnockback(closestMob, destX - closestMob.x, { ignoreResist: true });
      }
      if (!(closestMob.stunTimer > 0) && !(closestMob.ccImmuneTimer > 0)) {
        closestMob.stunTimer = 0.25;
      }
      if (typeof devTelemetry !== 'undefined' && devTelemetry) {
        devTelemetry.onSlowTick('tar', slotIdx, 0.25, closestMob.id);
      }
      spawnParticles(closestMob.x, closestMob.y - closestMob.radius, '#f472b6', 5, 'spark', 0.7);
      if (floatTexts.length < 22) {
        addFloatText(closestMob.x, closestMob.y - closestMob.radius * 2 - 14, 'YOINK!', '#f472b6', false);
      }
    }
  }

  // Amphibian Downpour: every 4th spit splits into 3 raining acid globs
  var isMonsoon = Boolean(monsoonEff && (tower.shotCount % monsoonEff.everyN === 0));
  var globOffsets = isMonsoon ? [-38, 0, 38] : [0];
  if (isMonsoon && floatTexts.length < 22) {
    addFloatText(startX, startY - 14, 'RIBBIT!', '#bef264', false);
  }
  var minFt = startY > CONFIG.world.groundY - 12 ? 0.50 : 0.42;
  for (var gi = 0; gi < globOffsets.length; gi++) {
    var gLandX = clamp(landX + globOffsets[gi], CONFIG.world.wallFrontX + 20, laneW - 24, landX);
    var ft = clamp(Math.abs(gLandX - startX) / 260, minFt, 0.85, 0.65);
    var gRad = isMonsoon ? radVal : radVal;
    var gDur = isMonsoon ? durVal : durVal;
    var gPuddleDps = isMonsoon ? Math.min(CONFIG.ranking.maxStatClamp, Math.max(1, cleanNum(effDps * 1.30))) : effDps;
    pushCappedProjectile({
      x: startX, y: startY,
      vx: (gLandX - startX) / ft,
      vy: (CONFIG.world.groundY - startY - 0.5 * g * ft * ft) / ft,
      gravity: g,
      damage: Math.max(1, cleanNum(effDps * (isMonsoon ? 1.65 : 0.8))),
      splashRadius: gRad,
      color: isTreasuryActive('gold-moat') ? '#f5c94c' : '#84cc16',
      style: 'tar',
      source: 'tar',
      sourceSlotIdx: slotIdx,
      towerLvl: toadLvl,
      mutated50: (tower.rank || 1) >= 50,
      pierceLeft: 0,
      hitIds: [],
      knockback: 0,
      armorPierce: 0,
      heavyBonus: 1,
      isCrit: false,
      canRicochet: false,
      ricochetLeft: 0,
      isDiamond: false,
      spin: 0,
      trail: [],
      tarSpec: {
        slow: slowVal,
        slowCap: toadSlowCap,
        dps: gPuddleDps,
        radius: gRad,
        duration: gDur,
        mutated50: (tower.rank || 1) >= 50,
        chunkyGravy: Boolean(chunkyEff),
        chunkyCoatDur: chunkyEff ? (chunkyEff.coatDur || 2.8) : 0,
        flamingCroutons: Boolean(fcEff),
        burnDpsMult: fcEff ? (fcEff.burnDpsMult || 0.65) : 0,
        refluxDmg: refluxDmgSnap,
        refluxRadius: fcEff ? (fcEff.splashRadius || 48) : 48,
        refluxCd: fcEff ? (fcEff.detonateCd || 0.60) : 0.60,
        monsoonRootDur: monsoonEff ? (monsoonEff.rootDur || 0.80) : 0,
        monsoonRootImmuneCd: monsoonEff ? (monsoonEff.rootImmuneCd || 3.5) : 3.5,
        bogAcidMult: bogEff ? (bogEff.acidDurMult || 2.0) : 1
      },
      life: 2.5
    });
  }
}

function spawnClusterBomblets(x, y, parentProj) {
  var clusterCnt = parentProj.clusterBombletCount || 0;
  var extraB = parentProj.extraBomblets || 0;
  var totalCount = clusterCnt + extraB;
  if (totalCount <= 0) return;
  totalCount = Math.min(12, totalCount);
  if (Math.random() < 0.45 && floatTexts.length < 24) {
    addFloatText(x, Math.min(y, CONFIG.world.groundY - 12), Math.random() < 0.5 ? 'SPORE!' : 'POOF!', '#fb923c', false);
  }
  var dmgFrac = clusterCnt > 0 ? (parentProj.clusterDmgMult || 0.52) : 0.30;
  var splashFrac = clusterCnt > 0 ? (parentProj.clusterSplashMult || 0.55) : 0.50;
  var bDmg = Math.min(CONFIG.ranking.maxStatClamp, Math.max(1, cleanNum(parentProj.damage * dmgFrac)));
  var bSplash = Math.max(18, Math.min(64, Math.round((parentProj.splashRadius || 32) * splashFrac)));
  for (var i = 0; i < totalCount; i++) {
    var spread = totalCount === 1 ? 0 : ((i / (totalCount - 1)) * 2 - 1);
    pushCappedProjectile({
      x: x, y: Math.min(y, CONFIG.world.groundY - 6),
      vx: spread * 88 + (Math.random() - 0.5) * 18,
      vy: -118 - (1 - Math.abs(spread)) * 30,
      gravity: 340,
      damage: bDmg,
      splashRadius: bSplash,
      color: '#fb923c',
      style: 'mortar',
      source: 'mortar',
      towerLvl: Math.min(4, Math.max(1, Math.floor(parentProj.towerLvl || 1))),
      mutated50: Boolean(parentProj.mutated50),
      isBomblet: true,
      extraBomblets: 0,
      pierceLeft: 0,
      hitIds: [],
      knockback: 0,
      armorPierce: parentProj.armorPierce || 0,
      heavyBonus: parentProj.heavyBonus || 1,
      stunDur: parentProj.stunDur || 0,
      isCrit: false,
      canRicochet: false,
      ricochetLeft: 0,
      isDiamond: false,
      spin: 0,
      trail: [],
      tarSpec: null,
      life: 1.6
    });
  }
}

function fireMortarTower(slotIdx, tower, target, speedOverflowMult) {
  var slot = CONFIG.towerSlots[slotIdx];
  var typeSpec = CONFIG.towerTypes.mortar;
  var spec = getTowerLevelSpec(tower);
  if (!slot || !spec) return;
  updateTowerFacing(tower, slot, target);
  var facing = tower.facing === -1 ? -1 : 1;
  tower.recoil = 1;
  tower.shotCount = (tower.shotCount || 0) + 1;
  var startX = slot.x;
  var startY = getTowerFireY(slot, tower);
  var laneW = getActiveLaneWidth();
  var baseLandX = clamp(target.x - 4, CONFIG.world.wallFrontX + 16, laneW - 10, target.x);
  var g = 280;
  var egEff = getTowerTalentEffect(tower, 'extra-gunpowder');
  var shEff = getTowerTalentEffect(tower, 'shrapnel-shells');
  var arcEff = getTowerTalentEffect(tower, 'mortar-arc-barrage');
  var cbEff = getTowerTalentEffect(tower, 'concussive-blast');
  var chainEff = getTowerTalentEffect(tower, 'rapid-loader');
  var thmEff = getTowerTalentEffect(tower, 'synergy-mortar-frost');
  var clEff = getTowerTalentEffect(tower, 'cluster-bombard');
  var fairyEff = getTowerTalentEffect(tower, 'fairy-ring-artillery');
  var splashRad = Math.min(CONFIG.ranking.mortarSplashCap, Math.round(spec.splashRadius));
  var critChance = ((tower.hasteTimer > 0 && tower.hasteCrit) ? tower.hasteCrit : 0)
    + ((target && (target.markedTimer || 0) > 0) ? 0.25 : 0);
  var isCrit = critChance > 0 && Math.random() < critChance;
  var mCritMult = (tower.hasteTimer > 0 && tower.hasteCritMult) ? tower.hasteCritMult : 1.5;
  var rawBaseDmg = spec.damage * (speedOverflowMult || 1) * (isCrit ? mCritMult : 1);
  var shellOffsets = arcEff ? [-arcEff.spreadPx, 0, arcEff.spreadPx] : [0];
  var shellDmgMult = arcEff ? arcEff.dmgMult : 1.0;
  var shotDmg = Math.min(CONFIG.ranking.maxStatClamp, Math.max(1, cleanNum(rawBaseDmg * shellDmgMult)));
  var plantRing = Boolean(fairyEff && (tower.shotCount % fairyEff.everyN === 0));
  var sporeCloudRad = egEff ? Math.min(egEff.splashSoftCap || 95, Math.round(splashRad * egEff.cloudRadiusMult)) : 0;
  var sporeCloudDps = egEff ? Math.min(CONFIG.ranking.maxStatClamp, Math.max(1, cleanNum(spec.damage * egEff.cloudDpsMult))) : 0;
  var fairyMiniDmg = fairyEff ? Math.min(CONFIG.ranking.maxStatClamp, Math.max(1, cleanNum(spec.damage * fairyEff.miniDmgMult))) : 0;
  spawnParticles(startX + 4 * facing, startY - 4, '#cfd6df', 6, 'smoke', 0.65);
  spawnParticles(startX + 4 * facing, startY - 4, '#f97316', 5, 'spark', 0.75);
  for (var si = 0; si < shellOffsets.length; si++) {
    var landX = clamp(baseLandX + shellOffsets[si], CONFIG.world.wallFrontX + 16, laneW - 10, baseLandX);
    var ft = clamp(Math.abs(landX - startX) / 220, 0.52, 1.15, 0.80);
    var isPrimary = (si === Math.floor(shellOffsets.length / 2));
    pushCappedProjectile({
      x: startX, y: startY,
      vx: (landX - startX) / ft,
      vy: (CONFIG.world.groundY - 4 - startY - 0.5 * g * ft * ft) / ft,
      gravity: g,
      damage: shotDmg,
      critMult: mCritMult,
      truffleBaseDmg: shotDmg,
      splashRadius: splashRad,
      color: '#f59e0b',
      style: 'mortar',
      source: 'mortar',
      sourceSlotIdx: slotIdx,
      towerLvl: Math.min(4, Math.max(1, Math.floor(getRankVisualLevel(tower.rank || 1)))),
      mutated50: (tower.rank || 1) >= 50,
      isBomblet: false,
      extraBomblets: isPrimary ? (spec.extraBomblets || 0) : 0,
      clusterBombletCount: clEff ? clEff.bombletCount : 0,
      clusterDmgMult: clEff ? clEff.bombletDmgMult : 0,
      clusterSplashMult: clEff ? clEff.bombletSplashMult : 0,
      truffleBouncesLeft: shEff ? shEff.bounces : 0,
      truffleCrack: shEff ? shEff.armorCrack : 0,
      spawnSporeCloud: Boolean(egEff && isPrimary),
      sporeCloudRad: sporeCloudRad,
      sporeCloudDps: sporeCloudDps,
      sporePrimeDmg: chainEff ? Math.min(CONFIG.ranking.maxStatClamp, Math.max(1, cleanNum(shotDmg * chainEff.chainDmgMult))) : 0,
      sporePrimeRadius: chainEff ? (chainEff.chainRadius || 52) : 52,
      thermalShock: Boolean(thmEff),
      thermalShockMult: thmEff ? thmEff.bonusDmgMult : 0,
      thermalShockRad: thmEff ? thmEff.ringRadius : 58,
      thermalShockKb: thmEff ? thmEff.knockback : 14,
      thermalShockCd: thmEff ? thmEff.procCd : 0.80,
      thermalShockKbCd: thmEff ? thmEff.kbCd : 1.5,
      plantFairyRing: Boolean(plantRing && isPrimary),
      fairyRingDmg: fairyMiniDmg,
      pierceLeft: 0,
      hitIds: [],
      knockback: 0,
      armorPierce: typeSpec.armorPierce,
      heavyBonus: typeSpec.heavyBonus,
      stunDur: cbEff ? cbEff.stunDur : 0,
      bossStunDur: cbEff ? cbEff.bossStunDur : 0,
      stripBardBuff: Boolean(cbEff),
      concussiveBonk: Boolean(cbEff),
      isCrit: isCrit,
      fromBaristaBuff: Boolean(tower.hasteTimer > 0),
      fromHappyHourBuff: Boolean(tower.hasteTimer > 0 && tower.hasteHappyHour),
      jitterySparks: Boolean(tower.hasteTimer > 0 && tower.hasteJittery),
      canRicochet: false,
      ricochetLeft: 0,
      isDiamond: false,
      spin: 0,
      trail: [],
      tarSpec: null,
      life: 3.0
    });
  }
  sfxShoot('cannon');
}

function fireFrostObelisk(slotIdx, tower, target, speedOverflowMult) {
  var slot = CONFIG.towerSlots[slotIdx];
  var spec = getTowerLevelSpec(tower);
  if (!slot || !spec) return;
  updateTowerFacing(tower, slot, target);
  tower.recoil = 1;
  tower.shotCount = (tower.shotCount || 0) + 1;
  var startX = slot.x;
  var startY = getTowerFireY(slot, tower);
  var dx = target.x - startX;
  var dy = (target.y - target.radius) - startY;
  var dist = Math.max(1, Math.hypot(dx, dy));
  var speed = 410;
  var frostCritChance = ((tower.hasteTimer > 0 && tower.hasteCrit) ? tower.hasteCrit : 0)
    + ((target && (target.markedTimer || 0) > 0) ? 0.25 : 0);
  var isCrit = frostCritChance > 0 && Math.random() < frostCritChance;
  var fCritMult = (tower.hasteTimer > 0 && tower.hasteCritMult) ? tower.hasteCritMult : 1.5;
  var baseDmg = spec.damage * (speedOverflowMult || 1);
  var dmg = Math.min(CONFIG.ranking.maxStatClamp, Math.max(1, cleanNum(isCrit ? baseDmg * fCritMult : baseDmg)));
  var deepEff = getTowerTalentEffect(tower, 'deep-chill');
  var cbEff = getTowerTalentEffect(tower, 'cryo-brittle');
  var hailEff = getTowerTalentEffect(tower, 'icicle-hail');
  var fbEff = getTowerTalentEffect(tower, 'frostbite-bite');
  var ffEff = getTowerTalentEffect(tower, 'flash-freeze');
  var twEff = getTowerTalentEffect(tower, 'synergy-seal-songbird');
  var ssEff = getTowerTalentEffect(tower, 'shatter-storm');
  var sealBaseRankDmg = CONFIG.towerTypes.frost.levels[1].damage * getRankPowerMult(Math.max(1, Math.floor(tower.rank || 1))) * getPrestigeDamageMult();
  var frostbiteDpsSnap = fbEff ? Math.min(CONFIG.ranking.maxStatClamp, Math.max(1, cleanNum(sealBaseRankDmg * (fbEff.dpsMult || 0.65)))) : 0;
  var tailwindSnap = twEff ? {
    bonusMult: twEff.bonusMult || 0.35,
    sealDmg: Math.min(CONFIG.ranking.maxStatClamp, Math.max(1, cleanNum(baseDmg * (twEff.sealDmgMult || 0.65)))),
    radius: twEff.radius || 68,
    chillSlow: twEff.chillSlow || 0.28,
    chillDur: twEff.chillDur || 3.0,
    procCd: twEff.procCd || 0.40
  } : null;
  var shatterSnap = ssEff ? {
    shardCount: ssEff.shardCount || 5,
    shardDmg: Math.min(CONFIG.ranking.maxStatClamp, Math.max(1, cleanNum(sealBaseRankDmg * (ssEff.sealDmgMult || 0.55)))),
    chillSlow: ssEff.chillSlow || 0.25,
    chillDur: ssEff.chillDur || 1.0
  } : null;
  var frostSlowCap = deepEff ? deepEff.slowCap : CONFIG.ranking.frostSlowCap;
  var chillSlow = Math.min(frostSlowCap, (spec.slow || 0.22) + (deepEff ? deepEff.bonusSlow : 0));
  var chillDur = (spec.slowDur || 2.5) + (deepEff ? deepEff.bonusDur : 0);
  var freezeDur = spec.freezeDur || 0;
  var frostLvl = Math.min(4, Math.max(1, getRankVisualLevel(tower.rank || 1)));
  var fromBuff = Boolean(tower.hasteTimer > 0);
  var fromHHBuff = Boolean(tower.hasteTimer > 0 && tower.hasteHappyHour);
  var jittery = Boolean(tower.hasteTimer > 0 && tower.hasteJittery);
  spawnParticles(startX, startY - 2, '#a5f3fc', 4, 'spark', 0.45);

  // T1A (Rolling Snowboulder): ground-rolling snowball piercing up to 4 squirrels & growing visually
  if (deepEff) {
    var bDir = target.x >= startX ? 1 : -1;
    pushCappedProjectile({
      x: startX, y: CONFIG.world.groundY - 7,
      vx: bDir * 245,
      vy: 0,
      gravity: 0,
      damage: dmg,
      splashRadius: 0,
      color: '#e0f2fe',
      style: 'frost',
      source: 'frost',
      sourceSlotIdx: slotIdx,
      towerLvl: frostLvl,
      mutated50: (tower.rank || 1) >= 50,
      rollingBoulder: true,
      rollDist: 0,
      pierceLeft: Math.max(0, (deepEff.pierce || 4) - 1),
      piercedCount: 0,
      hitIds: [],
      knockback: 6,
      armorPierce: 0,
      heavyBonus: 1,
      isCrit: isCrit,
      critMult: fCritMult,
      fromBaristaBuff: fromBuff,
      fromHappyHourBuff: fromHHBuff,
      jitterySparks: jittery,
      canRicochet: false,
      ricochetLeft: 0,
      isDiamond: false,
      chillSlow: chillSlow,
      chillDur: chillDur,
      chillVuln: spec.chillVuln || 0,
      cryoBrittle: Boolean(cbEff),
      cryoBrittleMult: cbEff ? cbEff.bonusMult : 1,
      cryoBrittleCrack: cbEff ? cbEff.armorCrack : 0,
      frostbiteDps: frostbiteDpsSnap,
      frostbiteDroolMult: fbEff ? fbEff.droolRateMult : 2.0,
      frostbiteArmorPierce: fbEff ? fbEff.armorPierce : 0.50,
      flashFreeze: Boolean(ffEff),
      flashFreezeEveryN: ffEff ? ffEff.everyN : 3,
      flashFreezeDur: ffEff ? ffEff.freezeDur : 1.1,
      flashFreezeBossDur: ffEff ? ffEff.bossFreezeDur : 0.35,
      chillTailwind: tailwindSnap,
      shatterSpec: shatterSnap,
      freezeDur: freezeDur,
      acidShred: 0,
      acidDur: 0,
      acidMaxStacks: 0,
      perPierceBonus: 0,
      spin: 0,
      trail: [],
      tarSpec: null,
      life: 2.2
    });
  }

  // T1C (Sleety Hailstorm): high-arcing burst of 3 freezing icicles (55% DMG each, pops balloons & knocks flyers down)
  if (hailEff) {
    var icCount = hailEff.icicleCount || 3;
    var icDmg = Math.min(CONFIG.ranking.maxStatClamp, Math.max(1, cleanNum(dmg * (hailEff.dmgMult || 0.55))));
    if (floatTexts.length < 22 && tower.shotCount % 2 === 1) {
      addFloatText(slot.x, startY - 12, 'HAIL!', '#7dd3fc', false);
    }
    for (var ici = 0; ici < icCount; ici++) {
      var spreadOff = (ici - (icCount - 1) * 0.5) * 26;
      var tX = clamp(target.x + spreadOff, CONFIG.world.wallFrontX + 12, getActiveLaneWidth() - 10, target.x);
      var tY = target.y - target.radius;
      var gIc = 260;
      var ftIc = clamp(Math.abs(tX - startX) / 260, 0.36, 0.85, 0.55);
      pushCappedProjectile({
        x: startX, y: startY - 4,
        vx: (tX - startX) / ftIc,
        vy: (tY - (startY - 4) - 0.5 * gIc * ftIc * ftIc) / ftIc,
        gravity: gIc,
        damage: icDmg,
        splashRadius: 0,
        color: '#bae6fd',
        style: 'frost',
        source: 'frost',
        sourceSlotIdx: slotIdx,
        towerLvl: frostLvl,
        mutated50: (tower.rank || 1) >= 50,
        isIcicle: true,
        icicleHail: true,
        pierceLeft: 0,
        piercedCount: 0,
        hitIds: [],
        knockback: 0,
        armorPierce: 0,
        heavyBonus: 1,
        isCrit: isCrit,
        critMult: fCritMult,
        fromBaristaBuff: fromBuff,
        fromHappyHourBuff: fromHHBuff,
        jitterySparks: jittery,
        canRicochet: false,
        ricochetLeft: 0,
        isDiamond: false,
        chillSlow: chillSlow,
        chillDur: chillDur,
        chillVuln: spec.chillVuln || 0,
        cryoBrittle: Boolean(cbEff),
        cryoBrittleMult: cbEff ? cbEff.bonusMult : 1,
        cryoBrittleCrack: cbEff ? cbEff.armorCrack : 0,
        frostbiteDps: frostbiteDpsSnap,
        frostbiteDroolMult: fbEff ? fbEff.droolRateMult : 2.0,
        frostbiteArmorPierce: fbEff ? fbEff.armorPierce : 0.50,
        flashFreeze: Boolean(ffEff),
        flashFreezeEveryN: ffEff ? ffEff.everyN : 3,
        flashFreezeDur: ffEff ? ffEff.freezeDur : 1.1,
        flashFreezeBossDur: ffEff ? ffEff.bossFreezeDur : 0.35,
        chillTailwind: tailwindSnap,
        shatterSpec: shatterSnap,
        freezeDur: freezeDur,
        acidShred: 0,
        acidDur: 0,
        acidMaxStacks: 0,
        perPierceBonus: 0,
        spin: 0,
        trail: [],
        tarSpec: null,
        life: 1.8
      });
    }
  }

  // Standard snowball when neither Rolling Snowboulder nor Sleety Hailstorm replaces it
  if (!deepEff && !hailEff) {
    pushCappedProjectile({
      x: startX, y: startY,
      vx: (dx / dist) * speed,
      vy: (dy / dist) * speed,
      gravity: 24,
      damage: dmg,
      splashRadius: spec.chillAuraRadius ? Math.min(36, spec.chillAuraRadius * 0.5) : 0,
      color: freezeDur ? '#e0f2fe' : '#67e8f9',
      style: 'frost',
      source: 'frost',
      sourceSlotIdx: slotIdx,
      towerLvl: frostLvl,
      mutated50: (tower.rank || 1) >= 50,
      pierceLeft: 0,
      piercedCount: 0,
      hitIds: [],
      knockback: 0,
      armorPierce: 0,
      heavyBonus: 1,
      isCrit: isCrit,
      critMult: fCritMult,
      fromBaristaBuff: fromBuff,
      fromHappyHourBuff: fromHHBuff,
      jitterySparks: jittery,
      canRicochet: false,
      ricochetLeft: 0,
      isDiamond: false,
      chillSlow: chillSlow,
      chillDur: chillDur,
      chillVuln: spec.chillVuln || 0,
      cryoBrittle: Boolean(cbEff),
      cryoBrittleMult: cbEff ? cbEff.bonusMult : 1,
      cryoBrittleCrack: cbEff ? cbEff.armorCrack : 0,
      frostbiteDps: frostbiteDpsSnap,
      frostbiteDroolMult: fbEff ? fbEff.droolRateMult : 2.0,
      frostbiteArmorPierce: fbEff ? fbEff.armorPierce : 0.50,
      flashFreeze: Boolean(ffEff),
      flashFreezeEveryN: ffEff ? ffEff.everyN : 3,
      flashFreezeDur: ffEff ? ffEff.freezeDur : 1.1,
      flashFreezeBossDur: ffEff ? ffEff.bossFreezeDur : 0.35,
      chillTailwind: tailwindSnap,
      shatterSpec: shatterSnap,
      freezeDur: freezeDur,
      acidShred: 0,
      acidDur: 0,
      acidMaxStacks: 0,
      perPierceBonus: 0,
      spin: 0,
      trail: [],
      tarSpec: null,
      life: 2.2
    });
  }
  sfxShoot('bolt');
}

function fireAlchemistLab(slotIdx, tower, target, speedOverflowMult) {
  var slot = CONFIG.towerSlots[slotIdx];
  var spec = getTowerLevelSpec(tower);
  if (!slot || !spec) return;
  tower.recoil = 1;
  tower.shotCount = (tower.shotCount || 0) + 1;
  var corkEff = getTowerTalentEffect(tower, 'double-corked');
  var courageEff = getTowerTalentEffect(tower, 'liquid-courage');
  var corrEff = getTowerTalentEffect(tower, 'corrosive-mix');
  var icedEff = getTowerTalentEffect(tower, 'iced-coffee-tonic');
  var splashEff = getTowerTalentEffect(tower, 'splash-brew');
  var cortadoEff = getTowerTalentEffect(tower, 'synergy-barista-king');
  var kegEff = getTowerTalentEffect(tower, 'philosophers-keg');
  var hhOwnEff = getTowerTalentEffect(tower, 'espresso-overdrive');
  var isKegProc = Boolean(kegEff && (tower.shotCount % kegEff.everyN === 0));
  var durBonus = corkEff ? corkEff.bonusDur : 0;

  // T2C (Royal Cortado Delivery): every 3rd Barista brew tosses a steaming espresso cup to The King's balcony
  if (cortadoEff && (tower.shotCount % (cortadoEff.everyN || 3) === 0)) {
    combat.kingCortadoTimer = Math.max(combat.kingCortadoTimer || 0, cortadoEff.kingDur || 4.0);
    combat.kingCortadoCrit = true;
    pushTalentFx({
      kind: 'arc',
      item: 'cortado',
      x1: slot.x,
      y1: getTowerFireY(slot, tower),
      x2: CONFIG.world.kingX + 12,
      y2: CONFIG.world.kingY - 12,
      arcH: 42,
      color: '#fde047',
      life: 0.42,
      maxLife: 0.42
    });
    spawnParticles(CONFIG.world.kingX + 6, CONFIG.world.kingY - 26, '#fde047', 8, 'spark', 0.85);
    spawnParticles(CONFIG.world.kingX + 4, CONFIG.world.kingY - 24, '#d97706', 5, 'smoke', 0.7);
    addFloatText(CONFIG.world.kingX + 6, CONFIG.world.kingY - 46, 'CAFFEINATED!', '#fde047', false);
  }

  // Apply Haste Elixir buff to nearest tower(s) — also allow light side-shot haste on Path A when T2 buff talents are learned
  var hasSideShotHaste = !(spec.hasteBonus && spec.hasteBonus > 0) && !isKegProc && (courageEff || splashEff) && (tower.shotCount % 2 === 0);
  var hasteVal = (spec.hasteBonus && spec.hasteBonus > 0) ? spec.hasteBonus : (isKegProc ? kegEff.fallbackHaste : (hasSideShotHaste ? 0.14 : 0));
  var hasteDur = (spec.hasteBonus && spec.hasteBonus > 0) ? (spec.hasteDur || 3.0) : (isKegProc && kegEff ? kegEff.fallbackHasteDur : 3.0);
  if (hasteVal > 0) {
    var cappedHaste = Math.min(CONFIG.ranking.alchemistHasteCap, hasteVal);
    var finalHasteDur = Math.min(18.0, hasteDur + durBonus);
    var candidates = [];
    for (var i = 0; i < CONFIG.towerSlots.length; i++) {
      if (i === slotIdx || !state.towerSlots[i]) continue;
      candidates.push({ idx: i, dist: Math.hypot(CONFIG.towerSlots[i].x - slot.x, CONFIG.towerSlots[i].y - slot.y) });
    }
    candidates.sort(function (a, b) { return a.dist - b.dist; });
    var maxTargets = splashEff ? splashEff.buffTargets : 1;
    for (var ci = 0; ci < Math.min(maxTargets, candidates.length); ci++) {
      var adjIdx = candidates[ci].idx;
      var adj = state.towerSlots[adjIdx];
      var adjSlot = CONFIG.towerSlots[adjIdx];
      adj.hasteTimer = Math.max(adj.hasteTimer || 0, finalHasteDur);
      adj.hasteBonus = Math.max(adj.hasteBonus || 0, cappedHaste);
      if (typeof devTelemetry !== 'undefined' && devTelemetry) {
        devTelemetry.onTowerBuffApplied(adjIdx, slotIdx);
      }
      if (hhOwnEff) {
        adj.hasteHappyHour = true;
      }
      if (courageEff) {
        adj.hasteCrit = Math.max(adj.hasteCrit || 0, courageEff.critBonus);
        adj.hasteCritMult = Math.max(adj.hasteCritMult || 1.5, courageEff.critMult || 1.8);
        adj.hasteJittery = true;
      }
      spawnParticles(adjSlot.x, adjSlot.y - 18, '#86efac', 7, 'spark', 0.65);
      spawnParticles(adjSlot.x, adjSlot.y - 22, '#fde047', 4, 'spark', 0.55);
      if (splashEff) {
        pushTalentFx({
          kind: 'arc',
          item: 'mug',
          x1: slot.x,
          y1: getTowerFireY(slot, tower),
          x2: adjSlot.x,
          y2: adjSlot.y - 16,
          arcH: 26,
          color: '#fef3c7',
          life: 0.36,
          maxLife: 0.36
        });
      }
      if (floatTexts.length < 22) {
        var hastePop = isKegProc ? 'DOUBLE TAP!' : (splashEff ? 'REFILL!' : 'ESPRESSO!');
        addFloatText(adjSlot.x, adjSlot.y - 26, hastePop, isKegProc ? '#fde047' : '#86efac', false);
      }
      // Swamp Espresso Bog: when Barista buffs a Toad, Toad immediately belches a free puddle onto the densest cluster!
      if (adj.type === 'tar' && !(adj.belchCd > 0) && state.enemies.length > 0 && hasTowerTalent(adj, 'synergy-toad-barista')) {
        var bogEff = getTowerTalentEffect(adj, 'synergy-toad-barista');
        var adjChunky = getTowerTalentEffect(adj, 'chunky-gravy');
        var adjFc = getTowerTalentEffect(adj, 'flaming-croutons');
        var adjMonsoon = getTowerTalentEffect(adj, 'ribbit-monsoon');
        var adjSlowCap = getTarSlowCap(adj);
        var adjLv1 = CONFIG.towerTypes.tar && CONFIG.towerTypes.tar.levels && CONFIG.towerTypes.tar.levels[1];
        var adjBaseDps = ((adjLv1 && typeof adjLv1.dps === 'number') ? adjLv1.dps : 4) * getRankPowerMult(Math.max(1, Math.floor(adj.rank || 1)));
        var adjRefluxDmg = adjFc ? Math.min(CONFIG.ranking.maxStatClamp, Math.max(1, cleanNum(adjBaseDps * 1.6 * adjFc.splashDmgMult))) : 0;
        adj.belchCd = bogEff ? bogEff.belchCd : 1.5;
        var bestClusterX = state.enemies[0].x;
        var bestClusterCnt = 0;
        for (var bci = 0; bci < state.enemies.length; bci++) {
          var cx = state.enemies[bci].x;
          var cnt = 0;
          for (var bcj = 0; bcj < state.enemies.length; bcj++) {
            if (Math.abs(state.enemies[bcj].x - cx) <= 46) cnt++;
          }
          if (cnt > bestClusterCnt) { bestClusterCnt = cnt; bestClusterX = cx; }
        }
        var toadSpec = getTowerLevelSpec(adj);
        var bogRad = Math.min(90, Math.round((toadSpec && toadSpec.radius) || 40));
        var bogDur = (toadSpec && toadSpec.duration) || 4.4;
        var bogX = clamp(bestClusterX, CONFIG.world.wallFrontX + 20, getActiveLaneWidth() - 24, bestClusterX);
        pushCappedTarZone({
          x: bogX,
          radius: bogRad,
          slow: Math.min(adjSlowCap, (toadSpec && toadSpec.slow) || 0.34),
          slowCap: adjSlowCap,
          dps: (toadSpec && toadSpec.dps) || 10,
          remaining: bogDur,
          mutated50: (adj.rank || 1) >= 50,
          chunkyGravy: Boolean(adjChunky),
          chunkyCoatDur: adjChunky ? (adjChunky.coatDur || 2.8) : 0,
          flamingCroutons: Boolean(adjFc),
          burnDpsMult: adjFc ? (adjFc.burnDpsMult || 0.65) : 0,
          refluxDmg: adjRefluxDmg,
          refluxRadius: adjFc ? (adjFc.splashRadius || 48) : 48,
          refluxCd: adjFc ? (adjFc.detonateCd || 0.60) : 0.60,
          monsoonRootDur: adjMonsoon ? (adjMonsoon.rootDur || 0.80) : 0,
          monsoonRootImmuneCd: adjMonsoon ? (adjMonsoon.rootImmuneCd || 3.5) : 3.5,
          bogAcidMult: bogEff ? (bogEff.acidDurMult || 2.0) : 2.0
        });
        spawnParticles(bogX, CONFIG.world.groundY - 4, '#84cc16', 10, 'spark', 0.85);
        pushTalentFx({
          kind: 'burpCloud',
          x: bogX,
          y: CONFIG.world.groundY - 12,
          r: 24,
          life: 0.55,
          maxLife: 0.55
        });
        if (floatTexts.length < 22) {
          addFloatText(bogX, CONFIG.world.groundY - 26, 'BURP!', '#bef264', false);
        }
      }
    }
  }

  // Toss Acid Roast Flask at enemy if target exists (or fallback target on Bottomless Cold-Brew Keg proc)
  var flaskTarget = target;
  if (!flaskTarget && isKegProc && state.enemies.length > 0) {
    flaskTarget = state.enemies[0];
  }
  if (flaskTarget) {
    updateTowerFacing(tower, slot, flaskTarget);
    var startX = slot.x;
    var startY = getTowerFireY(slot, tower);
    var landX = clamp(flaskTarget.x - 4, CONFIG.world.wallFrontX + 16, getActiveLaneWidth() - 10, flaskTarget.x);
    var g = 260;
    var ft = clamp(Math.abs(landX - startX) / 240, 0.35, 0.80, 0.55);
    var alcCritChance = ((tower.hasteTimer > 0 && tower.hasteCrit) ? tower.hasteCrit : 0)
      + ((flaskTarget && (flaskTarget.markedTimer || 0) > 0) ? 0.25 : 0);
    var isCrit = alcCritChance > 0 && Math.random() < alcCritChance;
    var aCritMult = (tower.hasteTimer > 0 && tower.hasteCritMult) ? tower.hasteCritMult : 1.5;
    var baseDmg = Math.max(4, (spec.damage || 8) * (speedOverflowMult || 1) * (corrEff ? (corrEff.dmgMult || 1.25) : 1));
    var dmg = Math.min(CONFIG.ranking.maxStatClamp, Math.max(1, cleanNum(isCrit ? baseDmg * aCritMult : baseDmg)));
    var acidMaxStacks = spec.acidMaxStacks || ((spec.acidShred || corrEff || icedEff || isKegProc) ? 3 : 0);
    var rawAcidShred = (spec.acidShred || (isKegProc && kegEff ? kegEff.fallbackAcidShred : 0.12)) + (corrEff ? (corrEff.bonusShred / Math.max(1, acidMaxStacks)) : 0);
    var acidShred = acidMaxStacks > 0 ? Math.min(CONFIG.ranking.alchemistShredCap / acidMaxStacks, rawAcidShred) : 0;
    var splashRad = Math.max(spec.splashRadius || 0, corrEff ? (corrEff.splashRadius || 52) : (isKegProc ? 36 : 0));
    spawnParticles(startX, startY - 2, icedEff ? '#7dd3fc' : '#4ade80', 4, 'spark', 0.5);
    pushCappedProjectile({
      x: startX, y: startY,
      vx: (landX - startX) / ft,
      vy: (flaskTarget.y - flaskTarget.radius - startY - 0.5 * g * ft * ft) / ft,
      gravity: g,
      damage: dmg,
      splashRadius: splashRad,
      maxSplashTargets: 0,
      color: icedEff ? '#7dd3fc' : '#4ade80',
      style: 'acid',
      source: 'alchemist',
      sourceSlotIdx: slotIdx,
      towerLvl: Math.min(4, Math.max(1, getRankVisualLevel(tower.rank || 1))),
      mutated50: (tower.rank || 1) >= 50,
      coffeePuddle: Boolean(corkEff),
      corrosiveSplash: Boolean(corrEff),
      icedCoffee: Boolean(icedEff),
      stripBardBuff: Boolean(corrEff),
      stripShieldBuff: Boolean(corrEff),
      pierceLeft: 0,
      piercedCount: 0,
      hitIds: [],
      knockback: 0,
      armorPierce: 0,
      heavyBonus: 1,
      isCrit: isCrit,
      critMult: aCritMult,
      fromBaristaBuff: Boolean(tower.hasteTimer > 0),
      fromHappyHourBuff: Boolean(hhOwnEff || (tower.hasteTimer > 0 && tower.hasteHappyHour)),
      jitterySparks: Boolean(tower.hasteTimer > 0 && tower.hasteJittery),
      canRicochet: false,
      ricochetLeft: 0,
      isDiamond: false,
      chillSlow: icedEff ? icedEff.chillSlow : 0,
      chillDur: icedEff ? icedEff.chillDur : 0,
      chillVuln: 0,
      freezeDur: 0,
      acidShred: acidShred,
      acidDur: (spec.acidDur || 4.0) + durBonus,
      acidMaxStacks: acidMaxStacks,
      perPierceBonus: 0,
      spin: 0,
      trail: [],
      tarSpec: null,
      life: 2.0
    });
    sfxShoot('pebble');
  }
}

function fireBallistaTurret(slotIdx, tower, target, speedOverflowMult) {
  var slot = CONFIG.towerSlots[slotIdx];
  var spec = getTowerLevelSpec(tower);
  if (!slot || !spec) return;
  updateTowerFacing(tower, slot, target);
  var facing = tower.facing === -1 ? -1 : 1;
  tower.recoil = 1;
  tower.shotCount = (tower.shotCount || 0) + 1;
  var startX = slot.x;
  var startY = getTowerFireY(slot, tower);
  var dx = target.x - startX;
  var dy = (target.y - target.radius) - startY;
  var dist = Math.max(1, Math.hypot(dx, dy));
  var skEff = getTowerTalentEffect(tower, 'siege-skewer');
  var fanEff = getTowerTalentEffect(tower, 'quick-crank');
  var btEff = getTowerTalentEffect(tower, 'barbed-tips');
  var tetherEff = getTowerTalentEffect(tower, 'harpooning-tether');
  var hbEff = getTowerTalentEffect(tower, 'heavy-bolts');
  var momEff = getTowerTalentEffect(tower, 'piercing-momentum');
  var scopeEff = getTowerTalentEffect(tower, 'synergy-marksman-debuff');
  var execEff = getTowerTalentEffect(tower, 'quill-storm-execute');
  var ballistaLvl = Math.min(4, Math.max(1, getRankVisualLevel(tower.rank || 1)));
  var executeSnap = execEff ? {
    hpThreshold: execEff.hpThreshold || 0.20,
    bossThreshold: execEff.bossThreshold || 0.10,
    miniCount: execEff.miniCount || 6,
    miniDmgMult: execEff.miniDmgMult || 0.60,
    towerLvl: ballistaLvl
  } : null;
  var isRail = Boolean(skEff && (tower.shotCount % skEff.everyN === 0));
  var speed = isRail ? skEff.speed : 560;
  var critChance = (spec.critChance || 0)
    + ((tower.hasteTimer > 0 && tower.hasteCrit) ? tower.hasteCrit : 0)
    + ((target && (target.markedTimer || 0) > 0) ? 0.25 : 0);
  var isCrit = critChance > 0 && Math.random() < critChance;
  var critMult = Math.max(spec.critMult || 1.8, (tower.hasteTimer > 0 && tower.hasteCritMult) ? tower.hasteCritMult : 1.8);
  var rawPierce = Math.max(1, spec.pierce || 3) + (hbEff ? hbEff.bonusPierce : 0);
  var pierceCount = Math.min(CONFIG.ranking.ballistaPierceCap, rawPierce);
  var extraPierceBonus = rawPierce > pierceCount ? (1 + (rawPierce - pierceCount) * CONFIG.ranking.ballistaExcessPierceDmg) : 1;
  if (isRail) pierceCount = Math.max(pierceCount, skEff.pierce);
  var shotBaseDmg = spec.damage * (speedOverflowMult || 1) * extraPierceBonus;
  if (isRail) shotBaseDmg *= skEff.dmgMult;
  if (fanEff && !isRail) shotBaseDmg *= (fanEff.dmgMult || 0.55);
  var dmg = Math.min(CONFIG.ranking.maxStatClamp, Math.max(1, cleanNum(isCrit ? shotBaseDmg * critMult : shotBaseDmg)));
  var bleedDps = btEff ? Math.min(CONFIG.ranking.maxStatClamp, Math.max(1, cleanNum(shotBaseDmg * (btEff.bleedDpsFrac || 0.45)))) : 0;
  var knockback = (spec.knockback || 0) + (hbEff ? hbEff.bonusKnockback : 0);
  var fromBuff = Boolean(tower.hasteTimer > 0);
  var fromHHBuff = Boolean(tower.hasteTimer > 0 && tower.hasteHappyHour);
  var jittery = Boolean(tower.hasteTimer > 0 && tower.hasteJittery);

  if (isRail) {
    spawnParticles(startX + 4 * facing, startY, '#f5c94c', 10, 'spark', 0.8);
    pushTalentFx({
      kind: 'line',
      kind2: 'rail',
      x1: startX,
      y1: startY,
      x2: getActiveLaneWidth() + 12,
      y2: startY,
      color: '#f5c94c',
      color2: '#fef9c3',
      life: 0.34,
      maxLife: 0.34
    });
    if (floatTexts.length < 22) {
      addFloatText(slot.x, startY - 12, 'RAIL-QUILL!', '#fde047', false);
    }
  } else if (fanEff && floatTexts.length < 22 && tower.shotCount % 2 === 1) {
    addFloatText(slot.x, startY - 12, 'FAN!', '#cbd5e1', false);
  }

  var fanOffsets = (fanEff && !isRail) ? [-0.09, 0, 0.09] : [0];
  var baseAng = Math.atan2(dy, dx);
  for (var fqi = 0; fqi < fanOffsets.length; fqi++) {
    var qAng = baseAng + fanOffsets[fqi];
    pushCappedProjectile({
      x: startX, y: startY,
      vx: Math.cos(qAng) * speed,
      vy: Math.sin(qAng) * speed,
      gravity: 0,
      damage: dmg,
      splashRadius: 0,
      color: isRail ? '#f5c94c' : (tower.branch === 'b' ? '#fde047' : '#cbd5e1'),
      style: 'bolt',
      source: 'ballista',
      sourceSlotIdx: slotIdx,
      towerLvl: Math.min(4, Math.max(1, getRankVisualLevel(tower.rank || 1))),
      mutated50: (tower.rank || 1) >= 50,
      isRailQuill: isRail,
      isHeavyBolt: Boolean(hbEff),
      originX: startX,
      originY: startY,
      pierceLeft: Math.max(0, pierceCount - 1),
      piercedCount: 0,
      hitIds: [],
      knockback: knockback,
      armorPierce: 0,
      heavyBonus: (spec.heavyBonus || 1) * (hbEff ? 1.25 : 1),
      isCrit: isCrit,
      critMult: critMult,
      fromBaristaBuff: fromBuff,
      fromHappyHourBuff: fromHHBuff,
      jitterySparks: jittery,
      spottersScope: Boolean(scopeEff),
      scopeMinEffects: scopeEff ? (scopeEff.minEffects || 2) : 2,
      scopeArmorPierce: scopeEff ? (scopeEff.armorPierce || 0.60) : 0,
      executeSpec: executeSnap,
      bleedDps: bleedDps,
      bleedDur: btEff ? (btEff.bleedDur || 3.0) : 0,
      hasTether: Boolean(tetherEff),
      tetherFirstId: null,
      reboundLeft: hbEff ? 1 : 0,
      canRicochet: false,
      ricochetLeft: 0,
      isDiamond: false,
      chillSlow: 0,
      chillDur: 0,
      chillVuln: 0,
      freezeDur: 0,
      acidShred: 0,
      acidDur: 0,
      acidMaxStacks: 0,
      perPierceBonus: momEff ? momEff.perPierceBonus : 0,
      spin: 0,
      trail: [],
      tarSpec: null,
      life: 2.2
    });
  }
  sfxShoot('bolt');
}

function triggerBoilingOil(tower, oEffOverride) {
  var oSpec = TALENT_BY_ID['boiling-oil-surplus'];
  var owner = tower;
  if (!owner) {
    var bestOwner = findBestTowerWithTalent('boiling-oil-surplus');
    owner = bestOwner ? bestOwner.tower : null;
  }
  var oEff = oEffOverride || (owner ? getTowerTalentEffect(owner, 'boiling-oil-surplus') : null);
  if (!owner || !oEff) return;
  owner.boilingOilCd = oEff.cooldown;
  combat.boilingOilFx = 0.65;
  var ownerRank = Math.max(1, Math.floor(owner.rank || 1));
  var ownerLvl = Math.min(4, Math.max(1, owner.level || getRankVisualLevel(ownerRank)));
  var tarMult = getRankPowerMult(ownerRank);
  var baseOilDmg = (oSpec.baseDmg + state.wallLevel * oSpec.perWallLevel + ownerLvl * oSpec.perTarLevel) * tarMult * oEff.dmgMult;
  var wallHpBonus = Math.min(getWallSpec().maxHp * (oEff.wallHpFrac || 0.06), baseOilDmg * 2.0);
  var oilDmg = Math.min(CONFIG.ranking.maxStatClamp, cleanNum(baseOilDmg + wallHpBonus));
  spawnParticles(CONFIG.world.wallFrontX + 28, CONFIG.world.groundY - 12, '#84cc16', 14, 'spark', 1.0);
  spawnParticles(CONFIG.world.wallFrontX + 24, CONFIG.world.groundY - 6, '#bef264', 10, 'smoke', 0.75);
  addFloatText(CONFIG.world.wallFrontX + 34, CONFIG.world.groundY - 44, 'SPLAT!', '#bef264', false);
  addShake(2.6);
  sfxShoot('cannon');
  for (var i = state.enemies.length - 1; i >= 0; i--) {
    if (i >= state.enemies.length) i = state.enemies.length - 1;
    if (i < 0) break;
    var en = state.enemies[i];
    if (!en || en.hp <= 0) continue;
    if (en.x <= CONFIG.world.wallFrontX + oEff.triggerDist + 10) {
      if (damageEnemy(en, oilDmg, '#bef264', 'tar', 'oil', { knockback: oEff.knockback })) {
        removeEnemy(en);
      }
    }
  }
}

function triggerHypeman() {
  var hSpec = TREASURY_BY_ID['hired-hypeman'];
  combat.hypemanCd = hSpec ? (hSpec.cooldown || 18.0) : 18.0;
  combat.hypemanNoteTimer = hSpec ? (hSpec.duration || 5.0) : 5.0;
  var hPos = (typeof getHypemanWorldPos === 'function')
    ? getHypemanWorldPos()
    : { x: CONFIG.world.keepX + CONFIG.world.keepW + 58, y: CONFIG.world.groundY - 26 };
  if (floatTexts.length < 22) {
    addFloatText(hPos.x + 12, hPos.y - 42, 'TOOT!', '#f5c94c', false);
  }
  spawnParticles(hPos.x + 14, hPos.y - 30, '#f5c94c', 5, 'spark', 0.55);
}

function completeWave() {
  state.waveInProgress = false;
  enemyProjectiles = [];
  songbirds = [];
  clearWaveFx();
  var cleared = state.wave;
  var bonus = Math.min(CONFIG.ranking.maxStatClamp, Math.max(1, cleanNum((state.waveEnemyGold || 15) * CONFIG.economy.waveBonusRatio * getPrestigeGoldMult())));
  var hitW100Clear = cleared === CONFIG.campaignWaves && !state.farmingMode;
  var hitCampaignVictory = hitW100Clear && !state.campaignCleared;
  if (hitCampaignVictory) {
    state.campaignCleared = true;
    state.endlessMode = true;
    state.victoryBanner = true;
    bonus += CONFIG.campaignBonusGold;
  } else if (hitW100Clear) {
    state.endlessMode = true;
  }
  state.gold = Math.min(CONFIG.ranking.maxStatClamp, state.gold + bonus);
  if (typeof devTelemetry !== 'undefined' && devTelemetry) {
    devTelemetry.onGoldEarned(bonus);
  }
  if (devBenchmarkActive) {
    if (typeof devTelemetry !== 'undefined' && devTelemetry) {
      devTelemetry.onWaveEnd('clear');
    }
    return;
  }
  addFloatText(CONFIG.world.kingX, CONFIG.world.kingY - 48, 'Wave +' + formatGold(bonus), '#f5c94c', true);
  anim.waveClearTimer = 2.0;
  var preserveBossBanner = !hitW100Clear && anim.bannerIsBoss && anim.bossBannerWave === cleared && anim.bannerTimer > 0.2;
  if (!preserveBossBanner) {
    anim.bannerIsBoss = false;
    anim.bossBannerWave = 0;
    anim.bannerText = hitCampaignVictory
      ? 'CAMPAIGN CLEARED!'
      : 'WAVE ' + cleared + ' COMPLETE!';
    anim.bannerSub = hitCampaignVictory
      ? 'Endless Mode (W' + (CONFIG.campaignWaves + 1) + '+) \u00b7 +' + formatGold(bonus) + ' Bonus'
      : '+' + formatGold(bonus) + ' Bonus';
    anim.bannerTimer = hitCampaignVictory ? 3.5 : 2.3;
  }
  anim.bounce = 1;
  sfxCoin();

  var fwColors = ['#f5c94c', '#58a6ff', '#3fb950', '#f59e0b', '#c49dff'];
  var fwCount = hitW100Clear ? 6 : 3;
  for (var fw = 0; fw < fwCount; fw++) {
    spawnParticles(220 + fw * 68, 56 + (fw % 2) * 24, fwColors[fw % fwColors.length], 14, 'firework', 1.0);
  }

  if (typeof devTelemetry !== 'undefined' && devTelemetry) {
    devTelemetry.onWaveEnd('clear');
  }
  state.wallHp = getWallSpec().maxHp;
  lastLowHpWarned = false;
  if (state.farmingMode) {
    // Stay on the safe farming wave while Auto-next runs
    state.waveArchetype = getWaveArchetype(state.wave).id;
  } else {
    state.wave += 1;
    if (state.wave > state.bestWave) state.bestWave = state.wave;
    syncPrestigeBestWave();
    if (state.wave > CONFIG.campaignWaves) state.endlessMode = true;
  }

  if (hitCampaignVictory) {
    say('All ' + CONFIG.campaignWaves + ' waves defeated! Endless Mode unlocked — keep the gold rolling!', { sticky: false });
  } else if (!preserveBossBanner) {
    sayTrigger('waveClear', { sticky: !state.autoNextWave });
  }
  maybeAnnouncePrestigeReady();

  if (hitW100Clear) {
    if (!state.autoNextWave) state.userPaused = true;
    openVictoryCelebration({
      preview: false,
      bonusGold: bonus,
      pendingNextWave: Boolean(state.autoNextWave)
    });
  } else if (!state.autoNextWave) {
    state.userPaused = true;
  } else {
    beginWave();
  }
  if (state.equippedKingWeapon === 'butter-knife' && isKingWeaponAugmented('butter-knife')) {
    var bkpStats = ensureStats();
    if (cleared > (bkpStats.butterKnifePuristWave || 0)) {
      bkpStats.butterKnifePuristWave = cleared;
    }
  }
  checkTrophies();
  saveState();
  syncUI();
}

var _frozenEnemyXs = [];
var _frozenEnemyIds = [];

function fireEnemyRangedShot(mob, mobSpec, shotDmg, styleOverride) {
  var pStyle = styleOverride || mob.projStyle || 'acorn';
  var startX = mob.x - 10;
  var startY = mob.y - mob.radius * 1.2;
  var targetX = CONFIG.world.wallFrontX + 2;
  var targetY = CONFIG.world.groundY - (pStyle === 'seed' ? 20 + Math.random() * 14 : (pStyle === 'ember' ? 22 : 26));
  var gProj = pStyle === 'seed' ? 110 : (pStyle === 'ember' ? 75 : (pStyle === 'fine' ? 140 : (pStyle === 'hex-acorn' ? 150 : 240)));
  var ftProj = pStyle === 'seed' ? 0.52 : (pStyle === 'ember' ? 0.48 : (pStyle === 'bread' ? 0.65 : (pStyle === 'hex-acorn' ? 0.68 : 0.78)));
  if (enemyProjectiles.length >= 60) enemyProjectiles.shift();
  enemyProjectiles.push({
    x: startX,
    y: startY,
    vx: (targetX - startX) / ftProj,
    vy: (targetY - startY - 0.5 * gProj * ftProj * ftProj) / ftProj,
    gravity: gProj,
    damage: shotDmg,
    spin: 0,
    life: 2.0,
    style: pStyle,
    silenceDur: mobSpec.silenceDur || 0
  });
  var pCol = pStyle === 'divine-acorn' ? '#fde047' : (pStyle === 'ember' ? '#f97316' : (pStyle === 'hex-acorn' ? '#c084fc' : (pStyle === 'fine' ? '#f87171' : '#d2a679')));
  var pKind = (pStyle === 'divine-acorn' || pStyle === 'ember' || pStyle === 'hex-acorn') ? 'spark' : 'dust';
  spawnParticles(startX, startY, pCol, pStyle === 'ember' ? 7 : 4, pKind, 0.65);
  if (mob.type === 'squirrelzilla' && pStyle === 'ember' && floatTexts.length < 22) {
    addFloatText(mob.x - 10, mob.y - mob.radius * 2 - 14, 'SKREEEONK!', '#86efac', false);
  }
  sfxShoot(pStyle === 'seed' || pStyle === 'bread' ? 'arrow' : 'boulder');
}

function drainComboBursts() {
  while (prestigeFx.comboBursts.length > 0) {
    var cb = prestigeFx.comboBursts.shift();
    var cbHitCount = 0;
    for (var cbi = state.enemies.length - 1; cbi >= 0; cbi--) {
      if (cbi >= state.enemies.length) cbi = state.enemies.length - 1;
      if (cbi < 0) break;
      var cben = state.enemies[cbi];
      if (!cben || cben.hp <= 0) continue;
      if (Math.abs(cben.x - cb.x) <= cb.radius) {
        if (cb.debuffedOnly && !((cben.chillTimer || 0) > 0 || (cben.freezeTimer || 0) > 0 || cben.inTar)) continue;
        if (cb.maxTargets && cbHitCount >= cb.maxTargets) break;
        cbHitCount++;
        if (cb.debuffedOnly) {
          spawnParticles(cben.x, cben.y - cben.radius, '#e0f2fe', 4, 'smoke', 0.75);
          spawnParticles(cben.x, cben.y - cben.radius, '#fb923c', 4, 'spark', 0.75);
        }
        if (damageEnemy(cben, cb.dmg, cb.color || '#a5f3fc', 'combo', 'combo', {
          isCombo: true,
          isSuctionPop: Boolean(cb.isSuctionPop),
          isIglooNova: Boolean(cb.isIglooNova),
          chillSlow: cb.chillSlow || 0,
          chillDur: cb.chillDur || 0,
          knockback: cb.knockback || 0
        })) {
          removeEnemy(cben);
        }
      }
    }
  }
}

function stepSim(dt) {
  if (typeof devTelemetry !== 'undefined' && devTelemetry) {
    devTelemetry.onSimTick(dt);
  }
  var laneW = getActiveLaneWidth();
  anim.time += dt;
  if (anim.bounce > 0) anim.bounce = Math.max(0, anim.bounce - dt * 2.8);
  if (anim.hitFlash > 0) anim.hitFlash = Math.max(0, anim.hitFlash - dt * 3.2);
  if (anim.cringe > 0) anim.cringe = Math.max(0, anim.cringe - dt * 2.2);
  if (anim.waveClearTimer > 0) anim.waveClearTimer = Math.max(0, anim.waveClearTimer - dt);
  if (anim.bannerTimer > 0) {
    anim.bannerTimer = Math.max(0, anim.bannerTimer - dt);
    if (anim.bannerTimer <= 0) {
      anim.bannerIsBoss = false;
      anim.bossBannerWave = 0;
    }
  }
  if (anim.weaponRecoil > 0) anim.weaponRecoil = Math.max(0, anim.weaponRecoil - dt * 4.5);
  if (anim.handThrow > 0) anim.handThrow = Math.max(0, anim.handThrow - dt * 3.8);
  if (anim.kingAnimTimer > 0) anim.kingAnimTimer = Math.max(0, anim.kingAnimTimer - dt);
  if (anim.bubblePop > 0) anim.bubblePop = Math.max(0, anim.bubblePop - dt * 5.0);
  if (wallHitLineCooldown > 0) wallHitLineCooldown -= dt;
  if (combat.boilingOilFx > 0) combat.boilingOilFx = Math.max(0, combat.boilingOilFx - dt);
  if (combat.hypemanNoteTimer > 0) combat.hypemanNoteTimer = Math.max(0, combat.hypemanNoteTimer - dt);
  if (combat.pigeonFlashTimer > 0) combat.pigeonFlashTimer = Math.max(0, combat.pigeonFlashTimer - dt);
  if (combat.honkChoirBuffRemaining > 0) combat.honkChoirBuffRemaining = Math.max(0, combat.honkChoirBuffRemaining - dt);
  if (combat.honkChoirFlapTimer > 0) combat.honkChoirFlapTimer = Math.max(0, combat.honkChoirFlapTimer - dt);
  if (combat.skyPinataHasteRemaining > 0) combat.skyPinataHasteRemaining = Math.max(0, combat.skyPinataHasteRemaining - dt);
  if (combat.honkProtocolHasteRemaining > 0) combat.honkProtocolHasteRemaining = Math.max(0, combat.honkProtocolHasteRemaining - dt);
  if (combat.kingCortadoTimer > 0) combat.kingCortadoTimer = Math.max(0, combat.kingCortadoTimer - dt);
  if (combat.happyHourRemaining > 0) {
    if (typeof devTelemetry !== 'undefined' && devTelemetry) {
      var hhBestTick = findBestTowerWithTalent('espresso-overdrive');
      if (hhBestTick) {
        devTelemetry.onTowerBuffApplied(hhBestTick.slotIdx, hhBestTick.slotIdx);
        devTelemetry.onTowerBuffTick(hhBestTick.slotIdx, dt);
      }
    }
    combat.happyHourRemaining = Math.max(0, combat.happyHourRemaining - dt);
  }
  if (combat.happyHourCd > 0) combat.happyHourCd = Math.max(0, combat.happyHourCd - dt);
  updateEasterFx(dt);
  updateCameos(dt);
  checkLateNightEgg();

  // Tick transient Orbital Toast Satellite beams, charred toast patches, leaf vortices & brunch lasers
  for (var tbi = prestigeFx.toastBeams.length - 1; tbi >= 0; tbi--) {
    prestigeFx.toastBeams[tbi].life -= dt;
    if (prestigeFx.toastBeams[tbi].life <= 0) prestigeFx.toastBeams.splice(tbi, 1);
  }
  for (var tpi = prestigeFx.toastPatches.length - 1; tpi >= 0; tpi--) {
    var tPatch = prestigeFx.toastPatches[tpi];
    tPatch.life -= dt;
    if ((tPatch.blazing && tPatch.dps > 0) || tPatch.jamDrip) {
      for (var tpe = state.enemies.length - 1; tpe >= 0; tpe--) {
        if (tpe >= state.enemies.length) tpe = state.enemies.length - 1;
        if (tpe < 0) break;
        var tpMob = state.enemies[tpe];
        if (!tpMob || tpMob.hp <= 0) continue;
        if (tpMob.flying || tpMob.burrowed) continue;
        if (Math.abs(tpMob.x - tPatch.x) <= tPatch.radius) {
          if (tPatch.jamDrip) {
            tpMob.jamTimer = Math.max(tpMob.jamTimer || 0, 3.5);
            tpMob.jamVuln = Math.max(tpMob.jamVuln || 0, 0.25);
            var pJamSlow = 0.40 * (1 - (tpMob.slowResist || 0));
            tpMob.slowFactor = Math.max(tpMob.slowFactor || 0, pJamSlow);
            tpMob.slowTimer = Math.max(tpMob.slowTimer || 0, 0.35);
          }
          if (tPatch.blazing && tPatch.dps > 0) {
            tpMob.hp -= tPatch.dps * (1 - (tpMob.armor || 0)) * dt;
            if (Math.random() < dt * 4) {
              spawnParticles(tpMob.x, tpMob.y - tpMob.radius, '#f97316', 1, 'spark', 0.45);
            }
            if (tpMob.hp <= 0) {
              awardEnemyKill(tpMob, 'main');
              removeEnemy(tpMob);
            }
          }
        }
      }
    }
    if (tPatch.life <= 0) prestigeFx.toastPatches.splice(tpi, 1);
  }
  for (var lvi = prestigeFx.leafVortices.length - 1; lvi >= 0; lvi--) {
    prestigeFx.leafVortices[lvi].life -= dt;
    if (prestigeFx.leafVortices[lvi].life <= 0) prestigeFx.leafVortices.splice(lvi, 1);
  }
  for (var bli = prestigeFx.brunchLasers.length - 1; bli >= 0; bli--) {
    var bls = prestigeFx.brunchLasers[bli];
    bls.x += bls.speed * dt;
    bls.life -= dt;
    if (Math.random() < dt * 28) {
      spawnParticles(bls.x, CONFIG.world.groundY - 8, '#fde047', 1, 'spark', 0.65);
    }
    for (var ble = state.enemies.length - 1; ble >= 0; ble--) {
      if (ble >= state.enemies.length) ble = state.enemies.length - 1;
      if (ble < 0) break;
      var blMob = state.enemies[ble];
      if (!blMob || blMob.hp <= 0) continue;
      if (bls.hitIds.indexOf(blMob.id) !== -1) continue;
      if (Math.abs(blMob.x - bls.x) <= 22) {
        bls.hitIds.push(blMob.id);
        spawnParticles(blMob.x, blMob.y - blMob.radius, '#f97316', 5, 'spark', 0.8);
        var blOpts = {
          armorPierce: bls.otSolarCrumb ? 0.75 : 0,
          solarCrumbCrit: Boolean(bls.otSolarCrumb),
          critMult: bls.critMult || 1.75,
          otThermalMelt: Boolean(bls.otThermalMelt),
          kingShotDmg: bls.damage,
          isDiamond: Boolean(bls.isDiamond),
          jamDur: bls.otJamDrip ? 3.5 : 0,
          jamVuln: bls.otJamDrip ? 0.25 : 0,
          burnDps: bls.otSettingTen ? Math.max(1, cleanNum(bls.damage * 0.35)) : 0,
          burnDur: bls.otSettingTen ? 3.5 : 0
        };
        if (damageEnemy(blMob, bls.damage, '#fde047', 'orbital-toast', 'main', blOpts)) {
          removeEnemy(blMob);
        }
      }
    }
    if (bls.x >= bls.endX || bls.life <= 0) prestigeFx.brunchLasers.splice(bli, 1);
  }

  // P4+: Gentle falling golden confetti / breadcrumb flecks across the twilight sky (transient & capped)
  var visRightPx = getVisibleRightPx();
  if (hasPrestigePerk(4)) {
    var maxFlecks = CONFIG.prestigeRewards.goldRainMaxFlecks;
    while (prestigeFx.goldRain.length < maxFlecks) {
      prestigeFx.goldRain.push({
        x: Math.random() * visRightPx,
        y: Math.random() * (BUF_GY - 6),
        vx: -4 - Math.random() * 6,
        vy: 10 + Math.random() * 12,
        phase: Math.random() * Math.PI * 2,
        tone: prestigeFx.goldRain.length % 3
      });
    }
    for (var gi = 0; gi < prestigeFx.goldRain.length; gi++) {
      var fl = prestigeFx.goldRain[gi];
      fl.phase += dt * 3.2;
      fl.x += (fl.vx + Math.sin(fl.phase) * 3.5) * dt;
      fl.y += fl.vy * dt;
      if (fl.y > BUF_GY - 2 || fl.x < -2) {
        fl.x = Math.random() * (visRightPx + 24);
        fl.y = -2 - Math.random() * 8;
      }
    }
  } else if (prestigeFx.goldRain.length > 0) {
    prestigeFx.goldRain.length = 0;
  }

  // P8+: Tick transient laser eye beams
  for (var lbi = prestigeFx.laserBeams.length - 1; lbi >= 0; lbi--) {
    prestigeFx.laserBeams[lbi].life -= dt;
    if (prestigeFx.laserBeams[lbi].life <= 0) prestigeFx.laserBeams.splice(lbi, 1);
  }

  if (anim.shakeMag > 0.05) {
    anim.shakeX = (Math.random() - 0.5) * anim.shakeMag * 2;
    anim.shakeY = (Math.random() - 0.5) * anim.shakeMag * 1.4;
    anim.shakeMag = Math.max(0, anim.shakeMag - dt * 18);
  } else {
    anim.shakeMag = 0; anim.shakeX = 0; anim.shakeY = 0;
  }

  anim.blinkTimer -= dt;
  if (anim.blinkTimer <= 0) {
    anim.blinkOpen = 0;
    if (anim.blinkTimer <= -0.14) {
      anim.blinkOpen = 1;
      anim.blinkTimer = 2.6 + Math.random() * 2.8;
    }
  }

  CLOUDS.forEach(function (cl) {
    cl.x += cl.speed * dt;
    if (cl.x > visRightPx + 24) cl.x = -cl.w - 20;
  });

  updateSkyEvents(dt);

  if (state.bubble && !state.bubble.sticky) {
    state.bubble.remaining -= dt;
    if (state.bubble.remaining <= 0) state.bubble = null;
  }
  if (state.activeBuff) {
    state.activeBuff.remaining -= dt;
    if (state.activeBuff.remaining <= 0) state.activeBuff = null;
  }

  for (var p = particles.length - 1; p >= 0; p--) {
    var pt = particles[p];
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.rot += pt.vrot * dt;
    if (pt.kind === 'smoke') { pt.size += dt * 12; pt.vy -= 12 * dt; }
    else if (pt.kind === 'firework') { pt.vy += 65 * dt; pt.vx *= 0.98; }
    else { pt.vy += 175 * dt; }
    pt.life -= dt;
    if (pt.life <= 0) particles.splice(p, 1);
  }
  for (var f = floatTexts.length - 1; f >= 0; f--) {
    var ft = floatTexts[f];
    ft.y -= 28 * dt;
    ft.spin += dt * 7;
    ft.life -= dt;
    if (ft.life <= 0) floatTexts.splice(f, 1);
  }
  for (var sb = songbirds.length - 1; sb >= 0; sb--) {
    var bird = songbirds[sb];
    bird.t += dt;
    if (bird.phase === 'swoop') {
      var u = Math.min(1, bird.t / Math.max(0.01, bird.swoopDur));
      var ease = 1 - Math.pow(1 - u, 2);
      bird.x = bird.startX + (bird.dropX - bird.startX) * ease;
      bird.y = bird.startY + (bird.dropY - bird.startY) * ease - Math.sin(u * Math.PI) * bird.arcH;
      if (u >= 1) {
        bird.phase = 'return';
        bird.t = 0;
        bird.retStartX = bird.x;
        bird.retStartY = bird.y;
        if (bird.exitHigh) {
          bird.retEndX = bird.x + bird.dir * 48;
          bird.retEndY = -14;
        } else {
          bird.retEndX = bird.startX;
          bird.retEndY = bird.startY - 4;
          bird.dir = bird.retEndX >= bird.retStartX ? 1 : -1;
        }
      }
    } else {
      var ru = Math.min(1, bird.t / Math.max(0.01, bird.returnDur));
      bird.x = bird.retStartX + (bird.retEndX - bird.retStartX) * ru;
      bird.y = bird.retStartY + (bird.retEndY - bird.retStartY) * ru - Math.sin(ru * Math.PI) * 16;
      if (ru >= 1) songbirds.splice(sb, 1);
    }
  }

  if (state.respawnTimer > 0) {
    state.respawnTimer = Math.max(0, state.respawnTimer - dt);
    if (state.respawnTimer <= 0) {
      var farmWave = state.farmingMode ? state.wave : Math.max(1, state.wave - 1);
      if (state.wave > state.bestWave) state.bestWave = state.wave;
      state.wave = farmWave;
      state.farmingMode = true;
      state.wallHp = getWallSpec().maxHp;
      state.enemies = [];
      state.projectiles = [];
      enemyProjectiles = [];
      songbirds = [];
      state.tarZones = [];
      state.spawnQueue = [];
      state.focusEnemyId = null;
      state.waveInProgress = false;
      clearWaveFx();
      state.farmLoops = (state.farmLoops || 0) + 1;
      lastLowHpWarned = false;
      say('Wall patched! Farming W' + farmWave + ' safely until you advance.', { sticky: false });
      beginWave();
      saveState();
      syncUI();
    }
    return;
  }

  if (state.gameOver) return;
  if (!state.waveInProgress) beginWave();

  if (state.spawnQueue.length > 0) {
    state.spawnTimer -= dt;
    if (state.spawnTimer <= 0) {
      var entry = state.spawnQueue.shift();
      var spawnType = typeof entry === 'string' ? entry : entry.type;
      spawnEnemy(spawnType);
      var nextEntry = state.spawnQueue[0];
      state.spawnTimer = nextEntry ? (typeof nextEntry === 'string' ? 3.0 : nextEntry.delay) : 0;
    }
  }

  combat.sporeChainDepth = 0;
  var laneWSim = getActiveLaneWidth();

  // Step transient tower talent VFX pool
  if (combat.wallRippleTimer > 0) combat.wallRippleTimer = Math.max(0, combat.wallRippleTimer - dt);
  if (combat.talentFx && combat.talentFx.length > 0) {
    for (var tfxi = combat.talentFx.length - 1; tfxi >= 0; tfxi--) {
      combat.talentFx[tfxi].life -= dt;
      if (combat.talentFx[tfxi].life <= 0) combat.talentFx.splice(tfxi, 1);
    }
  }

  // Step Songbird Dawn Chorus musical waves
  if (combat.chorusWaves && combat.chorusWaves.length > 0) {
    for (var cwi = combat.chorusWaves.length - 1; cwi >= 0; cwi--) {
      var cw = combat.chorusWaves[cwi];
      cw.x += cw.vx * dt;
      cw.life -= dt;
      for (var cwei = state.enemies.length - 1; cwei >= 0; cwei--) {
        if (cwei >= state.enemies.length) cwei = state.enemies.length - 1;
        if (cwei < 0) break;
        var cwen = state.enemies[cwei];
        if (!cwen || cwen.hp <= 0) continue;
        if (cw.hitIds.indexOf(cwen.id) !== -1) continue;
        if (Math.abs(cwen.x - cw.x) <= cwen.radius + 14) {
          var isDebuffed = Boolean(
            (cwen.markedTimer || 0) > 0 || cwen.inTar || (cwen.chillTimer || 0) > 0
            || (cwen.freezeTimer || 0) > 0 || (cwen.acidTimer || 0) > 0
            || (cwen.plungerTimer || 0) > 0 || (cwen.sporePrimedTimer || 0) > 0
            || (cwen.truffleCrackTimer || 0) > 0
          );
          if (isDebuffed) {
            cw.hitIds.push(cwen.id);
            if (damageEnemy(cwen, cw.damage, '#fde047', 'arrow', 'arrow', { isCombo: true })) {
              removeEnemy(cwen);
            }
          }
        }
      }
      if (cw.life <= 0 || cw.x > laneWSim + 30) combat.chorusWaves.splice(cwi, 1);
    }
  }

  // Step Honk Megaphone T1C (Passive-Aggressive PSA) beams
  if (combat.psaBeams && combat.psaBeams.length > 0) {
    for (var pbi = combat.psaBeams.length - 1; pbi >= 0; pbi--) {
      combat.psaBeams[pbi].life -= dt;
      if (combat.psaBeams[pbi].life <= 0) combat.psaBeams.splice(pbi, 1);
    }
  }

  // Step Honk Megaphone T2C (Parapet Pep-Talk) courtyard rings
  if (combat.rallyRings && combat.rallyRings.length > 0) {
    for (var rri = combat.rallyRings.length - 1; rri >= 0; rri--) {
      var rr = combat.rallyRings[rri];
      rr.life -= dt;
      rr.radius = rr.maxRadius * (1 - Math.max(0, rr.life / Math.max(0.01, rr.maxLife)));
      if (rr.life <= 0) combat.rallyRings.splice(rri, 1);
    }
  }

  // Step Honk Megaphone T3B (Glass-Shattering High C) pitch waves
  if (combat.highCWaves && combat.highCWaves.length > 0) {
    for (var hci = combat.highCWaves.length - 1; hci >= 0; hci--) {
      var hc = combat.highCWaves[hci];
      hc.x += hc.vx * dt;
      hc.life -= dt;
      for (var hcei = state.enemies.length - 1; hcei >= 0; hcei--) {
        if (hcei >= state.enemies.length) hcei = state.enemies.length - 1;
        if (hcei < 0) break;
        var hcen = state.enemies[hcei];
        if (!hcen || hcen.hp <= 0) continue;
        if (hc.hitIds.indexOf(hcen.id) !== -1) continue;
        if (Math.abs(hcen.x - hc.x) <= hcen.radius + 16) {
          hc.hitIds.push(hcen.id);
          var isChilledOrFrozenHc = (hcen.chillTimer || 0) > 0 || (hcen.freezeTimer || 0) > 0;
          var isSporePrimedHc = (hcen.sporePrimedTimer || 0) > 0;
          var hcShatter = isChilledOrFrozenHc || isSporePrimedHc;
          var shatCol = isChilledOrFrozenHc ? '#67e8f9' : (isSporePrimedHc ? '#e879f9' : '#fef08a');
          var hcDmg = hcShatter ? hc.damage : (hc.baseDamage || Math.max(1, cleanNum(hc.damage * 0.45)));
          spawnParticles(hcen.x, hcen.y - hcen.radius, shatCol, hcShatter ? 8 : 4, hcShatter ? 'firework' : 'spark', 0.9);
          if (hcShatter && floatTexts.length < 22) {
            addFloatText(hcen.x, hcen.y - hcen.radius * 2 - 18, 'HIGH C!', shatCol, false);
          }
          if (damageEnemy(hcen, hcDmg, shatCol, 'honk-megaphone', 'main', { isCombo: true })) {
            removeEnemy(hcen);
          }
        }
      }
      if (hc.life <= 0 || hc.x > laneWSim + 30) combat.highCWaves.splice(hci, 1);
    }
  }

  // Step Chaos Bell T3B (Grand Belfry Resonance) expanding golden shockwave pulses
  if (combat.belfryPulses && combat.belfryPulses.length > 0) {
    for (var bpi2 = combat.belfryPulses.length - 1; bpi2 >= 0; bpi2--) {
      var bp = combat.belfryPulses[bpi2];
      if (bp.delay > 0) {
        bp.delay -= dt;
        continue;
      }
      bp.x += bp.vx * dt;
      bp.life -= dt;
      for (var bpei = state.enemies.length - 1; bpei >= 0; bpei--) {
        if (bpei >= state.enemies.length) bpei = state.enemies.length - 1;
        if (bpei < 0) break;
        var bpen = state.enemies[bpei];
        if (!bpen || bpen.hp <= 0) continue;
        if (bp.hitIds.indexOf(bpen.id) !== -1) continue;
        if (Math.abs(bpen.x - bp.x) <= bpen.radius + 16) {
          bp.hitIds.push(bpen.id);
          var isStunOrFrozen = (bpen.stunTimer || 0) > 0 || (bpen.freezeTimer || 0) > 0;
          if (isStunOrFrozen) {
            spawnParticles(bpen.x, bpen.y - bpen.radius, '#fde047', 8, 'spark', 0.95);
            if (floatTexts.length < 22) {
              addFloatText(bpen.x, bpen.y - bpen.radius * 2 - 18, 'RESONANCE!', '#fde047', false);
            }
            pushCappedComboBurst({
              x: bpen.x,
              radius: 56,
              dmg: bp.reverbDmg,
              color: '#fde047'
            });
          }
          if (damageEnemy(bpen, bp.damage, '#fbbf24', 'chaos-bell', 'main', { isCombo: true })) {
            removeEnemy(bpen);
          }
        }
      }
      if (bp.life <= 0 || bp.x > laneWSim + 30) combat.belfryPulses.splice(bpi2, 1);
    }
  }

  // Step Caustic Toad elastic tongue lashes
  if (combat.tongueLashes && combat.tongueLashes.length > 0) {
    for (var tli2 = combat.tongueLashes.length - 1; tli2 >= 0; tli2--) {
      combat.tongueLashes[tli2].life -= dt;
      if (combat.tongueLashes[tli2].life <= 0) combat.tongueLashes.splice(tli2, 1);
    }
  }

  // Step Toadstool Overripe Puffballs drifting Spore Clouds
  if (combat.sporeClouds && combat.sporeClouds.length > 0) {
    for (var sci = combat.sporeClouds.length - 1; sci >= 0; sci--) {
      var sc = combat.sporeClouds[sci];
      sc.remaining -= dt;
      sc.x += sc.driftVx * dt;
      sc.tickTimer -= dt;
      if (sc.tickTimer <= 0) {
        sc.tickTimer = 0.5;
        var pulseDmg = Math.max(1, cleanNum(sc.dps * 0.5));
        for (var scei = state.enemies.length - 1; scei >= 0; scei--) {
          if (scei >= state.enemies.length) scei = state.enemies.length - 1;
          if (scei < 0) break;
          var scen = state.enemies[scei];
          if (!scen || scen.hp <= 0) continue;
          if (Math.abs(scen.x - sc.x) <= sc.radius) {
            scen.sporeSlowTimer = Math.max(scen.sporeSlowTimer || 0, 0.75);
            if (damageEnemy(scen, pulseDmg, '#a855f7', 'mortar', 'mortar', { isCombo: true })) {
              removeEnemy(scen);
            }
          }
        }
      }
      if (sc.remaining <= 0) combat.sporeClouds.splice(sci, 1);
    }
  }

  // Step Toadstool Fairy Rings
  if (combat.fairyRings && combat.fairyRings.length > 0) {
    for (var fri = combat.fairyRings.length - 1; fri >= 0; fri--) {
      var fr = combat.fairyRings[fri];
      fr.remaining -= dt;
      if (fr.cd > 0) fr.cd = Math.max(0, fr.cd - dt);
      if (fr.remaining <= 0) combat.fairyRings.splice(fri, 1);
    }
  }

  // Step Seal Sentry Emergency Igloo Blocks (detonate in freezing nova on melt)
  if (combat.iglooBlocks && combat.iglooBlocks.length > 0) {
    for (var igi = combat.iglooBlocks.length - 1; igi >= 0; igi--) {
      var ig = combat.iglooBlocks[igi];
      ig.remaining -= dt;
      if (ig.remaining <= 0) {
        combat.iglooBlocks.splice(igi, 1);
        spawnParticles(ig.x, CONFIG.world.groundY - 12, '#a5f3fc', 14, 'spark', 1.05);
        spawnParticles(ig.x, CONFIG.world.groundY - 10, '#e0f2fe', 8, 'firework', 0.95);
        addShake(2.4);
        if (floatTexts.length < 22) {
          addFloatText(ig.x, CONFIG.world.groundY - 30, 'IGLOO NOVA!', '#67e8f9', false);
        }
        pushTalentFx({
          kind: 'ring',
          style: 'nova',
          x: ig.x,
          y: CONFIG.world.groundY - 10,
          maxR: ig.novaRadius || 72,
          color: '#7dd3fc',
          color2: '#e0f2fe',
          life: 0.42,
          maxLife: 0.42
        });
        pushCappedComboBurst({
          x: ig.x,
          radius: ig.novaRadius || 72,
          dmg: ig.damage,
          color: '#67e8f9',
          chillSlow: ig.chillSlow || 0.35,
          chillDur: ig.chillDur || 3.0,
          isIglooNova: true
        });
      }
    }
  }

  // Step Quill Marksman / Plunger Harpoon pixel tether lines
  if (combat.tetherLines && combat.tetherLines.length > 0) {
    for (var tlni = combat.tetherLines.length - 1; tlni >= 0; tlni--) {
      combat.tetherLines[tlni].life -= dt;
      if (combat.tetherLines[tlni].life <= 0) combat.tetherLines.splice(tlni, 1);
    }
  }

  if (combat.compostCd > 0) combat.compostCd = Math.max(0, combat.compostCd - dt);
  if (combat.leafSwooshCd > 0) combat.leafSwooshCd = Math.max(0, combat.leafSwooshCd - dt);
  if (combat.rakeFloatCd > 0) combat.rakeFloatCd = Math.max(0, combat.rakeFloatCd - dt);

  // Step Baguette Launcher T3B (Leaning Tower of Bread): stalls non-bosses then explodes outward for 180% shot DMG
  if (combat.breadWalls && combat.breadWalls.length > 0) {
    for (var bwi = combat.breadWalls.length - 1; bwi >= 0; bwi--) {
      var bw = combat.breadWalls[bwi];
      bw.remaining -= dt;
      if (bw.remaining <= 0) {
        combat.breadWalls.splice(bwi, 1);
        spawnParticles(bw.x, CONFIG.world.groundY - 14, '#fde68a', 14, 'splinter', 1.05);
        spawnParticles(bw.x, CONFIG.world.groundY - 10, '#f97316', 8, 'spark', 0.95);
        addShake(3.2);
        if (floatTexts.length < 22) addFloatText(bw.x, CONFIG.world.groundY - 36, 'LE PAIN WALL!', '#fde68a', true);
        pushCappedComboBurst({
          x: bw.x,
          radius: bw.radius || 68,
          dmg: bw.damage,
          color: '#fde68a',
          knockback: 22
        });
      }
    }
  }

  // Step Plunger Crossbow T3B (Backflow Geyser) visual plumes
  if (combat.waterGeysers && combat.waterGeysers.length > 0) {
    for (var wgi = combat.waterGeysers.length - 1; wgi >= 0; wgi--) {
      combat.waterGeysers[wgi].life -= dt;
      if (combat.waterGeysers[wgi].life <= 0) combat.waterGeysers.splice(wgi, 1);
    }
  }

  // Step Rubber Duck T3B (Bath-Time Armada): floating pastel soap bubbles that lift/trap non-bosses for 1.2s then pop
  if (combat.soapBubbles && combat.soapBubbles.length > 0) {
    for (var sbi = combat.soapBubbles.length - 1; sbi >= 0; sbi--) {
      var sb = combat.soapBubbles[sbi];
      sb.phase += dt * 4.5;
      sb.life -= dt;
      if (sb.trappedId !== null) {
        sb.trapTimer -= dt;
        var trapMob = null;
        for (var tmi = 0; tmi < state.enemies.length; tmi++) {
          if (state.enemies[tmi].id === sb.trappedId) { trapMob = state.enemies[tmi]; break; }
        }
        if (trapMob) {
          sb.x = trapMob.x;
          sb.y = CONFIG.world.groundY - 24 + Math.sin(sb.phase) * 3;
          trapMob.bubbleTrapTimer = Math.max(trapMob.bubbleTrapTimer || 0, 0.15);
          trapMob.stunTimer = Math.max(trapMob.stunTimer || 0, 0.15);
        }
        if (sb.trapTimer <= 0 || !trapMob) {
          spawnParticles(sb.x, sb.y, sb.color, 8, 'firework', 0.9);
          if (floatTexts.length < 22) addFloatText(sb.x, sb.y - 16, 'BUBBLES!', sb.color, false);
          pushCappedComboBurst({
            x: sb.x,
            radius: 48,
            dmg: sb.damage,
            color: sb.color
          });
          combat.soapBubbles.splice(sbi, 1);
        }
      } else {
        sb.x += sb.vx * dt;
        sb.y = CONFIG.world.groundY - 18 + Math.sin(sb.phase) * 6;
        for (var tmi2 = 0; tmi2 < state.enemies.length; tmi2++) {
          var candB = state.enemies[tmi2];
          if (!isBossEnemy(candB) && !candB.burrowed && !(candB.bubbleTrapTimer > 0) && Math.abs(candB.x - sb.x) <= candB.radius + 10) {
            sb.trappedId = candB.id;
            sb.trapTimer = 1.2;
            candB.bubbleTrapTimer = 1.2;
            candB.stunTimer = Math.max(candB.stunTimer || 0, 1.2);
            break;
          }
        }
        if (sb.life <= 0 || sb.x > laneWSim + 20) {
          if (sb.trappedId === null && sb.life <= 0) {
            spawnParticles(sb.x, sb.y, sb.color, 5, 'spark', 0.7);
          }
          combat.soapBubbles.splice(sbi, 1);
        }
      }
    }
  }

  // Step Royal Rake T3B (Runaway Lawn-Rake): spinning green-and-gold garden tornado shredding & dragging non-bosses
  if (combat.rakeTornadoes && combat.rakeTornadoes.length > 0) {
    for (var rti2 = combat.rakeTornadoes.length - 1; rti2 >= 0; rti2--) {
      var rt = combat.rakeTornadoes[rti2];
      rt.x += rt.vx * dt;
      rt.life -= dt;
      rt.tickTimer -= dt;
      if (Math.random() < dt * 20) {
        spawnParticles(rt.x, CONFIG.world.groundY - 10, '#4ade80', 1, 'splinter', 0.55);
      }
      if (rt.tickTimer <= 0) {
        rt.tickTimer = 0.22;
        for (var rtei = state.enemies.length - 1; rtei >= 0; rtei--) {
          if (rtei >= state.enemies.length) rtei = state.enemies.length - 1;
          if (rtei < 0) break;
          var rten = state.enemies[rtei];
          if (!rten || rten.hp <= 0) continue;
          if (Math.abs(rten.x - rt.x) <= rten.radius + 26) {
            if (!isBossEnemy(rten)) {
              applyEnemyKnockback(rten, 18, { ignoreResist: true });
            }
            if (damageEnemy(rten, rt.damage, '#4ade80', 'royal-rake', 'main', {
              isCombo: true,
              rakeSabotage: Boolean(rt.rrSabotage),
              rrCompost: Boolean(rt.rrCompost),
              rrHedgeTrim: Boolean(rt.rrHedge),
              sourdoughCrack: rt.rrHedge ? 0.30 : 0,
              sourdoughCrackDur: rt.rrHedge ? 4.0 : 0,
              kingShotDmg: rt.damage
            })) {
              removeEnemy(rten);
            }
          }
        }
      }
      if (rt.life <= 0 || rt.x > laneWSim + 30) combat.rakeTornadoes.splice(rti2, 1);
    }
  }

  // Step Yeet-a-Goose T3B (Category-5 Goosenado): mid-lane feather vortex pulling & slapping non-boss squirrels (max 1 active)
  if (combat.gooseNados && combat.gooseNados.length > 0) {
    for (var gni = combat.gooseNados.length - 1; gni >= 0; gni--) {
      var gn = combat.gooseNados[gni];
      gn.life -= dt;
      gn.tickTimer -= dt;
      if (Math.random() < dt * 24) {
        spawnParticles(gn.x + (Math.random() - 0.5) * 28, CONFIG.world.groundY - 8 - Math.random() * 26, '#f8fafc', 1, 'splinter', 0.65);
      }
      if (gn.tickTimer <= 0) {
        gn.tickTimer = 0.26;
        for (var gnei = state.enemies.length - 1; gnei >= 0; gnei--) {
          if (gnei >= state.enemies.length) gnei = state.enemies.length - 1;
          if (gnei < 0) break;
          var gnen = state.enemies[gnei];
          if (!gnen || gnen.hp <= 0) continue;
          var gndx = gn.x - gnen.x;
          if (Math.abs(gndx) <= 72) {
            if (!isBossEnemy(gnen)) {
              var pullStepGn = Math.sign(gndx) * Math.min(18, Math.abs(gndx) * 0.45);
              gnen.x = clamp(gnen.x + pullStepGn, CONFIG.world.wallFrontX + 16, laneWSim - 10, gnen.x);
            }
            if (Math.abs(gnen.x - gn.x) <= 52) {
              incStat('gooseSlaps', 1);
              if (damageEnemy(gnen, gn.damage, '#f8fafc', 'yeet-a-goose', 'main', {
                isCombo: true,
                isDiamond: Boolean(gn.isDiamond),
                featherMoltDur: gn.ygMolt ? 3.0 : 0,
                featherMoltVuln: gn.ygMolt ? 0.25 : 0,
                sourdoughCrack: gn.ygHeavy ? 0.25 : 0,
                sourdoughCrackDur: gn.ygHeavy ? 4.0 : 0
              })) {
                removeEnemy(gnen);
              }
            }
          }
        }
      }
      if (gn.life <= 0) combat.gooseNados.splice(gni, 1);
    }
  }

  // Step Orbital Toast T1C (Refracted Butter Prism): transient horizontal golden laser bounces
  if (combat.prismBeams && combat.prismBeams.length > 0) {
    for (var pbi2 = combat.prismBeams.length - 1; pbi2 >= 0; pbi2--) {
      combat.prismBeams[pbi2].life -= dt;
      if (combat.prismBeams[pbi2].life <= 0) combat.prismBeams.splice(pbi2, 1);
    }
  }

  // Step Orbital Toast T3B (Sourdough Supernova): charging orbital toaster pod detonating across lane & shaving 1.0s off all tower CDs
  if (combat.toasterPods && combat.toasterPods.length > 0) {
    for (var tpi2 = combat.toasterPods.length - 1; tpi2 >= 0; tpi2--) {
      var pod = combat.toasterPods[tpi2];
      pod.charge -= dt;
      if (Math.random() < dt * 20) {
        spawnParticles(pod.x + (Math.random() - 0.5) * 14, pod.y - 6, '#fde047', 1, 'spark', 0.65);
      }
      if (pod.charge <= 0) {
        spawnParticles(pod.x, CONFIG.world.groundY - 16, '#fde047', 16, 'firework', 1.15);
        spawnParticles(pod.x, CONFIG.world.groundY - 12, '#f97316', 14, 'spark', 1.1);
        addFloatText(pod.x, CONFIG.world.groundY - 48, 'SUPERNOVA!', '#fef08a', true);
        addShake(4.2);
        if (prestigeFx.toastBeams.length >= 6) prestigeFx.toastBeams.shift();
        prestigeFx.toastBeams.push({ x: pod.x, radius: 92, life: 0.48, maxLife: 0.48, isEcho: false, narrow: false });
        spawnWeaponImpactFx('orbital-toast', pod.x, CONFIG.world.groundY - 12, 24);
        for (var tsi = 0; tsi < CONFIG.towerSlots.length; tsi++) {
          var tsTw = state.towerSlots[tsi];
          if (tsTw) {
            tsTw.cooldown = Math.max(0, (tsTw.cooldown || 0) - 1.0);
            spawnParticles(CONFIG.towerSlots[tsi].x, CONFIG.towerSlots[tsi].y - 14, '#fef08a', 4, 'spark', 0.65);
          }
        }
        for (var spe = state.enemies.length - 1; spe >= 0; spe--) {
          if (spe >= state.enemies.length) spe = state.enemies.length - 1;
          if (spe < 0) break;
          var spMob = state.enemies[spe];
          if (!spMob || spMob.hp <= 0) continue;
          if (damageEnemy(spMob, pod.damage, '#fef08a', 'orbital-toast', 'main', {
            armorPierce: pod.otSolarCrumb ? 0.75 : 0,
            solarCrumbCrit: Boolean(pod.otSolarCrumb),
            critMult: pod.critMult || 1.75,
            otThermalMelt: Boolean(pod.otThermalMelt),
            kingShotDmg: pod.damage,
            isDiamond: Boolean(pod.isDiamond),
            jamDur: pod.otJamDrip ? 3.5 : 0,
            jamVuln: pod.otJamDrip ? 0.25 : 0,
            knockback: 18
          })) {
            removeEnemy(spMob);
          }
        }
        combat.toasterPods.splice(tpi2, 1);
      }
    }
  }

  // Step Shopping Cart of Destiny T3B (Black Friday Stampede): pixel store doorway timer
  if (combat.storeDoors && combat.storeDoors.length > 0) {
    for (var sdi = combat.storeDoors.length - 1; sdi >= 0; sdi--) {
      combat.storeDoors[sdi].life -= dt;
      if (combat.storeDoors[sdi].life <= 0) combat.storeDoors.splice(sdi, 1);
    }
  }

  for (var z = state.tarZones.length - 1; z >= 0; z--) {
    var tz = state.tarZones[z];
    tz.remaining -= dt;
    if (tz.jacuzziTimer > 0) {
      tz.jacuzziTimer = Math.max(0, tz.jacuzziTimer - dt);
      tz.jacuzziTick = (tz.jacuzziTick || 0) - dt;
      if (tz.jacuzziTick <= 0) {
        tz.jacuzziTick = 0.70;
        spawnParticles(tz.x, CONFIG.world.groundY - 8, '#fde047', 5, 'spark', 0.75);
        spawnParticles(tz.x, CONFIG.world.groundY - 12, '#e0f2fe', 4, 'smoke', 0.7);
        pushCappedComboBurst({
          x: tz.x,
          radius: tz.radius + 16,
          dmg: Math.max(1, cleanNum(tz.jacuzziDmg || (tz.dps * 1.4))),
          color: '#fde047'
        });
      }
    }
    if (tz.remaining <= 0) state.tarZones.splice(z, 1);
  }
  for (var ei = state.enemies.length - 1; ei >= 0; ei--) {
    if (ei >= state.enemies.length) ei = state.enemies.length - 1;
    if (ei < 0) break;
    var en = state.enemies[ei];
    if (!en || en.hp <= 0) continue;
    var enSpec = CONFIG.enemies[en.type] || CONFIG.enemies.footman;
    if (en.glacialQuackCd > 0) en.glacialQuackCd = Math.max(0, en.glacialQuackCd - dt);
    if (en.toastedTextCd > 0) en.toastedTextCd = Math.max(0, en.toastedTextCd - dt);
    if (en.refluxCd > 0) en.refluxCd = Math.max(0, en.refluxCd - dt);
    if (en.tweetComboCd > 0) en.tweetComboCd = Math.max(0, en.tweetComboCd - dt);
    if (en.thermalShockCd > 0) en.thermalShockCd = Math.max(0, en.thermalShockCd - dt);
    if (en.thermalShockKbCd > 0) en.thermalShockKbCd = Math.max(0, en.thermalShockKbCd - dt);
    if (en.chillWindCd > 0) en.chillWindCd = Math.max(0, en.chillWindCd - dt);
    if (en.jitteryCd > 0) en.jitteryCd = Math.max(0, en.jitteryCd - dt);
    if (en.coffeeAcidCd > 0) en.coffeeAcidCd = Math.max(0, en.coffeeAcidCd - dt);
    if (en.truffleDetCd > 0) en.truffleDetCd = Math.max(0, en.truffleDetCd - dt);
    if (en.bathFizzCd > 0) en.bathFizzCd = Math.max(0, en.bathFizzCd - dt);
    if (en.soakedTimer > 0) en.soakedTimer = Math.max(0, en.soakedTimer - dt);
    if (en.bubbleTrapTimer > 0) en.bubbleTrapTimer = Math.max(0, en.bubbleTrapTimer - dt);
    if (en.rootImmuneCd > 0) en.rootImmuneCd = Math.max(0, en.rootImmuneCd - dt);
    if (en.droolCoated > 0) en.droolCoated = Math.max(0, en.droolCoated - dt);
    var wasInTar = Boolean(en.inTar);
    var wasInBogTar = Boolean(en.inBogTar);
    var prevBogAcidMult = en.bogAcidMult || 1;
    en.inTar = false;
    en.inFlamingTar = false;
    en.flamingRefluxDmg = 0;
    en.inBogTar = false;
    en.bogAcidMult = 1;
    // Roomba-Riding Overlord Squirrel vacuums/deletes any ground tar puddle it rolls across!
    if (enSpec.slurpsTar && state.tarZones.length > 0) {
      for (var rzi = state.tarZones.length - 1; rzi >= 0; rzi--) {
        var rZone = state.tarZones[rzi];
        if (Math.abs(en.x - rZone.x) <= rZone.radius + 14) {
          state.tarZones.splice(rzi, 1);
          addFloatText(en.x, en.y - 38, 'SLURP!', '#7dd3fc', false);
          spawnParticles(rZone.x, CONFIG.world.groundY - 4, '#38bdf8', 8, 'spark', 0.8);
          spawnParticles(rZone.x, CONFIG.world.groundY - 2, '#1e293b', 6, 'smoke', 0.65);
        }
      }
    }
    var pogoAirborne = en.type === 'pogo-squirrel' && (en.hopY || 0) > 2 && !(en.droolCoated > 0);
    var isHoppingOrVaulting = (en.moveStyle === 'hop' && (en.hopY || 0) > 2) || (en.moveStyle === 'skate' && (en.vaultTimer || 0) > 0);
    if (state.tarZones.length > 0 && !en.flying && !en.burrowed && !pogoAirborne) {
      var maxDps = 0;
      var maxSlow = 0;
      var touchedTar = false;
      var touchedChunkyZone = false;
      var maxChunkyCoatDur = 0;
      var touchedFlamingZone = false;
      var maxMonsoonRootDur = 0;
      var maxMonsoonImmuneCd = 3.5;
      var touchedCoffeeZone = null;
      for (var zi = 0; zi < state.tarZones.length; zi++) {
        var zone = state.tarZones[zi];
        if (Math.abs(en.x - zone.x) <= zone.radius) {
          if (zone.coffeePuddle) {
            if (!isHoppingOrVaulting && !touchedCoffeeZone) touchedCoffeeZone = zone;
            continue;
          }
          var zoneIsChunky = Boolean(zone.chunkyGravy);
          if (isHoppingOrVaulting && !zoneIsChunky && !(en.droolCoated > 0)) continue;
          touchedTar = true;
          var zoneSlowCap = zone.slowCap || (zoneIsChunky ? CONFIG.economy.tarSlowTalentCap : CONFIG.economy.tarSlowCap);
          var effectiveSlow = Math.min(zoneSlowCap, zone.slow) * (1 - (en.slowResist || 0));
          if (effectiveSlow > maxSlow) maxSlow = effectiveSlow;
          var zoneEffDps = zone.dps * (zone.flamingCroutons ? (1 + (zone.burnDpsMult || 0.65)) : 1);
          if (zoneEffDps > maxDps) maxDps = zoneEffDps;
          if (zoneIsChunky) {
            touchedChunkyZone = true;
            maxChunkyCoatDur = Math.max(maxChunkyCoatDur, zone.chunkyCoatDur || 2.8);
          }
          if (zone.flamingCroutons) {
            touchedFlamingZone = true;
            en.inFlamingTar = true;
            if ((zone.refluxDmg || 0) >= (en.flamingRefluxDmg || 0)) {
              en.flamingRefluxDmg = zone.refluxDmg || 0;
              en.flamingRefluxRad = zone.refluxRadius || 48;
              en.flamingRefluxCd = zone.refluxCd || 0.60;
            }
          }
          if ((zone.monsoonRootDur || 0) > maxMonsoonRootDur) {
            maxMonsoonRootDur = zone.monsoonRootDur;
            maxMonsoonImmuneCd = zone.monsoonRootImmuneCd || 3.5;
          }
          if ((zone.bogAcidMult || 1) > 1) {
            en.inBogTar = true;
            en.bogAcidMult = Math.max(en.bogAcidMult || 1, zone.bogAcidMult);
          }
        }
      }
      // Kickflip Squirrel vaults cleanly over tar puddles — unless coated by Extra Chunky Drool!
      if (touchedTar && en.moveStyle === 'skate' && (en.vaultCd || 0) <= 0 && !touchedChunkyZone && !(en.droolCoated > 0)) {
        en.vaultTimer = 0.58;
        en.vaultCd = 1.05;
        addFloatText(en.x, en.y - 30, 'KICKFLIP!', '#38bdf8', false);
        spawnParticles(en.x, CONFIG.world.groundY - 6, '#38bdf8', 6, 'spark', 0.7);
        touchedTar = false;
        en.inFlamingTar = false;
        en.inBogTar = false;
      }
      if (touchedTar) {
        if (!en._tarDebuffCounted) {
          en._tarDebuffCounted = true;
          incStat('supportDebuffs', 1);
        }
        en.inTar = true;
      }
      if (touchedCoffeeZone && !(en.coffeeAcidCd > 0)) {
        en.coffeeAcidCd = 0.75;
        var cMax = touchedCoffeeZone.acidMaxStacks || 3;
        en.acidStacks = Math.min(cMax, (en.acidStacks || 0) + 1);
        en.acidShred = Math.max(en.acidShred || 0, touchedCoffeeZone.acidShred || 0.14);
        var cDur = touchedCoffeeZone.acidDur || 4.0;
        if (en.inBogTar || wasInBogTar) cDur *= Math.max(en.bogAcidMult || 1, prevBogAcidMult || 1, 2.0);
        en.acidTimer = Math.max(en.acidTimer || 0, cDur);
      }
      if (touchedTar) {
        if (typeof devTelemetry !== 'undefined' && devTelemetry) {
          devTelemetry.onSlowTick('tar', null, dt, en.id);
        }
        en.slowTimer = Math.max(en.slowTimer, 0.25);
        en.slowFactor = Math.max(en.slowFactor, maxSlow);
        if (touchedChunkyZone) {
          en.droolCoated = Math.max(en.droolCoated || 0, maxChunkyCoatDur || 2.8);
          if (en.vaultTimer > 0) en.vaultTimer = 0;
          if (en.hopY > 0) { en.hopY = 0; en.y = CONFIG.world.groundY; }
        }
        if (maxMonsoonRootDur > 0 && !wasInTar && !(en.rootImmuneCd > 0) && !isBossEnemy(en)) {
          en.rootTimer = Math.max(en.rootTimer || 0, maxMonsoonRootDur);
          en.rootImmuneCd = maxMonsoonImmuneCd;
          spawnParticles(en.x, CONFIG.world.groundY - 3, '#84cc16', 5, 'spark', 0.65);
          if (floatTexts.length < 22) {
            addFloatText(en.x, en.y - en.radius * 2 - 12, 'RIBBIT!', '#bef264', false);
          }
        }
        if (touchedFlamingZone && Math.random() < dt * 4.5) {
          spawnParticles(en.x, en.y - en.radius, '#f97316', 1, 'spark', 0.45);
        }
        if (maxDps > 0) {
          var tarTickDmg = maxDps * (1 - (en.armor || 0)) * dt;
          en.hp -= tarTickDmg;
          if (typeof devTelemetry !== 'undefined' && devTelemetry) {
            devTelemetry.onDamage('tar', tarTickDmg, en.hp <= 0, isBossEnemy(en), { enemyId: en.id });
          }
          if (en.hp <= 0) {
            awardEnemyKill(en, 'tar');
            removeEnemy(en);
          }
        }
      }
    }
  }

  if (isTreasuryActive('hired-hypeman') && state.enemies.length > 0) {
    combat.hypemanCd -= dt;
    if (combat.hypemanCd <= 0) triggerHypeman();
  }
  if (isTreasuryActive('tiny-pigeons')) {
    combat.pigeonFlashCd -= dt;
    if (combat.pigeonFlashCd <= 0) {
      var pSpec = TREASURY_BY_ID['tiny-pigeons'];
      combat.pigeonFlashCd = (pSpec && pSpec.flashCd) ? pSpec.flashCd : 7.5;
      combat.pigeonFlashTimer = 0.18;
      var pSpots = (typeof getPaparazziPigeonSpots === 'function') ? getPaparazziPigeonSpots() : [];
      var pCount = pSpots.length || 3;
      combat.pigeonFlashIdx = (combat.pigeonFlashIdx + 1) % pCount;
      var pSpot = pSpots[combat.pigeonFlashIdx];
      var pWx = pSpot ? (pSpot.x / WORLD_TO_PX) : (CONFIG.world.keepX + CONFIG.world.keepW - 22);
      var pWy = pSpot ? (CONFIG.world.groundY + (pSpot.y - BUF_GY) / WORLD_TO_PX) : (CONFIG.world.groundY - 88);
      if (floatTexts.length < 18) {
        addFloatText(pWx, pWy - 22, 'CLICK!', '#f8fafc', false);
      }
    }
  }

  // P3: Parapet Honk Choir bursts HONK! every 10s during combat (+20% global tower haste for 3s)
  if (hasPrestigePerk(3) && state.enemies.length > 0) {
    combat.honkChoirCd -= dt;
    if (combat.honkChoirCd <= 0) triggerHonkChoir();
  }

  // P9: Parachuting Yellow Rubber Duck Drop every 20s during combat
  if (hasPrestigePerk(9) && state.enemies.length > 0) {
    combat.duckDropCd -= dt;
    if (combat.duckDropCd <= 0) spawnPrestigeDuckDrop();
  }

  // Step active parachuting ducks and detonate on landing
  for (var pdi = prestigeFx.parachuteDucks.length - 1; pdi >= 0; pdi--) {
    var pd = prestigeFx.parachuteDucks[pdi];
    pd.swayPhase += dt * 3.4;
    pd.x += Math.cos(pd.swayPhase) * pd.swayAmp * dt;
    pd.y += pd.vy * dt;
    if (pd.y >= CONFIG.world.groundY - 4) {
      var dxLand = pd.x;
      var dyLand = CONFIG.world.groundY - 6;
      for (var dei = state.enemies.length - 1; dei >= 0; dei--) {
        if (dei >= state.enemies.length) dei = state.enemies.length - 1;
        if (dei < 0) break;
        var den = state.enemies[dei];
        if (!den || den.hp <= 0) continue;
        if (Math.abs(den.x - dxLand) <= pd.splashRadius) {
          if (damageEnemy(den, pd.damage, '#fde047', 'rubber-duck-trebuchet', 'duck-drop', { isCrit: false, isSuperCrit: false, knockback: 10 })) {
            removeEnemy(den);
          }
        }
      }
      addFloatText(dxLand, dyLand - 14, 'SQUEAK!', '#fde047', false);
      spawnParticles(dxLand, dyLand, '#fde047', 8, 'spark', 0.9);
      spawnParticles(dxLand, dyLand, '#fb923c', 4, 'spark', 0.75);
      addShake(1.8);
      sfxShoot('rubber-duck-trebuchet');
      prestigeFx.parachuteDucks.splice(pdi, 1);
    }
  }

  // Honk Megaphone T2A (Echo Chamber): step delayed ghost echo rings
  if (combat.pendingEchoes && combat.pendingEchoes.length > 0) {
    for (var pei = combat.pendingEchoes.length - 1; pei >= 0; pei--) {
      var pe = combat.pendingEchoes[pei];
      pe.timer -= dt;
      if (pe.timer <= 0) {
        combat.pendingEchoes.splice(pei, 1);
        if (floatTexts.length < 22) addFloatText(pe.x + 18, pe.y - 12, 'HONK...honk', '#fef08a', false);
        pushCappedProjectile({
          x: pe.x, y: pe.y,
          vx: pe.vx, vy: pe.vy,
          gravity: 0,
          damage: pe.damage,
          splashRadius: 0,
          color: '#fef08a',
          style: 'honk-megaphone',
          weaponId: 'honk-megaphone',
          augmented: pe.augmented,
          source: 'main',
          isEcho: true,
          pierceLeft: pe.pierceLeft,
          piercedCount: 0,
          bounceLeft: 0,
          hitIds: [],
          knockback: pe.knockback || 0,
          armorPierce: 0,
          heavyBonus: 1,
          isCrit: false,
          isSuperCrit: false,
          critMult: 1,
          canRicochet: false,
          ricochetLeft: 0,
          isDiamond: false,
          plungerSec: 0,
          stunDur: 0,
          bossStunDur: 0,
          hmWide: pe.hmWide,
          hmSub: pe.hmSub,
          hmEarRing: pe.hmEarRing,
          spin: 0,
          trail: [],
          tarSpec: null,
          life: 3.2
        });
      }
    }
  }

  // Chaos Bell T3 (Midnight Carillon): step falling phantom golden bells
  if (combat.fallingBells && combat.fallingBells.length > 0) {
    for (var fbi = combat.fallingBells.length - 1; fbi >= 0; fbi--) {
      var fb = combat.fallingBells[fbi];
      fb.y += fb.vy * dt;
      fb.vy += 420 * dt;
      if (fb.y >= CONFIG.world.groundY - 4) {
        combat.fallingBells.splice(fbi, 1);
        addFloatText(fb.x, CONFIG.world.groundY - 34, 'TOLL!', '#fde047', true);
        spawnParticles(fb.x, CONFIG.world.groundY - 8, '#fde047', 16, 'spark', 1.1);
        spawnParticles(fb.x, CONFIG.world.groundY - 6, '#fbbf24', 10, 'firework', 1.0);
        addShake(4.0);
        sfxShoot('chaos-bell');
        if (fb.cbDinner) {
          var pulledAnyFb = false;
          for (var fbpi = 0; fbpi < state.enemies.length; fbpi++) {
            var fbpen = state.enemies[fbpi];
            if (isBossEnemy(fbpen)) continue;
            var fbdx = fb.x - fbpen.x;
            if (Math.abs(fbdx) > 4 && Math.abs(fbdx) <= fb.radius + 46) {
              var pullStepFb = Math.sign(fbdx) * Math.min(22, Math.abs(fbdx));
              fbpen.x = clamp(fbpen.x + pullStepFb, CONFIG.world.wallFrontX + 16, laneWSim - 10, fbpen.x);
              pulledAnyFb = true;
            }
          }
          if (pulledAnyFb && floatTexts.length < 22) {
            addFloatText(fb.x, CONFIG.world.groundY - 46, 'DINNER!', '#fde047', false);
          }
        }
        for (var fbei = state.enemies.length - 1; fbei >= 0; fbei--) {
          if (fbei >= state.enemies.length) fbei = state.enemies.length - 1;
          if (fbei < 0) break;
          var fben = state.enemies[fbei];
          if (!fben || fben.hp <= 0) continue;
          if (Math.abs(fben.x - fb.x) <= fb.radius) {
            var fbOpts = {
              stunDur: fb.stunDur,
              bossStunDur: fb.bossStunDur,
              migraineDur: fb.cbMigraine ? 3.5 : 0,
              migraineVuln: fb.cbMigraine ? 0.25 : 0
            };
            if (damageEnemy(fben, fb.damage, '#fde047', 'chaos-bell', 'main', fbOpts)) {
              removeEnemy(fben);
            }
          }
        }
        if (fb.cbService) {
          var nearIdx = -1;
          var nearDist = Infinity;
          for (var sti = 0; sti < CONFIG.towerSlots.length; sti++) {
            if (state.towerSlots[sti]) {
              var sd = Math.abs(CONFIG.towerSlots[sti].x - fb.x);
              if (sd < nearDist) { nearDist = sd; nearIdx = sti; }
            }
          }
          if (nearIdx >= 0) {
            var ht = state.towerSlots[nearIdx];
            ht.hasteTimer = Math.max(ht.hasteTimer || 0, 2.5);
            ht.hasteBonus = Math.max(ht.hasteBonus || 0, 0.25);
            if (floatTexts.length < 22) addFloatText(CONFIG.towerSlots[nearIdx].x, CONFIG.world.groundY - 40, 'SERVICE!', '#fde047', false);
          }
        }
      }
    }
  }

  var rateMult = getFireRateMult();
  var kingRageMult = easterFx.kingRageTimer > 0 ? 2.0 : 1.0;
  var kingCortadoMult = combat.kingCortadoTimer > 0 ? 1.35 : 1.0;
  var target = pickTargetEnemy();
  var kingStats = getKingCombatStats();
  var kingEffCd = kingStats.cooldown / Math.max(0.01, rateMult * kingRageMult * kingCortadoMult);
  var kingMinCd = CONFIG.ranking.kingMinCooldown;
  var kingSpeedOverflow = kingEffCd < kingMinCd ? (kingMinCd / kingEffCd) : 1;
  var kingActualCd = Math.max(kingMinCd, kingEffCd);
  state.weaponCooldown -= dt;
  if (!(devBenchmarkActive && devBenchmarkKingDisabled) && target && state.weaponCooldown <= 0) {
    fireMainWeapon(target, kingSpeedOverflow);
    state.weaponCooldown = kingActualCd;
  }

  // Per-slot tower simulation (independent slots across Top & Bottom banks)
  var towerMinCd = CONFIG.ranking.towerMinCooldown;
  var slots = state.towerSlots || [];
  for (var tsi = 0; tsi < CONFIG.towerSlots.length; tsi++) {
    var tower = slots[tsi];
    if (!tower) continue;
    if (tower.facing === -1 && state.enemies.length === 0) tower.facing = 1;
    if (tower.recoil > 0) tower.recoil = Math.max(0, tower.recoil - dt * 4.0);
    if (tower.panicCd > 0) tower.panicCd = Math.max(0, tower.panicCd - dt);
    if (tower.belchCd > 0) tower.belchCd = Math.max(0, tower.belchCd - dt);
    if (tower.hasteTimer > 0) {
      if (typeof devTelemetry !== 'undefined' && devTelemetry) {
        devTelemetry.onTowerBuffTick(tsi, dt);
      }
      tower.hasteTimer = Math.max(0, tower.hasteTimer - dt);
      if (tower.hasteTimer === 0) { tower.hasteBonus = 0; tower.hasteCrit = 0; tower.hasteCritMult = 0; tower.hasteJittery = false; tower.hasteHappyHour = false; }
    }
    if (tower.silenceTimer > 0) {
      tower.silenceTimer = Math.max(0, tower.silenceTimer - dt);
      continue;
    }
    var choirHaste = combat.honkChoirBuffRemaining > 0 ? CONFIG.prestigeRewards.honkChoirHasteBonus : 0;
    var towerRateMult = rateMult * (1 + choirHaste + (tower.hasteTimer > 0 ? (tower.hasteBonus || 0) : 0));
    var tTypeSpec = CONFIG.towerTypes[tower.type];
    var tLvlSpec = getTowerLevelSpec(tower);
    if (!tLvlSpec) continue;

    if (tower.type === 'archer') {
      var cafEff = getTowerTalentEffect(tower, 'caffeinated-archers');
      var panicEff = getTowerTalentEffect(tower, 'panic-volley');
      var aRawCd = (cafEff ? (tLvlSpec.cooldown * cafEff.cdMult) : tLvlSpec.cooldown) / Math.max(0.01, towerRateMult);
      var aOverflow = aRawCd < towerMinCd ? (towerMinCd / aRawCd) : 1;
      var aActualCd = Math.max(towerMinCd, aRawCd);
      if (tower.burstLeft > 0) {
        tower.burstTimer -= dt;
        if (tower.burstTimer <= 0) {
          var burstTarget = pickTowerTarget(tsi, tower);
          if (burstTarget) {
            fireArcherTower(tsi, tower, burstTarget, null, aOverflow);
            tower.burstLeft -= 1;
            tower.burstTimer = cafEff ? cafEff.burstGap : 0.14;
          } else {
            tower.burstLeft = 0;
          }
        }
      } else {
        tower.cooldown -= dt;
        if (tower.cooldown <= 0) {
          var aTarget = pickTowerTarget(tsi, tower);
          if (aTarget) {
            fireArcherTower(tsi, tower, aTarget, null, aOverflow);
            if (cafEff) {
              tower.burstLeft = cafEff.burstCount - 1;
              tower.burstTimer = cafEff.burstGap;
            }
            tower.cooldown = aActualCd;
          }
        }
      }

      if (panicEff && tower.panicCd <= 0) {
        var closeEnemy = null;
        for (var pi = 0; pi < state.enemies.length; pi++) {
          if (state.enemies[pi].x <= CONFIG.world.wallFrontX + panicEff.triggerDist) {
            if (!closeEnemy || state.enemies[pi].x < closeEnemy.x) closeEnemy = state.enemies[pi];
          }
        }
        if (closeEnemy) {
          var pSlot = CONFIG.towerSlots[tsi];
          var pFireY = getTowerFireY(pSlot, tower);
          fireArcherTower(tsi, tower, closeEnemy, panicEff.renderArrows, aOverflow * panicEff.overflowDmgMult);
          tower.panicCd = panicEff.cooldown;
          pushTalentFx({
            kind: 'fan',
            x: pSlot.x,
            y: pFireY,
            dir: closeEnemy.x >= pSlot.x ? 1 : -1,
            life: 0.34,
            maxLife: 0.34
          });
          addFloatText(pSlot.x, pFireY - 12, (Math.random() < 0.5 ? 'FLOCK!' : 'CHIRP!'), '#ffe89a', false);
        }
      }
    } else if (tower.type === 'tar') {
      var oilOwnEff = getTowerTalentEffect(tower, 'boiling-oil-surplus');
      if (oilOwnEff) {
        if (typeof tower.boilingOilCd !== 'number') tower.boilingOilCd = 4.0;
        tower.boilingOilCd = Math.max(0, tower.boilingOilCd - dt);
        if (tower.boilingOilCd <= 0 && state.enemies.length > 0) {
          var hasNearWall = false;
          for (var oi = 0; oi < state.enemies.length; oi++) {
            if (state.enemies[oi].x <= CONFIG.world.wallFrontX + oilOwnEff.triggerDist) { hasNearWall = true; break; }
          }
          if (hasNearWall) triggerBoilingOil(tower, oilOwnEff);
        }
      }
      var tarRawCd = tLvlSpec.cooldown / Math.max(0.01, towerRateMult);
      var tarOverflow = tarRawCd < towerMinCd ? (towerMinCd / tarRawCd) : 1;
      tower.cooldown -= dt;
      if (tower.cooldown <= 0) {
        var tTarget = pickTowerTarget(tsi, tower);
        if (tTarget) {
          fireTarBrazier(tsi, tower, tTarget, tarOverflow);
          tower.cooldown = Math.max(towerMinCd, tarRawCd);
        }
      }
    } else if (tower.type === 'mortar') {
      var mRawCd = tLvlSpec.cooldown / Math.max(0.01, towerRateMult);
      var mOverflow = mRawCd < towerMinCd ? (towerMinCd / mRawCd) : 1;
      tower.cooldown -= dt;
      if (tower.cooldown <= 0) {
        var mTarget = pickTowerTarget(tsi, tower);
        if (mTarget) {
          fireMortarTower(tsi, tower, mTarget, mOverflow);
          tower.cooldown = Math.max(towerMinCd, mRawCd);
        }
      }
    } else if (tower.type === 'frost') {
      var deepAuraEff = getTowerTalentEffect(tower, 'deep-chill');
      // Emergency Igloo Wall (T3B): every 14s in combat, slides an Igloo Block onto mid-lane (max 1 per Seal)
      var iglooEff = getTowerTalentEffect(tower, 'glacier-barricade');
      if (iglooEff && state.enemies.length > 0) {
        if (typeof tower.iglooCd !== 'number') tower.iglooCd = 4.0;
        tower.iglooCd = Math.max(0, tower.iglooCd - dt);
        if (tower.iglooCd <= 0) {
          var hasOwnIgloo = false;
          for (var igc = 0; igc < combat.iglooBlocks.length; igc++) {
            if (combat.iglooBlocks[igc].slotIdx === tsi) { hasOwnIgloo = true; break; }
          }
          if (!hasOwnIgloo && combat.iglooBlocks.length < 6) {
            tower.iglooCd = iglooEff.interval || 14.0;
            var igFrontX = CONFIG.world.wallFrontX + 125;
            for (var ige = 0; ige < state.enemies.length; ige++) {
              var igMob = state.enemies[ige];
              if (!igMob.flying && !isBossEnemy(igMob) && igMob.x > CONFIG.world.wallFrontX + 45) {
                igFrontX = Math.min(igFrontX, igMob.x - 16);
              }
            }
            igFrontX = clamp(igFrontX, CONFIG.world.wallFrontX + 54, laneWSim - 50, CONFIG.world.wallFrontX + 125);
            combat.iglooBlocks.push({
              slotIdx: tsi,
              x: igFrontX,
              remaining: iglooEff.duration || 4.5,
              maxLife: iglooEff.duration || 4.5,
              damage: Math.min(CONFIG.ranking.maxStatClamp, Math.max(1, cleanNum(tLvlSpec.damage * (iglooEff.novaDmgMult || 1.80)))),
              novaRadius: iglooEff.novaRadius || 72,
              chillSlow: iglooEff.chillSlow || 0.35,
              chillDur: iglooEff.chillDur || 3.0
            });
            spawnParticles(igFrontX, CONFIG.world.groundY - 10, '#e0f2fe', 10, 'spark', 0.85);
            if (floatTexts.length < 22) {
              addFloatText(igFrontX, CONFIG.world.groundY - 30, 'IGLOO!', '#bae6fd', false);
            }
          }
        }
      }
      // Blizzard Totem passive wide AoE chill aura
      if (tLvlSpec.chillAuraRadius && tLvlSpec.chillAuraRadius > 0) {
        var fSlot = CONFIG.towerSlots[tsi];
        var auraSlowCap = deepAuraEff ? deepAuraEff.slowCap : CONFIG.ranking.frostSlowCap;
        var cappedAuraSlow = Math.min(auraSlowCap, (tLvlSpec.slow || 0.24) + (deepAuraEff ? deepAuraEff.bonusSlow : 0));
        var auraCbEff = getTowerTalentEffect(tower, 'cryo-brittle');
        var auraFbEff = getTowerTalentEffect(tower, 'frostbite-bite');
        var auraTwEff = getTowerTalentEffect(tower, 'synergy-seal-songbird');
        var auraSsEff = getTowerTalentEffect(tower, 'shatter-storm');
        var auraSealBase = (auraFbEff || auraTwEff || auraSsEff)
          ? (CONFIG.towerTypes.frost.levels[1].damage * getRankPowerMult(Math.max(1, Math.floor(tower.rank || 1))) * getPrestigeDamageMult())
          : 0;
        var auraFbDps = auraFbEff ? Math.min(CONFIG.ranking.maxStatClamp, Math.max(1, cleanNum(auraSealBase * (auraFbEff.dpsMult || 0.65)))) : 0;
        var auraTwSnap = auraTwEff ? {
          bonusMult: auraTwEff.bonusMult || 0.25,
          sealDmg: Math.min(CONFIG.ranking.maxStatClamp, Math.max(1, cleanNum(auraSealBase * (auraTwEff.sealDmgMult || 0.45)))),
          radius: auraTwEff.radius || 56,
          chillSlow: auraTwEff.chillSlow || 0.24,
          chillDur: auraTwEff.chillDur || 2.5,
          procCd: auraTwEff.procCd || 0.55
        } : null;
        var auraSsSnap = auraSsEff ? {
          shardCount: auraSsEff.shardCount || 5,
          shardDmg: Math.min(CONFIG.ranking.maxStatClamp, Math.max(1, cleanNum(auraSealBase * (auraSsEff.sealDmgMult || 0.55)))),
          chillSlow: auraSsEff.chillSlow || 0.25,
          chillDur: auraSsEff.chillDur || 1.0
        } : null;
        for (var fai = 0; fai < state.enemies.length; fai++) {
          var fen = state.enemies[fai];
          if (Math.abs(fen.x - fSlot.x) <= tLvlSpec.chillAuraRadius) {
            var effAuraSlow = cappedAuraSlow * (1 - (fen.slowResist || 0));
            fen.chillTimer = Math.max(fen.chillTimer || 0, 0.35 + (deepAuraEff ? deepAuraEff.bonusDur : 0));
            fen.chillSlow = Math.max(fen.chillSlow || 0, effAuraSlow);
            if (tLvlSpec.chillVuln > 0) {
              fen.chillVuln = Math.max(fen.chillVuln || 0, tLvlSpec.chillVuln);
            }
            if (auraCbEff) {
              fen.cryoBrittle = true;
              fen.cryoBrittleMult = Math.max(fen.cryoBrittleMult || 1, auraCbEff.bonusMult || 1.35);
              fen.cryoBrittleCrack = Math.max(fen.cryoBrittleCrack || 0, auraCbEff.armorCrack || 0.15);
            }
            if (auraFbDps > 0) {
              fen.frostbiteDps = Math.max(fen.frostbiteDps || 0, auraFbDps);
              fen.frostbiteDroolMult = Math.max(fen.frostbiteDroolMult || 1, auraFbEff.droolRateMult || 2.0);
              fen.frostbiteArmorPierce = Math.max(fen.frostbiteArmorPierce || 0, auraFbEff.armorPierce || 0.50);
            }
            if (auraTwSnap && (!fen.chillTailwind || auraTwSnap.sealDmg >= (fen.chillTailwind.sealDmg || 0))) {
              fen.chillTailwind = auraTwSnap;
            }
            if (auraSsSnap && (!fen.shatterSpec || auraSsSnap.shardDmg >= (fen.shatterSpec.shardDmg || 0))) {
              fen.shatterSpec = auraSsSnap;
            }
          }
        }
      }
      var fRawCd = tLvlSpec.cooldown / Math.max(0.01, towerRateMult);
      var fOverflow = fRawCd < towerMinCd ? (towerMinCd / fRawCd) : 1;
      tower.cooldown -= dt;
      if (tower.cooldown <= 0) {
        var fTarget = pickTowerTarget(tsi, tower);
        if (fTarget) {
          fireFrostObelisk(tsi, tower, fTarget, fOverflow);
          tower.cooldown = Math.max(towerMinCd, fRawCd);
        }
      }
    } else if (tower.type === 'alchemist') {
      var alRawCd = tLvlSpec.cooldown / Math.max(0.01, towerRateMult);
      var alOverflow = alRawCd < towerMinCd ? (towerMinCd / alRawCd) : 1;
      tower.cooldown -= dt;
      if (tower.cooldown <= 0) {
        var alTarget = pickTowerTarget(tsi, tower);
        if (alTarget || (tLvlSpec.hasteBonus > 0 && state.enemies.length > 0)) {
          fireAlchemistLab(tsi, tower, alTarget, alOverflow);
          tower.cooldown = Math.max(towerMinCd, alRawCd);
        }
      }
    } else if (tower.type === 'ballista') {
      var blRawCd = tLvlSpec.cooldown / Math.max(0.01, towerRateMult);
      var blOverflow = blRawCd < towerMinCd ? (towerMinCd / blRawCd) : 1;
      tower.cooldown -= dt;
      if (tower.cooldown <= 0) {
        var blTarget = pickTowerTarget(tsi, tower);
        if (blTarget) {
          fireBallistaTurret(tsi, tower, blTarget, blOverflow);
          tower.cooldown = Math.max(towerMinCd, blRawCd);
        }
      }
    }
  }

  for (var pr = state.projectiles.length - 1; pr >= 0; pr--) {
    var proj = state.projectiles[pr];
    if (!proj.trail) proj.trail = [];
    proj.trail.push({ x: proj.x, y: proj.y });
    if (proj.trail.length > (proj.style === 'arcane' || proj.style === 'boulder' ? 8 : 5)) proj.trail.shift();

    // Butter Knife T2A (Toast Boomerang): pause mid-lane and spin back toward the Keep
    if (proj.bkBoomerang && proj.style === 'butter-knife') {
      proj.boomerangTimer = (proj.boomerangTimer || 0) - dt;
      if (proj.boomerangPhase === 0 && proj.boomerangTimer <= 0) {
        proj.boomerangPhase = 1;
        proj.boomerangTimer = 0.14;
        proj.origVx = proj.vx;
        proj.vx *= 0.15;
        proj.vy = 0;
        proj.gravity = 0;
        addFloatText(proj.x, proj.y - 10, 'SWISH!', '#fde047', false);
      } else if (proj.boomerangPhase === 1 && proj.boomerangTimer <= 0) {
        proj.boomerangPhase = 2;
        proj.vx = -Math.max(240, Math.abs(proj.origVx || 280));
        proj.vy = 0;
        proj.y = Math.min(CONFIG.world.groundY - 12, Math.max(proj.y, CONFIG.world.groundY - 26));
        proj.hitIds = [];
        proj.damage = Math.max(1, cleanNum(proj.damage * 0.85));
        proj.pierceLeft = Math.max(proj.pierceLeft || 0, 3);
      } else if (proj.boomerangPhase === 2 && proj.x <= CONFIG.world.kingX + 12) {
        proj.life = 0;
      }
    }

    // Baguette Launcher T1C (Boomerang Croissant): arc over shielded frontliners then loop back
    if (proj.blCroissant && proj.style === 'baguette-launcher') {
      proj.croissantTimer = (proj.croissantTimer || 0) - dt;
      proj.spin = (proj.spin || 0) + dt * 18;
      if (proj.croissantPhase === 0 && proj.croissantTimer <= 0) {
        proj.croissantPhase = 1;
        proj.vx = -Math.max(240, Math.abs(proj.vx || 260) * 0.90);
        proj.vy = 0;
        proj.gravity = 0;
        proj.y = CONFIG.world.groundY - 14;
        proj.hitIds = [];
        proj.damage = Math.max(1, cleanNum(proj.damage * 0.85));
        if (floatTexts.length < 22) addFloatText(proj.x, proj.y - 12, 'CROISSANT!', '#fde047', false);
      } else if (proj.croissantPhase === 1 && proj.x <= CONFIG.world.kingX + 14) {
        proj.life = 0;
      }
    }

    proj.x += proj.vx * dt;
    proj.y += proj.vy * dt;
    proj.vy += proj.gravity * dt;
    if (proj.rollingBoulder) {
      proj.y = CONFIG.world.groundY - 7;
      proj.rollDist = (proj.rollDist || 0) + Math.abs(proj.vx * dt);
      proj.spin = (proj.spin || 0) + dt * 16;
    }
    if (proj.style === 'destiny-cart' && proj.dcDrift && !proj.isMiniCart) {
      proj.y = CONFIG.world.groundY - 12 - Math.abs(Math.sin(anim.time * 15 + (proj.spin || 0))) * 26;
    }
    if (proj.style === 'destiny-cart' && proj.dcExpress && !proj.expressBounced && proj.x >= laneW - 14) {
      proj.x = laneW - 14;
      proj.vx = -Math.abs(proj.vx);
      proj.expressBounced = true;
      proj.hitIds = [];
      proj.life = Math.max(proj.life, 3.2);
      spawnParticles(proj.x, proj.y, '#e2e8f0', 8, 'spark', 0.85);
      if (floatTexts.length < 22) addFloatText(proj.x - 16, proj.y - 18, 'EXPRESS!', '#e2e8f0', false);
    }
    if (proj.style === 'destiny-cart' && proj.dcSpill && Math.abs(proj.x - (proj.lastSpillX || 0)) >= 52 && proj.x >= CONFIG.world.wallFrontX + 18 && proj.x <= laneW - 20) {
      proj.lastSpillX = proj.x;
      if (!proj.spillPopped) {
        proj.spillPopped = true;
        addFloatText(proj.x, CONFIG.world.groundY - 22, 'SPILL!', '#bae6fd', false);
      }
      pushCappedTarZone({
        x: clamp(proj.x, CONFIG.world.wallFrontX + 20, laneW - 24, proj.x),
        radius: 30,
        slow: 0.35,
        dps: 0,
        remaining: 3.5,
        aisleSpill: true
      });
    }
    if (proj.style === 'soup-can') {
      proj.y = CONFIG.world.groundY - 5;
      proj.spin = (proj.spin || 0) + dt * 18;
    }
    if (proj.style === 'spoon' || proj.style === 'butter-knife' || proj.style === 'bread-slingshot' || proj.style === 'rubber-duck-trebuchet' || proj.style === 'royal-rake' || (proj.mutated50 && (proj.style === 'frost' || proj.style === 'bolt'))) {
      proj.spin = (proj.spin || 0) + dt * (proj.style === 'butter-knife' || proj.style === 'royal-rake' || (proj.mutated50 && proj.style === 'bolt') ? 20 : 14);
    }
    if (proj.style === 'honk-megaphone') {
      proj.spin = (proj.spin || 0) + dt * 10;
    }
    if (proj.style === 'yeet-a-goose' && Math.random() < dt * 18) {
      spawnParticles(proj.x - 3, proj.y, proj.ygHiss ? '#fb923c' : '#f8fafc', 1, proj.ygHiss ? 'spark' : 'splinter', 0.35);
    }
    if (proj.style === 'destiny-cart' && Math.random() < dt * 26) {
      spawnParticles(proj.x - 4, proj.y + 4, proj.isMiniCart ? '#f472b6' : (proj.dcExpress ? '#e2e8f0' : '#fde047'), 1, 'spark', 0.45);
    }
    if (proj.mutated50) {
      if (proj.style === 'arrow' && Math.random() < dt * 22) {
        spawnParticles(proj.x, proj.y, '#fde047', 1, 'spark', 0.3);
      } else if (proj.style === 'mortar' && Math.random() < dt * 24) {
        spawnParticles(proj.x, proj.y, '#f97316', 1, 'spark', 0.45);
      } else if (proj.style === 'frost' && Math.random() < dt * 14) {
        spawnParticles(proj.x, proj.y, '#e0f2fe', 1, 'spark', 0.35);
      } else if (proj.style === 'acid' && Math.random() < dt * 18) {
        spawnParticles(proj.x, proj.y, '#a3e635', 1, 'spark', 0.35);
      }
    }
    if (proj.style === 'butter-knife' && Math.random() < dt * 16) {
      spawnParticles(proj.x, proj.y, '#fde047', 1, 'spark', 0.35);
    }
    if (proj.style === 'baguette-launcher' && Math.random() < dt * 20) {
      spawnParticles(proj.x, proj.y, '#e2e8f0', 1, 'smoke', 0.3);
    }
    if (proj.style === 'boulder' && Math.random() < dt * 24) {
      spawnParticles(proj.x, proj.y, '#f97316', 1, 'spark', 0.4);
    }
    if (proj.style === 'mortar' && Math.random() < dt * 16) {
      spawnParticles(proj.x, proj.y, '#cfd6df', 1, 'smoke', 0.3);
    }
    proj.life -= dt;
    var remove = proj.life <= 0 || proj.x > laneW + 80 || proj.x < -30;

    // Toadstool T3 (The Fairy Ring): any non-mortar projectile passing over an active ring pops a bonus mini-spore shell!
    if (!remove && proj.source !== 'mortar' && combat.fairyRings && combat.fairyRings.length > 0 && state.enemies.length > 0) {
      for (var pfr = 0; pfr < combat.fairyRings.length; pfr++) {
        var ring = combat.fairyRings[pfr];
        if (ring.cd > 0) continue;
        if (Math.abs(proj.x - ring.x) <= ring.radius && proj.y >= CONFIG.world.groundY - 70) {
          ring.cd = 0.35;
          var nearMob = state.enemies[0];
          var nearD = Math.abs(nearMob.x - ring.x);
          for (var nmi = 1; nmi < state.enemies.length; nmi++) {
            var nmd = Math.abs(state.enemies[nmi].x - ring.x);
            if (nmd < nearD) { nearD = nmd; nearMob = state.enemies[nmi]; }
          }
          var fdx = nearMob.x - ring.x;
          var fdy = (nearMob.y - nearMob.radius) - (CONFIG.world.groundY - 8);
          var fdist = Math.max(1, Math.hypot(fdx, fdy));
          pushCappedProjectile({
            x: ring.x, y: CONFIG.world.groundY - 10,
            vx: (fdx / fdist) * 260,
            vy: -130,
            gravity: 300,
            damage: ring.damage,
            splashRadius: 28,
            color: '#e879f9',
            style: 'mortar',
            source: 'mortar',
            towerLvl: 4,
            isBomblet: true,
            extraBomblets: 0,
            pierceLeft: 0,
            hitIds: [],
            knockback: 0,
            armorPierce: 0.50,
            heavyBonus: 1,
            stunDur: 0,
            isCrit: false,
            canRicochet: false,
            ricochetLeft: 0,
            isDiamond: false,
            spin: 0,
            trail: [],
            tarSpec: null,
            life: 1.4
          });
          spawnParticles(ring.x, CONFIG.world.groundY - 6, '#e879f9', 6, 'spark', 0.85);
          if (floatTexts.length < 22) {
            addFloatText(ring.x, CONFIG.world.groundY - 24, 'FAIRY RING!', '#f0abfc', false);
          }
          break;
        }
      }
    }

    if (proj.style === 'tar' && proj.vy >= 0 && proj.y >= CONFIG.world.groundY - 2) {
      var ts = proj.tarSpec || { slow: 0.34, dps: 7, radius: 40, duration: 4.4 };
      pushCappedTarZone({
        x: clamp(proj.x, CONFIG.world.wallFrontX + 20, laneW - 24, 320),
        radius: ts.radius,
        slow: ts.slow,
        slowCap: ts.slowCap || CONFIG.economy.tarSlowCap,
        dps: ts.dps,
        remaining: ts.duration,
        mutated50: Boolean(ts.mutated50 || proj.mutated50),
        chunkyGravy: Boolean(ts.chunkyGravy),
        chunkyCoatDur: ts.chunkyCoatDur || 0,
        flamingCroutons: Boolean(ts.flamingCroutons),
        burnDpsMult: ts.burnDpsMult || 0,
        refluxDmg: ts.refluxDmg || 0,
        refluxRadius: ts.refluxRadius || 48,
        refluxCd: ts.refluxCd || 0.60,
        monsoonRootDur: ts.monsoonRootDur || 0,
        monsoonRootImmuneCd: ts.monsoonRootImmuneCd || 3.5,
        bogAcidMult: ts.bogAcidMult || 1
      });
      spawnParticles(proj.x, CONFIG.world.groundY - 3, (proj.mutated50 || isTreasuryActive('gold-moat')) ? '#f5c94c' : '#1d222b', 12, 'smoke', 0.65);
      spawnParticles(proj.x, CONFIG.world.groundY - 3, proj.mutated50 ? '#f97316' : (isTreasuryActive('gold-moat') ? '#ffe89a' : '#f59e0b'), 6, 'spark', 0.7);
      for (var ti = state.enemies.length - 1; ti >= 0; ti--) {
        if (ti >= state.enemies.length) ti = state.enemies.length - 1;
        if (ti < 0) break;
        var tMob = state.enemies[ti];
        if (!tMob || tMob.hp <= 0) continue;
        if (!tMob.flying && !tMob.burrowed && !(tMob.moveStyle === 'hop' && (tMob.hopY || 0) > 2) && Math.abs(tMob.x - proj.x) <= ts.radius) {
          if (damageEnemy(tMob, proj.damage, '#f59e0b', 'tar', 'tar', { sourceSlotIdx: proj.sourceSlotIdx })) removeEnemy(tMob);
        }
      }
      remove = true;
    } else if (!remove && proj.style !== 'tar' && !(proj.style === 'mortar' && proj.vy < 0)) {
      var projSrc = proj.source || (proj.style === 'arrow' ? 'arrow' : (proj.style === 'boulder' ? 'trebuchet' : (proj.style === 'mortar' ? 'mortar' : 'main')));
      var pendingLaser = null;
      for (var hi = state.enemies.length - 1; hi >= 0; hi--) {
        if (hi >= state.enemies.length) hi = state.enemies.length - 1;
        if (hi < 0) break;
        var cand = state.enemies[hi];
        if (!cand || cand.hp <= 0) continue;
        if (proj.hitIds && proj.hitIds.indexOf(cand.id) !== -1) continue;
        var hitCenterY = cand.burrowed ? (cand.y - 4) : (cand.y - cand.radius);
        var hitRad = cand.burrowed ? Math.max(4, cand.radius * 0.48) : cand.radius;
        var hitMatched = false;
        if (proj.hmSonicBoom) {
          hitMatched = Math.abs(proj.x - cand.x) <= hitRad + 16;
        } else if (proj.hmWide) {
          hitMatched = Math.abs(proj.x - cand.x) <= hitRad + 10 && Math.abs(proj.y - hitCenterY) <= (hitRad + 22) * 1.30;
        } else if (proj.bkSkim || proj.ygHiss) {
          hitMatched = !cand.flying && Math.abs(proj.x - cand.x) <= hitRad + 10;
        } else if (proj.bkBoomerang && proj.boomerangPhase === 2) {
          hitMatched = Math.abs(proj.x - cand.x) <= hitRad + 12 && Math.abs(proj.y - hitCenterY) <= hitRad + 28;
        } else if (proj.blCroissant) {
          if (proj.croissantPhase === 0 && (cand.type === 'shielder' || cand.type === 'raccoon-tank')) {
            hitMatched = false;
          } else {
            hitMatched = Math.abs(proj.x - cand.x) <= hitRad + 14 && Math.abs(proj.y - hitCenterY) <= hitRad + 26;
          }
        } else if (proj.style === 'royal-rake' && proj.rrHedge) {
          hitMatched = Math.abs(proj.x - cand.x) <= hitRad + 16 && Math.abs(proj.y - hitCenterY) <= hitRad + 28;
        } else if (proj.style === 'destiny-cart' && proj.dcDrift) {
          hitMatched = Math.abs(proj.x - cand.x) <= hitRad + 12 && Math.abs(proj.y - hitCenterY) <= hitRad + 28;
        } else {
          hitMatched = Math.hypot(proj.x - cand.x, proj.y - hitCenterY) <= hitRad + 7;
        }
        if (hitMatched) {
          if (proj.splashRadius > 0) {
            if (KING_WEAPON_BY_ID[proj.style]) {
              var spImpSz = (proj.megaDuck || proj.giantChallah || proj.giantPlunger) ? 20 : (proj.isDuckling || proj.isCrumbPellet ? 10 : 16);
              spawnWeaponImpactFx(proj.style, proj.x, proj.y, spImpSz);
            }
            if (proj.style === 'bread-slingshot') {
              spawnParticles(proj.x, proj.y, proj.augmented ? '#bef264' : '#d99b52', proj.augmented ? 11 : 9, 'splinter', 0.9);
              spawnParticles(proj.x, proj.y, '#fde68a', 5, 'dust', 0.7);
              if (floatTexts.length < 22) {
                if (proj.giantChallah) addFloatText(proj.x, proj.y - 16, 'CARB COMA!', '#fde68a', true);
                else if (proj.bsPretzel && !cand.flying) addFloatText(proj.x, proj.y - 12, 'PRETZEL!', '#fde68a', false);
                else if (proj.bsOven) addFloatText(proj.x, proj.y - 12, 'TOASTY!', '#fb923c', false);
                else if (proj.bsStale && (isHeavyEnemy(cand) || (cand.armor || 0) > 0)) addFloatText(proj.x, proj.y - 12, 'CLONK!', '#fde68a', false);
                else if (proj.augmented) addFloatText(proj.x, proj.y - 12, 'CRUNCH!', '#bef264', false);
              }
            } else if (proj.style === 'chaos-bell') {
              spawnParticles(proj.x, proj.y, '#fbbf24', proj.augmented ? 14 : 9, 'spark', proj.augmented ? 1.1 : 0.95);
              if (floatTexts.length < 22) addFloatText(proj.x, proj.y - 12, proj.cbMigraine ? 'MY EARS!' : (proj.augmented ? 'BONG!!' : 'CLANG!'), '#fde047', Boolean(proj.augmented));
              if (proj.cbDinner) {
                var pulledAnyCb = false;
                for (var cdi = 0; cdi < state.enemies.length; cdi++) {
                  var cden = state.enemies[cdi];
                  if (isBossEnemy(cden)) continue;
                  var cddx = proj.x - cden.x;
                  if (Math.abs(cddx) > 4 && Math.abs(cddx) <= proj.splashRadius + 46) {
                    var pullStepCb = Math.sign(cddx) * Math.min(22, Math.abs(cddx));
                    cden.x = clamp(cden.x + pullStepCb, CONFIG.world.wallFrontX + 16, laneW - 10, cden.x);
                    pulledAnyCb = true;
                  }
                }
                if (pulledAnyCb && floatTexts.length < 22) {
                  addFloatText(proj.x, proj.y - 24, 'DINNER!', '#fde047', false);
                }
              }
              if (proj.cbService) {
                var nearTIdx = -1;
                var nearTDist = Infinity;
                for (var cti = 0; cti < CONFIG.towerSlots.length; cti++) {
                  if (state.towerSlots[cti]) {
                    var ctd = Math.abs(CONFIG.towerSlots[cti].x - proj.x);
                    if (ctd < nearTDist) { nearTDist = ctd; nearTIdx = cti; }
                  }
                }
                if (nearTIdx >= 0) {
                  var cHypeT = state.towerSlots[nearTIdx];
                  cHypeT.hasteTimer = Math.max(cHypeT.hasteTimer || 0, 2.5);
                  cHypeT.hasteBonus = Math.max(cHypeT.hasteBonus || 0, 0.25);
                  if (floatTexts.length < 22) addFloatText(CONFIG.towerSlots[nearTIdx].x, CONFIG.world.groundY - 40, 'SERVICE!', '#fde047', false);
                }
              }
            } else if (proj.style === 'baguette-launcher') {
              spawnParticles(proj.x, proj.y, '#f5c94c', proj.augmented ? 15 : 11, 'splinter', 1.05);
              spawnParticles(proj.x, proj.y, '#cfd6df', 6, 'smoke', 0.75);
              if (proj.blHeavy) {
                if (floatTexts.length < 22) addFloatText(proj.x, proj.y - 14, 'SOURDOUGH!', '#fde68a', false);
              } else if (proj.blCrust) {
                if (floatTexts.length < 22) addFloatText(proj.x, proj.y - 14, 'CRACK!', '#fde68a', false);
              } else if (proj.augmented) {
                if (floatTexts.length < 22) addFloatText(proj.x, proj.y - 14, 'CRUST!', '#fde68a', false);
              }
              if (proj.blGarlic) {
                if (floatTexts.length < 22) addFloatText(proj.x, CONFIG.world.groundY - 18, 'GARLIC!', '#fef08a', false);
                pushCappedTarZone({
                  x: clamp(proj.x, CONFIG.world.wallFrontX + 20, laneW - 24, proj.x),
                  radius: 36,
                  slow: 0.30,
                  dps: 0,
                  remaining: 3.5,
                  garlicButter: true
                });
              }
              if (proj.blTruffle) {
                if (combat.sporeClouds.length >= 10) combat.sporeClouds.shift();
                combat.sporeClouds.push({
                  x: clamp(proj.x, CONFIG.world.wallFrontX + 18, laneW - 18, proj.x),
                  radius: 40,
                  dps: Math.max(1, cleanNum((proj.kingShotDmg || proj.damage) * 0.25)),
                  driftVx: (Math.random() - 0.5) * 10,
                  tickTimer: 0.25,
                  remaining: 2.5,
                  maxLife: 2.5
                });
              }
              if (proj.augmented || proj.blCrust) {
                // Artisan Sourdough Cannon / Crust Fragmentation: 4 crunchy crust sparks splash nearby enemies
                var shrapSpec = KING_WEAPON_BY_ID['baguette-launcher'];
                var shrapRatio = proj.augmented ? ((shrapSpec && shrapSpec.augment && shrapSpec.augment.shrapnelDmgRatio) || 0.40) : 0.38;
                var shrapMax = (proj.augmented && proj.blCrust) ? 6 : (proj.blCrust ? 4 : 3);
                var shrapHits = 0;
                for (var shIdx = state.enemies.length - 1; shIdx >= 0 && shrapHits < shrapMax; shIdx--) {
                  if (shIdx >= state.enemies.length) shIdx = state.enemies.length - 1;
                  if (shIdx < 0) break;
                  var shen = state.enemies[shIdx];
                  if (!shen || shen.hp <= 0) continue;
                  if (shen.id !== cand.id && Math.abs(shen.x - proj.x) <= proj.splashRadius + 34) {
                    spawnParticles(shen.x, shen.y - shen.radius, '#fde68a', 4, 'spark', 0.7);
                    if (damageEnemy(shen, Math.max(1, cleanNum(proj.damage * shrapRatio)), '#fde68a', 'baguette-launcher', 'main', { knockback: 4, blTruffle: Boolean(proj.blTruffle), kingShotDmg: proj.kingShotDmg || proj.damage })) {
                      removeEnemy(shen);
                    }
                    shrapHits += 1;
                  }
                }
              }
              addShake(proj.augmented ? 3.4 : 2.8);
            } else if (proj.style === 'rubber-duck-trebuchet') {
              var duckCols = proj.megaDuck
                ? ['#fde047', '#f472b6', '#38bdf8', '#4ade80', '#e879f9', '#fb923c']
                : (proj.augmented ? ['#fde047', '#f472b6', '#38bdf8', '#4ade80', '#e879f9'] : ['#fde047', '#f472b6', '#38bdf8', '#4ade80']);
              var duckPCount = proj.isDuckling ? 2 : (proj.megaDuck ? 5 : (proj.augmented ? 4 : 3));
              duckCols.forEach(function (cc) {
                spawnParticles(proj.x, proj.y, cc, duckPCount, 'firework', proj.megaDuck ? 1.15 : 0.95);
              });
              if (proj.megaDuck) {
                addFloatText(proj.x, proj.y - 18, 'QUACKZILLA!', '#fde047', true);
              } else if (proj.isDuckling) {
                addFloatText(proj.x, proj.y - 10, 'PEEP!', '#fef08a', false);
              } else if (proj.rdBathSalts && (cand.inTar || (cand.chillTimer || 0) > 0 || (cand.freezeTimer || 0) > 0)) {
                addFloatText(proj.x, proj.y - 16, 'FIZZ!', '#67e8f9', false);
              } else {
                addFloatText(proj.x, proj.y - 14, proj.augmented ? 'SQUEAK!!' : 'SQUEAK!', proj.augmented ? '#f0abfc' : '#fde047', Boolean(proj.augmented));
              }
              if (proj.rdBubble && !proj.isDuckling) {
                addFloatText(proj.x, CONFIG.world.groundY - 22, 'SUDS!', '#bae6fd', false);
                pushCappedTarZone({
                  x: clamp(proj.x, CONFIG.world.wallFrontX + 20, laneW - 24, proj.x),
                  radius: 44,
                  slow: 0.30,
                  dps: Math.max(1, cleanNum(proj.damage * 0.24)),
                  remaining: 3.5,
                  soapZone: true
                });
              }
              if (proj.rdDucklings && !proj.isDuckling) {
                addFloatText(proj.x, proj.y - 22, 'PEEP!', '#fde047', false);
                [-95, 0, 95].forEach(function (dvx, didx) {
                  pushCappedProjectile({
                    x: proj.x, y: Math.min(proj.y, CONFIG.world.groundY - 12),
                    vx: dvx,
                    vy: -135 - (didx === 1 ? 30 : 0),
                    gravity: 340,
                    damage: Math.max(1, cleanNum(proj.damage * 0.45)),
                    splashRadius: 28,
                    color: '#fde047',
                    style: 'rubber-duck-trebuchet',
                    weaponId: 'rubber-duck-trebuchet',
                    source: 'main',
                    isDuckling: true,
                    rdSqueaker: Boolean(proj.rdSqueaker),
                    rdBathSalts: Boolean(proj.rdBathSalts),
                    pierceLeft: 0,
                    piercedCount: 0,
                    hitIds: [],
                    knockback: proj.rdSqueaker ? 10 : 4,
                    armorPierce: 0,
                    heavyBonus: 1,
                    isCrit: false,
                    isSuperCrit: false,
                    critMult: 1,
                    canRicochet: false,
                    ricochetLeft: 0,
                    isDiamond: false,
                    spin: didx,
                    trail: [],
                    tarSpec: null,
                    life: 1.15
                  });
                });
              }
              if (proj.rdJacuzzi && !proj.isDuckling) {
                for (var jzi = 0; jzi < state.tarZones.length; jzi++) {
                  var jz = state.tarZones[jzi];
                  if (!jz.soapZone && !jz.garlicButter && !jz.coffeePuddle && !jz.aisleSpill && Math.abs(jz.x - proj.x) <= jz.radius + 54) {
                    jz.jacuzziTimer = 4.0;
                    jz.jacuzziTick = 0.25;
                    jz.jacuzziDmg = Math.max(1, cleanNum((proj.kingShotDmg || proj.damage) * 0.45));
                    jz.remaining = Math.max(jz.remaining, 4.5);
                    spawnParticles(jz.x, CONFIG.world.groundY - 10, '#fde047', 7, 'spark', 0.85);
                    if (floatTexts.length < 22) addFloatText(jz.x, CONFIG.world.groundY - 26, 'JACUZZI!', '#fde047', false);
                  }
                }
              }
              addShake(proj.megaDuck ? 4.4 : (proj.isDuckling ? 1.2 : (proj.augmented ? 3.8 : 3.2)));
            } else if (proj.style === 'royal-rake') {
              spawnParticles(proj.x, proj.y, proj.augmented ? '#f5c94c' : '#4ade80', proj.augmented ? 3 : 2, 'splinter', 0.7);
              spawnParticles(proj.x, proj.y, '#fde047', proj.augmented ? 2 : 1, 'spark', 0.65);
              if (!(combat.rakeFloatCd > 0) && floatTexts.length < 22) {
                if (proj.rrSlapstick && Math.random() < 0.7) {
                  addFloatText(proj.x, proj.y - 14, 'WHACK!', '#fef08a', false);
                  combat.rakeFloatCd = 0.28;
                } else if (proj.rrIntoLake && Math.random() < 0.65) {
                  addFloatText(proj.x, proj.y - 16, 'INTO THE LAKE!', '#7dd3fc', false);
                  combat.rakeFloatCd = 0.28;
                } else if (proj.rrSabotage && Math.random() < 0.65) {
                  addFloatText(proj.x, proj.y - 14, 'STOLEN!', '#f5c94c', false);
                  combat.rakeFloatCd = 0.28;
                } else if (proj.augmented) {
                  addFloatText(proj.x, proj.y - 12, 'CHAOS!', '#fef08a', false);
                  combat.rakeFloatCd = 0.28;
                }
              }
              if (proj.rrCyclone) {
                if (!(combat.leafSwooshCd > 0) && floatTexts.length < 22) {
                  addFloatText(proj.x, proj.y - 22, 'SWOOSH!', '#4ade80', false);
                  combat.leafSwooshCd = 0.30;
                }
                var lvY = Math.min(proj.y, CONFIG.world.groundY - 12);
                var mergedVortex = false;
                for (var lvm = 0; lvm < prestigeFx.leafVortices.length; lvm++) {
                  var existingLv = prestigeFx.leafVortices[lvm];
                  if (Math.abs(existingLv.x - proj.x) <= 28) {
                    existingLv.x = existingLv.x * 0.6 + proj.x * 0.4;
                    existingLv.y = Math.min(existingLv.y, lvY);
                    existingLv.life = existingLv.maxLife;
                    mergedVortex = true;
                    break;
                  }
                }
                if (!mergedVortex) {
                  if (prestigeFx.leafVortices.length >= 6) prestigeFx.leafVortices.shift();
                  prestigeFx.leafVortices.push({ x: proj.x, y: lvY, life: 0.45, maxLife: 0.45 });
                }
                if (prestigeFx.comboBursts.length < 18) {
                  pushCappedComboBurst({
                    x: proj.x,
                    radius: 46,
                    dmg: Math.max(1, cleanNum(proj.damage * 0.65)),
                    color: '#4ade80'
                  });
                }
              }
            } else {
              spawnParticles(proj.x, proj.y, proj.style === 'mortar' ? '#f97316' : proj.color, proj.style === 'cannon' || proj.style === 'boulder' || proj.style === 'mortar' ? 14 : 10, 'spark', 1.1);
              if (proj.style === 'mortar') {
                spawnParticles(proj.x, proj.y, '#ef4444', 4, 'spark', 0.9);
                spawnParticles(proj.x, proj.y, '#fef3c7', 4, 'spark', 0.85);
                spawnParticles(proj.x, proj.y, '#f5c94c', 3, 'spark', 0.9);
              }
              if (proj.style === 'cannon' || proj.style === 'boulder' || proj.style === 'mortar') {
                spawnParticles(proj.x, proj.y, '#cfd6df', 7, 'smoke', 0.8);
                addShake(proj.style === 'boulder' ? 4.4 : (proj.style === 'mortar' ? 2.1 : 3.6));
              }
            }
            var hitCandId = cand.id;
            var hitCandX = cand.x;
            var hitCandY = cand.y - cand.radius;
            if (proj.style === 'acid') {
              if (proj.corrosiveSplash) {
                pushTalentFx({
                  kind: 'ring',
                  style: 'foam',
                  x: proj.x,
                  y: proj.y,
                  maxR: proj.splashRadius || 46,
                  color: '#fef3c7',
                  color2: '#86efac',
                  life: 0.32,
                  maxLife: 0.32
                });
                if (floatTexts.length < 22) addFloatText(proj.x, proj.y - 14, 'SCALDED!', '#bef264', false);
              } else if (proj.icedCoffee) {
                pushTalentFx({
                  kind: 'iceSplash',
                  x: proj.x,
                  y: proj.y,
                  life: 0.40,
                  maxLife: 0.40
                });
                if (floatTexts.length < 22) addFloatText(proj.x, proj.y - 14, 'ICED!', '#7dd3fc', false);
              }
              if (proj.coffeePuddle) {
                pushCappedTarZone({
                  x: clamp(proj.x, CONFIG.world.wallFrontX + 20, laneW - 24, proj.x),
                  radius: 34,
                  slow: 0,
                  dps: 0,
                  remaining: 3.5,
                  coffeePuddle: true,
                  acidShred: proj.acidShred || 0.14,
                  acidDur: proj.acidDur || 4.0,
                  acidMaxStacks: proj.acidMaxStacks || 3
                });
              }
            }
            var splashHitCount = 0;
            var splashCap = proj.maxSplashTargets > 0 ? proj.maxSplashTargets : 999;
            for (var si = state.enemies.length - 1; si >= 0; si--) {
              if (si >= state.enemies.length) si = state.enemies.length - 1;
              if (si < 0) break;
              var other = state.enemies[si];
              if (!other || other.hp <= 0) continue;
              if (Math.abs(other.x - proj.x) <= proj.splashRadius) {
                if (other !== cand && splashHitCount >= splashCap - 1) continue;
                if (other !== cand) splashHitCount++;
                var hitOpts = {
                  knockback: other === cand ? proj.knockback : proj.knockback * 0.35,
                  armorPierce: proj.armorPierce || 0,
                  heavyBonus: proj.heavyBonus || 1,
                  armoredOrBossBonus: proj.armoredOrBossBonus || 1,
                  isCrit: other === cand && proj.isCrit,
                  isSuperCrit: other === cand && Boolean(proj.isSuperCrit),
                  critMult: proj.critMult || 1.5,
                  sourceSlotIdx: proj.sourceSlotIdx,
                  fromBaristaBuff: Boolean(proj.fromBaristaBuff),
                  fromHappyHourBuff: Boolean(proj.fromHappyHourBuff),
                  jitterySparks: Boolean(proj.jitterySparks),
                  isDiamond: proj.isDiamond,
                  chillSlow: proj.chillSlow || (proj.bkCold ? 0.30 : 0),
                  chillDur: proj.chillDur || (proj.bkCold ? 2.5 : 0),
                  chillVuln: proj.chillVuln || 0,
                  cryoBrittle: Boolean(proj.cryoBrittle),
                  cryoBrittleMult: proj.cryoBrittleMult || 1,
                  cryoBrittleCrack: proj.cryoBrittleCrack || 0,
                  frostbiteDps: proj.frostbiteDps || 0,
                  frostbiteDroolMult: proj.frostbiteDroolMult || 2.0,
                  frostbiteArmorPierce: proj.frostbiteArmorPierce || 0.50,
                  flashFreeze: other === cand && Boolean(proj.flashFreeze),
                  flashFreezeEveryN: proj.flashFreezeEveryN || 3,
                  flashFreezeDur: proj.flashFreezeDur || 1.1,
                  flashFreezeBossDur: proj.flashFreezeBossDur || 0.35,
                  chillTailwind: proj.chillTailwind || null,
                  shatterSpec: proj.shatterSpec || null,
                  freezeDur: other === cand ? (proj.freezeDur || 0) : 0,
                  stunDur: proj.stunDur || 0,
                  bossStunDur: proj.bossStunDur || 0,
                  plungerSec: other === cand ? (proj.plungerSec || 0) : 0,
                  burnDps: proj.bsOven ? Math.max(1, cleanNum((proj.kingShotDmg || proj.damage) * 0.38)) : 0,
                  burnDur: proj.bsOven ? 3.0 : 0,
                  sourdoughCrack: proj.bsStale ? 0.20 : (proj.blHeavy ? 0.25 : (proj.rrHedge ? 0.30 : 0)),
                  sourdoughCrackDur: proj.bsStale ? 3.5 : ((proj.blHeavy || proj.rrHedge) ? 4.0 : 0),
                  blHeavyGround: Boolean(proj.blHeavy),
                  blTruffle: Boolean(proj.blTruffle),
                  rrHedgeTrim: Boolean(proj.rrHedge),
                  rrCompost: Boolean(proj.rrCompost),
                  bsPretzelGround: Boolean(proj.bsPretzel),
                  bsBirdseedTag: Boolean(proj.bsBirdseed),
                  bkHotSkillet: Boolean(proj.bkHotSkillet),
                  kingShotDmg: proj.kingShotDmg || proj.damage,
                  migraineDur: proj.cbMigraine ? 3.5 : 0,
                  migraineVuln: proj.cbMigraine ? 0.25 : 0,
                  stripBardBuff: Boolean(proj.rdSqueaker || proj.stripBardBuff),
                  stripShieldBuff: Boolean(proj.stripShieldBuff),
                  bathSaltsBonus: Boolean(proj.rdBathSalts),
                  rakeSabotage: Boolean(proj.rrSabotage),
                  truffleCrack: proj.truffleCrack || 0,
                  truffleCrackDur: 4.0,
                  sporePrimeDmg: proj.sporePrimeDmg || 0,
                  sporePrimeDur: 4.0,
                  sporePrimeRadius: proj.sporePrimeRadius || 52,
                  thermalShock: Boolean(proj.thermalShock),
                  thermalShockMult: proj.thermalShockMult || 0,
                  thermalShockRad: proj.thermalShockRad || 58,
                  thermalShockKb: proj.thermalShockKb || 14,
                  thermalShockCd: proj.thermalShockCd || 0.80,
                  thermalShockKbCd: proj.thermalShockKbCd || 1.5,
                  augSlowFactor: proj.giantChallah ? 0.40 : (proj.bsPretzel ? 0.35 : ((proj.augmented && proj.style === 'bread-slingshot') ? 0.20 : ((proj.augmented && proj.style === 'rubber-duck-trebuchet') ? 0.25 : 0))),
                  augSlowDur: proj.giantChallah ? 3.5 : (proj.bsPretzel ? 2.5 : ((proj.augmented && proj.style === 'bread-slingshot') ? 2.0 : ((proj.augmented && proj.style === 'rubber-duck-trebuchet') ? 2.5 : 0))),
                  acidShred: proj.acidShred || 0,
                  acidDur: proj.acidDur || 0,
                  acidMaxStacks: proj.acidMaxStacks || 0
                };
                if (damageEnemy(other, proj.damage * (other === cand ? 1 : 0.72), proj.color, proj.style, projSrc, hitOpts)) {
                  removeEnemy(other);
                }
              }
            }
            if (projSrc === 'main' && !proj.isEcho && (proj.isCrit || proj.isSuperCrit) && !proj.laserTriggered) {
              proj.laserTriggered = true;
              triggerPrestigeLaserEyes(proj.damage, proj.isSuperCrit);
            }
            // Bread Slingshot T2C (Seeded Songbird Bait): scatter golden birdseed & call a free diving Songbird strike (70% King shot DMG)
            if (proj.style === 'bread-slingshot' && proj.bsBirdseed && !proj.isCrumbPellet) {
              spawnParticles(hitCandX, hitCandY, '#fde047', 6, 'spark', 0.75);
              if (floatTexts.length < 22) addFloatText(hitCandX, hitCandY - 18, 'BIRDSEED!', '#fde047', false);
              var bsStartX = CONFIG.world.kingX + 24;
              var bsStartY = CONFIG.world.groundY - 96;
              var bsBirdLvl = 2;
              for (var bsi2 = 0; bsi2 < CONFIG.towerSlots.length; bsi2++) {
                var bstw = state.towerSlots[bsi2];
                if (bstw && bstw.type === 'archer') {
                  bsStartX = CONFIG.towerSlots[bsi2].x;
                  bsStartY = getTowerFireY(CONFIG.towerSlots[bsi2], bstw) - 6;
                  bsBirdLvl = Math.min(4, Math.max(1, bstw.level || getRankVisualLevel(bstw.rank || 1)));
                  break;
                }
              }
              spawnAttackSongbird(bsStartX, bsStartY, hitCandX, hitCandY, bsBirdLvl, 0);
              var bsdx = hitCandX - bsStartX;
              var bsdy = hitCandY - bsStartY;
              var bsdist = Math.max(1, Math.hypot(bsdx, bsdy));
              pushCappedProjectile({
                x: bsStartX, y: bsStartY,
                vx: (bsdx / bsdist) * 520,
                vy: (bsdy / bsdist) * 520,
                gravity: 20,
                damage: Math.max(1, cleanNum((proj.kingShotDmg || proj.damage) * 0.70)),
                splashRadius: 0,
                color: '#fde047',
                style: 'arrow',
                source: 'arrow',
                towerLvl: bsBirdLvl,
                diveStrike: true,
                pierceLeft: 0,
                hitIds: [],
                knockback: 0,
                armorPierce: 0,
                heavyBonus: 1,
                isCrit: false,
                isSuperCrit: false,
                canRicochet: false,
                ricochetLeft: 0,
                isDiamond: false,
                spin: 0,
                trail: [],
                tarSpec: null,
                life: 1.4
              });
            }
            // Bread Slingshot T1B (Sesame Scatter): burst into 4 flying crumb pellets targeting nearby squirrels
            if (proj.style === 'bread-slingshot' && proj.bsSesame && !proj.isCrumbPellet) {
              if (floatTexts.length < 22) addFloatText(hitCandX, hitCandY - 10, 'CRUMB!', '#fde68a', false);
              var crumbTargets = [];
              for (var cri = 0; cri < state.enemies.length; cri++) {
                var cren = state.enemies[cri];
                if (cren.id !== hitCandId && Math.abs(cren.x - hitCandX) <= 130) crumbTargets.push(cren);
              }
              for (var cp = 0; cp < 4; cp++) {
                var cTgt = crumbTargets.length > 0 ? crumbTargets[cp % crumbTargets.length] : null;
                var cvx = cTgt ? ((cTgt.x - hitCandX) * 3.4) : ((cp - 1.5) * 65);
                var cvy = cTgt ? (((cTgt.y - cTgt.radius) - hitCandY) * 3.4 - 35) : (-85 - (cp % 2) * 30);
                pushCappedProjectile({
                  x: hitCandX, y: hitCandY,
                  vx: clamp(cvx, -260, 260, 80),
                  vy: clamp(cvy, -220, 140, -80),
                  gravity: 190,
                  damage: Math.max(1, cleanNum(proj.damage * 0.40)),
                  splashRadius: 0,
                  color: '#fde68a',
                  style: 'bread-slingshot',
                  weaponId: 'bread-slingshot',
                  source: 'main',
                  isCrumbPellet: true,
                  pierceLeft: 0,
                  piercedCount: 0,
                  hitIds: [hitCandId],
                  knockback: 0,
                  armorPierce: proj.armorPierce || 0,
                  heavyBonus: proj.heavyBonus || 1,
                  isCrit: false,
                  isSuperCrit: false,
                  critMult: 1,
                  canRicochet: false,
                  ricochetLeft: 0,
                  isDiamond: false,
                  spin: cp,
                  trail: [],
                  tarSpec: null,
                  life: 0.75
                });
              }
            }
            // Bread Slingshot T2A (Double-Yeast Bounce): bounce forward twice along the road
            if (proj.style === 'bread-slingshot' && (proj.yeastBouncesLeft || 0) > 0 && !proj.isCrumbPellet) {
              addFloatText(hitCandX, hitCandY - 14, 'BOUNCE!', '#fde68a', false);
              proj.yeastBouncesLeft -= 1;
              proj.vx = Math.max(130, Math.abs(proj.vx) * 0.72);
              proj.vy = -125;
              proj.y = Math.min(proj.y, CONFIG.world.groundY - 12);
              proj.hitIds = [hitCandId];
              proj.damage = Math.max(1, cleanNum(proj.damage * 0.85));
              break;
            }
            if (proj.style === 'mortar') {
              if (proj.concussiveBonk) {
                pushTalentFx({
                  kind: 'ring',
                  style: 'concussive',
                  x: proj.x,
                  y: proj.y,
                  maxR: Math.max(36, proj.splashRadius || 44),
                  color: '#e879f9',
                  color2: '#fde047',
                  life: 0.36,
                  maxLife: 0.36
                });
                if (floatTexts.length < 22) addFloatText(proj.x, proj.y - 16, 'BONK!', '#e879f9', false);
              }
              if (proj.spawnSporeCloud && proj.sporeCloudRad > 0) {
                if (combat.sporeClouds.length >= 10) combat.sporeClouds.shift();
                combat.sporeClouds.push({
                  x: clamp(proj.x, CONFIG.world.wallFrontX + 18, laneW - 18, proj.x),
                  radius: proj.sporeCloudRad,
                  dps: proj.sporeCloudDps || 4,
                  driftVx: (Math.random() - 0.5) * 14,
                  tickTimer: 0.25,
                  remaining: 3.0,
                  maxLife: 3.0
                });
                proj.spawnSporeCloud = false;
              }
              if (proj.plantFairyRing && proj.fairyRingDmg > 0) {
                if (combat.fairyRings.length >= 2) combat.fairyRings.shift();
                combat.fairyRings.push({
                  x: clamp(proj.x, CONFIG.world.wallFrontX + 24, laneW - 24, proj.x),
                  radius: 34,
                  damage: proj.fairyRingDmg,
                  cd: 0,
                  remaining: 5.0,
                  maxLife: 5.0
                });
                proj.plantFairyRing = false;
              }
              if (!proj.isBomblet && ((proj.clusterBombletCount || 0) > 0 || (proj.extraBomblets || 0) > 0)) {
                spawnClusterBomblets(proj.x, proj.y, proj);
              }
              if ((proj.truffleBouncesLeft || 0) > 0 && !proj.isBomblet) {
                var nextBounceDmgMult = proj.truffleBouncesLeft === 2 ? 0.70 : 0.45;
                proj.truffleBouncesLeft -= 1;
                proj.vx = Math.max(115, Math.abs(proj.vx) * 0.65);
                proj.vy = -135;
                proj.y = Math.min(proj.y, CONFIG.world.groundY - 10);
                proj.hitIds = [hitCandId];
                proj.damage = Math.max(1, cleanNum((proj.truffleBaseDmg || proj.damage) * nextBounceDmgMult));
                if (floatTexts.length < 22) {
                  addFloatText(proj.x, proj.y - 12, 'CLONK!', '#fde68a', false);
                }
                pushTalentFx({
                  kind: 'ring',
                  style: 'dust',
                  x: proj.x,
                  y: CONFIG.world.groundY - 2,
                  maxR: 26,
                  color: '#d6c1a3',
                  color2: '#fde68a',
                  life: 0.28,
                  maxLife: 0.28
                });
                break;
              }
            }
            // Rubber Duck T1C (Pond-Skipper Duck): skips 3 times across the lane splashing soapy AoE rings
            if (proj.style === 'rubber-duck-trebuchet' && proj.rdSkipper && (proj.skipBouncesLeft || 0) > 0 && !proj.isDuckling) {
              proj.skipBouncesLeft -= 1;
              proj.vx = Math.max(170, Math.abs(proj.vx) * 0.86);
              proj.vy = -125;
              proj.y = Math.min(proj.y, CONFIG.world.groundY - 10);
              proj.hitIds = [hitCandId];
              proj.damage = Math.max(1, cleanNum(proj.damage * 0.72));
              spawnParticles(proj.x, CONFIG.world.groundY - 4, '#7dd3fc', 7, 'spark', 0.85);
              if (floatTexts.length < 22) addFloatText(proj.x, CONFIG.world.groundY - 18, 'SKIP!', '#7dd3fc', false);
              break;
            }
            if (proj.style === 'royal-rake' && proj.bounceLeft > 0) {
              var rBounceTarget = null;
              var rBestDist = 140;
              for (var rbi = 0; rbi < state.enemies.length; rbi++) {
                var rben = state.enemies[rbi];
                if (rben.id === hitCandId || (proj.hitIds && proj.hitIds.indexOf(rben.id) !== -1)) continue;
                var rbd = Math.abs(rben.x - hitCandX);
                if (rbd <= rBestDist) { rBestDist = rbd; rBounceTarget = rben; }
              }
              if (rBounceTarget) {
                var nextHitIds = (proj.hitIds || []).concat([hitCandId]);
                var rdx = rBounceTarget.x - hitCandX;
                var rdy = (rBounceTarget.y - rBounceTarget.radius) - hitCandY;
                var rdist = Math.max(1, Math.hypot(rdx, rdy));
                var rspd = 360;
                pushCappedProjectile({
                  x: hitCandX, y: hitCandY,
                  vx: (rdx / rdist) * rspd,
                  vy: (rdy / rdist) * rspd - 24,
                  gravity: 70,
                  damage: Math.min(CONFIG.ranking.maxStatClamp, Math.max(1, cleanNum(proj.damage * 0.70))),
                  splashRadius: proj.splashRadius,
                  color: proj.color,
                  style: 'royal-rake',
                  weaponId: 'royal-rake',
                  augmented: Boolean(proj.augmented),
                  source: 'main',
                  pierceLeft: 0,
                  piercedCount: 0,
                  bounceLeft: proj.bounceLeft - 1,
                  hitIds: nextHitIds,
                  knockback: proj.rrIntoLake ? Math.max(16, Math.round((proj.knockback || 0) * 0.82)) : Math.round((proj.knockback || 0) * 0.65),
                  armorPierce: 0,
                  heavyBonus: 1,
                  isCrit: false,
                  critMult: 1,
                  canRicochet: false,
                  isDiamond: proj.isDiamond,
                  plungerSec: 0,
                  stunDur: proj.stunDur || 0,
                  bossStunDur: proj.bossStunDur || 0,
                  rrSlapstick: Boolean(proj.rrSlapstick),
                  rrCyclone: Boolean(proj.rrCyclone),
                  rrHedge: Boolean(proj.rrHedge),
                  rrIntoLake: Boolean(proj.rrIntoLake),
                  rrSabotage: Boolean(proj.rrSabotage),
                  rrCompost: Boolean(proj.rrCompost),
                  kingShotDmg: proj.kingShotDmg || proj.damage,
                  spin: proj.spin || 0,
                  trail: [],
                  tarSpec: null,
                  life: 1.5
                });
              }
            }
            remove = true;
            break;
          } else {
            if (!proj.hitIds) proj.hitIds = [];
            proj.hitIds.push(cand.id);
            var hitX = cand.x;
            var hitY = cand.y - cand.radius;
            var hitId = cand.id;
            var hitDmg = proj.damage * (1 + ((proj.perPierceBonus || 0) * (proj.piercedCount || 0)));
            if (KING_WEAPON_BY_ID[proj.style]) {
              var dirImpSz = (proj.bkCarving || proj.giantPlunger || proj.heavyGander || proj.hmSonicBoom) ? 20 : (proj.smallGoose || proj.isMiniCart ? 11 : 15);
              spawnWeaponImpactFx(proj.style, hitX, hitY, dirImpSz);
            }
            if (proj.style === 'butter-knife') {
              spawnParticles(hitX, hitY, proj.augmented ? '#f97316' : '#fde047', proj.augmented ? 8 : 6, proj.augmented ? 'spark' : 'splinter', 0.85);
              if (proj.bkSkim && cand.burrowed) {
                cand.burrowed = false;
                cand.popped = true;
                spawnParticles(hitX, CONFIG.world.groundY - 4, '#b08968', 8, 'dust', 0.85);
                if (floatTexts.length < 22) addFloatText(hitX, hitY - 16, 'SKIM!', '#e2e8f0', false);
              } else if (proj.bkCold && floatTexts.length < 22) {
                addFloatText(hitX, hitY - 12, 'SLIP!', '#bae6fd', false);
              } else if (proj.augmented && floatTexts.length < 22) {
                addFloatText(hitX, hitY - 12, 'SIZZLE!', '#fb923c', false);
              }
              if (proj.bkCarving && !proj.carvingSwoopTriggered) {
                proj.carvingSwoopTriggered = true;
                var nearArchIdx = -1;
                var nearArchDist = Infinity;
                for (var cai = 0; cai < CONFIG.towerSlots.length; cai++) {
                  var caTw = state.towerSlots[cai];
                  if (caTw && caTw.type === 'archer') {
                    var cad = Math.abs(CONFIG.towerSlots[cai].x - hitX);
                    if (cad < nearArchDist) { nearArchDist = cad; nearArchIdx = cai; }
                  }
                }
                if (nearArchIdx >= 0) {
                  fireArcherTower(nearArchIdx, state.towerSlots[nearArchIdx], cand, 1, 1);
                }
              }
            } else if (proj.style === 'honk-megaphone') {
              if (proj.hmEarRing && Math.random() < 0.45 && floatTexts.length < 22) addFloatText(hitX, hitY - 14, 'WHAT?!', '#fef08a', false);
            } else if (proj.style === 'baguette-launcher' && (proj.blLance || proj.blCroissant)) {
              spawnParticles(hitX, hitY, '#fde68a', 6, 'splinter', 0.8);
              var blCrustBurstDmg = Math.max(1, cleanNum(hitDmg * 0.55));
              for (var blsi = state.enemies.length - 1; blsi >= 0; blsi--) {
                if (blsi >= state.enemies.length) blsi = state.enemies.length - 1;
                if (blsi < 0) break;
                var blsEn = state.enemies[blsi];
                if (!blsEn || blsEn.hp <= 0 || blsEn.id === hitId) continue;
                if (Math.abs(blsEn.x - hitX) <= 28) {
                  if (damageEnemy(blsEn, blCrustBurstDmg, '#fde68a', 'baguette-launcher', 'main', { isSplash: true })) {
                    removeEnemy(blsEn);
                  }
                }
              }
              if (proj.blGarlic) {
                pushCappedTarZone({
                  x: clamp(hitX, CONFIG.world.wallFrontX + 20, laneW - 24, hitX),
                  radius: 32,
                  slow: 0.30,
                  dps: 0,
                  remaining: 3.5,
                  garlicButter: true
                });
              }
              if (proj.blTruffle) {
                if (combat.sporeClouds.length >= 10) combat.sporeClouds.shift();
                combat.sporeClouds.push({
                  x: clamp(hitX, CONFIG.world.wallFrontX + 18, laneW - 18, hitX),
                  radius: 36,
                  dps: Math.max(1, cleanNum((proj.kingShotDmg || proj.damage) * 0.25)),
                  driftVx: (Math.random() - 0.5) * 10,
                  tickTimer: 0.25,
                  remaining: 2.5,
                  maxLife: 2.5
                });
              }
            } else if (proj.style === 'plunger-crossbow') {
              spawnParticles(hitX, hitY, proj.giantPlunger ? '#fde047' : '#e05a4f', proj.augmented || proj.giantPlunger ? 9 : 5, 'spark', 0.8);
              if (proj.pcHarpoon && !isBossEnemy(cand)) {
                var oldX = cand.x;
                applyEnemyKnockback(cand, 38, { ignoreResist: true });
                if (!combat.tetherLines) combat.tetherLines = [];
                if (combat.tetherLines.length >= 8) combat.tetherLines.shift();
                combat.tetherLines.push({
                  x1: CONFIG.world.kingX + 14,
                  y1: CONFIG.world.kingY - 14,
                  x2: cand.x,
                  y2: hitY,
                  color: '#e05a4f',
                  life: 0.32
                });
                if (floatTexts.length < 22) addFloatText(oldX + 12, hitY - 16, 'YANK!', '#fca5a5', false);
              }
              if (proj.giantPlunger) {
                if (floatTexts.length < 22) addFloatText(hitX, hitY - 16, 'FLUSHED!', '#fde047', true);
                var gpSplashDmg = Math.max(1, cleanNum((proj.kingShotDmg || hitDmg) * 1.15));
                for (var gpi = state.enemies.length - 1; gpi >= 0; gpi--) {
                  if (gpi >= state.enemies.length) gpi = state.enemies.length - 1;
                  if (gpi < 0) break;
                  var gpen = state.enemies[gpi];
                  if (!gpen || gpen.hp <= 0 || gpen.id === hitId) continue;
                  if (Math.abs(gpen.x - hitX) <= 58) {
                    if (!isBossEnemy(gpen)) {
                      applyEnemyKnockback(gpen, 22, { ignoreResist: true });
                    }
                    if (damageEnemy(gpen, gpSplashDmg, '#fde047', 'plunger-crossbow', 'main', { isSplash: true })) {
                      removeEnemy(gpen);
                    }
                  }
                }
              } else if (proj.pcDrain && (proj.isCrit || isHeavyEnemy(cand) || isBossEnemy(cand) || (cand.armor || 0) > 0)) {
                if (floatTexts.length < 22) addFloatText(hitX, hitY - 14, 'UNCLOGGED!', '#fef08a', false);
              } else if (proj.plungerBlind) {
                if (floatTexts.length < 22) addFloatText(hitX, hitY - 14, "CAN'T SEE!", '#fca5a5', false);
              } else if (proj.augmented) {
                if (floatTexts.length < 22) addFloatText(hitX, hitY - 14, 'THWOP!', '#fca5a5', false);
              }
            } else if (proj.style === 'yeet-a-goose') {
              incStat('gooseSlaps', 1);
              spawnParticles(hitX, hitY, proj.ygHiss ? '#fb923c' : '#f8fafc', proj.ygMolt ? 10 : 7, proj.ygHiss ? 'spark' : 'splinter', 0.85);
              if (proj.ygHiss && Math.random() < 0.6) addFloatText(hitX, hitY - 14, 'HISS!', '#fb923c', false);
              else if (proj.ygMolt && Math.random() < 0.6) addFloatText(hitX, hitY - 14, 'MOLT!', '#f8fafc', false);
              else if (proj.heavyGander && Math.random() < 0.55) addFloatText(hitX, hitY - 14, 'GET OUT!', '#fef08a', false);
              else addFloatText(hitX, hitY - 12, proj.augmented ? 'DOUBLE SLAP!' : 'SLAP!', '#f8fafc', false);
              if (proj.ygDive && (cand.maxHp || 0) >= (proj.strongestHitMaxHp || 0)) {
                proj.strongestHitMaxHp = cand.maxHp || 0;
                proj.strongestHitId = cand.id;
              }
            } else if (proj.style === 'destiny-cart') {
              spawnParticles(hitX, hitY, proj.isMiniCart ? '#f472b6' : '#fde047', proj.augmented ? 9 : 6, 'spark', 0.9);
              spawnParticles(hitX, hitY, '#f97316', proj.augmented ? 5 : 3, 'spark', 0.8);
              // Shopping Cart T1B (Bulk-Buy Payload): spray 4 rolling soup cans forward on first impact (capped max 12 active)
              if (proj.dcBulk && !proj.cansSprayed && !proj.isMiniCart) {
                proj.cansSprayed = true;
                var activeCans = 0;
                for (var sci2 = 0; sci2 < state.projectiles.length; sci2++) {
                  if (state.projectiles[sci2].isSoupCan) activeCans++;
                }
                var canBudget = Math.min(4, Math.max(0, 12 - activeCans));
                var canDir = proj.vx < 0 ? -1 : 1;
                for (var ci2 = 0; ci2 < canBudget; ci2++) {
                  pushCappedProjectile({
                    x: hitX + canDir * (6 + ci2 * 5),
                    y: CONFIG.world.groundY - 5,
                    vx: canDir * (260 + ci2 * 38),
                    vy: 0,
                    gravity: 0,
                    damage: Math.max(1, cleanNum((proj.kingShotDmg || proj.damage) * 0.42)),
                    splashRadius: 0,
                    color: ci2 % 2 === 0 ? '#ef4444' : '#fbbf24',
                    style: 'soup-can',
                    isSoupCan: true,
                    source: 'main',
                    pierceLeft: 2,
                    hitIds: [hitId],
                    knockback: 12,
                    armorPierce: 0,
                    heavyBonus: 1,
                    isCrit: false,
                    isSuperCrit: false,
                    critMult: 1,
                    canRicochet: false,
                    ricochetLeft: 0,
                    isDiamond: Boolean(proj.isDiamond),
                    spin: ci2 * 1.5,
                    trail: [],
                    tarSpec: null,
                    life: 1.6
                  });
                }
              }
              // Shopping Cart T2C (Clearance Aisle Frenzy): golden coupon spark grants nearby towers +18% fire rate for 2.5s
              if (proj.dcClearance) {
                var boostedClearance = 0;
                for (var clti = 0; clti < CONFIG.towerSlots.length; clti++) {
                  var clTw = state.towerSlots[clti];
                  if (!clTw) continue;
                  if (Math.abs(CONFIG.towerSlots[clti].x - hitX) <= 130) {
                    clTw.hasteTimer = Math.max(clTw.hasteTimer || 0, 2.5);
                    clTw.hasteBonus = Math.max(clTw.hasteBonus || 0, 0.18);
                    boostedClearance++;
                  }
                }
                if (boostedClearance === 0) {
                  for (var clti2 = 0; clti2 < CONFIG.towerSlots.length; clti2++) {
                    var clTw2 = state.towerSlots[clti2];
                    if (!clTw2) continue;
                    clTw2.hasteTimer = Math.max(clTw2.hasteTimer || 0, 2.5);
                    clTw2.hasteBonus = Math.max(clTw2.hasteBonus || 0, 0.18);
                    boostedClearance++;
                    if (boostedClearance >= 2) break;
                  }
                }
                spawnParticles(hitX, hitY - 8, '#fde047', 4, 'spark', 0.75);
                if (floatTexts.length < 22 && Math.random() < 0.45) {
                  addFloatText(hitX, hitY - 18, 'CLEARANCE!', '#fde047', false);
                }
              }
              if (proj.dcTax && (cand.checkoutTaxHits || 0) < 3) {
                cand.checkoutTaxHits = (cand.checkoutTaxHits || 0) + 1;
                var taxGold = Math.max(1, cleanNum(computeKillGold(cand, 'main') * 0.05));
                state.gold = Math.min(CONFIG.ranking.maxStatClamp, state.gold + taxGold);
                spawnParticles(hitX, hitY - 6, '#f5c94c', 4, 'spark', 0.7);
                if (Math.random() < 0.6) addFloatText(hitX, hitY - 16, 'CHA-CHING!', '#fde047', false);
              } else if (proj.dcDrift && Math.random() < 0.45) {
                addFloatText(hitX, hitY - 14, 'SQUEEEAK!', '#fde047', false);
              } else if (proj.dcBulk && Math.random() < 0.45) {
                addFloatText(hitX, hitY - 14, 'BULK DEAL!', '#fde68a', false);
              } else if (proj.augmented && Math.random() < 0.35) {
                addFloatText(hitX, hitY - 14, 'CLEANUP!', '#fef08a', false);
              }
            }
            var hitOptsSingle = {
              knockback: proj.knockback,
              armorPierce: proj.armorPierce || 0,
              heavyBonus: proj.heavyBonus || 1,
              armoredOrBossBonus: proj.armoredOrBossBonus || 1,
              isCrit: proj.isCrit,
              isSuperCrit: Boolean(proj.isSuperCrit),
              critMult: proj.critMult || 1.8,
              sourceSlotIdx: proj.sourceSlotIdx,
              sourceTowerLvl: proj.towerLvl || 1,
              fromBaristaBuff: Boolean(proj.fromBaristaBuff),
              fromHappyHourBuff: Boolean(proj.fromHappyHourBuff),
              jitterySparks: Boolean(proj.jitterySparks),
              icicleHail: Boolean(proj.icicleHail),
              bleedDps: proj.bleedDps || 0,
              bleedDur: proj.bleedDur || 0,
              isMiniQuill: Boolean(proj.isMiniQuill),
              spottersScope: Boolean(proj.spottersScope),
              scopeMinEffects: proj.scopeMinEffects || 2,
              scopeArmorPierce: proj.scopeArmorPierce || 0,
              executeSpec: proj.executeSpec || null,
              originX: proj.originX,
              originY: proj.originY,
              stripBardBuff: Boolean(proj.stripBardBuff || proj.pcDrain),
              stripShieldBuff: Boolean(proj.stripShieldBuff || proj.pcDrain),
              pcDrainGuaranteedCrit: Boolean(proj.pcDrain),
              isDiamond: proj.isDiamond,
              chillSlow: proj.chillSlow || (proj.bkCold ? 0.30 : 0),
              chillDur: proj.chillDur || (proj.bkCold ? 2.5 : 0),
              chillVuln: proj.chillVuln || 0,
              cryoBrittle: Boolean(proj.cryoBrittle),
              cryoBrittleMult: proj.cryoBrittleMult || 1,
              cryoBrittleCrack: proj.cryoBrittleCrack || 0,
              frostbiteDps: proj.frostbiteDps || 0,
              frostbiteDroolMult: proj.frostbiteDroolMult || 2.0,
              frostbiteArmorPierce: proj.frostbiteArmorPierce || 0.50,
              flashFreeze: Boolean(proj.flashFreeze),
              flashFreezeEveryN: proj.flashFreezeEveryN || 3,
              flashFreezeDur: proj.flashFreezeDur || 1.1,
              flashFreezeBossDur: proj.flashFreezeBossDur || 0.35,
              chillTailwind: proj.chillTailwind || null,
              shatterSpec: proj.shatterSpec || null,
              freezeDur: proj.freezeDur || 0,
              stunDur: proj.stunDur || 0,
              bossStunDur: proj.bossStunDur || 0,
              plungerSec: proj.plungerSec || 0,
              plungerAug: Boolean(proj.augmented && proj.style === 'plunger-crossbow'),
              plungerBlind: Boolean(proj.plungerBlind),
              plungerArrows: Boolean(proj.plungerArrows),
              plungerArrowsDur: proj.plungerArrowsDur || 0,
              plungerArrowsRed: proj.plungerArrowsRed || 0,
              plungerArrowsInterrupt: proj.plungerArrowsInterrupt || 0,
              taxGoldBonus: proj.taxGoldBonus || 0,
              taxCritChipFrac: proj.taxCritChipFrac || 0,
              taxMaxYoinks: proj.taxMaxYoinks || 0,
              peckingOrder: Boolean(proj.peckingOrder),
              peckingTwinMult: proj.peckingTwinMult || 0,
              peckingRefreshSec: proj.peckingRefreshSec || 0,
              isTwinBird: Boolean(proj.isTwinBird),
              earRingingDur: proj.hmEarRing ? 3.0 : 0,
              earRingingVuln: proj.hmEarRing ? 0.20 : 0,
              hmWidePop: Boolean(proj.hmWide),
              hmSubAerial: Boolean(proj.hmSub),
              bkHotSkillet: Boolean(proj.bkHotSkillet),
              bkCarvingExecute: Boolean(proj.bkCarving),
              kingShotDmg: proj.kingShotDmg || proj.damage,
              sourdoughCrack: proj.bsStale ? 0.20 : ((proj.blHeavy || proj.heavyGander) ? 0.25 : 0),
              sourdoughCrackDur: proj.bsStale ? 3.5 : ((proj.blHeavy || proj.heavyGander) ? 4.0 : 0),
              blHeavyGround: Boolean(proj.blHeavy),
              blTruffle: Boolean(proj.blTruffle),
              bsPretzelGround: Boolean(proj.bsPretzel),
              bsBirdseedTag: Boolean(proj.bsBirdseed),
              featherMoltDur: proj.ygMolt ? 3.0 : 0,
              featherMoltVuln: proj.ygMolt ? 0.25 : 0,
              terrorDur: proj.ygHiss ? 1.0 : 0,
              bowledDur: (proj.style === 'destiny-cart' && proj.dcClearance) ? 3.5 : 0,
              augSlowFactor: proj.bsPretzel ? 0.35 : 0,
              augSlowDur: proj.bsPretzel ? 2.5 : 0,
              burnDps: (proj.augmented && proj.style === 'butter-knife') ? Math.max(1, cleanNum(hitDmg * 0.45)) : 0,
              burnDur: (proj.augmented && proj.style === 'butter-knife') ? 3.0 : 0,
              acidShred: proj.acidShred || 0,
              acidDur: proj.acidDur || 0,
              acidMaxStacks: proj.acidMaxStacks || 0,
              diveStrike: Boolean(proj.diveStrike),
              diveMarkDur: proj.diveMarkDur || 3.0,
              diveFlyerDropPx: proj.diveFlyerDropPx || 20,
              overkill: 0
            };
            if (proj.style === 'acid') {
              if (proj.icedCoffee && floatTexts.length < 22) {
                addFloatText(hitX, hitY - 14, 'ICED!', '#7dd3fc', false);
              }
              if (proj.coffeePuddle) {
                pushCappedTarZone({
                  x: clamp(hitX, CONFIG.world.wallFrontX + 20, laneW - 24, hitX),
                  radius: 34,
                  slow: 0,
                  dps: 0,
                  remaining: 3.5,
                  coffeePuddle: true,
                  acidShred: proj.acidShred || 0.14,
                  acidDur: proj.acidDur || 4.0,
                  acidMaxStacks: proj.acidMaxStacks || 3
                });
              }
            }
            if (proj.style === 'bolt' && proj.piercedCount >= 1 && proj.perPierceBonus > 0 && floatTexts.length < 22) {
              addFloatText(hitX, hitY - 14, 'KEBAB!', '#fde047', false);
            }
            if (proj.style === 'bolt' && !proj.mutated50 && !proj.isMiniQuill && !proj.isRailQuill) {
              pushTalentFx({
                kind: 'quill-impact',
                x: hitX,
                y: hitY,
                tier: proj.towerLvl || 1,
                life: 0.16,
                maxLife: 0.16
              });
            }
            if (proj.markRefresh && cand) {
              cand.markedTimer = Math.max(cand.markedTimer || 0, 4.0);
            }
            var candWasHeavyOrBoss = isHeavyEnemy(cand) || isBossEnemy(cand);
            var killed = damageEnemy(cand, hitDmg, proj.color, proj.style, projSrc, hitOptsSingle);
            proj.piercedCount = (proj.piercedCount || 0) + 1;
            // Quill Marksman T1C (Tethered Pin-Quill): vine-tether pierced squirrels & yank leader backward
            if (proj.hasTether) {
              if (!proj.tetherFirstId) {
                proj.tetherFirstId = hitId;
              } else if (proj.tetherFirstId !== hitId) {
                for (var tfi = 0; tfi < state.enemies.length; tfi++) {
                  var firstEn = state.enemies[tfi];
                  if (firstEn.id === proj.tetherFirstId) {
                    if (!isBossEnemy(firstEn)) {
                      var yankDx = Math.min(48, Math.max(12, (hitX - firstEn.x) * 0.65));
                      applyEnemyKnockback(firstEn, yankDx, { ignoreResist: true });
                    }
                    var pinSlow1 = 0.30 * (1 - (firstEn.slowResist || 0));
                    firstEn.slowFactor = Math.max(firstEn.slowFactor || 0, pinSlow1);
                    firstEn.slowTimer = Math.max(firstEn.slowTimer || 0, 1.5);
                    if (!killed) {
                      var pinSlow2 = 0.30 * (1 - (cand.slowResist || 0));
                      cand.slowFactor = Math.max(cand.slowFactor || 0, pinSlow2);
                      cand.slowTimer = Math.max(cand.slowTimer || 0, 1.5);
                    }
                    if (combat.tetherLines.length >= 10) combat.tetherLines.shift();
                    combat.tetherLines.push({ x1: firstEn.x, y1: firstEn.y - firstEn.radius, x2: hitX, y2: hitY, life: 0.55, maxLife: 0.55 });
                    if (floatTexts.length < 22) {
                      addFloatText(hitX, hitY - 16, 'PINNED!', '#86efac', false);
                    }
                    break;
                  }
                }
              }
            }
            if (killed) removeEnemy(cand);
            if (projSrc === 'main' && !proj.isEcho && (proj.isCrit || proj.isSuperCrit) && !proj.laserTriggered) {
              proj.laserTriggered = true;
              pendingLaser = { dmg: hitDmg, isSuper: Boolean(proj.isSuperCrit) };
            }

            // Overkill Spill: chain leftover single-target kill damage to nearest enemy behind (up to 5 spills)
            if (killed && hitOptsSingle.overkill > 0 && state.enemies.length > 0) {
              var spillDmg = hitOptsSingle.overkill;
              var spillFromX = hitX;
              var spillCount = 0;
              var spillVisited = {};
              spillVisited[hitId] = true;
              while (spillDmg > 0 && spillCount < CONFIG.ranking.overkillMaxSpills && state.enemies.length > 0) {
                var bestSpillIdx = -1;
                var bestSpillDist = Infinity;
                for (var spIdx = 0; spIdx < state.enemies.length; spIdx++) {
                  var spCand = state.enemies[spIdx];
                  if (!spCand || spCand.hp <= 0 || spillVisited[spCand.id]) continue;
                  if (spCand.x < spillFromX - 4) continue;
                  var spDist = spCand.x - spillFromX;
                  if (spDist < bestSpillDist) {
                    bestSpillDist = spDist;
                    bestSpillIdx = spIdx;
                  }
                }
                if (bestSpillIdx === -1) break;
                var spTarget = state.enemies[bestSpillIdx];
                spillVisited[spTarget.id] = true;
                spillCount += 1;
                var spOpts = { armorPierce: proj.armorPierce || 0, heavyBonus: proj.heavyBonus || 1, overkill: 0 };
                spawnParticles(spTarget.x, spTarget.y - spTarget.radius, '#ffe89a', 4, 'spark', 0.65);
                var spKilled = damageEnemy(spTarget, spillDmg, '#ffe89a', proj.style, projSrc, spOpts);
                spillFromX = spTarget.x;
                if (spKilled) {
                  removeEnemy(spTarget);
                  if (bestSpillIdx < hi) hi -= 1;
                  spillDmg = spOpts.overkill || 0;
                } else {
                  spillDmg = 0;
                }
              }
              if (spillCount > ensureStats().maxOverkillChain) {
                ensureStats().maxOverkillChain = spillCount;
                checkTrophies();
              }
              if (hi > state.enemies.length) hi = state.enemies.length;
            }

            // Butter Knife T2B (Margarine Ricochet): bounce up to 2 times to nearby squirrels within 85px
            if (proj.style === 'butter-knife' && (proj.bkRicochetLeft || 0) > 0) {
              var bkNext = null;
              var bkBest = 85;
              for (var bki = 0; bki < state.enemies.length; bki++) {
                var bken = state.enemies[bki];
                if (bken.id === hitId || (proj.hitIds && proj.hitIds.indexOf(bken.id) !== -1)) continue;
                var bkd = Math.hypot(bken.x - hitX, (bken.y - bken.radius) - hitY);
                if (bkd <= bkBest) { bkBest = bkd; bkNext = bken; }
              }
              if (bkNext) {
                if (floatTexts.length < 22) addFloatText(hitX, hitY - 12, 'BOING!', '#fde047', false);
                spawnParticles(hitX, hitY, '#fde047', 6, 'splinter', 0.7);
                var bkdx = bkNext.x - hitX;
                var bkdy = (bkNext.y - bkNext.radius) - hitY;
                var bkdist = Math.max(1, Math.hypot(bkdx, bkdy));
                var bkspd = 340;
                var nextBkIds = (proj.hitIds || []).slice(0, 12);
                if (nextBkIds.indexOf(hitId) === -1) nextBkIds.push(hitId);
                pushCappedProjectile({
                  x: hitX, y: hitY,
                  vx: (bkdx / bkdist) * bkspd,
                  vy: (bkdy / bkdist) * bkspd - 10,
                  gravity: 30,
                  damage: Math.max(1, cleanNum(proj.damage * 0.85)),
                  kingShotDmg: proj.kingShotDmg || proj.damage,
                  splashRadius: 0,
                  color: proj.color,
                  style: 'butter-knife',
                  weaponId: 'butter-knife',
                  augmented: Boolean(proj.augmented),
                  source: 'main',
                  pierceLeft: 0,
                  piercedCount: 0,
                  hitIds: nextBkIds,
                  knockback: proj.knockback || 0,
                  armorPierce: 0,
                  heavyBonus: 1,
                  isCrit: false,
                  isSuperCrit: false,
                  critMult: 1,
                  canRicochet: false,
                  ricochetLeft: 0,
                  bkCold: Boolean(proj.bkCold),
                  bkHotSkillet: Boolean(proj.bkHotSkillet),
                  bkRicochetLeft: proj.bkRicochetLeft - 1,
                  isDiamond: proj.isDiamond,
                  spin: proj.spin || 0,
                  trail: [],
                  tarSpec: null,
                  life: 1.2
                });
              }
            }

            // Ricochet Feathers: multi-bounce arrow to nearest unhit enemy within 85 world px (snapshotted at launch)
            var bouncesRem = typeof proj.ricochetLeft === 'number' ? proj.ricochetLeft : (proj.canRicochet ? 1 : 0);
            if (projSrc === 'arrow' && bouncesRem > 0) {
              var bounceTarget = null;
              var bestDist = proj.ricochetRange || 85;
              for (var ri = 0; ri < state.enemies.length; ri++) {
                var rem = state.enemies[ri];
                if (rem.id === hitId || (proj.hitIds && proj.hitIds.indexOf(rem.id) !== -1)) continue;
                var rd = Math.abs(rem.x - hitX);
                if (rd <= bestDist) { bestDist = rd; bounceTarget = rem; }
              }
              if (bounceTarget) {
                pushTalentFx({
                  kind: 'arc',
                  item: 'dash',
                  x1: hitX,
                  y1: hitY,
                  x2: bounceTarget.x,
                  y2: bounceTarget.y - bounceTarget.radius,
                  arcH: 14,
                  color: '#fde047',
                  life: 0.24,
                  maxLife: 0.24
                });
                var bdx = bounceTarget.x - hitX;
                var bdy = (bounceTarget.y - bounceTarget.radius) - hitY;
                var bdist = Math.max(1, Math.hypot(bdx, bdy));
                var bspd = 420;
                var nextRicIds = (proj.hitIds || []).slice(0, 20);
                if (nextRicIds.indexOf(hitId) === -1) nextRicIds.push(hitId);
                pushCappedProjectile({
                  x: hitX, y: hitY,
                  vx: (bdx / bdist) * bspd,
                  vy: (bdy / bdist) * bspd - 14,
                  gravity: 40,
                  damage: proj.ricochetDmg || Math.min(CONFIG.ranking.maxStatClamp, Math.max(1, cleanNum(proj.damage * (proj.ricochetDmgMult || 0.65)))),
                  ricochetDmg: proj.ricochetDmg || 0,
                  ricochetRange: proj.ricochetRange || 85,
                  ricochetDmgMult: proj.ricochetDmgMult || 0.65,
                  splashRadius: 0,
                  color: '#ffe89a',
                  style: 'arrow',
                  source: 'arrow',
                  sourceSlotIdx: proj.sourceSlotIdx,
                  towerLvl: Math.min(4, Math.max(1, Math.floor(proj.towerLvl || 1))),
                  mutated50: Boolean(proj.mutated50),
                  diveStrike: Boolean(proj.diveStrike),
                  diveMarkDur: proj.diveMarkDur || 3.0,
                  diveFlyerDropPx: proj.diveFlyerDropPx || 20,
                  plungerArrows: Boolean(proj.plungerArrows),
                  plungerArrowsDur: proj.plungerArrowsDur || 0,
                  plungerArrowsRed: proj.plungerArrowsRed || 0,
                  plungerArrowsInterrupt: proj.plungerArrowsInterrupt || 0,
                  taxGoldBonus: proj.taxGoldBonus || 0,
                  taxCritChipFrac: proj.taxCritChipFrac || 0,
                  taxMaxYoinks: proj.taxMaxYoinks || 0,
                  peckingOrder: Boolean(proj.peckingOrder),
                  peckingTwinMult: proj.peckingTwinMult || 0,
                  peckingRefreshSec: proj.peckingRefreshSec || 0,
                  pierceLeft: 0,
                  hitIds: nextRicIds,
                  knockback: 0,
                  armorPierce: 0,
                  heavyBonus: 1,
                  isCrit: false,
                  isSuperCrit: false,
                  fromBaristaBuff: Boolean(proj.fromBaristaBuff),
                  fromHappyHourBuff: Boolean(proj.fromHappyHourBuff),
                  canRicochet: bouncesRem - 1 > 0,
                  ricochetLeft: bouncesRem - 1,
                  isDiamond: false,
                  spin: 0,
                  trail: [],
                  tarSpec: null,
                  life: 1.4
                });
              }
            }

            // Quill Marksman T2B (Ricochet Wall-Quills): rebound backward once when finishing pierce or striking a Heavy/Boss
            if (proj.style === 'bolt' && (proj.reboundLeft || 0) > 0 && !(proj.pierceLeft && proj.pierceLeft > 0)) {
              proj.reboundLeft = 0;
              proj.vx = -Math.abs(proj.vx) * 0.90;
              proj.vy = 0;
              proj.pierceLeft = Math.max(proj.pierceLeft || 0, 4);
              proj.hitIds = [hitId];
              proj.life = Math.max(proj.life, 0.90);
              pushTalentFx({
                kind: 'reboundFlash',
                x: hitX,
                y: hitY,
                life: 0.26,
                maxLife: 0.26
              });
              if (floatTexts.length < 22) {
                addFloatText(hitX, hitY - 14, 'REBOUND!', '#7dd3fc', false);
              }
              break;
            }
            if (proj.pierceLeft && proj.pierceLeft > 0) {
              proj.pierceLeft -= 1;
            } else {
              remove = true;
              break;
            }
          }
        }
      }
      if (pendingLaser) {
        triggerPrestigeLaserEyes(pendingLaser.dmg, pendingLaser.isSuper);
      }
      if (!remove && proj.style === 'mortar' && proj.y >= CONFIG.world.groundY - 2) {
        spawnParticles(proj.x, CONFIG.world.groundY - 4, '#f97316', 10, 'spark', 1.05);
        spawnParticles(proj.x, CONFIG.world.groundY - 4, '#ef4444', 4, 'spark', 0.9);
        spawnParticles(proj.x, CONFIG.world.groundY - 4, '#fef3c7', 4, 'spark', 0.85);
        spawnParticles(proj.x, CONFIG.world.groundY - 4, '#f5c94c', 3, 'spark', 0.9);
        spawnParticles(proj.x, CONFIG.world.groundY - 4, '#cfd6df', 7, 'smoke', 0.8);
        addShake(2.0);
        if (proj.concussiveBonk && floatTexts.length < 22) {
          addFloatText(proj.x, CONFIG.world.groundY - 20, 'BONK!', '#e879f9', false);
        }
        for (var mi = state.enemies.length - 1; mi >= 0; mi--) {
          if (mi >= state.enemies.length) mi = state.enemies.length - 1;
          if (mi < 0) break;
          var men = state.enemies[mi];
          if (!men || men.hp <= 0) continue;
          if (Math.abs(men.x - proj.x) <= proj.splashRadius) {
            if (damageEnemy(men, proj.damage, '#f59e0b', 'mortar', 'mortar', {
              sourceSlotIdx: proj.sourceSlotIdx,
              armorPierce: proj.armorPierce || 0,
              heavyBonus: proj.heavyBonus || 1,
              stunDur: proj.stunDur || 0,
              bossStunDur: proj.bossStunDur || 0,
              stripBardBuff: Boolean(proj.stripBardBuff),
              truffleCrack: proj.truffleCrack || 0,
              truffleCrackDur: 4.0,
              sporePrimeDmg: proj.sporePrimeDmg || 0,
              sporePrimeDur: 4.0,
              sporePrimeRadius: proj.sporePrimeRadius || 52,
              thermalShock: Boolean(proj.thermalShock),
              thermalShockMult: proj.thermalShockMult || 0,
              thermalShockRad: proj.thermalShockRad || 58,
              thermalShockKb: proj.thermalShockKb || 14,
              thermalShockCd: proj.thermalShockCd || 0.80,
              thermalShockKbCd: proj.thermalShockKbCd || 1.5,
              fromBaristaBuff: Boolean(proj.fromBaristaBuff),
              fromHappyHourBuff: Boolean(proj.fromHappyHourBuff)
            })) {
              removeEnemy(men);
            }
          }
        }
        if (proj.spawnSporeCloud && proj.sporeCloudRad > 0) {
          if (combat.sporeClouds.length >= 10) combat.sporeClouds.shift();
          combat.sporeClouds.push({
            x: clamp(proj.x, CONFIG.world.wallFrontX + 18, laneW - 18, proj.x),
            radius: proj.sporeCloudRad,
            dps: proj.sporeCloudDps || 4,
            driftVx: (Math.random() - 0.5) * 14,
            tickTimer: 0.25,
            remaining: 3.0,
            maxLife: 3.0
          });
          proj.spawnSporeCloud = false;
        }
        if (proj.plantFairyRing && proj.fairyRingDmg > 0) {
          if (combat.fairyRings.length >= 2) combat.fairyRings.shift();
          combat.fairyRings.push({
            x: clamp(proj.x, CONFIG.world.wallFrontX + 24, laneW - 24, proj.x),
            radius: 34,
            damage: proj.fairyRingDmg,
            cd: 0,
            remaining: 5.0,
            maxLife: 5.0
          });
          proj.plantFairyRing = false;
        }
        if (!proj.isBomblet && ((proj.clusterBombletCount || 0) > 0 || (proj.extraBomblets || 0) > 0)) {
          spawnClusterBomblets(proj.x, CONFIG.world.groundY - 4, proj);
        }
        if ((proj.truffleBouncesLeft || 0) > 0 && !proj.isBomblet) {
          var gNextMult = proj.truffleBouncesLeft === 2 ? 0.70 : 0.45;
          proj.truffleBouncesLeft -= 1;
          proj.vx = Math.max(115, Math.abs(proj.vx) * 0.65);
          proj.vy = -135;
          proj.y = CONFIG.world.groundY - 10;
          proj.hitIds = [];
          proj.damage = Math.max(1, cleanNum((proj.truffleBaseDmg || proj.damage) * gNextMult));
          if (floatTexts.length < 22) {
            addFloatText(proj.x, CONFIG.world.groundY - 18, 'CLONK!', '#fde68a', false);
          }
          pushTalentFx({
            kind: 'ring',
            style: 'dust',
            x: proj.x,
            y: CONFIG.world.groundY - 2,
            maxR: 26,
            color: '#d6c1a3',
            color2: '#fde68a',
            life: 0.28,
            maxLife: 0.28
          });
        } else {
          remove = true;
        }
      } else if (!remove && proj.vy >= 0 && proj.y >= CONFIG.world.groundY + 6) {
        if (proj.style === 'rubber-duck-trebuchet' && proj.splashRadius > 0) {
          spawnWeaponImpactFx('rubber-duck-trebuchet', proj.x, CONFIG.world.groundY - 6, proj.megaDuck ? 20 : (proj.isDuckling ? 10 : 16));
          var gdCols = proj.megaDuck ? ['#fde047', '#f472b6', '#38bdf8', '#4ade80', '#e879f9', '#fb923c'] : ['#fde047', '#f472b6', '#38bdf8', '#4ade80'];
          gdCols.forEach(function (cc) {
            spawnParticles(proj.x, CONFIG.world.groundY - 4, cc, proj.isDuckling ? 2 : (proj.megaDuck ? 5 : 3), 'firework', 0.95);
          });
          addFloatText(proj.x, CONFIG.world.groundY - 18, proj.megaDuck ? 'QUACKZILLA!' : (proj.isDuckling ? 'PEEP!' : 'SQUEAK!'), '#fde047', Boolean(proj.megaDuck));
          addShake(proj.megaDuck ? 4.2 : (proj.isDuckling ? 1.2 : 3.0));
          if (proj.rdBubble && !proj.isDuckling) {
            addFloatText(proj.x, CONFIG.world.groundY - 26, 'SUDS!', '#bae6fd', false);
            pushCappedTarZone({
              x: clamp(proj.x, CONFIG.world.wallFrontX + 20, laneW - 24, proj.x),
              radius: 44,
              slow: 0.30,
              dps: Math.max(1, cleanNum(proj.damage * 0.24)),
              remaining: 3.5,
              soapZone: true
            });
          }
          if (proj.rdDucklings && !proj.isDuckling) {
            [-95, 0, 95].forEach(function (dvx, didx) {
              pushCappedProjectile({
                x: proj.x, y: CONFIG.world.groundY - 10,
                vx: dvx, vy: -135 - (didx === 1 ? 30 : 0),
                gravity: 340,
                damage: Math.max(1, cleanNum(proj.damage * 0.45)),
                splashRadius: 28,
                color: '#fde047',
                style: 'rubber-duck-trebuchet',
                weaponId: 'rubber-duck-trebuchet',
                source: 'main',
                isDuckling: true,
                rdSqueaker: Boolean(proj.rdSqueaker),
                rdBathSalts: Boolean(proj.rdBathSalts),
                pierceLeft: 0,
                piercedCount: 0,
                hitIds: [],
                knockback: proj.rdSqueaker ? 10 : 4,
                armorPierce: 0,
                heavyBonus: 1,
                isCrit: false,
                isSuperCrit: false,
                critMult: 1,
                canRicochet: false,
                ricochetLeft: 0,
                isDiamond: false,
                spin: didx,
                trail: [],
                tarSpec: null,
                life: 1.15
              });
            });
          }
          if (proj.rdJacuzzi && !proj.isDuckling) {
            for (var jzi2 = 0; jzi2 < state.tarZones.length; jzi2++) {
              var jz2 = state.tarZones[jzi2];
              if (!jz2.soapZone && !jz2.garlicButter && !jz2.coffeePuddle && !jz2.aisleSpill && Math.abs(jz2.x - proj.x) <= jz2.radius + 54) {
                jz2.jacuzziTimer = 4.0;
                jz2.jacuzziTick = 0.25;
                jz2.jacuzziDmg = Math.max(1, cleanNum((proj.kingShotDmg || proj.damage) * 0.45));
                jz2.remaining = Math.max(jz2.remaining, 4.5);
                spawnParticles(jz2.x, CONFIG.world.groundY - 10, '#fde047', 7, 'spark', 0.85);
                if (floatTexts.length < 22) addFloatText(jz2.x, CONFIG.world.groundY - 26, 'JACUZZI!', '#fde047', false);
              }
            }
          }
          for (var di = state.enemies.length - 1; di >= 0; di--) {
            if (di >= state.enemies.length) di = state.enemies.length - 1;
            if (di < 0) break;
            var den = state.enemies[di];
            if (!den || den.hp <= 0) continue;
            if (Math.abs(den.x - proj.x) <= proj.splashRadius) {
              if (damageEnemy(den, proj.damage * 0.85, '#fde047', 'rubber-duck-trebuchet', 'main', { knockback: proj.knockback, stripBardBuff: Boolean(proj.rdSqueaker), bathSaltsBonus: Boolean(proj.rdBathSalts), kingShotDmg: proj.kingShotDmg || proj.damage })) {
                removeEnemy(den);
              }
            }
          }
          if (proj.rdSkipper && (proj.skipBouncesLeft || 0) > 0 && !proj.isDuckling) {
            proj.skipBouncesLeft -= 1;
            proj.vx = Math.max(170, Math.abs(proj.vx) * 0.86);
            proj.vy = -125;
            proj.y = CONFIG.world.groundY - 10;
            proj.hitIds = [];
            proj.damage = Math.max(1, cleanNum(proj.damage * 0.72));
            spawnParticles(proj.x, CONFIG.world.groundY - 4, '#7dd3fc', 7, 'spark', 0.85);
            if (floatTexts.length < 22) addFloatText(proj.x, CONFIG.world.groundY - 18, 'SKIP!', '#7dd3fc', false);
            continue;
          }
        } else if (proj.style === 'baguette-launcher' && proj.splashRadius > 0) {
          spawnWeaponImpactFx('baguette-launcher', proj.x, CONFIG.world.groundY - 6, proj.blLance ? 18 : 16);
          spawnParticles(proj.x, CONFIG.world.groundY - 4, '#f5c94c', 10, 'splinter', 1.0);
          spawnParticles(proj.x, CONFIG.world.groundY - 4, '#cfd6df', 5, 'smoke', 0.75);
          addShake(2.6);
          if (proj.blGarlic) {
            pushCappedTarZone({
              x: clamp(proj.x, CONFIG.world.wallFrontX + 20, laneW - 24, proj.x),
              radius: 36,
              slow: 0.30,
              dps: 0,
              remaining: 3.5,
              garlicButter: true
            });
          }
          if (proj.blTruffle) {
            if (combat.sporeClouds.length >= 10) combat.sporeClouds.shift();
            combat.sporeClouds.push({
              x: clamp(proj.x, CONFIG.world.wallFrontX + 18, laneW - 18, proj.x),
              radius: 40,
              dps: Math.max(1, cleanNum((proj.kingShotDmg || proj.damage) * 0.25)),
              driftVx: (Math.random() - 0.5) * 10,
              tickTimer: 0.25,
              remaining: 2.5,
              maxLife: 2.5
            });
          }
          for (var bgi = state.enemies.length - 1; bgi >= 0; bgi--) {
            if (bgi >= state.enemies.length) bgi = state.enemies.length - 1;
            if (bgi < 0) break;
            var bgen = state.enemies[bgi];
            if (!bgen || bgen.hp <= 0) continue;
            if (Math.abs(bgen.x - proj.x) <= proj.splashRadius) {
              if (damageEnemy(bgen, proj.damage * 0.8, '#e5a95c', 'baguette-launcher', 'main', { knockback: proj.knockback, sourdoughCrack: proj.blHeavy ? 0.25 : 0, sourdoughCrackDur: proj.blHeavy ? 4.0 : 0, blHeavyGround: Boolean(proj.blHeavy), blTruffle: Boolean(proj.blTruffle), kingShotDmg: proj.kingShotDmg || proj.damage })) {
                removeEnemy(bgen);
              }
            }
          }
        } else if (proj.style === 'boulder' && proj.splashRadius > 0) {
          spawnParticles(proj.x, CONFIG.world.groundY - 4, '#f97316', 16, 'spark', 1.2);
          spawnParticles(proj.x, CONFIG.world.groundY - 4, '#cfd6df', 8, 'smoke', 0.85);
          addShake(4.2);
          for (var bi = state.enemies.length - 1; bi >= 0; bi--) {
            if (bi >= state.enemies.length) bi = state.enemies.length - 1;
            if (bi < 0) break;
            var ben = state.enemies[bi];
            if (!ben || ben.hp <= 0) continue;
            if (Math.abs(ben.x - proj.x) <= proj.splashRadius) {
              if (damageEnemy(ben, proj.damage * 0.85, '#f97316', 'boulder', 'trebuchet', { knockback: proj.knockback })) {
                removeEnemy(ben);
              }
            }
          }
        } else {
          if (proj.style === 'acid' && proj.coffeePuddle) {
            pushCappedTarZone({
              x: clamp(proj.x, CONFIG.world.wallFrontX + 20, laneW - 24, proj.x),
              radius: 34,
              slow: 0,
              dps: 0,
              remaining: 3.5,
              coffeePuddle: true,
              acidShred: proj.acidShred || 0.14,
              acidDur: proj.acidDur || 4.0,
              acidMaxStacks: proj.acidMaxStacks || 3
            });
          }
          spawnParticles(proj.x, CONFIG.world.groundY, '#8b7355', 4, 'dust', 0.5);
        }
        remove = true;
      }
    }
    if (remove) {
      // Yeet-a-Goose T2B (Biting Dive-Bomb): snap back at the strongest pierced enemy for 90% DMG beak-bite
      if (proj.style === 'yeet-a-goose' && proj.ygDive && proj.strongestHitId && !proj.diveTriggered) {
        proj.diveTriggered = true;
        for (var dbi = state.enemies.length - 1; dbi >= 0; dbi--) {
          if (dbi >= state.enemies.length) dbi = state.enemies.length - 1;
          if (dbi < 0) break;
          var dben = state.enemies[dbi];
          if (!dben || dben.hp <= 0) continue;
          if (dben.id === proj.strongestHitId) {
            addFloatText(dben.x, dben.y - dben.radius * 2 - 14, 'CHOMP!', '#fb923c', false);
            spawnParticles(dben.x, dben.y - dben.radius, '#f8fafc', 7, 'splinter', 0.85);
            spawnParticles(dben.x, dben.y - dben.radius, '#f97316', 5, 'spark', 0.8);
            if (damageEnemy(dben, Math.max(1, cleanNum(proj.damage * 0.90)), '#fb923c', 'yeet-a-goose', 'main', { isDiamond: proj.isDiamond })) {
              removeEnemy(dben);
            }
            break;
          }
        }
      }
      state.projectiles.splice(pr, 1);
    }
  }

  // Resolve queued Elemental Combo AoE bursts safely outside projectile/enemy loops
  drainComboBursts();

  var wallArmor = getWallSpec().armor;
  var bestSpikes = findBestTowerWithTalent('spite-spikes');
  var spikesEff = bestSpikes ? getTowerTalentEffect(bestSpikes.tower, 'spite-spikes') : null;
  var bestTape = findBestTowerWithTalent('duct-tape-masonry');
  var tapeEff = bestTape ? getTowerTalentEffect(bestTape.tower, 'duct-tape-masonry') : null;

  function applyWallHit(rawWallDmg, hitOpts) {
    var ho = hitOpts || {};
    if (tapeEff && Math.random() < tapeEff.blockChance) {
      if (typeof devTelemetry !== 'undefined' && devTelemetry) {
        devTelemetry.onWallHit(0, rawWallDmg);
      }
      combat.wallRippleTimer = 0.34;
      spawnParticles(CONFIG.world.wallFrontX + 4, CONFIG.world.groundY - 26, '#a3e635', 6, 'spark', 0.7);
      addFloatText(CONFIG.world.wallFrontX + 12, CONFIG.world.groundY - 50, 'BOING!', '#a3e635', false);
      sfxClick();
      return false;
    }
    var dmgTaken = Math.min(CONFIG.ranking.maxStatClamp, Math.max(1, cleanNum(rawWallDmg * (1 - wallArmor))));
    if (typeof devTelemetry !== 'undefined' && devTelemetry) {
      devTelemetry.onWallHit(dmgTaken, Math.max(0, rawWallDmg - dmgTaken));
    }
    state.wallHp = Math.max(0, state.wallHp - dmgTaken);
    var heavy = Boolean(ho.heavy);
    var impactY = typeof ho.impactY === 'number' ? ho.impactY : (CONFIG.world.groundY - 24);
    anim.hitFlash = 1;
    anim.cringe = 1;
    addShake(ho.isAcorn ? 4.8 : (heavy ? 5.2 : 2.3));
    sfxWallHit(heavy || ho.isAcorn);
    if (ho.isAcorn) {
      spawnParticles(CONFIG.world.wallFrontX + 4, impactY, '#8b5a2b', 8, 'splinter', 1.0);
      spawnParticles(CONFIG.world.wallFrontX + 4, impactY, '#d2a679', 6, 'dust', 0.85);
    }
    spawnParticles(CONFIG.world.wallFrontX + 2, impactY, state.wallLevel <= 1 ? '#99714d' : '#a0aec0', heavy ? 9 : 4, 'splinter');
    addFloatText(CONFIG.world.wallFrontX + 12, CONFIG.world.groundY - 48, '-' + formatNum(dmgTaken), '#f85149', false);

    var hpPct = state.wallHp / Math.max(1, getWallSpec().maxHp);
    if (hpPct <= 0.3 && state.wallHp > 0 && !lastLowHpWarned) {
      lastLowHpWarned = true;
      sayTrigger('lowHp', { sticky: false });
    } else if (wallHitLineCooldown <= 0 && state.wallHp > 0) {
      wallHitLineCooldown = 7;
      sayTrigger('wallDamaged', { sticky: false });
    }
    if (state.wallHp <= 0) {
      state.wallHp = 0;
      if (typeof devTelemetry !== 'undefined' && devTelemetry) {
        devTelemetry.onWaveEnd('breach');
      }
      if (devBenchmarkActive) {
        state.wallHp = 0;
        state.waveInProgress = false;
        state.spawnQueue = [];
        state.enemies = [];
        state.projectiles = [];
        enemyProjectiles = [];
        songbirds = [];
        state.tarZones = [];
        state.focusEnemyId = null;
        clearWaveFx();
        return true;
      }
      if (ho.attackerType === 'roomba-bear') {
        incStat('roombaDeaths', 1);
        unlockTrophy('roomba-victim');
      } else if (ho.attackerType === 'sapper') {
        incStat('sapperDeaths', 1);
        unlockTrophy('pine-cone-surprise');
      }
      state.wallHp = 0;
      state.waveInProgress = false;
      state.spawnQueue = [];
      state.enemies = [];
      state.projectiles = [];
      enemyProjectiles = [];
      songbirds = [];
      state.tarZones = [];
      state.focusEnemyId = null;
      clearWaveFx();
      if (state.wave > state.bestWave) state.bestWave = state.wave;
      var dropWave = state.farmingMode ? state.wave : Math.max(1, state.wave - 1);
      if (state.seenFarmTutorial && (state.autoFarmOnDefeat || state.farmingMode)) {
        state.respawnTimer = CONFIG.economy.farmRespawnSec;
        say('Fence breached! Catching our breath, then farming W' + dropWave + '...', { sticky: false });
        anim.bannerText = 'WALL BREACHED';
        anim.bannerSub = 'Recovering for Farming W' + dropWave + '...';
        anim.bannerTimer = CONFIG.economy.farmRespawnSec;
      } else {
        defeatModalOpen = true;
        setShopOpen(false);
        setOptionsOpen(false);
        sayTrigger('gameOver', { sticky: true });
        anim.bannerTimer = 0;
      }
      saveState();
      syncUI();
      syncLoop();
      return true;
    }
    return false;
  }

  var wallBreached = false;
  for (var ep = enemyProjectiles.length - 1; ep >= 0; ep--) {
    var eProj = enemyProjectiles[ep];
    eProj.x += eProj.vx * dt;
    eProj.y += eProj.vy * dt;
    eProj.vy += eProj.gravity * dt;
    eProj.spin = (eProj.spin || 0) + dt * 16;
    eProj.life -= dt;
    if (eProj.x <= CONFIG.world.wallFrontX + 5 || eProj.y >= CONFIG.world.groundY || eProj.life <= 0) {
      var hitWall = eProj.x <= CONFIG.world.wallFrontX + 10;
      var hitY = clamp(eProj.y, CONFIG.world.groundY - 56, CONFIG.world.groundY - 8, CONFIG.world.groundY - 26);
      enemyProjectiles.splice(ep, 1);
      if (hitWall) {
        if (eProj.style === 'fine' && eProj.silenceDur > 0) {
          var placedIdxs = [];
          for (var fi = 0; fi < CONFIG.towerSlots.length; fi++) {
            if (state.towerSlots[fi]) placedIdxs.push(fi);
          }
          if (placedIdxs.length > 0) {
            var pickIdx = placedIdxs[Math.floor(Math.random() * placedIdxs.length)];
            var finedTower = state.towerSlots[pickIdx];
            var finedSlot = CONFIG.towerSlots[pickIdx];
            finedTower.silenceTimer = Math.max(finedTower.silenceTimer || 0, eProj.silenceDur);
            addFloatText(finedSlot.x, finedSlot.y - 26, 'FINED!', '#f85149', false);
            spawnParticles(finedSlot.x, finedSlot.y - 12, '#f85149', 7, 'spark', 0.8);
          }
        }
        if (applyWallHit(eProj.damage, { heavy: eProj.style !== 'seed' && eProj.style !== 'bread', isAcorn: eProj.style === 'acorn' || eProj.style === 'divine-acorn' || eProj.style === 'hex-acorn', impactY: hitY })) {
          wallBreached = true;
          break;
        }
      }
    }
  }

  _frozenEnemyXs.length = 0;
  _frozenEnemyIds.length = 0;
  if (!wallBreached && state.enemies.length > 0) {
    for (var fzi = 0; fzi < state.enemies.length; fzi++) {
      var fzMob = state.enemies[fzi];
      if (fzMob && fzMob.hp > 0 && (fzMob.freezeTimer || 0) > 0 && fzMob.freezeBumpSlow && !fzMob.flying) {
        _frozenEnemyXs.push(fzMob.x);
        _frozenEnemyIds.push(fzMob.id);
      }
    }
  }

  for (var e = state.enemies.length - 1; !wallBreached && e >= 0; e--) {
    if (e >= state.enemies.length) e = state.enemies.length - 1;
    if (e < 0) break;
    var mob = state.enemies[e];
    if (!mob || mob.hp <= 0) continue;
    if (mob.hitFlash > 0) mob.hitFlash = Math.max(0, mob.hitFlash - dt * 4);
    if (mob.slowTimer > 0) {
      mob.slowTimer = Math.max(0, mob.slowTimer - dt);
      if (mob.slowTimer === 0) mob.slowFactor = 0;
    }
    if (mob.chillTimer > 0 || mob.freezeTimer > 0) {
      if (typeof devTelemetry !== 'undefined' && devTelemetry) {
        devTelemetry.onSlowTick('frost', null, dt, mob.id);
      }
    }
    if (mob.chillTimer > 0) {
      mob.chillTimer = Math.max(0, mob.chillTimer - dt);
      if ((mob.frostbiteDps || 0) > 0) {
        var fbRate = mob.inTar ? (mob.frostbiteDroolMult || 2.0) : 1.0;
        mob.frostbiteTick = (mob.frostbiteTick || 0) + dt * fbRate;
        if (mob.frostbiteTick >= 0.5) {
          mob.frostbiteTick -= 0.5;
          var fbDmg = Math.min(CONFIG.ranking.maxStatClamp, Math.max(1, cleanNum(mob.frostbiteDps * 0.5)));
          if (mob.inTar && floatTexts.length < 22 && Math.random() < 0.35) {
            addFloatText(mob.x, mob.y - mob.radius * 2 - 16, 'FREEZER BURN!', '#67e8f9', false);
          }
          spawnParticles(mob.x, mob.y - mob.radius, mob.inTar ? '#a3e635' : '#bae6fd', 2, mob.inTar ? 'smoke' : 'spark', 0.45);
          if (damageEnemy(mob, fbDmg, '#67e8f9', 'frost', 'frost', { armorPierce: mob.frostbiteArmorPierce || 0.50, isCombo: true })) {
            removeEnemy(mob);
            continue;
          }
        }
      }
      if (mob.chillTimer === 0) {
        mob.chillSlow = 0;
        mob.chillVuln = 0;
        mob.frostbiteTick = 0;
        mob.frostbiteDps = 0;
        mob.cryoBrittle = false;
        mob.cryoBrittleMult = 1;
        mob.cryoBrittleCrack = 0;
        mob.chillTailwind = null;
        mob.shatterSpec = null;
      }
    }
    if (mob.bleedTimer > 0) {
      mob.bleedTimer = Math.max(0, mob.bleedTimer - dt);
      mob.bleedTick = (mob.bleedTick || 0) - dt;
      if (mob.bleedTick <= 0 && mob.bleedDps > 0) {
        mob.bleedTick = 0.5;
        var isFastMob = (mob.speed || 0) >= 34 || mob.moveStyle === 'dash' || mob.moveStyle === 'skate' || (mob.bardBuffTimer || 0) > 0;
        var bleedAmt = Math.min(CONFIG.ranking.maxStatClamp, Math.max(1, cleanNum(mob.bleedDps * 0.5 * (isFastMob ? 1.5 : 1.0))));
        spawnParticles(mob.x, mob.y - mob.radius, '#ef4444', 3, 'spark', 0.5);
        if (floatTexts.length < 22 && Math.random() < 0.3) {
          addFloatText(mob.x, mob.y - mob.radius * 2 - 14, 'BLEED!', '#f87171', false);
        }
        if (damageEnemy(mob, bleedAmt, '#f87171', 'bolt', 'ballista', { armorPierce: 1.0, isCombo: true, isMiniQuill: true })) {
          removeEnemy(mob);
          continue;
        }
      }
      if (mob.bleedTimer === 0) mob.bleedDps = 0;
    }
    if (mob.acidTimer > 0) {
      mob.acidTimer = Math.max(0, mob.acidTimer - dt);
      if (mob.acidTimer === 0) { mob.acidStacks = 0; mob.acidShred = 0; }
    }
    if (mob.markedTimer > 0) mob.markedTimer = Math.max(0, mob.markedTimer - dt);
    if (mob.diveKnockTimer > 0) mob.diveKnockTimer = Math.max(0, mob.diveKnockTimer - dt);
    if (mob.truffleCrackTimer > 0) {
      mob.truffleCrackTimer = Math.max(0, mob.truffleCrackTimer - dt);
      if (mob.truffleCrackTimer === 0) mob.truffleCrackAmt = 0;
    }
    if (mob.sourdoughCrackTimer > 0) {
      mob.sourdoughCrackTimer = Math.max(0, mob.sourdoughCrackTimer - dt);
      if (mob.sourdoughCrackTimer === 0) mob.sourdoughCrackAmt = 0;
    }
    if (mob.skilletCd > 0) mob.skilletCd = Math.max(0, mob.skilletCd - dt);
    if (mob.sporePrimedTimer > 0) {
      mob.sporePrimedTimer = Math.max(0, mob.sporePrimedTimer - dt);
      if (mob.sporePrimedTimer === 0) mob.sporePrimedDmg = 0;
    }
    if (mob.sporeSlowTimer > 0) mob.sporeSlowTimer = Math.max(0, mob.sporeSlowTimer - dt);
    if (mob.rootTimer > 0) mob.rootTimer = Math.max(0, mob.rootTimer - dt);
    if (mob.plungerTimer > 0) {
      mob.plungerTimer = Math.max(0, mob.plungerTimer - dt);
      if (mob.plungerTimer === 0) { mob.plungerAug = false; mob.plungerBlind = false; mob.plungerDmgRed = 0; }
    }
    if (mob.earRingingTimer > 0) {
      mob.earRingingTimer = Math.max(0, mob.earRingingTimer - dt);
      if (mob.earRingingTimer === 0) mob.earRingingVuln = 0;
    }
    if (mob.migraineTimer > 0) {
      mob.migraineTimer = Math.max(0, mob.migraineTimer - dt);
      if (mob.migraineTimer === 0) mob.migraineVuln = 0;
    }
    if (mob.featherMoltTimer > 0) {
      mob.featherMoltTimer = Math.max(0, mob.featherMoltTimer - dt);
      if (mob.featherMoltTimer === 0) mob.featherMoltVuln = 0;
    }
    if (mob.jamTimer > 0) {
      mob.jamTimer = Math.max(0, mob.jamTimer - dt);
      if (mob.jamTimer === 0) mob.jamVuln = 0;
    }
    if (mob.bowledTimer > 0) {
      mob.bowledTimer = Math.max(0, mob.bowledTimer - dt);
    }
    if (mob.flashThawCd > 0) {
      mob.flashThawCd = Math.max(0, mob.flashThawCd - dt);
    }
    if (mob.burnTimer > 0) {
      mob.burnTimer = Math.max(0, mob.burnTimer - dt);
      mob.burnTick = (mob.burnTick || 0) - dt;
      if (mob.burnTick <= 0 && mob.burnDps > 0) {
        mob.burnTick = 0.5;
        spawnParticles(mob.x, mob.y - mob.radius, '#fb923c', 3, 'spark', 0.55);
        if (damageEnemy(mob, Math.max(1, cleanNum(mob.burnDps * 0.5)), '#fb923c', 'burn', 'main', { isCombo: true })) {
          removeEnemy(mob);
          continue;
        }
      }
      if (mob.burnTimer === 0) mob.burnDps = 0;
    }
    if (mob.bardBuffTimer > 0) {
      mob.bardBuffTimer = Math.max(0, mob.bardBuffTimer - dt);
    }
    if (mob.bardPulseFx > 0) {
      mob.bardPulseFx = Math.max(0, mob.bardPulseFx - dt);
    }
    if (mob.wizardShieldTimer > 0) {
      mob.wizardShieldTimer = Math.max(0, mob.wizardShieldTimer - dt);
    }
    if (mob.wizardShieldPulseFx > 0) {
      mob.wizardShieldPulseFx = Math.max(0, mob.wizardShieldPulseFx - dt);
    }
    if (mob.djBuffTimer > 0) {
      mob.djBuffTimer = Math.max(0, mob.djBuffTimer - dt);
    }
    if (mob.djPulseFx > 0) {
      mob.djPulseFx = Math.max(0, mob.djPulseFx - dt);
    }
    if (mob.ninjaSurgeTimer > 0) {
      mob.ninjaSurgeTimer = Math.max(0, mob.ninjaSurgeTimer - dt);
    }
    if (mob.hopYellCd > 0) {
      mob.hopYellCd = Math.max(0, mob.hopYellCd - dt);
    }
    if (mob.vaultCd > 0) {
      mob.vaultCd = Math.max(0, mob.vaultCd - dt);
    }
    if (mob.ccImmuneTimer > 0) {
      mob.ccImmuneTimer = Math.max(0, mob.ccImmuneTimer - dt);
    }
    if (mob.kbDrTimer > 0) {
      mob.kbDrTimer = Math.max(0, mob.kbDrTimer - dt);
      if (mob.kbDrTimer === 0) mob.kbDrStacks = 0;
    }
    if (mob.freezeTimer > 0) {
      mob.freezeTimer = Math.max(0, mob.freezeTimer - dt);
      if (mob.freezeTimer === 0) {
        mob.freezeBumpSlow = false;
        mob.ccImmuneTimer = Math.max(mob.ccImmuneTimer || 0, (CONFIG.combatCC && CONFIG.combatCC.ccImmunitySec) || 0.6);
      }
      continue;
    }
    if (mob.stunTimer > 0) {
      mob.stunTimer = Math.max(0, mob.stunTimer - dt);
      if (mob.stunTimer === 0) {
        mob.ccImmuneTimer = Math.max(mob.ccImmuneTimer || 0, (CONFIG.combatCC && CONFIG.combatCC.ccImmunitySec) || 0.6);
      }
      continue;
    }
    if (mob.terrorTimer > 0) {
      mob.terrorTimer = Math.max(0, mob.terrorTimer - dt);
      if (!isBossEnemy(mob)) {
        var terrorMaxX = Math.max(mob.x, getKnockbackMaxX());
        mob.x = Math.min(terrorMaxX, mob.x + Math.max(24, mob.speed * 0.75) * dt);
        mob.bobPhase = (mob.bobPhase || 0) + dt * 11;
        continue;
      }
    }
    var mobSpec = CONFIG.enemies[mob.type] || CONFIG.enemies.footman;
    // Acorn Lute Squirrel: pulses golden music aura every 2.5s granting nearby enemies +20% speed for 2s
    if (mobSpec.bardAuraCd) {
      mob.bardTimer = (mob.bardTimer || 0) - dt;
      if (mob.bardTimer <= 0) {
        mob.bardTimer = mobSpec.bardAuraCd;
        mob.bardPulseFx = 0.75;
        var bRad = mobSpec.bardRadius || 92;
        var bDur = mobSpec.bardBuffDur || 2.0;
        for (var bi = 0; bi < state.enemies.length; bi++) {
          var ally = state.enemies[bi];
          if (Math.abs(ally.x - mob.x) <= bRad) {
            ally.bardBuffTimer = Math.max(ally.bardBuffTimer || 0, bDur);
          }
        }
        spawnParticles(mob.x, mob.y - mob.radius - 6, '#fde047', 6, 'spark', 0.75);
      }
    }
    // Wiz-Nut the Intern: periodically casts glowing shimmer shield (+15% capped armor) on self & nearby allies
    if (mobSpec.shieldAuraCd) {
      mob.wizardShieldCd = (mob.wizardShieldCd || 0) - dt;
      if (mob.wizardShieldCd <= 0) {
        mob.wizardShieldCd = mobSpec.shieldAuraCd;
        mob.wizardShieldPulseFx = 0.7;
        var sRad = mobSpec.shieldRadius || 96;
        var sDur = mobSpec.shieldDur || 2.6;
        var shieldedCount = 0;
        mob.wizardShieldTimer = Math.max(mob.wizardShieldTimer || 0, sDur);
        for (var wsi = 0; wsi < state.enemies.length && shieldedCount < 3; wsi++) {
          var wAlly = state.enemies[wsi];
          if (wAlly !== mob && Math.abs(wAlly.x - mob.x) <= sRad) {
            wAlly.wizardShieldTimer = Math.max(wAlly.wizardShieldTimer || 0, sDur);
            shieldedCount += 1;
          }
        }
        spawnParticles(mob.x, mob.y - mob.radius - 6, '#c084fc', 6, 'spark', 0.75);
        if (floatTexts.length < 22) {
          addFloatText(mob.x, mob.y - mob.radius * 2 - 14, 'SHIMMER!', '#d8b4fe', false);
        }
      }
    }
    // DJ Boombox Squirrel: pulses beat wave every 3.0s ("UNTZ!") granting 1.25x speed + KB resist hype buff
    if (mobSpec.djAuraCd) {
      mob.djTimer = (mob.djTimer || 0) - dt;
      if (mob.djTimer <= 0) {
        mob.djTimer = mobSpec.djAuraCd;
        mob.djPulseFx = 0.75;
        var djRad = mobSpec.djRadius || 110;
        var djDur = mobSpec.djBuffDur || 2.2;
        for (var dji = 0; dji < state.enemies.length; dji++) {
          var djAlly = state.enemies[dji];
          if (Math.abs(djAlly.x - mob.x) <= djRad) {
            djAlly.djBuffTimer = Math.max(djAlly.djBuffTimer || 0, djDur);
          }
        }
        spawnParticles(mob.x, mob.y - mob.radius - 6, '#38bdf8', 5, 'spark', 0.75);
        spawnParticles(mob.x, mob.y - mob.radius - 6, '#f472b6', 5, 'spark', 0.75);
        if (floatTexts.length < 22) {
          addFloatText(mob.x, mob.y - mob.radius * 2 - 14, 'UNTZ!', '#f472b6', false);
        }
      }
    }
    var stopX = mob.ranged
      ? (CONFIG.world.wallFrontX + (mob.throwRange || 135))
      : (CONFIG.world.wallFrontX + mob.radius * 0.75);
    var mStyle = mob.moveStyle || (mob.flying ? 'glide' : 'march');
    var totalSlow = Math.min(0.75, (mob.slowFactor || 0) + (mob.chillSlow || 0));
    var auraSpdMult = Math.max((mob.bardBuffTimer || 0) > 0 ? 1.20 : 1.0, (mob.djBuffTimer || 0) > 0 ? 1.25 : 1.0);
    var burstSpdMult = ((mob.ninjaSurgeTimer || 0) > 0 ? 1.55 : 1.0) * ((mob.type === 'paratrooper-squirrel' && mob.landed) ? 1.35 : 1.0);
    var baseSpd = (mob.rootTimer || 0) > 0 ? 0 : (mob.speed * (1 - totalSlow) * auraSpdMult * burstSpdMult);

    if (mob.x > stopX) {
      var moveMult = 1.0;
      if (mStyle === 'skate') {
        if ((mob.vaultTimer || 0) > 0 && !(mob.droolCoated > 0)) {
          mob.vaultTimer = Math.max(0, mob.vaultTimer - dt);
          var uVault = 1 - (mob.vaultTimer / 0.58);
          mob.hopY = Math.sin(uVault * Math.PI) * 16;
          mob.y = CONFIG.world.groundY - mob.hopY;
          moveMult = 1.35;
        } else {
          mob.hopY = 0;
          mob.y = CONFIG.world.groundY;
        }
      } else if (mStyle === 'hop') {
        if ((mob.droolCoated || 0) > 0) {
          mob.hopY = 0;
          mob.y = CONFIG.world.groundY;
          moveMult = 0.85;
        } else {
          var prevHopTimer = mob.moveTimer || 0;
          mob.moveTimer = (prevHopTimer + dt) % 0.78;
          if (mob.moveTimer < 0.22) {
            mob.hopY = 0;
            moveMult = 0.14;
          } else {
            if (prevHopTimer < 0.22 && mobSpec.hopYell && (mob.hopYellCd || 0) <= 0 && floatTexts.length < 22) {
              mob.hopYellCd = 2.4;
              addFloatText(mob.x, mob.y - 28, mobSpec.hopYell, '#fde047', false);
            }
            var uHop = (mob.moveTimer - 0.22) / 0.56;
            var hopPeak = mobSpec.hopPeak || 12;
            mob.hopY = 4 * uHop * (1 - uHop) * hopPeak;
            moveMult = 1.48;
          }
          mob.y = CONFIG.world.groundY - mob.hopY;
        }
      } else if (mStyle === 'dash') {
        mob.moveTimer = ((mob.moveTimer || 0) + dt) % 1.35;
        if (mob.moveTimer < 0.75) {
          moveMult = 1.65;
          if (Math.random() < dt * 8) {
            var dashCol = mob.type === 'cart-rush' ? '#cbd5e1' : (mob.type === 'ninja-squirrel' ? '#94a3b8' : '#f97316');
            spawnParticles(mob.x + 2, mob.y - mob.radius - 4, dashCol, 1, mob.type === 'ninja-squirrel' ? 'smoke' : 'spark', 0.45);
          }
        } else {
          moveMult = 0.22;
          if (Math.random() < dt * 6) {
            spawnParticles(mob.x + 2, mob.y - mob.radius - 4, '#cbd5e1', 1, 'smoke', 0.35);
          }
        }
      } else if (mStyle === 'burrow' && mob.burrowed) {
        mob.burrowDustTimer = (mob.burrowDustTimer || 0) + dt;
        if (mob.burrowDustTimer >= 0.16) {
          mob.burrowDustTimer = 0;
          spawnParticles(mob.x, CONFIG.world.groundY - 2, '#9a7f67', 2, 'dust', 0.45);
        }
      }
      // SQUIRRELZILLA heavy stomp screen-shake
      if (mobSpec.stepShakeInterval) {
        mob.stepShakeCd = (mob.stepShakeCd || 0) - dt;
        if (mob.stepShakeCd <= 0) {
          mob.stepShakeCd = mobSpec.stepShakeInterval;
          addShake(1.6);
          spawnParticles(mob.x, CONFIG.world.groundY - 2, '#9a7f67', 4, 'dust', 0.65);
        }
      }
      var spd = baseSpd * moveMult;
      mob.x = Math.max(stopX, mob.x - spd * dt);
      // Biplane Squirrel: drops a spinning acorn bomb mid-lane with NYOOM!
      if (mob.type === 'airplane-squirrel' && !mob.droppedBomb && mob.x <= CONFIG.world.wallFrontX + 185) {
        mob.droppedBomb = true;
        fireEnemyRangedShot(mob, mobSpec, Math.max(1, cleanNum(mob.damage * 0.65)), 'acorn');
        spawnParticles(mob.x + 8, mob.y - 6, '#e2e8f0', 5, 'smoke', 0.55);
        if (floatTexts.length < 22) {
          addFloatText(mob.x, mob.y - 26, 'NYOOM!', '#fca5a5', false);
        }
      }
      // Paratrooper Squirrel: cuts chute near mid-lane (wallFrontX + 135) and sprints on foot
      if (mob.type === 'paratrooper-squirrel' && !mob.landed) {
        var landTargetX = CONFIG.world.wallFrontX + (mobSpec.landX || 135);
        if (mob.x <= landTargetX) {
          mob.landed = true;
          mob.flying = false;
          mob.y = CONFIG.world.groundY;
          spawnParticles(mob.x, CONFIG.world.groundY - 18, '#f8fafc', 7, 'smoke', 0.75);
          spawnParticles(mob.x, CONFIG.world.groundY - 2, '#9a7f67', 5, 'dust', 0.65);
          if (floatTexts.length < 22) {
            addFloatText(mob.x, CONFIG.world.groundY - 30, 'DROP!', '#fde047', false);
          }
        }
      }
      // Baron Von Nutcracker: white pixel contrails across the skyline
      if (mob.type === 'baron-nutcracker' && mob.flying) {
        mob.contrailTimer = (mob.contrailTimer || 0) - dt;
        if (mob.contrailTimer <= 0) {
          mob.contrailTimer = 0.18;
          spawnParticles(mob.x + 18, mob.y - 12, '#f8fafc', 1, 'smoke', 0.55);
        }
      }
      // Seal Sentry T2 (Brain Freeze): frozen squirrels act as icy obstacles briefly slowing passersby
      if (!mob.flying && !mob.burrowed && _frozenEnemyXs.length > 0) {
        for (var fbi2 = 0; fbi2 < _frozenEnemyXs.length; fbi2++) {
          if (_frozenEnemyIds[fbi2] !== mob.id && Math.abs(mob.x - _frozenEnemyXs[fbi2]) <= 16) {
            var bumpSlow = 0.35 * (1 - (mob.slowResist || 0));
            mob.slowFactor = Math.max(mob.slowFactor || 0, bumpSlow);
            mob.slowTimer = Math.max(mob.slowTimer || 0, 0.45);
            break;
          }
        }
      }
      // Seal Sentry T3 (Emergency Igloo Wall): physically stalls non-boss ground squirrels
      if (!mob.flying && !mob.burrowed && !isBossEnemy(mob) && combat.iglooBlocks && combat.iglooBlocks.length > 0) {
        for (var igb = 0; igb < combat.iglooBlocks.length; igb++) {
          var igBlock = combat.iglooBlocks[igb];
          if (mob.x <= igBlock.x + 12 && mob.x >= igBlock.x - 10) {
            mob.x = igBlock.x + 12;
            break;
          }
        }
      }
      // Baguette Launcher T3B (Leaning Tower of Bread): tall baguette barricade stalls non-boss ground squirrels
      if (!mob.flying && !mob.burrowed && !isBossEnemy(mob) && combat.breadWalls && combat.breadWalls.length > 0) {
        for (var bwb = 0; bwb < combat.breadWalls.length; bwb++) {
          var bWall = combat.breadWalls[bwb];
          if (mob.x <= bWall.x + 12 && mob.x >= bWall.x - 10) {
            mob.x = bWall.x + 12;
            break;
          }
        }
      }
      mob.bobPhase += dt * (spd * (mob.type === 'runner' || mob.type === 'skater' ? 0.24 : 0.16));

      if (mStyle === 'burrow' && mob.burrowed) {
        var emergeX = Math.max(CONFIG.world.wallFrontX + 120, getActiveLaneWidth() * 0.55);
        if (mob.x <= emergeX || mob.x <= stopX + 6) {
          mob.burrowed = false;
          mob.popped = true;
          spawnParticles(mob.x, CONFIG.world.groundY - 4, '#b08f6e', 10, 'dust', 0.9);
          spawnParticles(mob.x, CONFIG.world.groundY - 2, '#6b4e35', 6, 'splinter', 0.75);
          addFloatText(mob.x, CONFIG.world.groundY - 28, 'POP!', '#ebd1a7', false);
        }
      }
    } else if (mStyle === 'hop' || mStyle === 'skate') {
      mob.vaultTimer = 0;
      mob.hopY = 0;
      mob.y = CONFIG.world.groundY;
    } else if (mStyle === 'burrow' && mob.burrowed) {
      mob.burrowed = false;
      mob.popped = true;
      spawnParticles(mob.x, CONFIG.world.groundY - 4, '#b08f6e', 8, 'dust', 0.8);
    }

    if (mob.flying) {
      if (mob.x <= stopX) mob.bobPhase += dt * 3.0;
      var diveT = clamp((mob.x - stopX) / 56, 0, 1, 1);
      var targetHover = typeof mob.hoverHeight === 'number' ? mob.hoverHeight : 19;
      if (mStyle === 'paratroop' && !mob.landed) {
        var paraLandX = CONFIG.world.wallFrontX + (mobSpec.landX || 135);
        var paraSpan = Math.max(60, getActiveLaneWidth() - paraLandX);
        var paraFrac = clamp((mob.x - paraLandX) / paraSpan, 0, 1, 0);
        mob.y = CONFIG.world.groundY - Math.max(4, targetHover * paraFrac);
      } else if (mStyle === 'swoop') {
        // Per-enemy swoop wave tunables (defaults keep swooper at 10..34 world px above ground)
        var swoopCenter = typeof mobSpec.swoopCenter === 'number' ? mobSpec.swoopCenter : 22;
        var swoopAmp = typeof mobSpec.swoopAmp === 'number' ? mobSpec.swoopAmp : 12;
        var swoopWave = swoopCenter + Math.sin(mob.bobPhase * 1.15) * swoopAmp;
        var hoverSwoop = 8 + (swoopWave - 8) * diveT;
        mob.y = CONFIG.world.groundY - hoverSwoop;
      } else if (mob.type === 'balloonist' || mob.type === 'biblically-accurate-squirrel' || mob.type === 'baron-nutcracker') {
        mob.y = CONFIG.world.groundY - targetHover + Math.sin(mob.bobPhase * 1.3) * 2.6;
      } else {
        var hoverH = 7 + (targetHover - 7) * diveT;
        mob.y = CONFIG.world.groundY - hoverH + Math.sin(mob.bobPhase * 1.45) * (1.2 + 1.8 * diveT);
      }
    }

    if (mob.x <= stopX) {
      // Pine-Cone Sapper: detonates once for heavy burst damage + screen shake, then awards gold
      if (mob.sapper) {
        var boomDmg = Math.min(CONFIG.ranking.maxStatClamp, Math.max(1, cleanNum(mob.damage * 2.2)));
        spawnParticles(CONFIG.world.wallFrontX + 6, CONFIG.world.groundY - 20, '#f97316', 18, 'spark', 1.25);
        spawnParticles(CONFIG.world.wallFrontX + 8, CONFIG.world.groundY - 16, '#fde047', 10, 'firework', 1.0);
        spawnParticles(CONFIG.world.wallFrontX + 4, CONFIG.world.groundY - 18, '#64748b', 12, 'smoke', 0.95);
        addFloatText(CONFIG.world.wallFrontX + 18, CONFIG.world.groundY - 44, 'BOOM!', '#f97316', false);
        addShake(4.8);
        sfxShoot('boulder');
        awardEnemyKill(mob, 'sapper');
        removeEnemy(mob);
        if (applyWallHit(boomDmg, { heavy: true, impactY: CONFIG.world.groundY - 22, attackerType: 'sapper' })) {
          wallBreached = true;
          break;
        }
        continue;
      }

      // Handle multi-shot burst continuation (Bird-Feeder Mech sunflower-seed burst)
      if (mob.ranged && (mob.burstLeft || 0) > 0) {
        mob.burstTimer = (mob.burstTimer || 0) - dt;
        if (mob.burstTimer <= 0) {
          var bRawDmg = mob.damage;
          if (mob.plungerTimer > 0) {
            var bPlgRed = Math.max(mob.plungerBlind ? 0.55 : (mob.plungerAug ? 0.45 : 0.25), mob.plungerDmgRed || 0);
            bRawDmg *= (1 - bPlgRed);
          }
          fireEnemyRangedShot(mob, mobSpec, bRawDmg);
          mob.burstLeft -= 1;
          mob.burstTimer = 0.16;
        }
      }

      var atkDt = (mob.sporeSlowTimer || 0) > 0 ? (dt * 0.80) : dt;
      mob.attackTimer -= atkDt;
      if (mob.attackTimer <= 0) {
        mob.attackTimer = mob.attackCd;

        var rawWallDmg = mob.damage;
        if (mob.plungerTimer > 0) {
          var plgRed = Math.max(mob.plungerBlind ? 0.55 : (mob.plungerAug ? 0.45 : 0.25), mob.plungerDmgRed || 0);
          rawWallDmg *= (1 - plgRed);
        }

        if (mob.ranged) {
          fireEnemyRangedShot(mob, mobSpec, rawWallDmg);
          if (mob.type === 'baron-nutcracker' && floatTexts.length < 20 && Math.random() < 0.6) {
            addFloatText(mob.x, mob.y - mob.radius * 2 - 12, 'TALLY-HO!', '#fca5a5', false);
          }
          if (mobSpec.burstCount && mobSpec.burstCount > 1) {
            mob.burstLeft = mobSpec.burstCount - 1;
            mob.burstTimer = 0.16;
          }
          continue;
        }

        // Spite Spikes thorns damage on melee wall attackers + coats them in swamp drool
        if (spikesEff) {
          var spSpec = TALENT_BY_ID['spite-spikes'];
          var wallMaxHp = getWallSpec().maxHp;
          var flatThorns = (spSpec.baseThorns + state.wallLevel * spSpec.perWallLevel) * getWallPowerMult(state.wallRank) * spikesEff.flatMult;
          var thornsDmg = Math.min(CONFIG.ranking.maxStatClamp, Math.max(1, cleanNum(wallMaxHp * spikesEff.wallHpFrac + flatThorns)));
          mob.inTar = true;
          mob.slowTimer = Math.max(mob.slowTimer || 0, spikesEff.droolDur || 2.5);
          mob.slowFactor = Math.max(mob.slowFactor || 0, 0.35);
          mob.droolCoated = Math.max(mob.droolCoated || 0, spikesEff.droolDur || 2.5);
          if (floatTexts.length < 22 && Math.random() < 0.5) {
            addFloatText(mob.x, mob.y - mob.radius * 2 - 14, 'PRICKLY!', '#bef264', false);
          }
          if (damageEnemy(mob, thornsDmg, '#bef264', 'thorns', 'thorns')) {
            removeEnemy(mob);
            continue;
          }
        }

        if (applyWallHit(rawWallDmg, { heavy: mob.type === 'ram' || isBossEnemy(mob), impactY: CONFIG.world.groundY - 24, attackerType: mob.type })) {
          wallBreached = true;
          break;
        }
      }
    }
  }

  if (!wallBreached && !state.gameOver) {
    drainComboBursts();
  }

  if (state.wallHp / Math.max(1, getWallSpec().maxHp) > 0.35) lastLowHpWarned = false;
  if (!state.gameOver && state.waveInProgress && state.spawnQueue.length === 0 && state.enemies.length === 0) {
    completeWave();
  }

  if (state.autoBuyEnabled && !state.gameOver) {
    autoBuyTimer += dt;
    if (autoBuyTimer >= CONFIG.ranking.autoBuyIntervalSec) {
      autoBuyTimer -= CONFIG.ranking.autoBuyIntervalSec;
      stepAutoBuy();
    }
  }

  autosaveTimer += dt;
  if (autosaveTimer >= CONFIG.autosaveIntervalSec) { autosaveTimer = 0; saveState(); }
}

function stepAutoBuy() {
  if (!state.autoBuyEnabled || state.gameOver) return;
  var candidates = [];
  var slots = state.towerSlots || [];
  for (var i = 0; i < CONFIG.towerSlots.length; i++) {
    var tw = slots[i];
    if (tw && tw.autoBuy && (tw.rank || 1) < CONFIG.ranking.maxRank) {
      var tCost = getRankCost(getTowerRankFirstCost(tw.type, tw.rank || 1), CONFIG.ranking.costGrowth, 1);
      candidates.push({ kind: 'tower', slotIdx: i, cost: tCost });
    }
  }
  if (state.autoBuyKing) {
    var curKingRank = Math.max(1, Math.floor(state.kingRank || 1));
    if (curKingRank < CONFIG.ranking.maxRank) {
      var kCost = getRankCost(getKingRankFirstCost(curKingRank), CONFIG.kingRanking.costGrowth, 1);
      if (Number.isFinite(kCost)) {
        candidates.push({ kind: 'king-rank', cost: kCost });
      }
    }
  }
  if (state.autoBuyWall) {
    var curWallRank = Math.max(1, Math.floor(state.wallRank || 1));
    if (curWallRank < CONFIG.ranking.maxRank) {
      var wCost = getRankCost(getWallRankFirstCost(curWallRank), CONFIG.ranking.wallCostGrowth, 1);
      candidates.push({ kind: 'wall', cost: wCost });
    }
  }
  if (!candidates.length) return;

  var n = candidates.length;
  var start = autoBuyCursor % n;
  var chosen = null;
  var chosenIdx = -1;
  for (var step = 0; step < n; step++) {
    var idx = (start + step) % n;
    var cand = candidates[idx];
    if (!Number.isFinite(cand.cost) || cand.cost > state.gold) continue;
    if (!chosen || cand.cost < chosen.cost) {
      chosen = cand;
      chosenIdx = idx;
    }
  }
  if (!chosen) return;

  autoBuyCursor = (chosenIdx + 1) % n;
  if (chosen.kind === 'tower') {
    upgradeTower(chosen.slotIdx, { qtyOverride: 1, silent: true });
  } else if (chosen.kind === 'king-rank') {
    buyKingRank(1, { silent: true });
  } else if (chosen.kind === 'wall') {
    upgradeWall({ qtyOverride: 1, silent: true });
  }
}

