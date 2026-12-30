'use strict';
// Honk & Hold — Sprites, Scenery, Sky Events, Pixel-Art Renderer & rAF Loop
if (!window.PTK_CONFIG || !window.PTK_STATIC) {
  throw new Error('[protect-the-king] Missing ./config.js');
}

var TOWER_SPRITE_SOURCES = PTK_STATIC.TOWER_SPRITE_SOURCES;
var WORLD_SPRITE_SOURCES = PTK_STATIC.WORLD_SPRITE_SOURCES;
var KEEP_SPRITE_META = PTK_STATIC.KEEP_SPRITE_META;
var KEEP_BALCONY_ANCHORS = PTK_STATIC.KEEP_BALCONY_ANCHORS;
var KEEP_FLAME_ANCHORS = PTK_STATIC.KEEP_FLAME_ANCHORS;
var KEEP_BANNER_ANCHORS = PTK_STATIC.KEEP_BANNER_ANCHORS;
var KEEP_TROPHY_ANCHORS = PTK_STATIC.KEEP_TROPHY_ANCHORS;
var KEEP_LED_RIG = PTK_STATIC.KEEP_LED_RIG;
var KEEP_GILD_ANCHORS = PTK_STATIC.KEEP_GILD_ANCHORS;
var ENEMY_SPRITE_SOURCES = PTK_STATIC.ENEMY_SPRITE_SOURCES;
var ENEMY_ANIM_FRAMES = PTK_STATIC.ENEMY_ANIM_FRAMES;
var SONGBIRD_SPRITE_META = PTK_STATIC.SONGBIRD_SPRITE_META;
var CAUSTIC_TOAD_SPRITE_META = PTK_STATIC.CAUSTIC_TOAD_SPRITE_META;
var TOADSTOOL_SPRITE_META = PTK_STATIC.TOADSTOOL_SPRITE_META;
var SEAL_SENTRY_SPRITE_META = PTK_STATIC.SEAL_SENTRY_SPRITE_META;
var BADGER_BARISTA_SPRITE_META = PTK_STATIC.BADGER_BARISTA_SPRITE_META;
var QUILL_MARKSMAN_SPRITE_META = PTK_STATIC.QUILL_MARKSMAN_SPRITE_META;
var WEAPON_SPRITE_META = PTK_STATIC.WEAPON_SPRITE_META;
var TOWER_SPRITES = {};
var WORLD_SPRITES = {};
var WEAPON_SPRITES = {
  icons: null,
  projectiles: null
};
var SONGBIRD_SPRITES = {
  sheet: null,
  birdAmbient: {},
  birdAttack: {},
  projectile: {}
};
var CAUSTIC_TOAD_SPRITES = {
  idle: {},
  attack: {},
  projectile: {}
};
var TOADSTOOL_SPRITES = {
  idle: {},
  attack: {},
  projectile: {}
};
var SEAL_SENTRY_SPRITES = {
  idle: {},
  attack: {},
  projectile: {}
};
var BADGER_BARISTA_SPRITES = {
  idle: {},
  projectile: {}
};
var QUILL_MARKSMAN_SPRITES = {
  sheet: null,
  quills: null
};
var _boundsScratchCanvas = null;
var _enemyTintCanvas = null;
var _enemyTintCtx = null;
var _badgerOutlinedCache = Object.create(null);
var _badgerThumbCache = Object.create(null);
var _porcupineOutlinedCache = Object.create(null);
var _porcupineThumbCache = Object.create(null);

function computeSpriteBounds(img, frameCount) {
  var frames = Math.max(1, Math.floor(frameCount || 1));
  var nw = Math.max(1, Math.floor(img.naturalWidth / frames));
  var nh = Math.max(1, img.naturalHeight);
  var fallback = { x: 0, y: 0, w: nw, h: nh };
  try {
    if (!_boundsScratchCanvas) _boundsScratchCanvas = document.createElement('canvas');
    var maxDim = 256;
    var sw = nw;
    var sh = nh;
    if (sw > maxDim || sh > maxDim) {
      var ds = Math.min(maxDim / sw, maxDim / sh);
      sw = Math.max(1, Math.round(sw * ds));
      sh = Math.max(1, Math.round(sh * ds));
    }
    _boundsScratchCanvas.width = sw;
    _boundsScratchCanvas.height = sh;
    var sctx = _boundsScratchCanvas.getContext('2d', { willReadFrequently: true });
    if (!sctx) return fallback;
    sctx.imageSmoothingEnabled = false;
    sctx.clearRect(0, 0, sw, sh);
    sctx.drawImage(img, 0, 0, nw, nh, 0, 0, sw, sh);
    var data = sctx.getImageData(0, 0, sw, sh).data;
    var minX = sw, minY = sh, maxX = -1, maxY = -1;
    for (var py = 0; py < sh; py++) {
      var rowOff = py * sw * 4;
      for (var px = 0; px < sw; px++) {
        if (data[rowOff + px * 4 + 3] > 0) {
          if (px < minX) minX = px;
          if (px > maxX) maxX = px;
          if (py < minY) minY = py;
          if (py > maxY) maxY = py;
        }
      }
    }
    if (maxX < minX || maxY < minY) return fallback;
    var sx = nw / sw;
    var sy = nh / sh;
    var bx = Math.max(0, Math.floor(minX * sx));
    var by = Math.max(0, Math.floor(minY * sy));
    var bx2 = Math.min(nw, Math.ceil((maxX + 1) * sx));
    var by2 = Math.min(nh, Math.ceil((maxY + 1) * sy));
    return { x: bx, y: by, w: Math.max(1, bx2 - bx), h: Math.max(1, by2 - by) };
  } catch (_err) {
    return fallback;
  }
}

function computeGridSpriteBounds(img, cols, rows, alphaMin) {
  var cCount = Math.max(1, Math.floor(cols || 1));
  var rCount = Math.max(1, Math.floor(rows || 1));
  var aMin = typeof alphaMin === 'number' ? alphaMin : 10;
  var cw = Math.max(1, Math.floor(img.naturalWidth / cCount));
  var ch = Math.max(1, Math.floor(img.naturalHeight / rCount));
  var grid = [];
  for (var r = 0; r < rCount; r++) {
    var rowArr = [];
    for (var c = 0; c < cCount; c++) {
      var fallback = { x: 0, y: 0, w: cw, h: ch };
      try {
        if (!_boundsScratchCanvas) _boundsScratchCanvas = document.createElement('canvas');
        var maxDim = 256;
        var sw = cw;
        var sh = ch;
        if (sw > maxDim || sh > maxDim) {
          var ds = Math.min(maxDim / sw, maxDim / sh);
          sw = Math.max(1, Math.round(sw * ds));
          sh = Math.max(1, Math.round(sh * ds));
        }
        _boundsScratchCanvas.width = sw;
        _boundsScratchCanvas.height = sh;
        var sctx = _boundsScratchCanvas.getContext('2d', { willReadFrequently: true });
        if (!sctx) {
          rowArr.push(fallback);
          continue;
        }
        sctx.imageSmoothingEnabled = false;
        sctx.clearRect(0, 0, sw, sh);
        sctx.drawImage(img, c * cw, r * ch, cw, ch, 0, 0, sw, sh);
        var data = sctx.getImageData(0, 0, sw, sh).data;
        var minX = sw, minY = sh, maxX = -1, maxY = -1;
        for (var py = 0; py < sh; py++) {
          var rowOff = py * sw * 4;
          for (var px = 0; px < sw; px++) {
            if (data[rowOff + px * 4 + 3] > aMin) {
              if (px < minX) minX = px;
              if (px > maxX) maxX = px;
              if (py < minY) minY = py;
              if (py > maxY) maxY = py;
            }
          }
        }
        if (maxX < minX || maxY < minY) {
          rowArr.push(fallback);
        } else {
          var sx = cw / sw;
          var sy = ch / sh;
          var bx = Math.max(0, Math.floor(minX * sx));
          var by = Math.max(0, Math.floor(minY * sy));
          var bx2 = Math.min(cw, Math.ceil((maxX + 1) * sx));
          var by2 = Math.min(ch, Math.ceil((maxY + 1) * sy));
          rowArr.push({ x: bx, y: by, w: Math.max(1, bx2 - bx), h: Math.max(1, by2 - by) });
        }
      } catch (_err) {
        rowArr.push(fallback);
      }
    }
    grid.push(rowArr);
  }
  return grid;
}

var spriteRefreshScheduled = false;
function refreshAfterSpriteLoad() {
  if (typeof _talentIconCache !== 'undefined') _talentIconCache = Object.create(null);
  if (typeof _weaponIconCache !== 'undefined') _weaponIconCache = Object.create(null);
  _badgerOutlinedCache = Object.create(null);
  _badgerThumbCache = Object.create(null);
  _porcupineOutlinedCache = Object.create(null);
  _porcupineThumbCache = Object.create(null);
  if (spriteRefreshScheduled) return;
  spriteRefreshScheduled = true;
  window.requestAnimationFrame(function () {
    spriteRefreshScheduled = false;
    if (typeof render === 'function') render();
    if (typeof renderShop === 'function' && el && el.shopBackdrop && !el.shopBackdrop.hidden) {
      renderShop(true);
    }
    if (typeof renderBestiary === 'function' && el && el.bestiaryBackdrop && !el.bestiaryBackdrop.hidden) {
      renderBestiary();
    }
  });
}

function loadSpriteEntry(src, frameCount, rowCount, perCellBounds, alphaMin) {
  var frames = Math.max(1, Math.floor(frameCount || 1));
  var rows = Math.max(1, Math.floor(rowCount || 1));
  var useGrid = rows > 1 || !!perCellBounds;
  var entry = { img: null, loaded: false, failed: false, bounds: null, gridBounds: null, frameCount: frames, rowCount: rows };
  try {
    var img = new Image();
    img.decoding = 'async';
    img.onload = function () {
      entry.loaded = img.complete && img.naturalWidth > 0;
      entry.failed = !entry.loaded;
      if (entry.loaded) {
        if (useGrid) {
          entry.gridBounds = computeGridSpriteBounds(img, entry.frameCount, entry.rowCount, alphaMin);
          entry.bounds = entry.gridBounds[0][0];
        } else {
          entry.bounds = computeSpriteBounds(img, entry.frameCount);
        }
        refreshAfterSpriteLoad();
      }
    };
    img.onerror = function () {
      entry.loaded = false;
      entry.failed = true;
    };
    img.src = src;
    entry.img = img;
    if (img.complete && img.naturalWidth > 0) {
      entry.loaded = true;
      if (useGrid) {
        entry.gridBounds = computeGridSpriteBounds(img, entry.frameCount, entry.rowCount, alphaMin);
        entry.bounds = entry.gridBounds[0][0];
      } else {
        entry.bounds = computeSpriteBounds(img, entry.frameCount);
      }
    }
  } catch (_err) {
    entry.loaded = false;
    entry.failed = true;
  }
  return entry;
}

function initTowerSprites() {
  Object.keys(TOWER_SPRITE_SOURCES).forEach(function (type) {
    TOWER_SPRITES[type] = {};
    var levels = TOWER_SPRITE_SOURCES[type];
    if (type === 'archer') {
      // Share a single loaded 4x4 songbird_all_tiers.png sheet across all 4 tiers so the PNG is fetched once
      var sbSrc = (levels[1] && levels[1].indexOf('songbird_all_tiers') !== -1)
        ? levels[1]
        : './assets/towers/songbird_perch/songbird_all_tiers.png';
      var sbSheetEntry = loadSpriteEntry(
        sbSrc,
        SONGBIRD_SPRITE_META.cols || 4,
        SONGBIRD_SPRITE_META.rows || 4
      );
      SONGBIRD_SPRITES.sheet = sbSheetEntry;
      Object.keys(levels).forEach(function (lvlKey) {
        TOWER_SPRITES[type][lvlKey] = sbSheetEntry;
      });
      return;
    }
    if (type === 'ballista') {
      // Share a single loaded 4x4 porcupine_all_tiers.png sheet across all 4 tiers so the PNG is fetched once
      var qmSheetEntry = loadSpriteEntry(
        levels[1] || './assets/towers/porcupine/porcupine_all_tiers.png',
        QUILL_MARKSMAN_SPRITE_META.cols,
        QUILL_MARKSMAN_SPRITE_META.rows
      );
      QUILL_MARKSMAN_SPRITES.sheet = qmSheetEntry;
      Object.keys(levels).forEach(function (lvlKey) {
        TOWER_SPRITES[type][lvlKey] = qmSheetEntry;
      });
      return;
    }
    var stripFrames = type === 'alchemist' ? BADGER_BARISTA_SPRITE_META.idleFrames : 1;
    Object.keys(levels).forEach(function (lvlKey) {
      TOWER_SPRITES[type][lvlKey] = loadSpriteEntry(levels[lvlKey], stripFrames);
    });
  });
  Object.keys(WORLD_SPRITE_SOURCES).forEach(function (cat) {
    WORLD_SPRITES[cat] = {};
    var group = WORLD_SPRITE_SOURCES[cat];
    Object.keys(group).forEach(function (key) {
      if (cat === 'keep' && key === 'sheet' && KEEP_SPRITE_META) {
        WORLD_SPRITES[cat][key] = loadSpriteEntry(group[key], KEEP_SPRITE_META.cols, KEEP_SPRITE_META.rows, true, 20);
      } else if (cat === 'weapons' && key === 'icons' && WEAPON_SPRITE_META) {
        WORLD_SPRITES[cat][key] = loadSpriteEntry(group[key], WEAPON_SPRITE_META.iconCols, WEAPON_SPRITE_META.iconRows, true);
        WEAPON_SPRITES.icons = WORLD_SPRITES[cat][key];
      } else if (cat === 'weapons' && key === 'projectiles' && WEAPON_SPRITE_META) {
        WORLD_SPRITES[cat][key] = loadSpriteEntry(group[key], WEAPON_SPRITE_META.projCols, WEAPON_SPRITE_META.projRows, true);
        WEAPON_SPRITES.projectiles = WORLD_SPRITES[cat][key];
      } else {
        WORLD_SPRITES[cat][key] = loadSpriteEntry(group[key]);
      }
    });
  });
  WORLD_SPRITES.enemyIdle = {};
  WORLD_SPRITES.enemyAnim = {};
  Object.keys(ENEMY_SPRITE_SOURCES).forEach(function (enemyKey) {
    var fileName = ENEMY_SPRITE_SOURCES[enemyKey];
    var cacheQ = enemyKey === 'raccoon-tank' ? '?v=panzer-tank-2' : '';
    WORLD_SPRITES.enemyIdle[enemyKey] = loadSpriteEntry('./assets/enemies/idle/' + fileName + cacheQ);
    WORLD_SPRITES.enemyAnim[enemyKey] = loadSpriteEntry('./assets/enemies/animations/' + fileName + cacheQ, ENEMY_ANIM_FRAMES, 1, true);
  });
  if (!SONGBIRD_SPRITES.sheet) {
    SONGBIRD_SPRITES.sheet = loadSpriteEntry(
      './assets/towers/songbird_perch/songbird_all_tiers.png',
      SONGBIRD_SPRITE_META.cols,
      SONGBIRD_SPRITE_META.rows
    );
  }
  SONGBIRD_SPRITES.birdAmbient = {};
  SONGBIRD_SPRITES.birdAttack = {};
  SONGBIRD_SPRITES.projectile = {};
  for (var sbLvl = 1; sbLvl <= 4; sbLvl++) {
    SONGBIRD_SPRITES.birdAmbient[sbLvl] = loadSpriteEntry('./assets/towers/songbird_perch/animations/songbird_lv' + sbLvl + '_bird_anim_6f.png');
    SONGBIRD_SPRITES.birdAttack[sbLvl] = loadSpriteEntry('./assets/towers/songbird_perch/animations/attack/songbird_lv' + sbLvl + '_attack_6f.png');
    SONGBIRD_SPRITES.projectile[sbLvl] = loadSpriteEntry('./assets/towers/songbird_perch/animations/attack/songbird_lv' + sbLvl + '_projectile_4f.png');
  }
  CAUSTIC_TOAD_SPRITES.idle = {};
  CAUSTIC_TOAD_SPRITES.attack = {};
  CAUSTIC_TOAD_SPRITES.projectile = {};
  for (var ctLvl = 1; ctLvl <= 4; ctLvl++) {
    CAUSTIC_TOAD_SPRITES.idle[ctLvl] = loadSpriteEntry('./assets/towers/caustic_toad/caustic_toad_lv' + ctLvl + '_idle_4f.png');
    CAUSTIC_TOAD_SPRITES.attack[ctLvl] = loadSpriteEntry('./assets/towers/caustic_toad/caustic_toad_lv' + ctLvl + '_attack_2f.png');
    CAUSTIC_TOAD_SPRITES.projectile[ctLvl] = loadSpriteEntry('./assets/towers/caustic_toad/caustic_toad_lv' + ctLvl + '_projectile_4f.png');
  }
  TOADSTOOL_SPRITES.idle = {};
  TOADSTOOL_SPRITES.attack = {};
  TOADSTOOL_SPRITES.projectile = {};
  for (var tsLvl = 1; tsLvl <= 4; tsLvl++) {
    TOADSTOOL_SPRITES.idle[tsLvl] = loadSpriteEntry('./assets/towers/toadstool_bombardier/mushroom_deer_lv' + tsLvl + '_idle_4f.png');
    TOADSTOOL_SPRITES.attack[tsLvl] = loadSpriteEntry('./assets/towers/toadstool_bombardier/mushroom_deer_lv' + tsLvl + '_attack_2f.png');
    TOADSTOOL_SPRITES.projectile[tsLvl] = loadSpriteEntry('./assets/towers/toadstool_bombardier/mushroom_deer_lv' + tsLvl + '_projectile_4f.png');
  }
  SEAL_SENTRY_SPRITES.idle = {};
  SEAL_SENTRY_SPRITES.attack = {};
  SEAL_SENTRY_SPRITES.projectile = {};
  for (var ssLvl = 1; ssLvl <= 4; ssLvl++) {
    SEAL_SENTRY_SPRITES.idle[ssLvl] = loadSpriteEntry('./assets/towers/seal_sentry/snow_seal_lv' + ssLvl + '_idle_4f.png');
    SEAL_SENTRY_SPRITES.attack[ssLvl] = loadSpriteEntry('./assets/towers/seal_sentry/snow_seal_lv' + ssLvl + '_attack_2f.png');
    SEAL_SENTRY_SPRITES.projectile[ssLvl] = loadSpriteEntry('./assets/towers/seal_sentry/snow_seal_lv' + ssLvl + '_snowball_4f.png');
  }
  BADGER_BARISTA_SPRITES.idle = {};
  BADGER_BARISTA_SPRITES.projectile = {};
  for (var bbLvl = 1; bbLvl <= 4; bbLvl++) {
    // Share the loaded 4-frame badger-tier-{lvl}.png strip with TOWER_SPRITES.alchemist so each PNG is fetched once
    BADGER_BARISTA_SPRITES.idle[bbLvl] = (TOWER_SPRITES.alchemist && TOWER_SPRITES.alchemist[bbLvl])
      || loadSpriteEntry('./assets/towers/badger_barista/badger-tier-' + bbLvl + '.png', BADGER_BARISTA_SPRITE_META.idleFrames);
    BADGER_BARISTA_SPRITES.projectile[bbLvl] = loadSpriteEntry(
      './assets/towers/badger_barista/attack-tier-' + bbLvl + '.png',
      BADGER_BARISTA_SPRITE_META.projectileFrames
    );
  }
  if (!QUILL_MARKSMAN_SPRITES.sheet) {
    QUILL_MARKSMAN_SPRITES.sheet = loadSpriteEntry(
      './assets/towers/porcupine/porcupine_all_tiers.png',
      QUILL_MARKSMAN_SPRITE_META.cols,
      QUILL_MARKSMAN_SPRITE_META.rows
    );
  }
  QUILL_MARKSMAN_SPRITES.quills = loadSpriteEntry(
    './assets/towers/porcupine/quills_all_tiers.png',
    QUILL_MARKSMAN_SPRITE_META.projectileCols,
    QUILL_MARKSMAN_SPRITE_META.projectileRows
  );
}

function isSpriteEntryReady(entry) {
  if (!entry || entry.failed || !entry.img) return false;
  if (entry.img.complete && entry.img.naturalWidth > 0) {
    entry.loaded = true;
    if (entry.rowCount > 1) {
      if (!entry.gridBounds) {
        entry.gridBounds = computeGridSpriteBounds(entry.img, entry.frameCount, entry.rowCount);
        entry.bounds = entry.gridBounds[0][0];
      }
    } else if (!entry.bounds) {
      entry.bounds = computeSpriteBounds(entry.img, entry.frameCount);
    }
    return true;
  }
  return false;
}

function getLoadedTowerSpriteEntry(type, level) {
  var byType = TOWER_SPRITES[type];
  if (!byType) return null;
  var entry = byType[level];
  return isSpriteEntryReady(entry) ? entry : null;
}

function getLoadedSongbirdSpriteEntry(category, level) {
  var byCat = SONGBIRD_SPRITES[category];
  if (!byCat) return null;
  if (category === 'sheet') {
    return isSpriteEntryReady(byCat) ? byCat : null;
  }
  var lvl = Math.min(4, Math.max(1, Math.floor(level || 1)));
  var entry = byCat[lvl];
  return isSpriteEntryReady(entry) ? entry : null;
}

function getLoadedCausticToadSpriteEntry(category, level) {
  var byCat = CAUSTIC_TOAD_SPRITES[category];
  if (!byCat) return null;
  var lvl = Math.min(4, Math.max(1, Math.floor(level || 1)));
  var entry = byCat[lvl];
  return isSpriteEntryReady(entry) ? entry : null;
}

function getLoadedToadstoolSpriteEntry(category, level) {
  var byCat = TOADSTOOL_SPRITES[category];
  if (!byCat) return null;
  var lvl = Math.min(4, Math.max(1, Math.floor(level || 1)));
  var entry = byCat[lvl];
  return isSpriteEntryReady(entry) ? entry : null;
}

function getLoadedSealSentrySpriteEntry(category, level) {
  var byCat = SEAL_SENTRY_SPRITES[category];
  if (!byCat) return null;
  var lvl = Math.min(4, Math.max(1, Math.floor(level || 1)));
  var entry = byCat[lvl];
  return isSpriteEntryReady(entry) ? entry : null;
}

function getLoadedBadgerBaristaSpriteEntry(category, level) {
  var byCat = BADGER_BARISTA_SPRITES[category];
  if (!byCat) return null;
  var lvl = Math.min(4, Math.max(1, Math.floor(level || 1)));
  var entry = byCat[lvl];
  return isSpriteEntryReady(entry) ? entry : null;
}

function getLoadedQuillMarksmanSpriteEntry(category) {
  var entry = (category === 'projectile' || category === 'quills')
    ? QUILL_MARKSMAN_SPRITES.quills
    : QUILL_MARKSMAN_SPRITES.sheet;
  return isSpriteEntryReady(entry) ? entry : null;
}

function getLoadedSpriteEntry(category, key) {
  var byCat = WORLD_SPRITES[category];
  if (!byCat) return null;
  var entry = byCat[key];
  return isSpriteEntryReady(entry) ? entry : null;
}

function getLoadedSprite(category, key) {
  var entry = getLoadedSpriteEntry(category, key);
  return entry ? entry.img : null;
}

function bakeCrispOutlinedCanvas(img, sx, sy, sw, sh, dw, dh) {
  var cw = dw + 2;
  var ch = dh + 2;
  var cv = document.createElement('canvas');
  cv.width = cw;
  cv.height = ch;
  var ctx = cv.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, cw, ch);
  ctx.drawImage(img, sx, sy, sw, sh, 1, 1, dw, dh);
  try {
    var imgData = ctx.getImageData(0, 0, cw, ch);
    var d = imgData.data;
    var total = cw * ch;
    var solid = new Uint8Array(total);
    // Pass 1: Snap semi-transparent anti-aliased fringe and deepen washed-out dark edge pixels toward PAL.ink (#14161f)
    for (var i = 0; i < total; i++) {
      var off = i * 4;
      var a = d[off + 3];
      if (a < 96) {
        d[off] = 0;
        d[off + 1] = 0;
        d[off + 2] = 0;
        d[off + 3] = 0;
      } else {
        solid[i] = 1;
        if (a < 230) {
          var lum = 0.299 * d[off] + 0.587 * d[off + 1] + 0.114 * d[off + 2];
          if (lum < 105) {
            d[off] = 20;
            d[off + 1] = 22;
            d[off + 2] = 31;
          }
        }
        d[off + 3] = 255;
      }
    }
    // Pass 2: Uniform 4-neighbor (±1px N/S/E/W only, no diagonals) PAL.ink (#14161f) outer silhouette outline
    for (var py = 0; py < ch; py++) {
      var row = py * cw;
      for (var px = 0; px < cw; px++) {
        var idx = row + px;
        if (solid[idx]) continue;
        if (
          (px > 0 && solid[idx - 1]) ||
          (px + 1 < cw && solid[idx + 1]) ||
          (py > 0 && solid[idx - cw]) ||
          (py + 1 < ch && solid[idx + cw])
        ) {
          var oOff = idx * 4;
          d[oOff] = 20;
          d[oOff + 1] = 22;
          d[oOff + 2] = 31;
          d[oOff + 3] = 255;
        }
      }
    }
    ctx.putImageData(imgData, 0, 0);
  } catch (_err) {
    // Graceful fallback if getImageData is unavailable in a tainted context
  }
  return cv;
}

function getBadgerOutlinedFrameCanvas(entry, tier, frameIdx, targetSize) {
  if (!entry || !entry.img || !entry.loaded) return null;
  var size = Math.max(1, Math.round(targetSize));
  var key = tier + ':' + frameIdx + ':' + size;
  if (_badgerOutlinedCache[key]) return _badgerOutlinedCache[key];
  var frames = Math.max(1, Math.floor(entry.frameCount || BADGER_BARISTA_SPRITE_META.idleFrames || 4));
  var fw = Math.max(1, Math.floor(entry.img.naturalWidth / frames));
  var fh = Math.max(1, entry.img.naturalHeight);
  var baked = bakeCrispOutlinedCanvas(entry.img, frameIdx * fw, 0, fw, fh, size, size);
  if (baked) _badgerOutlinedCache[key] = baked;
  return baked;
}

function drawBadgerOutlinedFitted(ctx, entry, tier, boxX, boxY, boxW, boxH) {
  if (!entry || !entry.img || !entry.loaded) return false;
  var frames = Math.max(1, Math.floor(entry.frameCount || BADGER_BARISTA_SPRITE_META.idleFrames || 4));
  var fw = Math.max(1, Math.floor(entry.img.naturalWidth / frames));
  var fh = Math.max(1, entry.img.naturalHeight);
  var b = entry.bounds || { x: 0, y: 0, w: fw, h: fh };
  if (b.w <= 0 || b.h <= 0) return false;
  var innerW = Math.max(1, boxW - 2);
  var innerH = Math.max(1, boxH - 2);
  var scale = Math.min(innerW / b.w, innerH / b.h);
  var dw = Math.max(1, Math.round(b.w * scale));
  var dh = Math.max(1, Math.round(b.h * scale));
  var key = tier + ':' + dw + 'x' + dh;
  var baked = _badgerThumbCache[key];
  if (!baked) {
    baked = bakeCrispOutlinedCanvas(entry.img, b.x, b.y, b.w, b.h, dw, dh);
    if (baked) _badgerThumbCache[key] = baked;
  }
  if (!baked) return drawSpriteFitted(ctx, entry, boxX, boxY, boxW, boxH);
  var dx = boxX + Math.floor((boxW - baked.width) / 2);
  var dy = boxY + Math.floor((boxH - baked.height) / 2);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(baked, dx, dy);
  return true;
}

function getPorcupineOutlinedFrameCanvas(entry, tier, colIdx, targetSize) {
  if (!entry || !entry.img || !entry.loaded) return null;
  var cols = Math.max(1, Math.floor(entry.frameCount || QUILL_MARKSMAN_SPRITE_META.cols || 4));
  var rows = Math.max(1, Math.floor(entry.rowCount || QUILL_MARKSMAN_SPRITE_META.rows || 4));
  var row = Math.max(0, Math.min(rows - 1, Math.floor(tier || 1) - 1));
  var col = Math.max(0, Math.min(cols - 1, Math.floor(colIdx || 0)));
  var size = Math.max(1, Math.round(targetSize));
  var key = row + ':' + col + ':' + size;
  if (_porcupineOutlinedCache[key]) return _porcupineOutlinedCache[key];
  var fw = Math.max(1, Math.floor(entry.img.naturalWidth / cols));
  var fh = Math.max(1, Math.floor(entry.img.naturalHeight / rows));
  var baked = bakeCrispOutlinedCanvas(entry.img, col * fw, row * fh, fw, fh, size, size);
  if (baked) _porcupineOutlinedCache[key] = baked;
  return baked;
}

function drawSongbirdSheetFitted(ctx, entry, tier, boxX, boxY, boxW, boxH) {
  if (!entry || !entry.img || !entry.loaded) return false;
  var cols = Math.max(1, Math.floor(entry.frameCount || SONGBIRD_SPRITE_META.cols || 4));
  var rows = Math.max(1, Math.floor(entry.rowCount || SONGBIRD_SPRITE_META.rows || 4));
  var row = Math.max(0, Math.min(rows - 1, Math.floor(tier || 1) - 1));
  var fw = Math.max(1, Math.floor(entry.img.naturalWidth / cols));
  var fh = Math.max(1, Math.floor(entry.img.naturalHeight / rows));
  var b = (entry.gridBounds && entry.gridBounds[row] && entry.gridBounds[row][0]) || { x: 0, y: 0, w: fw, h: fh };
  if (b.w <= 0 || b.h <= 0) return false;
  // Native 30x30 cells already carry baked-in 1px #14161f outlines — draw col 0, row tier-1 cleanly without double-outlining
  var scale = Math.min(boxW / b.w, boxH / b.h);
  var dw = Math.max(1, Math.round(b.w * scale));
  var dh = Math.max(1, Math.round(b.h * scale));
  var dx = boxX + Math.floor((boxW - dw) / 2);
  var dy = boxY + Math.floor((boxH - dh) / 2);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(entry.img, b.x, row * fh + b.y, b.w, b.h, dx, dy, dw, dh);
  return true;
}

function drawPorcupineOutlinedFitted(ctx, entry, tier, boxX, boxY, boxW, boxH) {
  if (!entry || !entry.img || !entry.loaded) return false;
  var cols = Math.max(1, Math.floor(entry.frameCount || QUILL_MARKSMAN_SPRITE_META.cols || 4));
  var rows = Math.max(1, Math.floor(entry.rowCount || QUILL_MARKSMAN_SPRITE_META.rows || 4));
  var row = Math.max(0, Math.min(rows - 1, Math.floor(tier || 1) - 1));
  var fw = Math.max(1, Math.floor(entry.img.naturalWidth / cols));
  var fh = Math.max(1, Math.floor(entry.img.naturalHeight / rows));
  var b = (entry.gridBounds && entry.gridBounds[row] && entry.gridBounds[row][0]) || { x: 0, y: 0, w: fw, h: fh };
  if (b.w <= 0 || b.h <= 0) return false;
  // Native 30x30 cells already carry baked-in 1px #14161f outlines — draw cleanly without double-outlining
  var scale = Math.min(boxW / b.w, boxH / b.h);
  var dw = Math.max(1, Math.round(b.w * scale));
  var dh = Math.max(1, Math.round(b.h * scale));
  var dx = boxX + Math.floor((boxW - dw) / 2);
  var dy = boxY + Math.floor((boxH - dh) / 2);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(entry.img, b.x, row * fh + b.y, b.w, b.h, dx, dy, dw, dh);
  return true;
}

function drawSpriteFitted(ctx, entry, boxX, boxY, boxW, boxH) {
  if (!entry || !entry.img) return false;
  var frames = Math.max(1, Math.floor(entry.frameCount || 1));
  var fw = Math.max(1, Math.floor(entry.img.naturalWidth / frames));
  var fh = Math.max(1, entry.img.naturalHeight);
  var b = entry.bounds || { x: 0, y: 0, w: fw, h: fh };
  if (b.w <= 0 || b.h <= 0) return false;
  var scale = Math.min(boxW / b.w, boxH / b.h);
  var dw = Math.max(1, Math.round(b.w * scale));
  var dh = Math.max(1, Math.round(b.h * scale));
  var dx = boxX + Math.floor((boxW - dw) / 2);
  var dy = boxY + Math.floor((boxH - dh) / 2);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(entry.img, b.x, b.y, b.w, b.h, dx, dy, dw, dh);
  return true;
}

function getLoadedWeaponSpriteEntry(kind) {
  var entry = WEAPON_SPRITES[kind] || (WORLD_SPRITES.weapons && WORLD_SPRITES.weapons[kind]);
  if (entry && entry.loaded && entry.img && entry.img.naturalWidth > 0) return entry;
  return null;
}

function getWeaponSpriteIndex(weaponId) {
  if (!WEAPON_SPRITE_META || !WEAPON_SPRITE_META.rowById) return -1;
  var idx = WEAPON_SPRITE_META.rowById[weaponId];
  return typeof idx === 'number' ? idx : -1;
}

function drawWeaponIconFitted(ctx, weaponId, boxX, boxY, boxW, boxH, flipX) {
  var entry = getLoadedWeaponSpriteEntry('icons');
  if (!entry) return false;
  var idx = getWeaponSpriteIndex(weaponId);
  if (idx < 0) return false;
  var cols = Math.max(1, Math.floor(entry.frameCount || WEAPON_SPRITE_META.iconCols || 4));
  var rows = Math.max(1, Math.floor(entry.rowCount || WEAPON_SPRITE_META.iconRows || 3));
  var col = idx % cols;
  var row = Math.floor(idx / cols);
  if (row >= rows) return false;
  var fw = Math.max(1, Math.floor(entry.img.naturalWidth / cols));
  var fh = Math.max(1, Math.floor(entry.img.naturalHeight / rows));
  var b = (entry.gridBounds && entry.gridBounds[row] && entry.gridBounds[row][col]) || { x: 0, y: 0, w: fw, h: fh };
  if (b.w <= 0 || b.h <= 0) return false;
  var scale = Math.min(boxW / b.w, boxH / b.h);
  var dw = Math.max(1, Math.round(b.w * scale));
  var dh = Math.max(1, Math.round(b.h * scale));
  var dx = Math.round(boxX + (boxW - dw) * 0.5);
  var dy = Math.round(boxY + (boxH - dh) * 0.5);
  ctx.imageSmoothingEnabled = false;
  if (flipX) {
    ctx.save();
    ctx.translate(dx + dw, dy);
    ctx.scale(-1, 1);
    ctx.drawImage(entry.img, col * fw + b.x, row * fh + b.y, b.w, b.h, 0, 0, dw, dh);
    ctx.restore();
  } else {
    ctx.drawImage(entry.img, col * fw + b.x, row * fh + b.y, b.w, b.h, dx, dy, dw, dh);
  }
  return true;
}

function drawWeaponProjectileFrame(ctx, weaponId, colIdx, cx, cy, targetSize, flipX) {
  var entry = getLoadedWeaponSpriteEntry('projectiles');
  if (!entry) return false;
  var row = getWeaponSpriteIndex(weaponId);
  if (row < 0) return false;
  var cols = Math.max(1, Math.floor(entry.frameCount || WEAPON_SPRITE_META.projCols || 4));
  var rows = Math.max(1, Math.floor(entry.rowCount || WEAPON_SPRITE_META.projRows || 11));
  if (row >= rows) return false;
  var col = Math.max(0, Math.min(cols - 1, Math.floor(colIdx || 0)));
  var fw = Math.max(1, Math.floor(entry.img.naturalWidth / cols));
  var fh = Math.max(1, Math.floor(entry.img.naturalHeight / rows));
  var b = (entry.gridBounds && entry.gridBounds[row] && entry.gridBounds[row][col]) || { x: 0, y: 0, w: fw, h: fh };
  if (b.w <= 0 || b.h <= 0) return false;
  var scale = Math.min(targetSize / b.w, targetSize / b.h);
  var dw = Math.max(2, Math.round(b.w * scale));
  var dh = Math.max(2, Math.round(b.h * scale));
  var dx = Math.round(cx - dw * 0.5);
  var dy = Math.round(cy - dh * 0.5);
  ctx.imageSmoothingEnabled = false;
  if (flipX) {
    ctx.save();
    ctx.translate(dx + dw, dy);
    ctx.scale(-1, 1);
    ctx.drawImage(entry.img, col * fw + b.x, row * fh + b.y, b.w, b.h, 0, 0, dw, dh);
    ctx.restore();
  } else {
    ctx.drawImage(entry.img, col * fw + b.x, row * fh + b.y, b.w, b.h, dx, dy, dw, dh);
  }
  return true;
}

// Fixed low-resolution pixel buffer (360 x 220, ground anchored at y = 176)
var BUF_W = CONFIG.pixel.width;
var BUF_H = CONFIG.pixel.height;
var BUF_GY = CONFIG.pixel.groundY;
var WORLD_TO_PX = BUF_W / CONFIG.world.baseWidth;
var pxCanvas = document.createElement('canvas');
pxCanvas.width = BUF_W;
pxCanvas.height = BUF_H;
var pxCtx = pxCanvas.getContext('2d');
pxCtx.imageSmoothingEnabled = false;

// Twilight palette (sourced from CONFIG.palette)
var PAL = CONFIG.palette;

function wxToPx(wx) { return Math.round(wx * WORLD_TO_PX); }
function wyToPx(wy) { return Math.round(BUF_GY + (wy - CONFIG.world.groundY) * WORLD_TO_PX); }

// Deterministic sparse scenery arrays inside 360 x 220 buffer
var STARS = [
  { x: 18, y: 14, phase: 0.4, sparkle: false },
  { x: 54, y: 26, phase: 1.9, sparkle: true },
  { x: 92, y: 14, phase: 3.1, sparkle: false },
  { x: 128, y: 38, phase: 0.9, sparkle: false },
  { x: 164, y: 18, phase: 2.5, sparkle: true },
  { x: 196, y: 46, phase: 4.0, sparkle: false },
  { x: 224, y: 12, phase: 1.2, sparkle: false },
  { x: 250, y: 32, phase: 2.9, sparkle: true },
  { x: 318, y: 16, phase: 3.7, sparkle: false },
  { x: 342, y: 38, phase: 1.6, sparkle: true },
  { x: 76, y: 52, phase: 4.8, sparkle: false },
  { x: 148, y: 58, phase: 2.1, sparkle: false },
  { x: 234, y: 56, phase: 0.7, sparkle: false },
  { x: 36, y: 44, phase: 3.3, sparkle: false },
  { x: 332, y: 64, phase: 1.5, sparkle: false },
  { x: 112, y: 28, phase: 5.1, sparkle: false },
  { x: 208, y: 26, phase: 2.3, sparkle: false },
  { x: 260, y: 70, phase: 4.3, sparkle: false }
];
// Sparse faint Milky Way / nebula speckles curving softly across the upper sky
var NEBULA_WISPS = (function () {
  var pts = [];
  var seed = 1337;
  var rand = function () {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (var i = 0; i < 64; i++) {
    var u = i / 63;
    var cx = u * BUF_W;
    var cy = 62 - u * 44 + Math.sin(u * Math.PI * 1.6) * 8;
    var spread = 14 + Math.sin(u * Math.PI) * 14;
    var ox = (rand() - 0.5) * 18;
    var oy = (rand() - 0.5) * spread * 2;
    var px = Math.round(cx + ox);
    var py = Math.round(cy + oy);
    if (px < 0 || px >= BUF_W || py < 2 || py > 92) continue;
    pts.push({
      x: px,
      y: py,
      w: rand() > 0.78 ? 2 : 1,
      a: 0.06 + rand() * 0.11,
      cool: rand() > 0.35
    });
  }
  return pts;
})();
var CLOUDS = [
  { x: 24,  y: 52, w: 54, h: 10, speed: 1.4,  layer: 0 },
  { x: 176, y: 40, w: 46, h: 8,  speed: 1.0,  layer: 0 },
  { x: 102, y: 82, w: 68, h: 11, speed: 1.9,  layer: 1 },
  { x: 264, y: 74, w: 60, h: 10, speed: 1.6,  layer: 1 },
  { x: 382, y: 58, w: 56, h: 9,  speed: 1.25, layer: 0 }
];
var UPPER_STARS = [
  { fx: 0.06, fy: 0.14, phase: 0.3, sparkle: false },
  { fx: 0.15, fy: 0.38, phase: 1.7, sparkle: true },
  { fx: 0.24, fy: 0.20, phase: 2.8, sparkle: false },
  { fx: 0.33, fy: 0.56, phase: 0.9, sparkle: false },
  { fx: 0.42, fy: 0.12, phase: 4.1, sparkle: true },
  { fx: 0.51, fy: 0.44, phase: 2.2, sparkle: false },
  { fx: 0.62, fy: 0.18, phase: 3.5, sparkle: false },
  { fx: 0.71, fy: 0.62, phase: 1.1, sparkle: true },
  { fx: 0.80, fy: 0.28, phase: 4.6, sparkle: false },
  { fx: 0.89, fy: 0.16, phase: 0.5, sparkle: false },
  { fx: 0.94, fy: 0.52, phase: 2.9, sparkle: false },
  { fx: 0.11, fy: 0.74, phase: 3.2, sparkle: false },
  { fx: 0.38, fy: 0.80, phase: 1.4, sparkle: false },
  { fx: 0.57, fy: 0.72, phase: 5.0, sparkle: true },
  { fx: 0.76, fy: 0.84, phase: 2.0, sparkle: false },
  { fx: 0.91, fy: 0.78, phase: 3.8, sparkle: false }
];
// Mild 3/4 woodland road vertical bands (in native 360x220 buffer pixels)
var UPPER_GRASS_Y = BUF_GY - 20; // 146: top of upper grass bank
var ROAD_TOP_Y = BUF_GY - 10;    // 156: top edge of dirt/cobble road
var ROAD_BOT_Y = BUF_GY + 12;    // 178: bottom edge of dirt/cobble road
var LOWER_GRASS_Y = BUF_GY + 13; // 179: top of lower grass bank
var EARTH_START_Y = BUF_GY + 23; // 189: deep twilight earth skirt

// Precomputed cohesive twilight sky gradient bands (shared by drawAtmosphere & render wings)
var SKY_BANDS = (function () {
  var stops = [
    { y: 0,             rgb: [11, 17, 34] },    // #0b1122 deep starry indigo
    { y: 32,            rgb: [30, 35, 72] },    // #1e2348 midnight indigo
    { y: 66,            rgb: [75, 61, 115] },   // #4b3d73 dusty lavender-violet
    { y: 98,            rgb: [141, 99, 140] },  // #8d638c muted plum-mauve
    { y: 124,           rgb: [201, 136, 141] }, // #c9888d dusty rose
    { y: UPPER_GRASS_Y, rgb: [229, 176, 159] }  // #e5b09f warm peach-rose
  ];
  var toHex = function (r, g, b) {
    var h = function (v) {
      var s = Math.max(0, Math.min(255, Math.round(v))).toString(16);
      return s.length === 1 ? '0' + s : s;
    };
    return '#' + h(r) + h(g) + h(b);
  };
  var bands = [];
  var bandH = 4;
  for (var y = 0; y < UPPER_GRASS_Y + 2; y += bandH) {
    var sampleY = y + bandH * 0.5;
    var a = stops[0], b = stops[stops.length - 1];
    for (var si = 0; si < stops.length - 1; si++) {
      if (sampleY >= stops[si].y && sampleY <= stops[si + 1].y) {
        a = stops[si];
        b = stops[si + 1];
        break;
      }
    }
    var f = (sampleY - a.y) / Math.max(1, b.y - a.y);
    f = Math.max(0, Math.min(1, f));
    bands.push({
      y: y,
      h: Math.min(bandH, UPPER_GRASS_Y + 2 - y),
      color: toHex(
        a.rgb[0] + (b.rgb[0] - a.rgb[0]) * f,
        a.rgb[1] + (b.rgb[1] - a.rgb[1]) * f,
        a.rgb[2] + (b.rgb[2] - a.rgb[2]) * f
      )
    });
  }
  return bands;
})();
// Sparse distant pine-tree clusters along lowest rolling hill crests
var DISTANT_PINES = [
  { x: 118, count: 3, spread: 4, h: 6 },
  { x: 192, count: 4, spread: 4, h: 7 },
  { x: 256, count: 2, spread: 5, h: 6 },
  { x: 318, count: 3, spread: 4, h: 7 }
];
var ROAD_STONES = [
  { x: 112, y: ROAD_TOP_Y + 3, w: 5 }, { x: 128, y: ROAD_TOP_Y + 12, w: 4 }, { x: 144, y: ROAD_TOP_Y + 6, w: 6 },
  { x: 158, y: ROAD_TOP_Y + 16, w: 4 }, { x: 174, y: ROAD_TOP_Y + 4, w: 5 }, { x: 190, y: ROAD_TOP_Y + 11, w: 5 },
  { x: 206, y: ROAD_TOP_Y + 17, w: 6 }, { x: 222, y: ROAD_TOP_Y + 5, w: 4 }, { x: 238, y: ROAD_TOP_Y + 13, w: 5 },
  { x: 254, y: ROAD_TOP_Y + 8, w: 6 }, { x: 270, y: ROAD_TOP_Y + 16, w: 4 }, { x: 286, y: ROAD_TOP_Y + 4, w: 5 },
  { x: 302, y: ROAD_TOP_Y + 12, w: 6 }, { x: 318, y: ROAD_TOP_Y + 7, w: 4 }, { x: 334, y: ROAD_TOP_Y + 15, w: 5 },
  { x: 348, y: ROAD_TOP_Y + 4, w: 5 }, { x: 166, y: ROAD_TOP_Y + 9, w: 4 }, { x: 246, y: ROAD_TOP_Y + 3, w: 4 },
  { x: 294, y: ROAD_TOP_Y + 17, w: 5 }, { x: 326, y: ROAD_TOP_Y + 11, w: 4 }
];
var GROUND_SPECKS = [
  { x: 14, y: EARTH_START_Y + 3, w: 3 },
  { x: 48, y: EARTH_START_Y + 10, w: 2 },
  { x: 86, y: EARTH_START_Y + 5, w: 4 },
  { x: 118, y: EARTH_START_Y + 15, w: 3 },
  { x: 152, y: EARTH_START_Y + 7, w: 2 },
  { x: 184, y: EARTH_START_Y + 19, w: 4 },
  { x: 212, y: EARTH_START_Y + 4, w: 3 },
  { x: 244, y: EARTH_START_Y + 12, w: 2 },
  { x: 276, y: EARTH_START_Y + 6, w: 4 },
  { x: 308, y: EARTH_START_Y + 16, w: 3 },
  { x: 336, y: EARTH_START_Y + 8, w: 2 },
  { x: 64, y: EARTH_START_Y + 21, w: 3 },
  { x: 198, y: EARTH_START_Y + 11, w: 2 },
  { x: 262, y: EARTH_START_Y + 22, w: 3 }
];
var GRASS_TICKS = [10, 26, 46, 62, 78, 95, 114, 124, 148, 168, 184, 198, 210, 228, 246, 264, 282, 304, 326, 342, 352];
var ROAD_WILDFLOWERS = [
  { x: 122, bank: 'top', dy: 3, col: '#f5c94c' },
  { x: 176, bank: 'top', dy: 6, col: '#e9d5ff' },
  { x: 258, bank: 'top', dy: 4, col: '#bae6fd' },
  { x: 334, bank: 'top', dy: 5, col: '#f5c94c' },
  { x: 136, bank: 'bot', dy: 5, col: '#e9d5ff' },
  { x: 204, bank: 'bot', dy: 3, col: '#f5c94c' },
  { x: 282, bank: 'bot', dy: 6, col: '#bae6fd' },
  { x: 346, bank: 'bot', dy: 4, col: '#f5c94c' }
];


// Non-persisted rare upper-sky Easter egg flybys
var skyEvents = [];
var skyEventTimer = CONFIG.skyEvents.firstDelaySec;
var SKY_EVENT_POOL = [
  { type: 'planet', weight: 18, speed: 6, alpha: 0.62, halfW: 16 },
  { type: 'satellite', weight: 16, speed: 12, alpha: 0.72, halfW: 14 },
  { type: 'comet', weight: 16, speed: 58, alpha: 0.80, halfW: 22 },
  { type: 'ufo', weight: 12, speed: 16, alpha: 0.78, halfW: 12 },
  { type: 'rocket', weight: 12, speed: 24, alpha: 0.78, halfW: 14 },
  { type: 'goose', weight: 8, speed: 14, alpha: 0.82, halfW: 14 },
  { type: 'duck', weight: 7, speed: 11, alpha: 0.80, halfW: 12 },
  { type: 'bread', weight: 6, speed: 10, alpha: 0.76, halfW: 10 },
  { type: 'plunger', weight: 5, speed: 9, alpha: 0.76, halfW: 10 },
  { type: 'toaster', weight: 3, speed: 15, alpha: 0.84, halfW: 14, rare: true },
  { type: 'rainbow-goose', weight: 2, speed: 22, alpha: 0.88, halfW: 18, rare: true },
  { type: 'death-walnut', weight: 2, speed: 7, alpha: 0.80, halfW: 16, rare: true },
  { type: 'flamingo', weight: 3, speed: 11, alpha: 0.84, halfW: 14, rare: true },
  { type: 'teacup', weight: 2, speed: 10, alpha: 0.82, halfW: 12, rare: true }
];
var SKY_EVENT_RARE_TYPES = ['toaster', 'rainbow-goose', 'death-walnut', 'flamingo', 'teacup'];
var SKY_EVENT_TOTAL_WEIGHT = SKY_EVENT_POOL.reduce(function (sum, item) { return sum + item.weight; }, 0);

function pickSkyEventSpec(forceType) {
  if (forceType) {
    for (var fi = 0; fi < SKY_EVENT_POOL.length; fi++) {
      if (SKY_EVENT_POOL[fi].type === forceType) return SKY_EVENT_POOL[fi];
    }
  }
  var r = Math.random() * SKY_EVENT_TOTAL_WEIGHT;
  for (var i = 0; i < SKY_EVENT_POOL.length; i++) {
    r -= SKY_EVENT_POOL[i].weight;
    if (r <= 0) return SKY_EVENT_POOL[i];
  }
  return SKY_EVENT_POOL[0];
}

function spawnSkyEvent(forceType) {
  if (devBenchmarkActive) return;
  var spec = pickSkyEventSpec(forceType);
  var dir = Math.random() < 0.5 ? 1 : -1;
  var sy = Math.round(cam.offsetY);
  var mode = sy >= 48 ? 'upper' : 'top';
  var px = Math.max(2, Math.round(cam.scale * 0.9));
  var margin = (spec.halfW + 6) * px;
  var vy = 0;
  if (spec.type === 'comet') vy = mode === 'upper' ? (9 + Math.random() * 7) : 2.2;
  else if (spec.type === 'satellite' && mode === 'upper') vy = Math.random() < 0.5 ? 1.4 : -1.4;
  skyEvents.push({
    type: spec.type,
    dir: dir,
    x: dir > 0 ? -margin : (cam.cw + margin),
    yOffset: 0,
    mode: mode,
    fy: 0.22 + Math.random() * 0.56,
    yFixed: 14 + Math.random() * 20,
    speed: spec.speed,
    vy: vy,
    alpha: spec.alpha,
    halfW: spec.halfW,
    phase: Math.random() * Math.PI * 2,
    age: 0
  });
}

function spawnCameo(forceType) {
  if (devBenchmarkActive) return;
  var pool = ['baguette-snail', 'crown-duck', 'coin-raccoon'];
  var type = (forceType && pool.indexOf(forceType) !== -1) ? forceType : pool[Math.floor(Math.random() * pool.length)];
  var rightEdgePx = getVisibleRightPx();
  var dir = Math.random() < 0.5 ? 1 : -1;
  var startX = dir > 0 ? 112 : (rightEdgePx + 8);
  var speed = type === 'baguette-snail' ? 5.5 : (type === 'crown-duck' ? 11 : 16);
  if (type === 'coin-raccoon') {
    dir = -1;
    startX = rightEdgePx + 6;
  }
  cameos.push({
    type: type,
    x: startX,
    dir: dir,
    speed: speed,
    age: 0,
    scared: false
  });
}

function getCameoBufferPos(cm) {
  var cx = Math.round(cm.x);
  var cy = BUF_GY - 2;
  if (cm.type === 'crown-duck') {
    cy = getHillY(cx, 158, 5, 0.030, 1.1, 2, 0.064, 2.9) - 2;
  } else if (cm.type === 'coin-raccoon') {
    cy = BUF_GY + 3;
  }
  return { x: cx, y: cy };
}

function updateCameos(dt) {
  if (devBenchmarkActive) return;
  if (cameos.length < CONFIG.cameos.maxActive) {
    cameoTimer -= dt;
    if (cameoTimer <= 0) {
      spawnCameo();
      cameoTimer = CONFIG.cameos.minDelaySec + Math.random() * (CONFIG.cameos.maxDelaySec - CONFIG.cameos.minDelaySec);
    }
  }
  for (var i = cameos.length - 1; i >= 0; i--) {
    var cm = cameos[i];
    cm.age += dt;
    cm.x += cm.dir * cm.speed * dt;
    if (cm.type === 'coin-raccoon' && !cm.scared && cm.x <= 122) {
      // Raccoon turns back with its shiny loot if not caught
      cm.dir = 1;
      cm.speed = 26;
    }
    if (cm.x < 102 || cm.x > getVisibleRightPx() + 18) {
      cameos.splice(i, 1);
    }
  }
}

function drawCameos(c) {
  if (!cameos.length) return;
  for (var i = 0; i < cameos.length; i++) {
    var cm = cameos[i];
    var pos = getCameoBufferPos(cm);
    var bx = pos.x;
    var by = pos.y;
    var d = cm.dir;
    var step = Math.floor(cm.age * 5) % 2;

    if (cm.type === 'baguette-snail') {
      // Tiny pixel snail lugging an oversized golden baguette across the grass edge
      pxRect(c, bx - 4, by - 4, 9, 3, PAL.ink);
      pxRect(c, bx - 3, by - 3, 7, 1, '#e5a95c');
      pxRect(c, bx - 2, by - 3, 5, 1, '#fde68a');
      // Snail body & tiny shell
      pxRect(c, bx - 2, by - 1, 5, 2, PAL.ink);
      pxRect(c, bx - 1, by - 1, 3, 1, '#a3e635');
      pxRect(c, bx + (d > 0 ? 2 : -3), by - 2, 1, 1, '#bef264');
    } else if (cm.type === 'crown-duck') {
      // Tiny pixel duck wearing an oversized crown waddling on the distant hill crest
      var waddle = step === 0 ? 0 : -1;
      pxRect(c, bx - 3, by - 3 + waddle, 6, 4, PAL.ink);
      pxRect(c, bx - 2, by - 2 + waddle, 4, 2, '#f5d358');
      pxRect(c, bx + (d > 0 ? 2 : -4), by - 2 + waddle, 2, 1, '#f97316');
      // Oversized golden crown
      pxRect(c, bx - 3, by - 7 + waddle, 6, 4, PAL.ink);
      pxRect(c, bx - 2, by - 6 + waddle, 4, 2, PAL.goldMid);
      pxRect(c, bx - 2, by - 7 + waddle, 1, 1, PAL.goldLit);
      pxRect(c, bx, by - 7 + waddle, 1, 1, PAL.goldLit);
      pxRect(c, bx + 1, by - 7 + waddle, 1, 1, PAL.goldLit);
    } else if (cm.type === 'coin-raccoon') {
      // Sneaky raccoon creeping near the road clutching a glowing gold pixel
      var hop = step === 0 ? 0 : -1;
      // Striped tail
      pxRect(c, bx - d * 5, by - 4 + hop, 3, 2, PAL.ink);
      pxRect(c, bx - d * 4, by - 4 + hop, 1, 1, '#cbd5e1');
      // Body & bandit mask head
      pxRect(c, bx - 3, by - 5 + hop, 7, 5, PAL.ink);
      pxRect(c, bx - 2, by - 4 + hop, 5, 3, '#64748b');
      pxRect(c, bx + (d > 0 ? 1 : -3), by - 5 + hop, 3, 3, '#cbd5e1');
      pxRect(c, bx + (d > 0 ? 2 : -3), by - 4 + hop, 2, 1, PAL.ink);
      // Glowing gold coin clutched in front paws
      var coinX = bx + (d > 0 ? 4 : -5);
      pxRect(c, coinX, by - 3 + hop, 2, 2, Math.floor(cm.age * 8) % 2 === 0 ? '#fde047' : '#f5c94c');
    }
  }
}

function updateEasterFx(dt) {
  if (devBenchmarkActive) return;
  if (easterFx.moonWobbleTimer > 0) easterFx.moonWobbleTimer = Math.max(0, easterFx.moonWobbleTimer - dt);
  if (easterFx.moonWinkTimer > 0) easterFx.moonWinkTimer = Math.max(0, easterFx.moonWinkTimer - dt);
  if (easterFx.moonRewardCd > 0) easterFx.moonRewardCd = Math.max(0, easterFx.moonRewardCd - dt);
  if (easterFx.frontTorchOutTimer > 0) easterFx.frontTorchOutTimer = Math.max(0, easterFx.frontTorchOutTimer - dt);
  if (easterFx.kingRageTimer > 0) easterFx.kingRageTimer = Math.max(0, easterFx.kingRageTimer - dt);
  if (easterFx.honkCooldown > 0) easterFx.honkCooldown = Math.max(0, easterFx.honkCooldown - dt);
  if (easterFx.honkShockTimer > 0) easterFx.honkShockTimer = Math.max(0, easterFx.honkShockTimer - dt);

  // Rainbow goose feather rain from MAXIMUM HONK
  if (easterFx.honkRainTimer > 0) {
    easterFx.honkRainTimer = Math.max(0, easterFx.honkRainTimer - dt);
    var fCols = ['#f472b6', '#fb923c', '#fde047', '#4ade80', '#38bdf8', '#c084fc'];
    while (easterFx.honkFeathers.length < 44) {
      easterFx.honkFeathers.push({
        x: Math.random() * cam.cw,
        y: -8 - Math.random() * 140,
        vx: (Math.random() - 0.5) * 32,
        vy: 42 + Math.random() * 54,
        phase: Math.random() * Math.PI * 2,
        col: fCols[Math.floor(Math.random() * fCols.length)]
      });
    }
  }
  for (var fi = easterFx.honkFeathers.length - 1; fi >= 0; fi--) {
    var f = easterFx.honkFeathers[fi];
    f.phase += dt * 4.2;
    f.x += (f.vx + Math.sin(f.phase) * 28) * dt;
    f.y += f.vy * dt;
    if (f.y > cam.ch + 16) {
      if (easterFx.honkRainTimer > 0) {
        f.y = -10;
        f.x = Math.random() * cam.cw;
      } else {
        easterFx.honkFeathers.splice(fi, 1);
      }
    }
  }
}

function drawHonkRainScreen() {
  if (easterFx.honkShockTimer > 0) {
    var u = 1 - (easterFx.honkShockTimer / 0.7);
    var origin = worldToScreen(CONFIG.world.kingX, CONFIG.world.kingY - 22);
    var r = Math.round(18 + u * Math.max(cam.cw, cam.ch) * 0.72);
    ctx.save();
    ctx.globalAlpha = Math.max(0, (1 - u) * 0.85);
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = Math.max(2, Math.round(cam.scale * 1.4));
    ctx.beginPath();
    ctx.arc(origin.x, origin.y, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  if (!easterFx.honkFeathers.length) return;
  var sz = Math.max(3, Math.round(cam.scale * 1.5));
  ctx.save();
  for (var i = 0; i < easterFx.honkFeathers.length; i++) {
    var f = easterFx.honkFeathers[i];
    var fx = Math.round(f.x);
    var fy = Math.round(f.y);
    ctx.fillStyle = PAL.ink;
    ctx.fillRect(fx - 1, fy - 1, sz * 2 + 2, sz + 2);
    ctx.fillStyle = f.col;
    ctx.fillRect(fx, fy, sz * 2, sz);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(fx + sz, fy, Math.max(1, Math.floor(sz * 0.5)), Math.max(1, Math.floor(sz * 0.5)));
  }
  ctx.restore();
}

function triggerMaximumHonk(fromDev) {
  if (!fromDev && easterFx.honkCooldown > 0) return false;
  easterFx.honkCooldown = 20;
  easterFx.honkRainTimer = 12;
  easterFx.honkShockTimer = 0.7;
  combat.honkProtocolHasteRemaining = Math.max(combat.honkProtocolHasteRemaining, 8.0);
  incStat('secretCodes', 1);
  // Gently knock non-boss enemies back along the lane
  var laneW = getActiveLaneWidth();
  for (var i = 0; i < state.enemies.length; i++) {
    var en = state.enemies[i];
    if (!isBossEnemy(en)) {
      en.x = Math.min(laneW + 8, en.x + 42);
    }
  }
  addFloatText(CONFIG.world.kingX + 24, CONFIG.world.kingY - 46, 'MAXIMUM HONK! +35% HASTE', '#fde047', false);
  say('MAXIMUM HONK ENGAGED! FEATHER PROTOCOL ACTIVE!', { sticky: false, sound: false });
  sfxHonkChord();
  addShake(4.2);
  unlockTrophy('honk-protocol');
  saveState(); syncUI(); render(true);
  return true;
}

function checkLateNightEgg() {
  if (devBenchmarkActive) return;
  var hr = new Date().getHours();
  if (hr >= 0 && hr < 4) {
    if (!state.trophies || !state.trophies['midnight-monarch']) {
      unlockTrophy('midnight-monarch', { silent: true });
    }
  }
}

function updateSkyEvents(dt) {
  if (skyEvents.length < CONFIG.skyEvents.maxActive) {
    skyEventTimer -= dt;
    if (skyEventTimer <= 0) {
      spawnSkyEvent();
      skyEventTimer = CONFIG.skyEvents.minDelaySec + Math.random() * (CONFIG.skyEvents.maxDelaySec - CONFIG.skyEvents.minDelaySec);
    }
  }
  var px = Math.max(2, Math.round(cam.scale * 0.9));
  for (var i = skyEvents.length - 1; i >= 0; i--) {
    var ev = skyEvents[i];
    ev.age += dt;
    ev.x += ev.dir * ev.speed * dt;
    ev.yOffset += ev.vy * dt;
    var margin = (ev.halfW + 10) * px;
    if ((ev.dir > 0 && ev.x > cam.cw + margin) || (ev.dir < 0 && ev.x < -margin)) {
      skyEvents.splice(i, 1);
    }
  }
}

function getSkyEventScreenPos(ev, sy) {
  var px = Math.max(2, Math.round(cam.scale * 0.9));
  var baseX = Math.round(ev.x);
  var baseY = Math.round((ev.mode === 'upper' ? ev.fy * sy : ev.yFixed) + ev.yOffset);
  if (ev.type === 'ufo') baseY += Math.round(Math.sin(ev.age * 3.1 + ev.phase) * px);
  else if (ev.type === 'duck' || ev.type === 'teacup') baseY += Math.round(Math.sin(ev.age * 2.4 + ev.phase) * (px * 0.7));
  else if (ev.type === 'goose' || ev.type === 'rainbow-goose' || ev.type === 'toaster') baseY += Math.round(Math.sin(ev.age * 2.4 + ev.phase) * (px * 0.65));
  var hitR = Math.max(22, (ev.halfW + 4) * px);
  return { x: baseX, y: baseY, px: px, hitR: hitR };
}

function drawSkyEvents(targetMode, sy) {
  if (!skyEvents.length) return;
  for (var i = 0; i < skyEvents.length; i++) {
    var ev = skyEvents[i];
    if (ev.mode !== targetMode) continue;
    var pos = getSkyEventScreenPos(ev, sy);
    var px = pos.px;
    var baseX = pos.x;
    var baseY = pos.y;

    var p = function (gx, gy, gw, gh, color) {
      var rx = ev.dir < 0 ? (-gx - gw) : gx;
      ctx.fillStyle = color;
      ctx.fillRect(baseX + rx * px, baseY + gy * px, gw * px, gh * px);
    };

    ctx.save();
    ctx.globalAlpha = ev.alpha;

    if (ev.type === 'planet') {
      // Muted plum/indigo ringed planet with pale gold diagonal ring
      p(-9, 2, 4, 1, '#c9b37a'); p(-6, 1, 4, 1, '#a9925c');
      p(-3, -4, 6, 1, '#4b3860');
      p(-4, -3, 8, 2, '#5c4674');
      p(-5, -1, 10, 3, '#43335a');
      p(-4, 2, 8, 2, '#2f2546');
      p(-3, 4, 6, 1, '#261d3a');
      p(-2, -2, 2, 1, '#796094');
      // Front ring crossing
      p(-7, 1, 5, 1, '#e8d49c');
      p(-2, 0, 5, 1, '#f0dea8');
      p(3, -1, 5, 1, '#c9b37a');
      p(7, -2, 3, 1, '#a9925c');
    } else if (ev.type === 'satellite') {
      // Solar wings + silver body + faint blinking red beacon
      p(-7, -1, 4, 3, '#1e3a66');
      p(-6, -1, 1, 3, '#30558f');
      p(-4, -1, 1, 3, '#30558f');
      p(3, -1, 4, 3, '#1e3a66');
      p(4, -1, 1, 3, '#30558f');
      p(6, -1, 1, 3, '#30558f');
      p(-3, 0, 6, 1, PAL.stoneLit);
      p(-1, -1, 2, 3, PAL.stoneMid);
      p(0, -1, 1, 1, PAL.white);
      p(0, -3, 1, 2, PAL.stoneLit);
      if (Math.floor(ev.age * 2.5) % 2 === 0) p(0, -4, 1, 1, '#e05f58');
    } else if (ev.type === 'goose') {
      // White space goose in cyan fishbowl helmet flapping with jet-puff trail
      var wingUp = Math.floor(ev.age * 4) % 2 === 0;
      var puff = Math.floor(ev.age * 6) % 2 === 0;
      if (puff) { p(-9, 1, 2, 1, '#9cd9e8'); p(-12, 2, 1, 1, '#6fa5b8'); }
      else { p(-8, 1, 1, 1, '#9cd9e8'); p(-11, 0, 2, 1, '#6fa5b8'); }
      // Feet & body
      p(-5, 2, 2, 1, PAL.amber);
      p(-3, 0, 6, 2, '#d8e0eb');
      p(-2, -1, 4, 2, PAL.white);
      // Wing
      if (wingUp) p(-2, -3, 3, 2, '#cbd5e1');
      else p(-2, 1, 3, 2, '#cbd5e1');
      // Neck, head & orange beak
      p(2, -3, 1, 3, PAL.white);
      p(2, -4, 2, 2, PAL.white);
      p(4, -3, 2, 1, PAL.amber);
      // Translucent cyan fishbowl helmet with glare pixel
      ctx.globalAlpha = ev.alpha * 0.45;
      p(1, -5, 4, 4, '#67d8e8');
      ctx.globalAlpha = ev.alpha;
      p(1, -5, 4, 1, '#9be8f2');
      p(1, -5, 1, 4, '#9be8f2');
      p(2, -4, 1, 1, PAL.white);
    } else if (ev.type === 'ufo') {
      // Dark-slate saucer with glowing dome and alternating rim lights
      p(-2, -3, 4, 1, '#67d8a8');
      p(-3, -2, 6, 2, '#4cc9a0');
      p(-1, -2, 2, 1, '#b8f7dc');
      p(-6, 0, 12, 2, PAL.ironMid);
      p(-5, -1, 10, 1, PAL.stoneLit);
      p(-4, 2, 8, 1, PAL.ironDark);
      var flip = Math.floor(ev.age * 4) % 2 === 0;
      p(-4, 1, 1, 1, flip ? '#ffe89a' : '#7ef7c9');
      p(0, 1, 1, 1, flip ? '#7ef7c9' : '#ffe89a');
      p(3, 1, 1, 1, flip ? '#ffe89a' : '#7ef7c9');
    } else if (ev.type === 'comet') {
      // Brief fast diagonal shooting star with stepped pale-gold tail
      p(2, 1, 2, 2, PAL.moonHi);
      p(1, 0, 2, 2, PAL.white);
      p(-2, -1, 3, 2, PAL.moonMid);
      p(-6, -2, 4, 1, '#b8a268');
      p(-10, -3, 4, 1, '#7a6c4c');
      p(-14, -4, 3, 1, '#4d4638');
    } else if (ev.type === 'bread') {
      // Golden sourdough loaf tumbling slowly through orbit
      var tilt = Math.floor(ev.age * 1.4) % 2;
      if (tilt === 0) {
        p(-3, -2, 6, 1, '#e6b86a');
        p(-4, -1, 8, 3, '#c88c42');
        p(-3, 2, 6, 1, '#94622b');
        p(-2, -1, 1, 1, '#f5d99a');
        p(0, -1, 1, 1, '#f5d99a');
        p(2, 0, 1, 1, '#f5d99a');
      } else {
        p(-2, -3, 4, 1, '#e6b86a');
        p(-3, -2, 6, 4, '#c88c42');
        p(-2, 2, 4, 1, '#94622b');
        p(-1, -1, 1, 2, '#f5d99a');
        p(1, 0, 1, 1, '#f5d99a');
      }
    } else if (ev.type === 'duck') {
      // Yellow pixel rubber duck with tiny glass helmet bubble
      p(-4, 0, 6, 3, '#f0c946');
      p(-5, -1, 2, 2, '#d4a62a');
      p(-2, 1, 3, 1, '#d4a62a');
      p(0, -3, 3, 3, '#f5d358');
      p(3, -2, 2, 1, '#e87a30');
      p(2, -2, 1, 1, PAL.ink);
      ctx.globalAlpha = ev.alpha * 0.42;
      p(-1, -4, 5, 4, '#8ee0f0');
      ctx.globalAlpha = ev.alpha;
      p(0, -3, 1, 1, PAL.white);
    } else if (ev.type === 'rocket') {
      // Chunky red/white retro rocket with flickering exhaust dots
      var f1 = Math.floor(ev.age * 10) % 2 === 0;
      p(-8, 0, 2, 1, f1 ? '#f97316' : '#ffe89a');
      p(-6, -1, 2, 3, f1 ? '#ffe89a' : '#f97316');
      p(-4, -3, 2, 2, '#cf524b');
      p(-4, 2, 2, 2, '#cf524b');
      p(-4, -1, 7, 3, '#e8edf5');
      p(-3, -1, 5, 1, PAL.white);
      p(3, -1, 2, 3, '#cf524b');
      p(5, 0, 2, 1, '#cf524b');
      p(0, 0, 1, 1, '#5b9ef0');
    } else if (ev.type === 'plunger') {
      // Rare gag: lone red rubber plunger drifting lazily end-over-end
      var step = Math.floor(ev.age * 1.6) % 2;
      if (step === 0) {
        p(-5, 0, 6, 1, '#9c6e44');
        p(1, -2, 2, 5, '#cf524b');
        p(3, -3, 2, 7, '#a83c36');
        p(2, -1, 1, 1, '#e88b85');
      } else {
        p(0, -5, 1, 6, '#9c6e44');
        p(-2, 1, 5, 2, '#cf524b');
        p(-3, 3, 7, 2, '#a83c36');
        p(-1, 2, 1, 1, '#e88b85');
      }
    } else if (ev.type === 'toaster') {
      // Flying Toaster with flapping toasted-bread wings
      var tWingUp = Math.floor(ev.age * 5) % 2 === 0;
      // Flapping bread wings
      if (tWingUp) {
        p(-5, -5, 4, 3, '#d99b52'); p(-4, -4, 2, 1, '#fde68a');
        p(1, -5, 4, 3, '#d99b52'); p(2, -4, 2, 1, '#fde68a');
      } else {
        p(-5, 2, 4, 3, '#d99b52'); p(-4, 3, 2, 1, '#fde68a');
        p(1, 2, 4, 3, '#d99b52'); p(2, 3, 2, 1, '#fde68a');
      }
      // Chrome toaster body + toast peeking out
      p(-2, -3, 4, 2, '#e5a95c');
      p(-4, -1, 8, 4, '#cbd5e1');
      p(-3, -1, 6, 1, PAL.white);
      p(-4, 2, 8, 1, '#64748b');
      p(4, 0, 1, 2, PAL.ink);
    } else if (ev.type === 'rainbow-goose') {
      // Rainbow Goose streaking with stepped pastel-twilight rainbow trail
      var rbCols = ['#f472b6', '#fb923c', '#fde047', '#4ade80', '#38bdf8', '#c084fc'];
      for (var rbi = 0; rbi < rbCols.length; rbi++) {
        p(-15 + (rbi % 2), -2 + rbi, 11, 1, rbCols[rbi]);
      }
      var rwUp = Math.floor(ev.age * 6) % 2 === 0;
      p(-4, 0, 6, 2, PAL.white);
      p(-3, -1, 4, 2, '#fef9c3');
      if (rwUp) p(-3, -3, 3, 2, '#f0abfc');
      else p(-3, 1, 3, 2, '#7dd3fc');
      p(2, -3, 1, 3, PAL.white);
      p(2, -4, 2, 2, PAL.white);
      p(4, -3, 2, 1, '#fde047');
      p(3, -4, 1, 1, PAL.ink);
    } else if (ev.type === 'death-walnut') {
      // Orbital Walnut: huge ominous pixel walnut with a single glowing green eye
      p(-4, -6, 8, 1, '#5c4028');
      p(-6, -5, 12, 2, '#755336');
      p(-7, -3, 14, 6, '#63442a');
      p(-6, 3, 12, 2, '#4a321e');
      p(-4, 5, 8, 1, '#362314');
      // Center shell ridge seam
      p(0, -5, 1, 10, '#3e2918');
      p(-4, -2, 2, 1, '#8c6643');
      p(-5, 1, 3, 1, '#4a321e');
      // Glowing ominous green laser dish eye
      p(2, -3, 3, 3, '#14532d');
      p(3, -2, 1, 1, Math.floor(ev.age * 4) % 2 === 0 ? '#4ade80' : '#bbf7d0');
    } else if (ev.type === 'flamingo') {
      // Orbiting Lawn Flamingo spinning slowly end-over-end
      var flStep = Math.floor(ev.age * 1.8) % 2;
      if (flStep === 0) {
        p(-3, -1, 6, 3, '#f472b6');
        p(-2, -1, 4, 1, '#fbcfe8');
        p(2, -4, 1, 4, '#f472b6');
        p(2, -5, 3, 2, '#f472b6');
        p(5, -4, 2, 1, PAL.ink);
        p(-1, 2, 1, 4, '#cbd5e1');
        p(1, 2, 1, 3, '#cbd5e1');
      } else {
        p(-3, -2, 6, 3, '#f472b6');
        p(-2, 0, 4, 1, '#fbcfe8');
        p(-3, 1, 1, 4, '#f472b6');
        p(-5, 3, 3, 2, '#f472b6');
        p(-7, 3, 2, 1, PAL.ink);
        p(0, -6, 1, 4, '#cbd5e1');
        p(-2, -5, 1, 3, '#cbd5e1');
      }
    } else if (ev.type === 'teacup') {
      // Floating porcelain Teacup trailing tiny white steam pixels
      var stf = Math.floor(ev.age * 4) % 3;
      p(-1, -5 - stf, 1, 1, PAL.white);
      p(1, -4 - ((stf + 1) % 3), 1, 1, '#cbd5e1');
      p(-4, -2, 8, 1, PAL.white);
      p(-4, -1, 7, 3, '#e2e8f0');
      p(-3, 2, 5, 1, '#94a3b8');
      p(-2, 0, 4, 1, '#5b9ef0');
      // Handle & saucer
      p(3, -1, 2, 1, PAL.white);
      p(4, 0, 1, 1, PAL.white);
      p(3, 1, 2, 1, '#cbd5e1');
      p(-5, 3, 9, 1, '#cbd5e1');
    }

    // Subtle faint pulsing sparkle glint so observant players discover clickable sky piñatas
    var glintPulse = 0.5 + 0.5 * Math.sin(ev.age * 5.2 + ev.phase);
    if (glintPulse > 0.35) {
      var gx = baseX + Math.round(Math.cos(ev.age * 1.8 + ev.phase) * (ev.halfW * 0.55) * px);
      var gy = baseY - Math.round((3 + Math.sin(ev.age * 2.3 + ev.phase) * 2) * px);
      var gs = Math.max(1, Math.round(px * 0.55));
      ctx.globalAlpha = (glintPulse - 0.35) * 0.85;
      ctx.fillStyle = '#ffe89a';
      ctx.fillRect(gx, gy, gs, gs);
      if (glintPulse > 0.72) {
        ctx.fillStyle = PAL.white;
        ctx.fillRect(gx - gs, gy, gs, gs);
        ctx.fillRect(gx + gs, gy, gs, gs);
        ctx.fillRect(gx, gy - gs, gs, gs);
        ctx.fillRect(gx, gy + gs, gs, gs);
      }
    }

    ctx.restore();
  }
}


// ---- Pixel-Art Rendering Engine (360 x 220 offscreen buffer) ----
function roundRectPath(c, x, y, w, h, r) {
  var rad = Math.max(0, Math.min(r, w * 0.5, h * 0.5));
  c.beginPath();
  c.moveTo(x + rad, y);
  c.arcTo(x + w, y, x + w, y + h, rad);
  c.arcTo(x + w, y + h, x, y + h, rad);
  c.arcTo(x, y + h, x, y, rad);
  c.arcTo(x, y, x + w, y, rad);
  c.closePath();
}

function wrapText(c, text, maxWidth) {
  var words = text.split(' ');
  var lines = [];
  var current = '';
  for (var i = 0; i < words.length; i++) {
    var test = current ? current + ' ' + words[i] : words[i];
    if (c.measureText(test).width > maxWidth && current) {
      lines.push(current); current = words[i];
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function pxRect(c, x, y, w, h, color) {
  c.fillStyle = color;
  c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

// Core pixel-grid sprite helper (1px crisp squares, optional horizontal flip)
function drawSprite(c, rows, palette, x, y, flipX) {
  var rx = Math.round(x);
  var ry = Math.round(y);
  var h = rows.length;
  for (var r = 0; r < h; r++) {
    var row = rows[r];
    var w = row.length;
    for (var col = 0; col < w; col++) {
      var ch = row[col];
      if (ch === '.' || ch === ' ') continue;
      var color = palette[ch];
      if (!color) continue;
      c.fillStyle = color;
      var dx = flipX ? (w - 1 - col) : col;
      c.fillRect(rx + dx, ry + r, 1, 1);
    }
  }
}

function drawTorchlightPool(c, cx, cy, rx, ry, t, phase) {
  var ix = Math.round(cx);
  var iy = Math.round(cy);
  var flick = Math.sin(t * 7.5 + (phase || 0)) > 0.25 ? 1 : 0;
  var ow = Math.max(5, Math.round(rx) + flick);
  var oh = Math.max(3, Math.round(ry));
  c.save();
  // Soft stepped octagonal amber glow (very low alpha, no harsh box edge)
  c.globalAlpha = 0.055 + flick * 0.015;
  c.fillStyle = PAL.amber;
  c.fillRect(ix - ow + 2, iy - oh, Math.max(2, ow * 2 - 4), oh * 2);
  c.fillRect(ix - ow, iy - oh + 2, ow * 2, Math.max(2, oh * 2 - 4));
  // Inner warm gold core
  var iw = Math.max(3, Math.round(ow * 0.5));
  var ih = Math.max(2, Math.round(oh * 0.5));
  c.globalAlpha = 0.08 + flick * 0.02;
  c.fillStyle = PAL.goldMid;
  c.fillRect(ix - iw + 1, iy - ih, Math.max(2, iw * 2 - 2), ih * 2);
  c.fillRect(ix - iw, iy - ih + 1, iw * 2, Math.max(1, ih * 2 - 2));
  c.restore();
}

function drawPixelTorch(c, x, y, t, withPost) {
  var ix = Math.round(x);
  var iy = Math.round(y);
  var frame = Math.floor(t * 6 + ix * 0.25) % 2;
  if (withPost) {
    pxRect(c, ix - 1, iy, 3, 12, PAL.ink);
    pxRect(c, ix, iy + 1, 1, 11, PAL.woodMid);
    pxRect(c, ix, iy + 1, 1, 2, PAL.woodLit);
  }
  var flameRows = frame === 0 ? [
    '.g.',
    'ogo',
    'gfg',
    '.o.'
  ] : [
    '..g',
    'ogo',
    'gfg',
    '.o.'
  ];
  drawSprite(c, flameRows, { g: PAL.goldMid, o: PAL.flame, f: PAL.goldLit }, ix - 1, iy - 4, false);
}

function drawTwilightClouds(c) {
  var bufW = c.canvas ? c.canvas.width : BUF_W;
  for (var ci = 0; ci < CLOUDS.length; ci++) {
    var cl = CLOUDS[ci];
    var cx = Math.floor(cl.x);
    var cy = cl.y;
    var w = cl.w;
    var h = cl.h;
    // Smoothly fade near buffer left/right edges so clouds never clip harshly
    var edgeFade = 1;
    if (cx < 18) edgeFade = Math.max(0, (cx + w) / (w + 18));
    else if (cx + w > bufW - 18) edgeFade = Math.max(0, (bufW - cx) / (w + 18));
    if (edgeFade <= 0.02) continue;

    var bodyAlpha = (cl.layer === 0 ? 0.36 : 0.48) * edgeFade;
    var rimAlpha = (cl.layer === 0 ? 0.32 : 0.42) * edgeFade;

    var lobe1X = cx + Math.floor(w * 0.14);
    var lobe1W = Math.floor(w * 0.28);
    var lobe2X = cx + Math.floor(w * 0.34);
    var lobe2W = Math.floor(w * 0.36);
    var lobe3X = cx + Math.floor(w * 0.62);
    var lobe3W = Math.floor(w * 0.24);

    c.save();
    // Soft rounded twilight cloud body (muted plum-violet)
    c.fillStyle = PAL.cloudMid;
    c.globalAlpha = bodyAlpha;
    c.fillRect(cx + 3, cy + 4, w - 6, Math.max(2, h - 5));
    c.fillRect(cx, cy + 5, w, Math.max(2, h - 7));
    // Three gentle rounded upper puffs
    c.fillRect(lobe1X, cy + 1, lobe1W, 4);
    c.fillRect(lobe1X + 2, cy, Math.max(2, lobe1W - 4), 2);
    c.fillRect(lobe2X, cy - 1, lobe2W, 6);
    c.fillRect(lobe2X + 3, cy - 2, Math.max(2, lobe2W - 6), 2);
    c.fillRect(lobe3X, cy + 2, lobe3W, 3);
    c.fillRect(lobe3X + 2, cy + 1, Math.max(2, lobe3W - 4), 2);

    // Soft muted lavender-plum underside shadow
    c.fillStyle = PAL.cloudDark;
    c.globalAlpha = bodyAlpha * 0.85;
    c.fillRect(cx + 2, cy + h - 2, w - 4, 2);
    c.fillRect(cx + 5, cy + h - 1, Math.max(4, w - 10), 1);

    // Warm peach-lilac top rim catching twilight light
    c.fillStyle = PAL.cloudRim;
    c.globalAlpha = rimAlpha;
    c.fillRect(lobe1X + 2, cy, Math.max(2, lobe1W - 4), 1);
    c.fillRect(lobe2X + 3, cy - 2, Math.max(2, lobe2W - 6), 1);
    c.fillRect(lobe3X + 2, cy + 1, Math.max(2, lobe3W - 4), 1);

    c.fillStyle = PAL.cloudHi;
    c.globalAlpha = rimAlpha * 0.85;
    c.fillRect(lobe2X + 5, cy - 2, Math.max(2, lobe2W - 10), 1);
    c.restore();
  }
}

// Gentle sinusoidal rolling hill height function shared between buffer & side wings
function getHillY(x, base, amp1, freq1, phase1, amp2, freq2, phase2) {
  return Math.round(
    base +
    Math.sin(x * freq1 + phase1) * amp1 +
    Math.cos(x * freq2 + phase2) * amp2
  );
}

function drawRollingHill(c, fn, fillColor, rimColor) {
  var bufW = c.canvas ? c.canvas.width : BUF_W;
  var step = 2;
  var horizonY = UPPER_GRASS_Y + 1;
  c.fillStyle = fillColor;
  for (var mx = 0; mx < bufW; mx += step) {
    var mh = Math.min(horizonY - 2, fn(mx));
    c.fillRect(mx, mh, step, horizonY - mh);
  }
  if (rimColor) {
    c.save();
    c.fillStyle = rimColor;
    c.globalAlpha = 0.28;
    for (var rmx = 0; rmx < bufW; rmx += step) {
      var rmh = Math.min(horizonY - 2, fn(rmx));
      c.fillRect(rmx, rmh, step, 1);
    }
    c.restore();
  }
}

function drawDistantPine(c, px, baseY, h, color) {
  var x = Math.round(px);
  var y = Math.round(baseY);
  pxRect(c, x, y - h, 1, h, color);
  if (h >= 6) {
    pxRect(c, x - 1, y - h + 2, 3, 2, color);
    pxRect(c, x - 2, y - h + 4, 5, 2, color);
  } else {
    pxRect(c, x - 1, y - h + 2, 3, 2, color);
  }
}

// Detailed 26x28 pixel-art crescent moon with soft warm shading & crater flecks
var MOON_SPRITE = [
  '............hhhhhhhh......',
  '..........hhhmmmmmmhh.....',
  '.........hhmmsssmmmmhh....',
  '........hhmmmmmmmmmmhh....',
  '.......hhmsmmmmmmsmh......',
  '......hhmmmmmmmmmhh.......',
  '.....hhmmmmmsmmmh.........',
  '....hhmmmmmmmmhh..........',
  '....hmmmmmmmmh............',
  '...hhmsmmmmmmh............',
  '...hmmmmmmsmh.............',
  '...hmmmmmmmmh.............',
  '..hhmmmmmmmmh.............',
  '..hhmsmmmmmmh.............',
  '..hhmmmmmmmmh.............',
  '..hhmmmmmsmmh.............',
  '...hmmmmmmmmh.............',
  '...hmmmmmsmmh.............',
  '...hhmmmmmmmmh............',
  '....hmmmmmmmmh............',
  '....hhmmmmmsmmhh..........',
  '.....hhmmmmmmmmmh.........',
  '......hhmsmmmmmmmhh.......',
  '.......hhmmmmmmmmmsh......',
  '........hhmmmmsmmmmmhh....',
  '.........hhmmmmmmmmmmhh...',
  '..........hhhmmmmmmmhh....',
  '............hhhhhhhh......'
];

function drawMoonHalo(c, mx, my, mw, mh) {
  var cx = Math.round(mx + mw * 0.5 - 2);
  var cy = Math.round(my + mh * 0.5);
  var rings = [
    { r: 22, a: 0.045 },
    { r: 17, a: 0.075 },
    { r: 13, a: 0.11 }
  ];
  c.save();
  c.fillStyle = PAL.moonHi;
  for (var ri = 0; ri < rings.length; ri++) {
    var r = rings[ri].r;
    var cut = Math.floor(r * 0.36);
    c.globalAlpha = rings[ri].a;
    c.fillRect(cx - r, cy - (r - cut), r * 2, (r - cut) * 2);
    c.fillRect(cx - (r - cut), cy - r, (r - cut) * 2, r * 2);
  }
  c.restore();
}

function drawSparkleStar(c, x, y, tw, color, dimColor) {
  var bright = tw > 0.35;
  c.save();
  c.fillStyle = bright ? color : dimColor;
  c.globalAlpha = Math.max(0.25, Math.min(1, 0.55 + tw * 0.45));
  c.fillRect(x, y, 1, 1);
  if (tw > 0.05) {
    c.globalAlpha = Math.max(0.12, Math.min(0.65, (tw + 0.1) * 0.5));
    c.fillRect(x - 1, y, 1, 1);
    c.fillRect(x + 1, y, 1, 1);
    c.fillRect(x, y - 1, 1, 1);
    c.fillRect(x, y + 1, 1, 1);
  }
  c.restore();
}

// Shared buffer position for the Crescent Moon / Treasury Disco Ball Moon
// so drawAtmosphere(), viewport-top cable extension, and click hit-testing stay locked together.
function getMoonBufPos(bufW) {
  var visW = typeof getVisibleRightPx === 'function' ? getVisibleRightPx() : (typeof bufW === 'number' && bufW > 0 ? bufW : BUF_W);
  if (isTreasuryActive('disco-moon')) {
    // Shift cleanly into the upper-right sky, clear of the centered "Farming Mode" banner
    // and safely clear of the top-right Shop/Gold HUD across narrow and ultrawide tiles.
    var dcx = Math.round(clamp(visW * 0.77, 298, Math.max(298, visW - 44), 344));
    var sy = cam && typeof cam.offsetY === 'number' ? cam.offsetY : 0;
    var sc = cam && cam.scale ? cam.scale : 1;
    var minDcy = sy < 54 ? Math.min(52, Math.max(40, Math.ceil((56 - sy) / Math.max(0.5, sc)) + 14)) : 40;
    var dcy = Math.round(minDcy);
    return { x: dcx - 13, y: dcy - 14, cx: dcx, cy: dcy, isDisco: true };
  }
  return { x: 274, y: 30, cx: 287, cy: 44, isDisco: false };
}

function drawPixelLine(c, x0, y0, x1, y1, color, stepEvery) {
  var ix0 = Math.round(x0), iy0 = Math.round(y0);
  var ix1 = Math.round(x1), iy1 = Math.round(y1);
  var dx = Math.abs(ix1 - ix0);
  var dy = Math.abs(iy1 - iy0);
  var sx = ix0 < ix1 ? 1 : -1;
  var sy = iy0 < iy1 ? 1 : -1;
  var err = dx - dy;
  var step = 0;
  var every = stepEvery || 1;
  c.fillStyle = color;
  while (true) {
    if (step % every === 0) c.fillRect(ix0, iy0, 1, 1);
    if (ix0 === ix1 && iy0 === iy1) break;
    var e2 = err * 2;
    if (e2 > -dy) { err -= dy; ix0 += sx; }
    if (e2 < dx) { err += dx; iy0 += sy; }
    step++;
  }
}

function drawCrossStar(c, x, y, size, coreCol, armCol, outerCol, alpha) {
  var ix = Math.round(x);
  var iy = Math.round(y);
  c.save();
  if (size >= 5) {
    c.globalAlpha = alpha * 0.55;
    c.fillStyle = outerCol;
    c.fillRect(ix - 2, iy, 5, 1);
    c.fillRect(ix, iy - 2, 1, 5);
    c.globalAlpha = alpha * 0.85;
    c.fillStyle = armCol;
    c.fillRect(ix - 1, iy, 3, 1);
    c.fillRect(ix, iy - 1, 1, 3);
    c.globalAlpha = Math.min(1, alpha);
    c.fillStyle = coreCol;
    c.fillRect(ix, iy, 1, 1);
  } else if (size >= 3) {
    c.globalAlpha = alpha * 0.72;
    c.fillStyle = armCol;
    c.fillRect(ix - 1, iy, 3, 1);
    c.fillRect(ix, iy - 1, 1, 3);
    c.globalAlpha = Math.min(1, alpha);
    c.fillStyle = coreCol;
    c.fillRect(ix, iy, 1, 1);
  } else {
    c.globalAlpha = alpha * 0.88;
    c.fillStyle = armCol;
    c.fillRect(ix, iy, 1, 1);
  }
  c.restore();
}

function drawGildedConstellation(c, t, paused) {
  // Iconic majestic goose-in-profile + hovering golden crown constellation across the left/center-left sky
  // Strictly behind clouds, floating-yacht, disco-moon, and HUD.
  var nodes = [
    // Body & tail (0..9)
    { x: 56,  y: 49, sz: 5 }, // 0: tail tip
    { x: 66,  y: 42, sz: 3 }, // 1: upper tail
    { x: 76,  y: 39, sz: 3 }, // 2: rump
    { x: 94,  y: 36, sz: 3 }, // 3: mid back
    { x: 114, y: 37, sz: 3 }, // 4: shoulder
    { x: 126, y: 42, sz: 3 }, // 5: neck base back
    { x: 136, y: 45, sz: 5 }, // 6: proud chest
    { x: 122, y: 56, sz: 3 }, // 7: lower chest
    { x: 98,  y: 60, sz: 3 }, // 8: belly
    { x: 72,  y: 57, sz: 3 }, // 9: rear belly
    // Raised royal wing arch (10..12)
    { x: 86,  y: 26, sz: 5 }, // 10: swept wingtip
    { x: 103, y: 24, sz: 3 }, // 11: wing crest
    { x: 113, y: 31, sz: 2 }, // 12: wing fold
    // Tucked webbed feet (13..16)
    { x: 90,  y: 68, sz: 3 }, // 13: back foot
    { x: 97,  y: 69, sz: 2 }, // 14: back toe
    { x: 109, y: 68, sz: 3 }, // 15: front foot
    { x: 117, y: 69, sz: 2 }, // 16: front toe
    // Gracefully arched S-neck, crisp round head, gleaming eye & pointed beak (17..24)
    { x: 137, y: 31, sz: 3 }, // 17: mid neck back
    { x: 145, y: 21, sz: 3 }, // 18: upper neck back
    { x: 154, y: 15, sz: 5 }, // 19: head crest
    { x: 164, y: 17, sz: 3 }, // 20: brow
    { x: 179, y: 20, sz: 5 }, // 21: sharp beak tip
    { x: 164, y: 23, sz: 3 }, // 22: chin
    { x: 153, y: 26, sz: 3 }, // 23: throat
    { x: 147, y: 36, sz: 3 }, // 24: lower neck front
    { x: 159, y: 19, sz: 5 }, // 25: gleaming eye star
    // Hovering miniature golden crown constellation above head (26..32)
    { x: 148, y: 12, sz: 2 }, // 26: crown base left
    { x: 147, y: 6,  sz: 3 }, // 27: crown left point
    { x: 153, y: 9,  sz: 2 }, // 28: crown dip left
    { x: 157, y: 4,  sz: 5 }, // 29: crown center spire
    { x: 161, y: 9,  sz: 2 }, // 30: crown dip right
    { x: 167, y: 6,  sz: 3 }, // 31: crown right point
    { x: 166, y: 12, sz: 2 }  // 32: crown base right
  ];
  var edges = [
    // Goose silhouette
    [0, 1], [1, 2], [2, 3], [3, 4], [4, 5],
    [5, 17], [17, 18], [18, 19], [19, 20], [20, 21],
    [21, 22], [22, 23], [23, 24], [24, 6], [6, 7],
    [7, 8], [8, 9], [9, 0],
    // Swept wing
    [2, 10], [10, 11], [11, 12], [12, 4],
    // Webbed feet
    [8, 13], [13, 14], [7, 15], [15, 16],
    // Hovering crown
    [26, 27], [27, 28], [28, 29], [29, 30], [30, 31], [31, 32], [32, 26]
  ];
  // Travelling glint path from beak tip -> head -> neck -> chest -> wing -> tail
  var shimmerChain = [21, 20, 19, 18, 17, 5, 4, 11, 10, 2, 1, 0];

  var cTime = paused ? 0 : t;
  var breathe = 0.44 + 0.12 * Math.sin(cTime * 1.25);

  c.save();
  // Crisp golden constellation connecting lines
  for (var ei = 0; ei < edges.length; ei++) {
    var e = edges[ei];
    var a = nodes[e[0]];
    var b = nodes[e[1]];
    var isCrown = e[0] >= 26;
    c.globalAlpha = isCrown ? (breathe + 0.14) : breathe;
    drawPixelLine(c, a.x, a.y, b.x, b.y, isCrown ? '#ffe89a' : '#d9a838', 1);
  }

  // Gentle travelling glint shimmer running beak -> tail every ~4.6s
  if (!paused) {
    var prog = ((cTime * 0.22) % 1.35);
    if (prog < 1.0) {
      var segTotal = shimmerChain.length - 1;
      var segPos = prog * segTotal;
      var segIdx = Math.min(segTotal - 1, Math.floor(segPos));
      var segFrac = segPos - segIdx;
      var na = nodes[shimmerChain[segIdx]];
      var nb = nodes[shimmerChain[segIdx + 1]];
      var gx = Math.round(na.x + (nb.x - na.x) * segFrac);
      var gy = Math.round(na.y + (nb.y - na.y) * segFrac);
      drawCrossStar(c, gx, gy, 5, '#ffffff', '#fff2b2', '#f5c94c', 0.92);
    }
  }

  // Gleaming cross-shaped star nodes at every vertex
  for (var ni = 0; ni < nodes.length; ni++) {
    var nd = nodes[ni];
    var tw = paused ? 0.5 : (0.5 + 0.5 * Math.sin(cTime * (1.8 + (ni % 4) * 0.45) + ni * 1.3));
    var nAlpha = 0.58 + tw * 0.42;
    drawCrossStar(c, nd.x, nd.y, nd.sz, '#ffffff', '#fff2b2', '#f5c94c', nAlpha);
  }
  c.restore();
}

function drawDiscoMoonBeams(c, dcx, dcy, bufW, t, paused) {
  // 4 super-subtle, thin pixel-dithered rotating angled light shafts strictly behind clouds & HUD
  var bTime = paused ? 0.4 : t;
  var beamCols = ['#f5c94c', '#7dd3fc', '#c4b5fd', '#fff2b2'];
  c.save();
  for (var bi = 0; bi < 4; bi++) {
    var ang = 0.35 + bi * 0.72 + Math.sin(bTime * 0.42 + bi * 1.4) * 0.32;
    var dx = Math.cos(ang);
    var dy = Math.sin(ang);
    var len = 34 + (bi % 2) * 14;
    c.fillStyle = beamCols[bi];
    for (var step = 14; step <= len; step++) {
      var bx = Math.round(dcx + dx * step);
      var by = Math.round(dcy + dy * step);
      if (bx < 0 || bx >= bufW || by < 2 || by > 112) break;
      // Sparse pixel-dithered beam falloff (zero soft blur or giant alpha squares)
      var fade = 1 - (step - 14) / Math.max(1, len - 14);
      if ((bx + by) % 2 === 0) {
        c.globalAlpha = 0.055 + fade * 0.085;
        c.fillRect(bx, by, 1, 1);
      }
      if (step > 20 && (bx + by) % 3 === 0) {
        c.globalAlpha = 0.035 + fade * 0.05;
        c.fillRect(bx + 1, by, 1, 1);
      }
    }
  }
  c.restore();
}

function drawDiscoMoon(c, dcx, dcy, bufW, t, paused) {
  var dShift = paused ? 0 : Math.floor(t * 3.2);
  var dColsBright = ['#f1f5f9', '#7dd3fc', '#f5c94c', '#c4b5fd', '#fff2b2', '#bae6fd'];
  var dColsShade  = ['#64748b', '#3b7496', '#9e7520', '#6d5d96', '#b89438', '#4c7b96'];

  // Segmented metallic rigging cable extending straight up to y = 0 of pxCanvas
  // (extended seamlessly to viewport y = 0 in render() whenever cam.offsetY > 0)
  for (var cy0 = 0; cy0 < dcy - 12; cy0++) {
    var linkCol = (cy0 % 3 === 0) ? '#cbd5e1' : ((cy0 % 3 === 1) ? '#64748b' : '#334155');
    pxRect(c, dcx, cy0, 1, 1, linkCol);
  }
  // Brass mounting clasp / eyelet atop the disco ball
  pxRect(c, dcx - 2, dcy - 13, 5, 2, PAL.ink);
  pxRect(c, dcx - 1, dcy - 13, 3, 1, '#f5c94c');
  pxRect(c, dcx, dcy - 13, 1, 1, '#fff2b2');

  // Rich spherical pixel disco ball (radius 11, crisp 1px #14161f outline, 3D curvature & shading)
  for (var dy2 = -11; dy2 <= 11; dy2++) {
    for (var dx2 = -11; dx2 <= 11; dx2++) {
      var dist2 = dx2 * dx2 + dy2 * dy2;
      if (dist2 <= 130 && dist2 > 102) {
        pxRect(c, dcx + dx2, dcy + dy2, 1, 1, PAL.ink);
      } else if (dist2 <= 102) {
        // Subtle spherical longitude pinch near top/bottom poles
        var latScale = Math.max(0.55, Math.sqrt(Math.max(0.1, 1 - (dy2 * dy2) / 132)));
        var uLon = Math.round(dx2 / latScale) + 14 + dShift;
        var vLat = dy2 + 12;
        var tileX = Math.floor(uLon / 3);
        var tileY = Math.floor(vLat / 3);
        var isSeam = (uLon % 3 === 0 && vLat % 3 === 0);
        var idx = Math.abs(tileX + tileY * 2) % dColsBright.length;
        // Curved 3D spherical lighting: bright specular upper-left, deeper shadow lower-right
        var lightScore = -dx2 * 0.7 - dy2 * 0.7;
        var col;
        if (isSeam) {
          col = '#22283d';
        } else if (dx2 >= -6 && dx2 <= -2 && dy2 >= -6 && dy2 <= -2 && ((tileX + tileY) % 2 === 0)) {
          col = '#ffffff';
        } else if (lightScore > 5) {
          col = (idx % 2 === 0) ? '#fff6d6' : dColsBright[idx];
        } else if (lightScore < -4.5) {
          col = dColsShade[idx];
        } else {
          col = dColsBright[idx];
        }
        pxRect(c, dcx + dx2, dcy + dy2, 1, 1, col);
      }
    }
  }

  // Tiny twinkling pastel-gold / cyan / lilac pixel dots drifting softly across the upper sky near the ball
  var dotCols = ['#fff2b2', '#7dd3fc', '#c4b5fd', '#f5c94c', '#e0f2fe'];
  c.save();
  for (var ddi = 0; ddi < 14; ddi++) {
    var dAng = ddi * 0.45 + (paused ? 0 : t * 0.38) + (ddi % 2 === 0 ? 0.2 : -0.15);
    var dRad = 18 + (ddi % 4) * 11;
    var dpx = Math.round(dcx + Math.cos(dAng) * dRad);
    var dpy = Math.round(dcy + Math.sin(dAng) * (dRad * 0.58));
    if (dpx < 4 || dpx >= bufW - 4 || dpy < 4 || dpy > 96) continue;
    var tw = paused ? 0.7 : (0.35 + 0.65 * Math.abs(Math.sin(t * 2.6 + ddi * 1.37)));
    if (ddi % 4 === 0 && tw > 0.72) {
      drawCrossStar(c, dpx, dpy, 3, '#ffffff', dotCols[ddi % dotCols.length], '#f5c94c', tw * 0.85);
    } else {
      c.globalAlpha = tw * 0.72;
      c.fillStyle = dotCols[(ddi + dShift) % dotCols.length];
      c.fillRect(dpx, dpy, 1, 1);
    }
  }
  c.restore();
}

function drawFloatingYacht(c, bufW, t, paused) {
  // Absurdly luxurious 44x22 golden royal zeppelin / sky yacht cruising clear of constellation,
  // "Farming Mode.." banner, and Disco Ball Moon.
  var yTime = paused ? 0 : t;
  var baseX = Math.round(clamp(bufW * 0.54, 198, Math.max(198, bufW - 148), 226));
  var yx = Math.round(baseX + Math.sin(yTime * 0.32) * 13);
  var yy = Math.round(50 + Math.sin(yTime * 1.15) * 2);

  // Subtle diagonal pixel-dithered twilight searchlight beam sweeping slowly below the bow
  c.save();
  var beamTilt = Math.sin(yTime * 0.65) * 0.22;
  var bStartX = yx + 31;
  var bStartY = yy + 14;
  for (var bRow = 0; bRow < 22; bRow++) {
    var bSpread = 1 + Math.floor(bRow * 0.28);
    var bCenter = Math.round(bStartX + (0.45 + beamTilt) * bRow);
    var bAlpha = (1 - bRow / 23) * 0.10;
    c.globalAlpha = bAlpha;
    c.fillStyle = (bRow < 10) ? '#fff2b2' : '#f5c94c';
    for (var bx2 = bCenter - bSpread; bx2 <= bCenter + bSpread; bx2++) {
      if ((bx2 + bRow) % 2 === 0) {
        c.fillRect(bx2, bStartY + bRow, 1, 1);
      }
    }
  }
  c.restore();

  // Fluttering crimson royal pennant flag on miniature mast atop the spine
  var flagWave = paused ? 0 : (Math.floor(yTime * 5) % 2);
  pxRect(c, yx + 22, yy - 5, 1, 5, '#d9a838');
  pxRect(c, yx + 16, yy - 5, 6, 3, PAL.ink);
  pxRect(c, yx + 17, yy - 4, 5, 1, '#b82236');
  pxRect(c, yx + 15, yy - 4 + flagWave, 2, 1, '#f5c94c');

  // Swept crimson-and-gold upper & lower tail fins (left stern)
  pxRect(c, yx + 3, yy - 2, 8, 4, PAL.ink);
  pxRect(c, yx + 4, yy - 1, 6, 2, '#b82236');
  pxRect(c, yx + 5, yy - 1, 5, 1, '#f5c94c');
  pxRect(c, yx + 3, yy + 9, 8, 4, PAL.ink);
  pxRect(c, yx + 4, yy + 10, 6, 2, '#8f1829');
  pxRect(c, yx + 5, yy + 10, 4, 1, '#d9a838');

  // Animated spinning brass rear propeller at the stern
  var propFrame = paused ? 0 : (Math.floor(yTime * 16) % 3);
  pxRect(c, yx + 1, yy + 4, 2, 3, PAL.ink);
  pxRect(c, yx + 2, yy + 5, 1, 1, '#d9a838');
  if (propFrame === 0) {
    pxRect(c, yx, yy + 2, 1, 7, '#fff2b2');
    pxRect(c, yx, yy + 4, 1, 3, '#f5c94c');
  } else if (propFrame === 1) {
    pxRect(c, yx, yy + 3, 1, 5, '#f5c94c');
    pxRect(c, yx + 1, yy + 5, 1, 1, '#fff2b2');
  } else {
    pxRect(c, yx, yy + 4, 1, 3, '#d9a838');
    pxRect(c, yx, yy + 2, 1, 1, '#fff2b2');
    pxRect(c, yx, yy + 8, 1, 1, '#fff2b2');
  }

  // Streamlined golden zeppelin hull (36x11 envelope with crisp 1px #14161f outline)
  pxRect(c, yx + 9, yy, 22, 1, PAL.ink);
  pxRect(c, yx + 6, yy + 1, 28, 1, PAL.ink);
  pxRect(c, yx + 4, yy + 2, 32, 1, PAL.ink);
  pxRect(c, yx + 3, yy + 3, 35, 5, PAL.ink);
  pxRect(c, yx + 4, yy + 8, 32, 1, PAL.ink);
  pxRect(c, yx + 6, yy + 9, 28, 1, PAL.ink);
  pxRect(c, yx + 9, yy + 10, 22, 1, PAL.ink);
  // Pointed nose cone finial
  pxRect(c, yx + 38, yy + 5, 2, 1, PAL.ink);
  pxRect(c, yx + 38, yy + 5, 1, 1, '#fff2b2');

  // Layered gold hull shading (specular crest -> mid-gold -> crimson stripe -> bronze belly)
  pxRect(c, yx + 9, yy + 1, 22, 1, '#fff2b2');
  pxRect(c, yx + 6, yy + 2, 28, 1, '#ffe89a');
  pxRect(c, yx + 5, yy + 3, 31, 2, '#f5c94c');
  pxRect(c, yx + 4, yy + 5, 33, 1, '#b82236'); // royal crimson racing stripe
  pxRect(c, yx + 5, yy + 6, 31, 1, '#d9a838');
  pxRect(c, yx + 6, yy + 7, 28, 1, '#b87f16');
  pxRect(c, yx + 9, yy + 8, 22, 1, '#8a5b0c');
  pxRect(c, yx + 12, yy + 9, 16, 1, '#754b09');
  // Subtle hull rib/panel seams
  [12, 19, 26, 32].forEach(function (sxOff) {
    pxRect(c, yx + sxOff, yy + 2, 1, 3, '#d9a838');
    pxRect(c, yx + sxOff, yy + 6, 1, 2, '#8a5b0c');
  });
  // Crisp upper-left highlight sparkle
  pxRect(c, yx + 13, yy + 1, 6, 1, '#ffffff');

  // Suspension struts & ornate hanging luxury gondola / deck underneath
  pxRect(c, yx + 13, yy + 10, 1, 3, PAL.ink);
  pxRect(c, yx + 21, yy + 10, 1, 3, PAL.ink);
  pxRect(c, yx + 29, yy + 10, 1, 3, PAL.ink);
  // Gondola body & deck railing
  pxRect(c, yx + 11, yy + 12, 21, 6, PAL.ink);
  pxRect(c, yx + 12, yy + 12, 19, 1, '#d9a838'); // miniature gold deck railing
  for (var railX = yx + 13; railX <= yx + 29; railX += 4) {
    pxRect(c, railX, yy + 12, 1, 1, '#fff2b2');
  }
  pxRect(c, yx + 12, yy + 13, 19, 4, '#2a2238'); // dark cabin wall
  pxRect(c, yx + 12, yy + 16, 19, 1, '#b87f16'); // gilded gondola keel
  pxRect(c, yx + 14, yy + 17, 15, 1, PAL.ink);
  // Glowing warm cabin porthole windows
  [14, 18, 22, 26].forEach(function (wxOff, wi) {
    var winCol = (wi === 3) ? '#7dd3fc' : '#ffe89a';
    pxRect(c, yx + wxOff, yy + 14, 2, 2, winCol);
    pxRect(c, yx + wxOff, yy + 14, 1, 1, '#ffffff');
  });
  // Tiny dangling golden anchor charm off the bow
  var ancSway = paused ? 0 : (Math.sin(yTime * 2.2) > 0.3 ? 1 : 0);
  pxRect(c, yx + 30, yy + 17, 1, 3, '#d9a838');
  pxRect(c, yx + 29 + ancSway, yy + 20, 3, 1, '#f5c94c');
  pxRect(c, yx + 30 + ancSway, yy + 19, 1, 2, '#fff2b2');
}

function drawGoldenConfettiWeather(c, bufW, t, paused) {
  // 36 crisp fluttering confetti pieces (2x1 slivers, 2x2 tumbling squares, 3x1 ribbons)
  // in twilight-harmonized celebratory colors with flip-backside shading and horizon fade.
  var frontCols = ['#f5c94c', '#fff2b2', '#f4a3b5', '#7dd3fc', '#c4b5fd'];
  var backCols  = ['#b87f16', '#d9a838', '#b55d75', '#3b82b6', '#7c6bb8'];
  var cfTime = paused ? 0 : t;
  var maxY = UPPER_GRASS_Y - 2; // Fade cleanly before grass/road/enemies
  c.save();
  for (var cfi = 0; cfi < 36; cfi++) {
    var seedA = (cfi * 73 + 19) % 101;
    var seedB = (cfi * 41 + 11) % 89;
    var fallSpeed = 7.5 + (cfi % 5) * 2.1;
    var driftSpeed = 3.5 + (cfi % 4) * 1.6;
    var swayFreq = 1.8 + (cfi % 3) * 0.65;
    var swayAmp = 4 + (cfi % 3) * 2.2;
    var cfx = Math.round((((seedA / 101) * bufW + cfTime * driftSpeed + Math.sin(cfTime * swayFreq + cfi * 1.7) * swayAmp) % bufW + bufW) % bufW);
    var cfy = Math.round((((seedB / 89) * maxY + cfTime * fallSpeed) % maxY + maxY) % maxY);
    if (cfx < 1 || cfx >= bufW - 3 || cfy < 2) continue;

    // Clean fade-out near the horizon grass so confetti never competes with towers/enemies
    var edgeFade = cfy > maxY - 20 ? Math.max(0.08, (maxY - cfy) / 20) : 1;
    var flipVal = Math.sin(cfTime * (3.6 + (cfi % 4) * 0.7) + cfi * 2.1);
    var isBack = flipVal < 0;
    var glint = !paused && Math.abs(flipVal) > 0.96 && ((Math.floor(cfTime * 12) + cfi) % 5 === 0);
    var colIdx = cfi % frontCols.length;
    c.globalAlpha = (glint ? 0.98 : (0.72 + Math.abs(flipVal) * 0.22)) * edgeFade;
    c.fillStyle = glint ? '#ffffff' : (isBack ? backCols[colIdx] : frontCols[colIdx]);

    var shapeKind = cfi % 5;
    if (shapeKind === 0) {
      // 3x1 tiny celebration ribbon (twists to 2x1 on flip edge)
      var rw = Math.abs(flipVal) < 0.32 ? 2 : 3;
      c.fillRect(cfx, cfy, rw, 1);
      if (!isBack && rw === 3) {
        c.fillStyle = '#fff2b2';
        c.fillRect(cfx + 1, cfy, 1, 1);
      }
    } else if (shapeKind === 1 || shapeKind === 3) {
      // 2x2 tumbling square (narrows to 1x2 on edge-on flip)
      var sqW = Math.abs(flipVal) < 0.38 ? 1 : 2;
      c.fillRect(cfx, cfy, sqW, 2);
      if (glint) {
        c.fillStyle = '#fff2b2';
        c.fillRect(cfx - 1, cfy, 1, 1);
        c.fillRect(cfx + sqW, cfy, 1, 1);
      }
    } else {
      // 2x1 spinning confetti sliver
      if (Math.abs(flipVal) < 0.35) {
        c.fillRect(cfx, cfy, 1, 2);
      } else {
        c.fillRect(cfx, cfy, 2, 1);
      }
    }
  }
  c.restore();
}

function drawAtmosphere(c) {
  var t = anim.time;
  var GY = BUF_GY;
  var bufW = c.canvas ? c.canvas.width : BUF_W;

  // Smooth, cohesive twilight sky gradient using fine stepped bands (no harsh stripes)
  for (var bi = 0; bi < SKY_BANDS.length; bi++) {
    var bd = SKY_BANDS[bi];
    pxRect(c, 0, bd.y, bufW, bd.h, bd.color);
    // Subtle pixel-art dither transition row between adjacent bands
    if (bi < SKY_BANDS.length - 1) {
      var nextColor = SKY_BANDS[bi + 1].color;
      var dy = bd.y + bd.h - 1;
      c.fillStyle = nextColor;
      for (var dx = (bi % 2) * 2; dx < bufW; dx += 4) {
        c.fillRect(dx, dy, 1, 1);
      }
    }
  }

  // Faint diagonal dusty-blue / lavender Milky Way pixel wisp (tiled seamlessly across wide viewports)
  c.save();
  for (var nTile = 0; nTile < bufW; nTile += BUF_W) {
    for (var ni = 0; ni < NEBULA_WISPS.length; ni++) {
      var nw = NEBULA_WISPS[ni];
      var nwx = nw.x + nTile;
      if (nwx >= bufW) continue;
      c.fillStyle = nw.cool ? '#9fb3d9' : '#c8a6d6';
      c.globalAlpha = nw.a;
      c.fillRect(nwx, nw.y, nw.w, 1);
    }
  }
  c.restore();

  // P10+: Subtle twilight sky aurora band shimmer
  if (hasPrestigePerk(10)) {
    c.save();
    var auroraCols = ['#38bdf8', '#34d399', '#c084fc'];
    for (var ax = 0; ax < bufW; ax += 4) {
      var wave1 = Math.round(Math.sin(ax * 0.032 + t * 0.85) * 6 + Math.cos(ax * 0.015 - t * 0.45) * 3);
      var ay = 20 + wave1;
      var colIdx = Math.floor((ax * 0.02 + t * 0.6) % auroraCols.length);
      if (colIdx < 0) colIdx += auroraCols.length;
      c.fillStyle = auroraCols[colIdx];
      c.globalAlpha = 0.11 + 0.05 * Math.sin(ax * 0.05 + t * 1.4);
      c.fillRect(ax, ay, 4, 5);
      c.fillStyle = auroraCols[(colIdx + 1) % auroraCols.length];
      c.globalAlpha = 0.08 + 0.04 * Math.cos(ax * 0.04 - t * 1.1);
      c.fillRect(ax, ay + 5, 4, 4);
      c.fillStyle = '#fef08a';
      c.globalAlpha = 0.06;
      c.fillRect(ax, ay - 1, 2, 1);
    }
    c.restore();
  }

  // P4+: Gentle falling golden confetti / breadcrumb flecks across the twilight sky
  if (hasPrestigePerk(4) && prestigeFx.goldRain.length > 0) {
    c.save();
    var goldCols = ['#fde047', '#f5c94c', '#fef3c7'];
    for (var gri = 0; gri < prestigeFx.goldRain.length; gri++) {
      var gf = prestigeFx.goldRain[gri];
      var gx = Math.round(gf.x);
      var gy = Math.round(gf.y);
      if (gx < 0 || gx >= bufW || gy < 0 || gy >= GY - 1) continue;
      c.globalAlpha = 0.55 + 0.35 * Math.abs(Math.sin(gf.phase));
      c.fillStyle = goldCols[gf.tone % goldCols.length];
      c.fillRect(gx, gy, gf.tone === 0 ? 2 : 1, 1);
    }
    c.restore();
  }

  // Sparse calm stars: crisp 1px dots + twinkling 4-point sparkle stars (tiled seamlessly across wide viewports)
  for (var starTile = 0; starTile < bufW; starTile += BUF_W) {
    for (var si = 0; si < STARS.length; si++) {
      var st = STARS[si];
      var stx = st.x + starTile;
      if (stx >= bufW) continue;
      var tw = Math.sin(t * 1.35 + st.phase + starTile * 0.01);
      if (tw < -0.55) continue;
      if (st.sparkle) {
        drawSparkleStar(c, stx, st.y, tw, PAL.moonHi, PAL.starDim);
      } else {
        c.save();
        c.fillStyle = tw > 0.45 ? PAL.moonHi : PAL.starDim;
        c.globalAlpha = Math.max(0.28, Math.min(0.95, 0.55 + tw * 0.4));
        c.fillRect(stx, st.y, 1, 1);
        c.restore();
      }
    }
  }

  var atmPaused = isAmbiancePaused();

  // Treasury: Gilded Constellation — breathtaking 10Tg goose-in-profile & crown constellation
  // drawn across the left/center-left sky strictly behind clouds, yacht, disco-moon, and HUD.
  if (isTreasuryActive('solid-gold-sky')) {
    drawGildedConstellation(c, t, atmPaused);
  }

  // Shaded 26x28 crescent moon (or Treasury: Disco Ball Moon off-center in upper-right sky)
  var moonWobX = easterFx.moonWobbleTimer > 0 ? Math.round(Math.sin(easterFx.moonWobbleTimer * 44) * 2) : 0;
  var moonWobY = easterFx.moonWobbleTimer > 0 ? Math.round(Math.cos(easterFx.moonWobbleTimer * 36) * 1) : 0;
  var moonPos = getMoonBufPos(bufW);
  var moonX = moonPos.x + moonWobX;
  var moonY = moonPos.y + moonWobY;
  var dcx = moonPos.cx + moonWobX;
  var dcy = moonPos.cy + moonWobY;

  if (moonPos.isDisco) {
    // Subtle rotating pixel-dithered light shafts drawn strictly behind clouds & HUD (zero square halo boxes!)
    drawDiscoMoonBeams(c, dcx, dcy, bufW, t, atmPaused);
  } else {
    drawMoonHalo(c, moonX, moonY, 26, 28);
    drawSprite(c, MOON_SPRITE, { h: PAL.moonHi, m: PAL.moonMid, s: PAL.moonSh }, moonX, moonY, false);
  }

  // Soft, whimsical layered clouds drifting slowly behind the hills
  drawTwilightClouds(c);

  // Treasury: Sky Yacht Parked Overhead — luxurious golden royal zeppelin/yacht gliding cleanly in the sky
  if (isTreasuryActive('floating-yacht')) {
    drawFloatingYacht(c, bufW, t, atmPaused);
  }

  // Treasury: Disco Ball Moon rendered cleanly above distant clouds with rigging cable to y=0
  if (moonPos.isDisco) {
    drawDiscoMoon(c, dcx, dcy, bufW, t, atmPaused);
  }
  if (easterFx.moonWobbleTimer > 0) {
    pxRect(c, moonX + 6, moonY + 4, 2, 2, PAL.white);
    pxRect(c, moonX + 5, moonY + 5, 4, 1, '#fef08a');
  }
  if (easterFx.moonWinkTimer > 0) {
    // Playful pixel wink & smirk on the moon / disco ball
    pxRect(c, moonX + 7, moonY + 11, 3, 1, PAL.ink);
    pxRect(c, moonX + 6, moonY + 15, 4, 1, PAL.ink);
    pxRect(c, moonX + 10, moonY + 14, 1, 1, PAL.ink);
  }

  // Treasury: Golden Confetti Weather — fluttering pixel ribbons, squares & slivers across the twilight sky
  if (isTreasuryActive('golden-rain')) {
    drawGoldenConfettiWeather(c, bufW, t, atmPaused);
  }

  // 3 gentle rolling misty hill silhouettes (no castles, no floating islands)
  var farHillFn = function (x) {
    return getHillY(x, 100, 11, 0.022, 0.4, 5, 0.048, 1.8);
  };
  var midHillFn = function (x) {
    return getHillY(x, 118, 8, 0.026, 2.2, 4, 0.056, 0.7);
  };
  var nearHillFn = function (x) {
    return getHillY(x, 134, 5, 0.030, 1.1, 2, 0.064, 2.9);
  };

  drawRollingHill(c, farHillFn, PAL.mtnFar, '#cfc2df');
  drawRollingHill(c, midHillFn, PAL.mtnMid, '#9a92ba');
  drawRollingHill(c, nearHillFn, PAL.mtnNear, '#696891');

  // Very sparse distant pine-tree silhouette clusters along lowest hill crests (tiled across wide viewports)
  for (var pineTile = 0; pineTile < bufW; pineTile += BUF_W) {
    for (var pi = 0; pi < DISTANT_PINES.length; pi++) {
      var clp = DISTANT_PINES[pi];
      for (var ti = 0; ti < clp.count; ti++) {
        var tx = clp.x + pineTile + ti * clp.spread;
        if (tx >= bufW) continue;
        var ty = nearHillFn(tx);
        var th = clp.h + (ti % 2 === 1 ? 1 : -1);
        drawDistantPine(c, tx, ty + 1, th, PAL.mtnNear);
      }
    }
  }

  // ---- Band 1: Upper Grass Bank (UPPER_GRASS_Y .. ROAD_TOP_Y - 1) ----
  pxRect(c, 0, UPPER_GRASS_Y, bufW, ROAD_TOP_Y - UPPER_GRASS_Y, '#2c3b2e');
  pxRect(c, 0, UPPER_GRASS_Y, bufW, 2, '#384a39');
  pxRect(c, 0, UPPER_GRASS_Y + 2, bufW, 2, '#324333');
  pxRect(c, 0, ROAD_TOP_Y - 1, bufW, 1, '#223025');

  // ---- Band 2: Central Mild 3/4 Dirt/Cobble Woodland Road (ROAD_TOP_Y .. ROAD_BOT_Y) ----
  pxRect(c, 0, ROAD_TOP_Y, bufW, 1, '#2f2219');
  pxRect(c, 0, ROAD_TOP_Y + 1, bufW, 1, '#3b2c20');
  pxRect(c, 0, ROAD_TOP_Y + 2, bufW, ROAD_BOT_Y - ROAD_TOP_Y - 3, PAL.dirt0);
  // Subtle lighter worn center wheel/foot track
  pxRect(c, 0, GY - 3, bufW, 7, '#5a4331');
  pxRect(c, 0, GY - 1, bufW, 2, '#644c38');
  // Subtle stepped cobblestone / pebble texture tiled seamlessly across wide viewports
  for (var rTile = 0; rTile < bufW; rTile += BUF_W) {
    ROAD_STONES.forEach(function (rs, ri) {
      var rsx = rs.x + rTile;
      if (rsx >= bufW) return;
      pxRect(c, rsx, rs.y, rs.w, 1, ri % 2 === 0 ? '#68503c' : '#3d2e22');
      if (ri % 3 === 0) {
        pxRect(c, rsx + 1, rs.y + 1, Math.max(1, rs.w - 2), 1, '#2f2219');
      }
    });
  }
  pxRect(c, 0, ROAD_BOT_Y - 1, bufW, 1, '#3b2c20');
  pxRect(c, 0, ROAD_BOT_Y, bufW, 1, '#2f2219');

  // Treasury: Red Carpet Road — rich twilight-harmonized royal velvet crimson runner with woven diamond motif,
  // double-stitched gold borders, hanging bottom tassels, entrance flap & brass carpet-rod pins.
  if (isTreasuryActive('velvet-carpet')) {
    var rcStart = 66;
    var rcTop = ROAD_TOP_Y + 4; // 160
    var rcH = 14;               // 160..173 cleanly centered inside road 156..178
    var rcW = Math.max(8, bufW - rcStart);

    // Curled/tapered crimson-and-gold entrance flap flush to the Keep gatehouse step
    pxRect(c, rcStart - 4, rcTop + 1, 5, rcH - 2, PAL.ink);
    pxRect(c, rcStart - 3, rcTop + 2, 4, rcH - 4, '#8f1829');
    pxRect(c, rcStart - 2, rcTop + 3, 3, rcH - 6, '#b82236');
    pxRect(c, rcStart - 3, rcTop + 2, 3, 1, '#d9a838');
    pxRect(c, rcStart - 3, rcTop + rcH - 3, 3, 1, '#d9a838');

    // 1px #14161f outer framing so carpet sits plushly inside the dirt lane
    pxRect(c, rcStart, rcTop - 1, rcW, 1, PAL.ink);
    pxRect(c, rcStart, rcTop + rcH, rcW, 1, PAL.ink);

    // Rich royal velvet crimson pile (deep shaded bottom, mid pile, subtle center sheen)
    pxRect(c, rcStart, rcTop + 1, rcW, rcH - 2, '#b82236');
    pxRect(c, rcStart, rcTop + 1, rcW, 2, '#9e1b2d');
    pxRect(c, rcStart, rcTop + rcH - 3, rcW, 2, '#8f1829');
    pxRect(c, rcStart, rcTop + 6, rcW, 2, '#cf3345');

    // Subtle repeating pixel woven diamond / runner motif along the velvet pile
    for (var dxw = rcStart + 6; dxw < bufW - 4; dxw += 10) {
      pxRect(c, dxw + 2, rcTop + 4, 2, 1, '#9e1b2d');
      pxRect(c, dxw + 1, rcTop + 5, 1, 1, '#9e1b2d');
      pxRect(c, dxw + 4, rcTop + 5, 1, 1, '#9e1b2d');
      pxRect(c, dxw,     rcTop + 6, 1, 2, '#9e1b2d');
      pxRect(c, dxw + 5, rcTop + 6, 1, 2, '#9e1b2d');
      pxRect(c, dxw + 1, rcTop + 8, 1, 1, '#9e1b2d');
      pxRect(c, dxw + 4, rcTop + 8, 1, 1, '#9e1b2d');
      pxRect(c, dxw + 2, rcTop + 9, 2, 1, '#9e1b2d');
      // Tiny muted gold weave thread knot inside each diamond
      pxRect(c, dxw + 2, rcTop + 6, 2, 1, '#d9a838');
      pxRect(c, dxw + 2, rcTop + 7, 1, 1, '#cf3345');
    }

    // Crisp double-stitched gold border trim along top and bottom edges
    pxRect(c, rcStart, rcTop, rcW, 1, '#d9a838');
    pxRect(c, rcStart, rcTop + rcH - 1, rcW, 1, '#d9a838');
    for (var stx = rcStart + 1; stx < bufW; stx += 4) {
      pxRect(c, stx, rcTop, 2, 1, '#f5c94c');
      pxRect(c, stx, rcTop + rcH - 1, 2, 1, '#f5c94c');
      // Inner gold stitch dashed line
      pxRect(c, stx + 1, rcTop + 2, 2, 1, '#d9a838');
      pxRect(c, stx + 1, rcTop + rcH - 3, 2, 1, '#d9a838');
    }

    // Visible hanging gold tassels evenly spaced along the bottom hem (+ subtle top edge pins)
    for (var tsx = rcStart + 5; tsx < bufW - 2; tsx += 10) {
      // Bottom hanging fringe tassel (2px drop with dark ink shadow)
      pxRect(c, tsx - 1, rcTop + rcH + 1, 4, 2, PAL.ink);
      pxRect(c, tsx, rcTop + rcH + 1, 2, 1, '#f5c94c');
      pxRect(c, tsx, rcTop + rcH + 2, 2, 1, '#d9a838');
      pxRect(c, tsx, rcTop + rcH - 1, 2, 1, '#fff2b2');
      // Crisp top-hem gold stitch bead
      pxRect(c, tsx, rcTop - 2, 2, 1, '#d9a838');
      pxRect(c, tsx, rcTop, 2, 1, '#fff2b2');
    }

    // Subtle brass carpet-rod pins anchoring the carpet near the left Keep entrance
    [rcStart + 2, rcStart + 14].forEach(function (rodX) {
      pxRect(c, rodX - 1, rcTop - 2, 3, 2, PAL.ink);
      pxRect(c, rodX, rcTop - 1, 1, 1, '#fff2b2');
      pxRect(c, rodX, rcTop, 1, rcH, '#d9a838');
      pxRect(c, rodX, rcTop + 2, 1, 3, '#fff2b2');
      pxRect(c, rodX - 1, rcTop + rcH, 3, 2, PAL.ink);
      pxRect(c, rodX, rcTop + rcH + 1, 1, 1, '#f5c94c');
    });
  }

  // ---- Band 3: Lower Grass Bank & Twilight Grass Skirt (LOWER_GRASS_Y .. BUF_H) ----
  pxRect(c, 0, LOWER_GRASS_Y, bufW, EARTH_START_Y - LOWER_GRASS_Y, '#2c3b2e');
  pxRect(c, 0, LOWER_GRASS_Y, bufW, 2, '#384a39');
  pxRect(c, 0, LOWER_GRASS_Y + 2, bufW, 2, '#324333');
  pxRect(c, 0, EARTH_START_Y - 2, bufW, 2, '#26382f');

  // Grass tufts, tiny pebbles & wildflowers along both banks (tiled seamlessly)
  for (var gTile = 0; gTile < bufW; gTile += BUF_W) {
    GRASS_TICKS.forEach(function (gx, gi) {
      var gtx = gx + gTile;
      if (gtx < bufW) {
        // Upper bank tufts & tiny pebbles
        pxRect(c, gtx, UPPER_GRASS_Y - 1, 1, 1, gi % 3 === 0 ? '#44634c' : '#384a39');
        if (gi % 2 === 0) {
          pxRect(c, gtx + 3, UPPER_GRASS_Y + 4 + (gi % 3), 2, 1, gi % 4 === 0 ? '#4b5a52' : '#3d513e');
        }
        // Lower bank tufts & tiny pebbles
        pxRect(c, gtx + 2, LOWER_GRASS_Y + 1 + (gi % 3), 1, 1, gi % 3 === 0 ? '#44634c' : '#384a39');
        if (gi % 2 === 1) {
          pxRect(c, gtx, LOWER_GRASS_Y + 6 + (gi % 2), 2, 1, '#4b5a52');
        }
      }
    });
    ROAD_WILDFLOWERS.forEach(function (wf) {
      var wfx = wf.x + gTile;
      if (wfx >= bufW) return;
      var wfy = (wf.bank === 'top' ? UPPER_GRASS_Y : LOWER_GRASS_Y) + wf.dy;
      pxRect(c, wfx, wfy + 1, 1, 1, '#223025');
      pxRect(c, wfx, wfy, 1, 1, wf.col);
    });
  }

  // Seamless deeper twilight green grass skirt below the lower grass bank (for bottom badges)
  pxRect(c, 0, EARTH_START_Y, bufW, 10, '#26382f');
  pxRect(c, 0, EARTH_START_Y + 10, bufW, 10, '#1e2d26');
  pxRect(c, 0, EARTH_START_Y + 20, bufW, Math.max(1, BUF_H - (EARTH_START_Y + 20)), '#18241f');

  // Sparse low-noise twilight grass tufts across the lower skirt
  for (var sTile = 0; sTile < bufW; sTile += BUF_W) {
    GROUND_SPECKS.forEach(function (sp) {
      var spx = sp.x + sTile;
      if (spx < bufW && sp.y < BUF_H) {
        pxRect(c, spx, sp.y, sp.w, 1, sp.y < EARTH_START_Y + 10 ? '#31493a' : '#24362c');
      }
    });
  }
}

// ---- Strictly Symmetrical Pixel King (24x28 bounds) ----
// Every row is exactly 24 characters and strictly left-right mirrored.
var KING_BASE_ROWS = [
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '.......oooooooooo.......',
  '......osssssssssso......',
  '......osssssssssso......',
  '......ossessssesso......',
  '......osssssssssso......',
  '......osssmmmmssso......',
  '.......oooooooooo.......',
  '.....ooTTTTTTTTTToo.....',
  '....oTTTTTTTTTTTTTTo....',
  '....oTToTTTTTTTToTTo....',
  '....oTT.TTTTTTTT.TTo....',
  '....oss.TTTTTTTT.sso....',
  '.....oo.TTTTTTTT.oo.....',
  '........oTTTTTTo........',
  '........oTTTTTTo........',
  '........oBBooBBo........',
  '........ooo..ooo........'
];

// Goose King headwear anchored to assets/king/base.png (24x28, right-facing: crown y:0..1, eye x:15..16 y:2..3)
// Each entry defines crownY (where Prestige crowns / second-crown anchor relative to cy) and topOverhang (px above y=0).
var KING_HEAD_SPRITES = {
  'chef-toque': {
    ox: 10, oy: -8, crownY: -7, topOverhang: 8,
    rows: [
      '..oo.oo.oo..',
      '.oHhoHhoHho.',
      'oHWWsWWsWWWo',
      'oWWWsWWsWWSo',
      '.oWWsWWsWSo.',
      '..oWWWWSSo..',
      '..oSSSSSSo..',
      '..oWWWWSSo..',
      '..oooooooo..'
    ],
    pal: { o: PAL.ink, H: '#ffffff', h: '#f8fafc', W: '#f1f5f9', s: '#cbd5e1', S: '#94a3b8' }
  },
  'deerstalker': {
    ox: 9, oy: -5, crownY: -4, topOverhang: 5,
    rows: [
      '.....oooo.....',
      '...ooBTTBoo...',
      '..oTtdTTdtTo..',
      '.oTdTtBTtTdTo.',
      'ooBTttTTttTBoo',
      'oBBooooooooBBo',
      '.oo........oo.'
    ],
    pal: { o: PAL.ink, T: '#8c6642', t: '#b68d5c', d: '#6b472b', B: '#4e331e' }
  },
  'aviator-cap': {
    ox: 10, oy: -4, crownY: -4, topOverhang: 4,
    rows: [
      '...oooooo...',
      '..oLLllLLo..',
      '.oLggogggoo.',
      '.oLgWCggWCo.',
      'oLLgCcgCCcgo',
      'oLdgoooogoo.',
      'oLdo........',
      'oLdo........',
      'oLdo........',
      '.oBo........',
      '..oo........'
    ],
    pal: { o: PAL.ink, L: '#7c4a26', l: '#a46a3e', d: '#4e2d18', g: '#f5c94c', B: '#b87f16', W: '#ffffff', C: '#bae6fd', c: '#38bdf8' }
  },
  'tiny-crown': {
    ox: 10, oy: -6, crownY: -5, topOverhang: 6,
    rows: [
      '.o...o...o.',
      'oPo.oPo.oPo',
      'oGoooGoooGo',
      'oGgGGgGGgGo',
      'oGRGGEGGSGo',
      'oDDDDDDDDDo',
      '.ooooooooo.'
    ],
    pal: { o: PAL.ink, P: '#ffffff', g: '#fff2b2', G: '#f5c94c', D: '#b87f16', R: '#ef4444', E: '#10b981', S: '#3b82f6' }
  },
  'traffic-cone': {
    ox: 9, oy: -9, crownY: -8, topOverhang: 9,
    rows: [
      '....ooo......',
      '...oOho......',
      '...oOOdo.....',
      '..oOhOOdo....',
      '..oHWWWSdo...',
      '.oHWWWWSSo...',
      '.oOhOOOOddo..',
      '.oOOOOOOddoo.',
      'ooOOOOOOOOdoo',
      'oOddddddddddo',
      '.ooooooooooo.'
    ],
    pal: { o: PAL.ink, h: '#fb923c', O: '#f97316', d: '#c2410c', H: '#ffffff', W: '#f8fafc', S: '#cbd5e1' }
  },
  'foil-hat': {
    ox: 10, oy: -10, crownY: -7, topOverhang: 10,
    rows: [
      '......oo....',
      '.....oHo....',
      '....oo......',
      '.....oo.....',
      '....oHSo....',
      '...oSHsSo...',
      '..oHsSSdso..',
      '.oHSShSsSdo.',
      'oSHssHSsSddo',
      'oSSHSdSSHSSo',
      '.oooooooooo.'
    ],
    pal: { o: PAL.ink, H: '#ffffff', S: '#cbd5e1', s: '#94a3b8', d: '#64748b' }
  },
  'nest-hat': {
    ox: 9, oy: -6, crownY: -5, topOverhang: 6,
    rows: [
      '....oo..oo.oo.',
      '...oECooEBoGgo',
      '.o.oCCooCCooGo',
      'oToTTtbbTtTTto',
      '.oTbtTttbTbtTo',
      '..oTbbTTbbTbo.',
      '...ooooooooo..'
    ],
    pal: { o: PAL.ink, T: '#7b5b3e', t: '#a67f5a', b: '#4e3929', C: '#7dd3fc', E: '#e0f2fe', B: '#38bdf8', G: '#22c55e', g: '#4ade80' }
  },
  'aquarium-bowl': {
    ox: 9, oy: -7, crownY: -7, topOverhang: 7,
    rows: [
      '...ooooooo...',
      '.ooCCHHCCCoo.',
      'oCHWWcccccCCo',
      'oCWHc.....cCo',
      'oCW.......cCo',
      'oCc.......cCo',
      '.oCcccccccCo.',
      '.ooGGGGGGGoo.',
      '..ooooooooo..'
    ],
    pal: { o: PAL.ink, C: '#67e8f9', c: '#38bdf8', W: '#e0f2fe', H: '#ffffff', G: '#475569' }
  },
  'burning-chandelier': {
    ox: 7, oy: -9, crownY: -9, topOverhang: 10,
    rows: [
      '........o........',
      '..o....oYo....o..',
      '.oYo...oFo...oYo.',
      '.oFo...oWo...oFo.',
      '.oWo...oSo...oWo.',
      'oGGGo.oGGGo.oGGGo',
      '.oGGooGGgGGooGGo.',
      '.oCo.oGDgDGo.oCo.',
      '..o...oDDDo...o..',
      '......ooooo......'
    ],
    pal: { o: PAL.ink, H: '#fff2b2', Y: '#fde047', F: '#f97316', W: '#f8fafc', S: '#cbd5e1', g: '#fff2b2', G: '#f5c94c', D: '#a86f14', C: '#bae6fd' }
  },
  'black-hole-halo': {
    ox: 8, oy: -11, crownY: -10, topOverhang: 11,
    rows: [
      '....ooooooo....',
      '...oPPpPpPPo...',
      '..oPppVVVppPo..',
      '.oApVVVVVVVpAo.',
      'oAApVVVVVVVpAAo',
      'oPPpVVVVVVVpPPo',
      '.oPpVVVVVVVpPo.',
      '..oPppVVVppPo..',
      '...oPPpApPPo...',
      '....ooooooo....'
    ],
    pal: { o: PAL.ink, V: '#05060b', p: '#7c3aed', P: '#c084fc', A: '#f5c94c' }
  }
};

function getHeadwearTopOverhang(headId) {
  var sp = headId && KING_HEAD_SPRITES[headId];
  return sp ? (sp.topOverhang || Math.max(0, -sp.oy)) : 0;
}

// Goose King neck & outfit overlays anchored to neck (x:13..16 y:7..10) & chest/back (x:1..19 y:11..21)
// Optional backRows/backOx/backOy render behind base.png for authentic cape/tail/booster/floatie wrap.
var KING_OUTFIT_SPRITES = {
  'knit-scarf': {
    backOx: 6, backOy: 7,
    backRows: [
      '....oooo',
      '..ooRrWo',
      '.oRrWrRo',
      'oWRrWoo.',
      'oRrWo...',
      'oWoo....',
      '.o......'
    ],
    ox: 11, oy: 7,
    rows: [
      '.ooooooo.',
      'oRWrWRWro',
      'oDrWDWrDo',
      '.oRWrWRo.',
      '.ooWrooo.',
      '..oRDo...',
      '..oWo....',
      '..ooo....'
    ],
    pal: { o: PAL.ink, R: '#df3b4f', r: '#b82236', D: '#881327', W: '#f4e7d3' }
  },
  'sailor-collar': {
    ox: 7, oy: 8,
    rows: [
      '.....oooooo..',
      '..oooBBBBBBoo',
      '.oBWWBBBBBBBo',
      'oBWBBWBBBRRRo',
      'oBWWBWBBBrRro',
      '.obbbboooRro.',
      '..oooo..orRo.',
      '........oooo.'
    ],
    pal: { o: PAL.ink, B: '#1e3a8a', b: '#172554', W: '#f8fafc', R: '#ef4444', r: '#b91c1c' }
  },
  'red-bowtie': {
    ox: 12, oy: 8,
    rows: [
      '.oo.oo.oo.',
      'oRroHhoRro',
      'oRDorHoDRo',
      '.ooWoooWo.',
      '..oo...oo.'
    ],
    pal: { o: PAL.ink, H: '#ff6b78', h: '#ff8fa3', R: '#df3b4f', r: '#b82236', D: '#881327', W: '#f8fafc' }
  },
  'crimson-mantle': {
    backOx: -4, backOy: 10,
    backRows: [
      '...........ooooooo',
      '........oooRRRrrRo',
      '.....oooRRRrrrrRRo',
      '...ooRRrRRRRRRDdro',
      '..oRrRRRRRRRDDDdro',
      '.oRrRRRRRRDDDDddro',
      'oRrRRRRRRDDDDddro.',
      'oRRRRRRRDDDDddro..',
      'oRRDDDDDDDDddro...',
      '.oDDDDDDDDddro....',
      '..ooooooooooo.....'
    ],
    ox: 7, oy: 9,
    rows: [
      '....oooooooo.',
      '..ooWWoWWWGgo',
      '.oWWWWWooGDGo',
      'oWWoWWWWWGGGo',
      'oRrooooooooo.',
      'oRRro........',
      '.oRDo........',
      '..ooo........'
    ],
    pal: { o: PAL.ink, r: '#df3b4f', R: '#b82236', D: '#7d1424', d: '#5c0d19', W: '#f8fafc', g: '#fff2b2', G: '#f5c94c' }
  },
  'duck-floatie': {
    backOx: 0, backOy: 13,
    backRows: [
      '..ooooooooooo..',
      '.oHHYYYYYYYYYo.',
      'oHYYYYYYYYYYyo.',
      'oYYyyyyyyyyyyo.',
      '.oooooooooooo..'
    ],
    ox: 3, oy: 10,
    rows: [
      '.................oooo..',
      '................oHYYYo.',
      '................oYYoYo.',
      '................oYYYOoo',
      '.oooooooooooooooYYYOOOo',
      'oHHYYYYHHYYYYYYYYYYooo.',
      'oHYYYYYYYYYYYYYYYYYYYo.',
      'oYYYYyyyyyyyyyyyyYYYYo.',
      '.oYYyddddddddddddyYYo..',
      '..oooooooooooooooooo...'
    ],
    pal: { o: PAL.ink, H: '#fff2b2', Y: '#f5c94c', y: '#eab308', d: '#c98f1d', O: '#f97316' }
  },
  'tuxedo-bib': {
    ox: 10, oy: 8,
    rows: [
      '..oo..oo...',
      '.oBoWWoBo..',
      'oBBboobBBo.',
      'oBBbWWbBBo.',
      'oBRbWGbBBBo',
      'oBBbWsWWBBo',
      'oBBbWGbBBo.',
      '.oBBWWBBo..',
      '..oBWWBo...',
      '...oooo....'
    ],
    pal: { o: PAL.ink, B: '#1e293b', b: '#334155', W: '#f8fafc', s: '#cbd5e1', G: '#f5c94c', R: '#ef4444' }
  },
  'bubble-wrap': {
    ox: 5, oy: 10,
    rows: [
      '.....oooooooo...',
      '..oooSHbSHbSHoo.',
      '.oSHbBBsBBsBBbSo',
      'oSHbSHbSHbSHbBSo',
      'oBBsBBsBBsBBsBSo',
      'oSbSHbSHbSHbSHbo',
      'oSsBBsBBsBBsBBbo',
      '.oSHbSHbSHbSHbo.',
      '..oBBsBBsBBsBo..',
      '...oooooooooo...'
    ],
    pal: { o: PAL.ink, H: '#ffffff', S: '#dbeafe', B: '#93c5fd', b: '#60a5fa', s: '#3b5b7c' }
  },
  'cardboard-mech': {
    backOx: -3, backOy: 11,
    backRows: [
      '....ooooo',
      '..ooFrrBo',
      '.oOFrrBBo',
      '..ooBBBBo',
      '..ooFrrBo',
      '.oOFrrBBo',
      '..ooooooo'
    ],
    ox: 4, oy: 9,
    rows: [
      '....oooooooooo...',
      'ooooBTTBBBBTTBooo',
      'oBBBTTBBBBTTBBBBo',
      'oBbbBTTBBTTBoGobo',
      'oBbbBBTTTTBBoRboo',
      'oBooBBBTTBBBooooo',
      'oB.oBBTTBBTTBbbBo',
      'oBooBTTBBBBTTbbBo',
      'oBddTTBBBBBBTTddo',
      'oBddddddddddddddo',
      'ooooooooooooooooo'
    ],
    pal: { o: PAL.ink, B: '#9d6f45', b: '#c29568', d: '#6f4c2f', T: '#e2c499', R: '#ef4444', G: '#4ade80', r: '#dc2626', F: '#f97316', O: '#fde047' }
  },
  'hawaiian-shirt': {
    ox: 5, oy: 9,
    rows: [
      '......oo..oo....',
      '...oooTTooTToo..',
      '.ooTTTtTTtTTtTo.',
      'oTTPPtTTTTYYoTTo',
      'oTPWPPtTTTYWTtTo',
      'oTTPPtTTTTYYoTTo',
      'oTTTtTTPPtTTtTTo',
      '.oTYYtTPWPtToTo.',
      '..oYWddPPddTTdo.',
      '...ooooooooooo..'
    ],
    pal: { o: PAL.ink, T: '#0d9488', t: '#2dd4bf', d: '#0f766e', P: '#fb7185', Y: '#fde047', W: '#ffffff' }
  },
  'rgb-cape': {
    backOx: -4, backOy: 10,
    backRows: [
      '...........ooooooo',
      '........ooo111DDDo',
      '.....ooo111DDDDDDo',
      '...oo222DDdDDDDDDo',
      '..o22DDDDd3dDDDDDo',
      '.o33DDDDd3d3DDDDDo',
      'o33DDDDDdDDd3DDDDo',
      'o44DDDDDDDDdDDDDDo',
      'o44DDDDDDDDDDDDdo.',
      '.o1144332211DDdo..',
      '..oo2211443322o...',
      '....oooooooooo....'
    ],
    ox: 8, oy: 9,
    rows: [
      '...oooooooo.',
      '.ooDD1122DDo',
      'oDDdDDDD343o',
      'oD12DDDDDDDo',
      '.o23ooooooo.',
      '..oo........'
    ],
    pal: { o: PAL.ink, D: '#121526', d: '#1f2540', '1': '#5b9ef0', '2': '#b68df5', '3': '#5de4c7', '4': '#f5c94c' }
  }
};

// Goose King beak & face overlays anchored to eye (x:15..16 y:2..3), beak (x:17..21 y:3..5), neck (x:13..16 y:7..10)
var KING_FACE_SPRITES = {
  'bread-collar': {
    backOx: 9, backOy: -3,
    backRows: [
      '..oooooooooo..',
      '.oBBbbbbbbBBo.',
      'oBBCCCCCCCCBBo',
      'oBbCCCCCCCCbBo',
      'oBbCccccccCbBo',
      'oBbC......CbBo',
      'oBbC......CbBo',
      'oBbC......CbBo',
      'oBbC......CbBo',
      'oBbCCCCCCCCbBo',
      '.oBBBBBBBBBBo.'
    ],
    ox: 9, oy: 5,
    rows: [
      'oB..........Bo',
      'oBbCc....cCbBo',
      'oBbCCCCCCCCbBo',
      '.oBBBBBBBBBBo.',
      '..oooooooooo..'
    ],
    pal: { o: PAL.ink, B: '#925824', b: '#b97735', C: '#fff6df', c: '#f4e7c5' }
  },
  'pirate-eyepatch': {
    ox: 11, oy: 0,
    rows: [
      '..oo....',
      '...oooo.',
      '.ooSdoo.',
      'o..oddo.',
      '....oo..'
    ],
    pal: { o: PAL.ink, d: '#1e2436', S: '#64748b' }
  },
  'royal-monocle': {
    ox: 13, oy: 0,
    rows: [
      '..ooo..',
      '.oHGGo.',
      'oGW.CGo',
      'oGC..Go',
      '.oGDDo.',
      '.oGo...',
      'oGo....',
      'oDo....',
      '.oGo...',
      '.oDo...',
      '..o....'
    ],
    pal: { o: PAL.ink, H: '#fff2b2', G: '#f5c94c', D: '#b87f16', C: '#a5f3fc', W: '#ffffff' }
  },
  'groucho-stache': {
    ox: 14, oy: 0,
    rows: [
      '.oooo.....',
      'oSSSo.....',
      '..........',
      '..........',
      '..oooooo.o',
      'ooSSooSSoo',
      'oooooooooo',
      '.ooo..ooo.'
    ],
    pal: { o: PAL.ink, S: '#334155' }
  },
  'deal-with-it': {
    ox: 12, oy: 1,
    rows: [
      'ooooooooooo',
      'oWCooodWCoo',
      '.oCWoo.oCWo',
      '..ooo...oo.'
    ],
    pal: { o: PAL.ink, d: '#1e2436', W: '#ffffff', C: '#bae6fd' }
  },
  'clown-beak': {
    ox: 19, oy: 2,
    rows: [
      '.oooo.',
      'oHRRRo',
      'oPRRDo',
      'oRRDDo',
      'oRddDo',
      '.oooo.'
    ],
    pal: { o: PAL.ink, H: '#ffffff', P: '#fca5a5', R: '#ef4444', D: '#c81e3a', d: '#9f1239' }
  },
  'pacifier': {
    ox: 19, oy: 3,
    rows: [
      '.oooo...',
      'oHGGo...',
      'oGRGoooo',
      'oGDDooHo',
      '.oooo.Go',
      '...oGDo.',
      '....oo..'
    ],
    pal: { o: PAL.ink, H: '#fff2b2', G: '#f5c94c', D: '#b87f16', R: '#e11d48' }
  },
  'vr-headset': {
    ox: 11, oy: 0,
    rows: [
      '...oooooooo.',
      '..oTttTTTTTo',
      'oooTCBBBBBTo',
      'oooTCBddBBTo',
      '..oTTBBBBBTo',
      '..oTddoooddo',
      '...ooo...oo.'
    ],
    pal: { o: PAL.ink, t: '#d6b286', T: '#b58d5e', B: '#946b40', d: '#6f4c2f', C: '#38bdf8' }
  },
  'laser-shades': {
    ox: 12, oy: 1,
    rows: [
      '.ooooooooo.',
      'oVVVvvVVVVo',
      'oCCCMMMCCCo',
      '.oVVvvvvVo.',
      '..ooooooo..'
    ],
    pal: { o: PAL.ink, V: '#2e1065', v: '#4c1d95', C: '#67e8f9', M: '#f472b6' }
  }
};

// Goose King wing props positioned beside the chest/wing (x:16..29 y:7..21)
var KING_PROP_SPRITES = {
  'butter-knife': {
    ox: 17, oy: 8,
    rows: [
      '......oooo.',
      '.....oHWWSo',
      '....oHWWSSo',
      '...oHWWSSo.',
      '..oHWWSSo..',
      '..oWWSSo...',
      '..ooGGo....',
      '.oBBbo.....',
      'oBoBo......',
      'oBbo.......',
      '.oo........'
    ],
    pal: { o: PAL.ink, H: '#ffffff', W: '#e2e8f0', S: '#94a3b8', G: '#f5c94c', B: '#7b5b3e', b: '#523823' }
  },
  'chaos-bell': {
    ox: 17, oy: 9,
    rows: [
      '....ooo....',
      '....oBo....',
      '....obo....',
      '...ooGoo...',
      'm.oHHGGGo.m',
      '..oHGGGGDo.',
      '.oHGGGGGDo.',
      '.oGGGGGGDDo',
      'oHHGGGGGGDo',
      'oDDDDDDDDDo',
      '.oooPGPooo.',
      '....ooo....'
    ],
    pal: { o: PAL.ink, B: '#7b5b3e', b: '#4e331e', H: '#fff2b2', G: '#f5c94c', D: '#b87f16', P: '#fde047', m: '#ffe89a' }
  },
  'jeweled-scepter': {
    ox: 17, oy: 7,
    rows: [
      '.....o.....',
      '...ooHoo...',
      '....oGo....',
      '..ooHGHoo..',
      '.oHGRGGBGo.',
      '.oGGEGGDGo.',
      '..ooGGDoo..',
      '...oHGDo...',
      '....oGo....',
      '....oDo....',
      '....oGo....',
      '....oDo....',
      '...oHGDo...',
      '....ooo....'
    ],
    pal: { o: PAL.ink, H: '#fff2b2', G: '#f5c94c', D: '#b87f16', R: '#ef4444', B: '#3b82f6', E: '#10b981' }
  },
  'plunger-staff': {
    ox: 17, oy: 8,
    rows: [
      '.....oooo...',
      '....oPRRRo..',
      '...oHPRRRDo.',
      '..oPRRRRRRDo',
      '..oRRRRRRRDo',
      '..oDDDDDDDDo',
      '..oooooooooo',
      '.....oGdo...',
      '....ogGo....',
      '...oGdo.....',
      '..ogGo......',
      '.oGdo.......',
      '..oo........'
    ],
    pal: { o: PAL.ink, H: '#ffffff', P: '#fca5a5', R: '#dc2626', D: '#8f1829', g: '#fff2b2', G: '#f5c94c', d: '#b87f16' }
  },
  'tiny-coffee': {
    ox: 17, oy: 7,
    rows: [
      '......oooo.',
      '.....oSssoo',
      '.....oSo...',
      '..ooooSooo.',
      '.oHWWWSWWWo',
      'ooooooooooo',
      '.oIWIcIWIo.',
      '.oCcCCcCCo.',
      '.oCCmCCmCo.',
      '..oCmCCmo..',
      '..oEEmmEo..',
      '..oEEEEEo..',
      '...oEEEo...',
      '...ooooo...'
    ],
    pal: { o: PAL.ink, S: '#4ade80', s: '#16a34a', H: '#ffffff', W: '#f8fafc', I: '#bae6fd', c: '#e8d5b7', C: '#9c6638', m: '#784821', E: '#5c3518' }
  },
  'foam-finger': {
    ox: 17, oy: 7,
    rows: [
      '...ooo.....',
      '...oLBo....',
      '...oLBo....',
      '...oLBo....',
      '...oLBoooo.',
      '.oooLBBBoBo',
      'oLBBLBBBDBo',
      'oLBBBWBBDBo',
      '.oBWWWBBDbo',
      '.oBBBWBBDbo',
      '.oBBWWWBDbo',
      '..oBBBBDBo.',
      '..oDDDDDDo.',
      '..oooooooo.'
    ],
    pal: { o: PAL.ink, L: '#60a5fa', B: '#3b82f6', D: '#1d4ed8', b: '#1e3a8a', W: '#ffffff' }
  },
  'rubber-chicken': {
    ox: 17, oy: 8,
    rows: [
      '...oo.......',
      '..oRRo......',
      '..oYYooo....',
      '.oYYWoWOOo..',
      '.oYYYooRMOo.',
      '..oYYoROoo..',
      '...oYYyo....',
      '...oYYyo....',
      '..oHYYyyoo..',
      '.oHYYYYoYyo.',
      '.oYYYYyooYo.',
      '..oYyyyyo.o.',
      '...oO.oOo...',
      '...oo..oo...'
    ],
    pal: { o: PAL.ink, R: '#ef4444', W: '#ffffff', H: '#fef08a', Y: '#facc15', y: '#ca8a04', O: '#f97316', M: '#7f1d1d' }
  },
  'accordion': {
    ox: 16, oy: 10,
    rows: [
      '..oo.....oo..',
      '..o.......o..',
      'ooooooooooooo',
      'oPRoWBoBWoRPo',
      'oRWoWBoBWoWRo',
      'oRRoWBoBWoRRo',
      'oRWoWBoBWoWRo',
      'oRDoWBoBWoDRo',
      'oDDoWBoBWoDDo',
      'ooooooooooooo'
    ],
    pal: { o: PAL.ink, P: '#fca5a5', R: '#ef4444', D: '#991b1b', W: '#f8fafc', B: '#475569' }
  },
  'tiny-planet': {
    ox: 16, oy: 9,
    rows: [
      '....oooooo.oo.',
      '..ooHBSSBBooGo',
      '.oHBBWBBBBBoLo',
      '.oBBBoobBBBoo.',
      '.oBSBo.oBBDo..',
      'ooBBooooGBDo..',
      'oLGBBGLGBDDo..',
      'oGLLGDDDDDo...',
      '.ooo.ooooo....'
    ],
    pal: { o: PAL.ink, H: '#f6c978', B: '#d98a36', D: '#9a551c', S: '#fffbeb', W: '#f8fafc', L: '#c084fc', G: '#f5c94c' }
  }
};

function getPrestigeCrownPixelHeight(p) {
  if (!p || p <= 0) return 0;
  if (p === 1) return 6;
  if (p === 2) return 10;
  if (p === 3) return 15;
  if (p === 4) return 14;
  if (p === 5) return 26;
  if (p <= 9) return 28;
  var extra = Math.min(6, Math.floor((p - 10) / 5));
  return 32 + extra * 3;
}

function drawMiniCrownPixel(c, x, y, dim) {
  var gLit = dim ? PAL.goldMid : PAL.goldLit;
  var gMid = dim ? PAL.goldDark : PAL.goldMid;
  pxRect(c, x, y + 1, 5, 2, PAL.ink);
  pxRect(c, x, y, 1, 1, PAL.ink);
  pxRect(c, x + 2, y, 1, 1, PAL.ink);
  pxRect(c, x + 4, y, 1, 1, PAL.ink);
  pxRect(c, x + 1, y + 1, 3, 1, gMid);
  pxRect(c, x + 2, y, 1, 1, gLit);
}

function drawMiniDuckPixel(c, x, y, dim) {
  var body = dim ? '#ca8a04' : '#fde047';
  var beak = dim ? '#c2410c' : '#f97316';
  pxRect(c, x, y + 1, 4, 2, PAL.ink);
  pxRect(c, x + 1, y, 2, 1, PAL.ink);
  pxRect(c, x + 1, y + 1, 2, 1, body);
  pxRect(c, x + 3, y + 1, 1, 1, beak);
}

function drawMiniToastPixel(c, x, y, dim) {
  var crust = dim ? '#92400e' : '#b45309';
  var crumb = dim ? '#d97706' : '#fde68a';
  var butter = dim ? '#ca8a04' : '#fde047';
  pxRect(c, x, y, 5, 5, PAL.ink);
  pxRect(c, x + 1, y + 1, 3, 3, crust);
  pxRect(c, x + 1, y + 2, 3, 2, crumb);
  pxRect(c, x + 2, y + 2, 1, 1, butter);
}

// Draws escalating pixel-art prestige crowns stacked cleanly above headCX / baseY; returns new topY
function drawPrestigeCrownStack(c, headCX, baseY, p, t, paused) {
  if (!p || p <= 0) return baseY;
  var animT = paused ? 0 : t;
  var bx = Math.round(headCX);
  var by = Math.round(baseY);

  if (p === 1) {
    // P1: Slightly-Too-Big crooked oversized gold crown (+1 wobble pixel)
    var wob = paused ? 0 : (Math.sin(animT * 3.4) > 0.3 ? 1 : 0);
    _lastPrestigeCrownTopX = bx + wob;
    var x1 = bx - 5 + wob;
    var y1 = by - 5;
    pxRect(c, x1, y1 + 2, 10, 4, PAL.ink);
    pxRect(c, x1, y1, 2, 3, PAL.ink);
    pxRect(c, x1 + 4, y1 - 1, 3, 4, PAL.ink);
    pxRect(c, x1 + 8, y1 + 1, 2, 2, PAL.ink);
    pxRect(c, x1 + 1, y1 + 3, 8, 2, PAL.goldMid);
    pxRect(c, x1 + 1, y1 + 2, 8, 1, PAL.goldLit);
    pxRect(c, x1 + 1, y1 + 1, 1, 2, PAL.goldLit);
    pxRect(c, x1 + 5, y1, 1, 3, PAL.goldLit);
    pxRect(c, x1 + 8, y1 + 2, 1, 1, PAL.goldLit);
    pxRect(c, x1 + 5, y1 + 3, 1, 1, PAL.red);
    return y1 - 1;
  }

  if (p === 2) {
    // P2: Double-Decker Monarch — 2 stacked golden crowns bobbing gently
    var bob2 = paused ? 0 : (Math.sin(animT * 3.0) > 0.4 ? -1 : 0);
    var yBot = by - 4;
    pxRect(c, bx - 5, yBot, 10, 4, PAL.ink);
    pxRect(c, bx - 4, yBot + 1, 8, 2, PAL.goldMid);
    pxRect(c, bx - 4, yBot + 1, 8, 1, PAL.goldLit);
    pxRect(c, bx - 1, yBot + 2, 2, 1, PAL.red);
    var yTop = yBot - 5 + bob2;
    pxRect(c, bx - 4, yTop + 1, 8, 4, PAL.ink);
    pxRect(c, bx - 4, yTop, 2, 2, PAL.ink);
    pxRect(c, bx - 1, yTop - 1, 2, 3, PAL.ink);
    pxRect(c, bx + 2, yTop, 2, 2, PAL.ink);
    pxRect(c, bx - 3, yTop + 2, 6, 2, PAL.goldMid);
    pxRect(c, bx - 3, yTop + 1, 6, 1, PAL.goldLit);
    pxRect(c, bx, yTop + 2, 1, 1, '#38bdf8');
    return yTop - 1;
  }

  if (p === 3) {
    // P3: Triple-Tier Bread Pope — tall 3-tier jeweled golden tower
    var y3a = by - 5;
    pxRect(c, bx - 5, y3a, 10, 5, PAL.ink);
    pxRect(c, bx - 4, y3a + 1, 8, 3, PAL.goldMid);
    pxRect(c, bx - 4, y3a + 1, 8, 1, PAL.goldLit);
    pxRect(c, bx - 1, y3a + 2, 2, 1, PAL.red);

    var y3b = y3a - 5;
    pxRect(c, bx - 4, y3b, 8, 5, PAL.ink);
    pxRect(c, bx - 3, y3b + 1, 6, 3, PAL.goldMid);
    pxRect(c, bx - 3, y3b + 1, 6, 1, PAL.goldLit);
    pxRect(c, bx - 1, y3b + 2, 2, 1, '#38bdf8');

    var y3c = y3b - 5;
    pxRect(c, bx - 3, y3c + 1, 6, 4, PAL.ink);
    pxRect(c, bx - 2, y3c + 2, 4, 2, PAL.goldLit);
    pxRect(c, bx - 1, y3c - 1, 2, 3, PAL.ink);
    pxRect(c, bx, y3c, 1, 2, PAL.goldLit);
    pxRect(c, bx - 1, y3c + 2, 2, 1, '#34d399');
    return y3c - 1;
  }

  if (p === 4) {
    // P4: Chandelier Royalty — wide crown studded with blinking ruby/emerald/sapphire pixels
    var blinkPhase = Math.floor(animT * 5) % 3;
    var gems = ['#ef4444', '#34d399', '#38bdf8'];
    var y4 = by - 6;
    pxRect(c, bx - 7, y4 + 1, 14, 5, PAL.ink);
    pxRect(c, bx - 6, y4 + 2, 12, 3, PAL.goldMid);
    pxRect(c, bx - 6, y4 + 2, 12, 1, PAL.goldLit);
    // Wide chandelier prongs
    pxRect(c, bx - 7, y4 - 1, 2, 3, PAL.ink);
    pxRect(c, bx - 6, y4, 1, 2, PAL.goldLit);
    pxRect(c, bx + 5, y4 - 1, 2, 3, PAL.ink);
    pxRect(c, bx + 5, y4, 1, 2, PAL.goldLit);
    // Upper centerpiece
    var y4Top = y4 - 6;
    pxRect(c, bx - 4, y4Top + 1, 8, 6, PAL.ink);
    pxRect(c, bx - 3, y4Top + 2, 6, 4, PAL.goldMid);
    pxRect(c, bx - 3, y4Top + 2, 6, 1, PAL.goldLit);
    pxRect(c, bx - 1, y4Top - 1, 2, 3, PAL.ink);
    pxRect(c, bx, y4Top, 1, 2, PAL.goldLit);
    // Blinking ruby / emerald / sapphire pixels
    pxRect(c, bx - 5, y4 + 3, 2, 1, gems[blinkPhase]);
    pxRect(c, bx - 1, y4 + 3, 2, 1, gems[(blinkPhase + 1) % 3]);
    pxRect(c, bx + 3, y4 + 3, 2, 1, gems[(blinkPhase + 2) % 3]);
    pxRect(c, bx - 1, y4Top + 3, 2, 1, gems[(blinkPhase + 2) % 3]);
    // Tiny hanging gem drops on sides
    pxRect(c, bx - 6, y4 + 6, 1, 1, gems[(blinkPhase + 1) % 3]);
    pxRect(c, bx + 5, y4 + 6, 1, 1, gems[blinkPhase]);
    return y4Top - 1;
  }

  // P5+: Gravity-Defying Spire (P5), Orbiting Mini-Crowns (P6-P9), Cosmic Bread-Emperor (P10+)
  var isCosmic = p >= 10;
  var extraTiers = isCosmic ? Math.min(6, Math.floor((p - 10) / 5)) : 0;
  var numSegs = (isCosmic ? 5 : 4) + extraTiers;
  var segH = 5;
  var totalH = 5 + numSegs * segH;
  var spireCenterY = by - Math.round(totalH * 0.55);

  // P10+ radiant soft-stepped gold/cyan halo behind the spire
  if (isCosmic) {
    c.save();
    var pulse = paused ? 0 : Math.sin(animT * 3.0) * 0.04;
    c.fillStyle = 'rgba(56, 189, 248, ' + (0.14 + pulse) + ')';
    pxRect(c, bx - 14, spireCenterY - 11, 28, 22, c.fillStyle);
    pxRect(c, bx - 11, spireCenterY - 14, 22, 28, c.fillStyle);
    c.fillStyle = 'rgba(245, 201, 76, ' + (0.16 + pulse) + ')';
    pxRect(c, bx - 10, spireCenterY - 8, 20, 16, c.fillStyle);
    pxRect(c, bx - 8, spireCenterY - 10, 16, 20, c.fillStyle);
    c.restore();
  }

  // Compute satellite orbiters for P6+ (P15+: +1 extra orbiting duck/toast/crown per Prestige past P14)
  var orbiters = [];
  if (p >= 6) {
    var baseCount = isCosmic ? 5 : (p - 4);
    var extraInfinite = p >= CONFIG.prestigeRewards.infiniteChaosStartP
      ? Math.min(CONFIG.prestigeRewards.infiniteChaosMaxExtraOrbiters, p - 14)
      : 0;
    var satCount = baseCount + extraInfinite;
    var rx = isCosmic ? 15 : 13;
    var ry = isCosmic ? 5 : 4;
    for (var oi = 0; oi < satCount; oi++) {
      var ring = oi >= 8 ? 1 : 0;
      var ang = animT * (ring ? -1.45 : (isCosmic ? 1.9 : 1.5)) + (Math.PI * 2 * oi) / Math.max(1, satCount);
      var kind = 'crown';
      if (p >= CONFIG.prestigeRewards.infiniteChaosStartP) {
        var kMod = oi % 3;
        kind = kMod === 0 ? 'crown' : (kMod === 1 ? 'duck' : 'toast');
      } else if (isCosmic && (oi % 2 === 1)) {
        kind = 'duck';
      }
      orbiters.push({
        x: Math.round(bx + Math.cos(ang) * (rx + ring * 4) - 2),
        y: Math.round(spireCenterY + Math.sin(ang) * (ry + ring * 2) - 1 - ring * 3),
        front: Math.sin(ang) >= 0,
        kind: kind
      });
    }
  }

  // Draw back-half orbiters behind the spire
  for (var bi = 0; bi < orbiters.length; bi++) {
    if (!orbiters[bi].front) {
      if (orbiters[bi].kind === 'duck') drawMiniDuckPixel(c, orbiters[bi].x, orbiters[bi].y, true);
      else if (orbiters[bi].kind === 'toast') drawMiniToastPixel(c, orbiters[bi].x, orbiters[bi].y, true);
      else drawMiniCrownPixel(c, orbiters[bi].x, orbiters[bi].y, true);
    }
  }

  // Base crown anchored on head
  var curY = by - 5;
  pxRect(c, bx - 5, curY, 10, 5, PAL.ink);
  pxRect(c, bx - 4, curY + 1, 8, 3, PAL.goldMid);
  pxRect(c, bx - 4, curY + 1, 8, 1, PAL.goldLit);
  pxRect(c, bx - 1, curY + 2, 2, 1, isCosmic ? '#38bdf8' : PAL.red);

  // Swaying stacked spire segments
  var gemCycle = ['#ef4444', '#34d399', '#38bdf8', '#fde047'];
  var topCenterX = bx;
  for (var si = 0; si < numSegs; si++) {
    var segW = Math.max(4, 9 - Math.floor(si * 0.9));
    var sway = paused ? 0 : Math.round(Math.sin(animT * 2.2 + si * 0.55) * (si >= 2 ? 1.3 : 0.7));
    var sx = bx - Math.floor(segW / 2) + sway;
    curY -= segH;
    topCenterX = bx + sway;
    pxRect(c, sx, curY, segW, segH, PAL.ink);
    var bodyCol = (isCosmic && si % 2 === 1) ? '#38bdf8' : PAL.goldMid;
    var hiCol = (isCosmic && si % 2 === 1) ? '#bae6fd' : PAL.goldLit;
    if (segW > 2) {
      pxRect(c, sx + 1, curY + 1, segW - 2, segH - 2, bodyCol);
      pxRect(c, sx + 1, curY + 1, segW - 2, 1, hiCol);
    }
    if (segW >= 5) {
      var gCol = gemCycle[(si + Math.floor(animT * 4)) % gemCycle.length];
      pxRect(c, Math.round(sx + segW / 2) - 1, curY + 2, 2, 1, gCol);
    }
  }

  // Spire finial / cosmic diamond tip
  curY -= 4;
  pxRect(c, topCenterX - 2, curY + 1, 4, 3, PAL.ink);
  pxRect(c, topCenterX - 1, curY, 2, 4, PAL.ink);
  pxRect(c, topCenterX - 1, curY + 1, 2, 2, isCosmic ? '#e0f2fe' : PAL.goldLit);
  if (isCosmic && (!paused && Math.floor(animT * 6) % 2 === 0)) {
    pxRect(c, topCenterX - 3, curY + 1, 1, 1, '#fef08a');
    pxRect(c, topCenterX + 2, curY + 1, 1, 1, '#38bdf8');
  }
  _lastPrestigeCrownTopX = topCenterX;

  // Draw front-half orbiters in front of the spire
  for (var fi = 0; fi < orbiters.length; fi++) {
    if (orbiters[fi].front) {
      if (orbiters[fi].kind === 'duck') drawMiniDuckPixel(c, orbiters[fi].x, orbiters[fi].y, false);
      else if (orbiters[fi].kind === 'toast') drawMiniToastPixel(c, orbiters[fi].x, orbiters[fi].y, false);
      else drawMiniCrownPixel(c, orbiters[fi].x, orbiters[fi].y, false);
    }
  }

  return curY;
}

var _lastPrestigeCrownTopX = null;

function drawKingPixel(c, outfit, faceId, headId, propId, x, y, opts) {
  var t = opts.time || 0;
  var paused = Boolean(opts.paused);
  var panicked = Boolean(opts.panicked);
  var cringe = opts.cringe || 0;
  var blinkOpen = opts.blinkOpen !== 0;
  var happy = Boolean(opts.happy);
  var mood = opts.mood || 'humble';
  var bob = (paused ? 0 : (Math.sin(t * 2.8) > 0.45 ? -1 : 0));
  var jump = opts.jump ? -2 : 0;
  var atkT = opts.kingAnimTimer || 0;
  var atkType = opts.kingAnimType || '';
  var atkActive = atkT > 0 && !paused;
  var recoilX = (atkActive && atkType === 'baguette-launcher') ? -2 : (atkActive && atkType === 'honk-megaphone' ? -1 : 0);
  var recoilY = (atkActive && atkType === 'chaos-bell') ? (Math.floor(t * 28) % 2 === 0 ? -1 : 0) : 0;
  var cy = Math.round(y + bob + jump + recoilY + (cringe > 0.35 ? 1 : 0));
  var cx = Math.round(x + recoilX);

  var outfitId = outfit && outfit.id ? outfit.id : 'none';
  var outfitSp = KING_OUTFIT_SPRITES[outfitId];
  var faceSp = KING_FACE_SPRITES[faceId];
  var rgbWavePal = null;
  if (outfitId === 'rgb-cape' && outfitSp) {
    var rgbCycle = ['#5b9ef0', '#b68df5', '#5de4c7', '#f5c94c'];
    var rgbStep = paused ? 0 : Math.floor(t * 3.2) % rgbCycle.length;
    rgbWavePal = {
      o: PAL.ink,
      D: '#121526',
      d: '#1f2540',
      '1': rgbCycle[rgbStep],
      '2': rgbCycle[(rgbStep + 1) % 4],
      '3': rgbCycle[(rgbStep + 2) % 4],
      '4': rgbCycle[(rgbStep + 3) % 4]
    };
  }

  // Z-Order 1: Back-layer flowing capes, boosters, floatie back & bread-collar back crest
  if (outfitSp && outfitSp.backRows) {
    var backFlutY = 0;
    if (!paused && (outfitId === 'knit-scarf' || outfitId === 'crimson-mantle' || outfitId === 'rgb-cape')) {
      backFlutY = Math.sin(t * 4.2 + 0.4) > 0.5 ? -1 : 0;
    }
    drawSprite(c, outfitSp.backRows, rgbWavePal || outfitSp.pal, cx + outfitSp.backOx, cy + outfitSp.backOy + backFlutY, false);
    if (outfitId === 'cardboard-mech' && !paused) {
      // Occasional comedic tiny "pttt" smoke puff off the Sharpie cardboard boosters
      var puffCycle = t % 2.4;
      if (puffCycle < 0.75) {
        var puffStep = Math.floor(puffCycle * 5);
        var px1 = cx + outfitSp.backOx - 1 - puffStep;
        var py1 = cy + outfitSp.backOy + 2 - (puffStep >= 2 ? 1 : 0);
        pxRect(c, px1, py1, 2, 2, puffStep < 2 ? '#e2e8f0' : '#94a3b8');
        if (puffStep >= 1 && puffStep <= 2) {
          pxRect(c, px1 - 1, py1 + 3, 1, 1, '#cbd5e1');
        }
      }
    } else if (outfitId === 'rgb-cape' && !paused && rgbWavePal) {
      // 1-2 slow trailing pixel sparks off the RGB cape hem
      var sparkStep = Math.floor(t * 5) % 6;
      if (sparkStep < 4) {
        pxRect(c, cx + outfitSp.backOx - 1 - (sparkStep % 2), cy + outfitSp.backOy + 8 + (sparkStep >> 1), 1, 1, rgbWavePal['1']);
      }
      if (sparkStep >= 2) {
        pxRect(c, cx + outfitSp.backOx + 1, cy + outfitSp.backOy + 11 + (sparkStep % 2), 1, 1, rgbWavePal['3']);
      }
    }
  }
  if (faceSp && faceSp.backRows) {
    drawSprite(c, faceSp.backRows, faceSp.pal, cx + faceSp.backOx, cy + faceSp.backOy, false);
  }

  // Z-Order 2: Goose base (assets/king/base.png, right-facing uncrowned)
  var kingBaseSprite = getLoadedSprite('king', 'base');
  if (kingBaseSprite) {
    c.imageSmoothingEnabled = false;
    c.drawImage(kingBaseSprite, cx, cy, 24, 28);
  } else {
    var eyeCol = (!blinkOpen || paused) ? PAL.skinSh : PAL.ink;
    var mouthCol = (panicked || cringe > 0.35) ? PAL.ink : (happy || mood === 'royal' ? PAL.redDark : PAL.skinSh);
    drawSprite(c, KING_BASE_ROWS, {
      o: PAL.ink,
      s: PAL.skin,
      e: eyeCol,
      m: mouthCol,
      T: (outfit && outfit.color) || '#7d838d',
      B: PAL.woodDark
    }, cx, cy, false);
  }

  // Z-Order 3: Front-layer neck & chest outfits
  if (outfitSp) {
    drawSprite(c, outfitSp.rows, rgbWavePal || outfitSp.pal, cx + outfitSp.ox, cy + outfitSp.oy, false);
  }

  // Z-Order 4: Front-layer beak & face accessories
  if (faceSp) {
    drawSprite(c, faceSp.rows, faceSp.pal, cx + faceSp.ox, cy + faceSp.oy, false);
    if (faceId === 'vr-headset' && !paused) {
      var vrPulse = Math.floor(t * 4) % 2 === 0;
      pxRect(c, cx + faceSp.ox + 4, cy + faceSp.oy + 2, 1, 2, vrPulse ? '#a5f3fc' : '#38bdf8');
    } else if (faceId === 'laser-shades') {
      // Crisp horizontal animated cyan-to-magenta scanning line sliding back & forth
      var scanPos = paused ? 4 : Math.round((Math.sin(t * 4.4) + 1) * 3.5) + 1;
      pxRect(c, cx + faceSp.ox + 1, cy + faceSp.oy + 2, 9, 1, '#4c1d95');
      for (var sx = 1; sx <= 9; sx++) {
        var dist = Math.abs(sx - scanPos);
        if (dist === 0) {
          pxRect(c, cx + faceSp.ox + sx, cy + faceSp.oy + 2, 1, 1, (!paused && Math.floor(t * 8) % 3 === 0) ? '#ffffff' : '#67e8f9');
        } else if (dist === 1) {
          pxRect(c, cx + faceSp.ox + sx, cy + faceSp.oy + 2, 1, 1, sx < scanPos ? '#67e8f9' : '#f472b6');
        } else if (dist === 2) {
          pxRect(c, cx + faceSp.ox + sx, cy + faceSp.oy + 2, 1, 1, sx < scanPos ? '#38bdf8' : '#e879f9');
        }
      }
    }
  }

  // Rapid-poke rage: flash beak bright red!
  if (opts.rageBeak && Math.floor(t * 16) % 2 === 0) {
    pxRect(c, cx + 18, cy + 5, 5, 3, '#ef4444');
    pxRect(c, cx + 19, cy + 5, 3, 1, '#fca5a5');
  }

  // Z-Order 5: Headwear + Prestige / second-crown stack
  var headSp = KING_HEAD_SPRITES[headId];
  if (headSp) {
    drawSprite(c, headSp.rows, headSp.pal, cx + headSp.ox, cy + headSp.oy, false);
    if (headId === 'aquarium-bowl') {
      // Animated orange goldfish swimming slowly back and forth inside the dome
      var swimWave = paused ? 0 : Math.sin(t * 2.1);
      var swimDir = paused ? 1 : (Math.cos(t * 2.1) >= 0 ? 1 : -1);
      var fishX = Math.round(5.5 + swimWave * 2.0);
      var fishY = 4 + (paused ? 0 : (Math.sin(t * 4.2) > 0.5 ? -1 : 0));
      pxRect(c, cx + headSp.ox + fishX, cy + headSp.oy + fishY, 2, 1, '#f97316');
      pxRect(c, cx + headSp.ox + fishX + (swimDir > 0 ? 1 : 0), cy + headSp.oy + fishY, 1, 1, '#fde047');
      pxRect(c, cx + headSp.ox + fishX + (swimDir > 0 ? -1 : 2), cy + headSp.oy + fishY, 1, 1, '#fb923c');
      if (!paused && Math.floor(t * 3) % 2 === 0) {
        pxRect(c, cx + headSp.ox + fishX + (swimDir > 0 ? 2 : -1), cy + headSp.oy + fishY - 1, 1, 1, '#e0f2fe');
      }
    } else if (headId === 'burning-chandelier' && !paused) {
      var fTick = Math.floor(t * 10) % 4;
      pxRect(c, cx + headSp.ox + 2, cy + headSp.oy + 1, 1, 1, fTick % 2 === 0 ? '#fff2b2' : '#fde047');
      pxRect(c, cx + headSp.ox + 8, cy + headSp.oy, 1, 1, fTick === 1 || fTick === 3 ? '#fff2b2' : '#fde047');
      pxRect(c, cx + headSp.ox + 14, cy + headSp.oy + 1, 1, 1, fTick % 2 === 1 ? '#fff2b2' : '#fde047');
      if (fTick === 0 || fTick === 2) {
        pxRect(c, cx + headSp.ox + (fTick === 0 ? 2 : 14), cy + headSp.oy, 1, 1, '#f97316');
      }
    } else if (headId === 'black-hole-halo') {
      // Swirling violet/magenta/amber accretion disk sparkles orbiting the singularity
      var bhAngle = paused ? 0.4 : (t * 3.4);
      var bhCX = cx + headSp.ox + 7;
      var bhCY = cy + headSp.oy + 4;
      var bhX1 = Math.round(bhCX + Math.cos(bhAngle) * 6.2);
      var bhY1 = Math.round(bhCY + Math.sin(bhAngle) * 2.4);
      var bhX2 = Math.round(bhCX + Math.cos(bhAngle + Math.PI) * 6.2);
      var bhY2 = Math.round(bhCY + Math.sin(bhAngle + Math.PI) * 2.4);
      pxRect(c, bhX1, bhY1, 1, 1, '#fff2b2');
      pxRect(c, bhX2, bhY2, 1, 1, '#e879f9');
      if (!paused && Math.floor(t * 6) % 2 === 0) {
        var bhX3 = Math.round(bhCX + Math.cos(bhAngle + 1.57) * 5.2);
        var bhY3 = Math.round(bhCY + Math.sin(bhAngle + 1.57) * 3.6);
        pxRect(c, bhX3, bhY3, 1, 1, '#f5c94c');
      }
    }
  }

  // Escalating Prestige Crown Stack cleanly atop current headwear
  var pLevel = typeof opts.prestigeLevel === 'number' ? opts.prestigeLevel : 0;
  var headCrownAnchorY = headSp ? (typeof headSp.crownY === 'number' ? headSp.crownY : Math.min(headSp.oy, -2)) : 0;
  var crownBaseY = cy + headCrownAnchorY;
  _lastPrestigeCrownTopX = cx + 15;
  var crownTopY = drawPrestigeCrownStack(c, cx + 15, crownBaseY, pLevel, t, paused);

  // Treasury: The Second Crown — bold, chunky 12x8 jeweled golden crown with 1px #14161f outline,
  // beveled multi-tone gold bands, pearl-tipped 5-point crest, and ruby/sapphire/emerald gems,
  // snugly anchored to The King's active crown / headwear / black-hole-halo stack.
  if (opts.secondCrown) {
    var scRows = [
      '.o..oooo..o.',
      'opo.oPPo.opo',
      'oPoopPPpooPo',
      'oGGgGGGGgGGo',
      'oGrGGssGGeGo',
      'oGGGgGGgGGGo',
      'oDDDDDDDDDDo',
      '.oooooooooo.'
    ];
    var scPal = {
      o: PAL.ink,
      p: '#ffffff',
      P: '#fff2b2',
      g: '#fff2b2',
      G: '#f5c94c',
      D: '#c48a1a',
      r: '#e11d48',
      s: '#38bdf8',
      e: '#34d399'
    };
    var scCenterX = pLevel >= 1 ? (_lastPrestigeCrownTopX !== null ? _lastPrestigeCrownTopX : (cx + 15)) : (cx + 15);
    var scTiltX = (pLevel === 0 && !paused && Math.sin(t * 2.8 + 0.6) > 0.55) ? 1 : 0;
    var scTopY;
    if (pLevel >= 1) {
      // Snugly stacked directly atop the active Prestige crown or spire finial
      scTopY = crownTopY - 7;
    } else if (headId === 'black-hole-halo' && headSp) {
      // Balanced intentionally right atop the black-hole-halo's upper violet/gold rim with zero floating gap
      scTopY = cy + headCrownAnchorY - 7;
    } else if (headSp) {
      // Seated cleanly atop the active Wardrobe headwear crest
      scTopY = cy + headCrownAnchorY - 7;
    } else {
      // Perched solidly on the goose's head
      scTopY = cy - 6;
    }
    var scDrawX = Math.round(scCenterX - 6 + scTiltX);
    var scDrawY = Math.round(scTopY);
    drawSprite(c, scRows, scPal, scDrawX, scDrawY, false);
    // Periodic crisp golden shimmer spark off the upper pearl crest every ~2.4s
    if (!paused && ((t % 2.4) < 0.34)) {
      var spkX = scDrawX + 5;
      var spkY = scDrawY - 1;
      pxRect(c, spkX, spkY, 1, 1, '#ffffff');
      pxRect(c, spkX - 1, spkY, 1, 1, '#fff2b2');
      pxRect(c, spkX + 1, spkY, 1, 1, '#fff2b2');
      pxRect(c, spkX, spkY - 1, 1, 1, '#fff2b2');
      pxRect(c, spkX, spkY + 1, 1, 1, '#f5c94c');
    }
  }

  // Z-Order 6: Wing prop beside the goose with crisp separation & subtle idle motion
  var propSp = KING_PROP_SPRITES[propId];
  if (propSp) {
    var pyOff = 0;
    if (!paused) {
      if (propId === 'tiny-planet') {
        pyOff = Math.round(Math.sin(t * 2.4) * 1.4);
      } else if (Math.sin(t * 3.4) > 0.5) {
        pyOff = -1;
      }
    }
    var propDrawX = cx + propSp.ox;
    var propDrawY = cy + propSp.oy + pyOff;
    drawSprite(c, propSp.rows, propSp.pal, propDrawX, propDrawY, false);
    if (!paused && propId === 'jeweled-scepter' && ((t % 2.2) < 0.35)) {
      pxRect(c, propDrawX + 5, propDrawY + 1, 1, 1, '#ffffff');
      pxRect(c, propDrawX + 4, propDrawY + 3, 1, 1, '#fff2b2');
    } else if (!paused && propId === 'tiny-planet') {
      var tpTick = Math.floor(t * 4) % 4;
      if (tpTick === 0 || tpTick === 2) {
        pxRect(c, propDrawX + (tpTick === 0 ? 12 : 1), propDrawY + (tpTick === 0 ? 1 : 7), 1, 1, '#fff2b2');
      }
    }
  }

  // Goofy pixel-art weapon attack animations on the Goose King
  if (opts.equippedWeapon) {
    var wType = atkActive ? atkType : opts.equippedWeapon;
    var phase = Math.floor(t * 24) % 2;
    var swing = atkActive ? (phase === 0 ? -2 : 2) : 0;
    var wx = cx + 19;
    var wy = cy + 12;
    var wIdleBob = (!paused && Math.sin(t * 3.8 + 0.7) > 0.45) ? -1 : 0;
    var heldBox = 14;
    var heldX = cx + 15;
    var heldY = cy + 7 + wIdleBob;
    if (wType === 'honk-megaphone') {
      heldBox = 13;
      heldX = cx + 17;
      heldY = cy + (atkActive ? 1 : 3) + wIdleBob;
    } else if (wType === 'chaos-bell') {
      heldBox = 13;
      heldX = cx + 13 + (atkActive ? swing : 0);
      heldY = cy - (atkActive ? 4 : 1) + wIdleBob;
    } else if (wType === 'baguette-launcher' || wType === 'plunger-crossbow') {
      heldBox = 16;
      heldX = cx + 14 - (atkActive ? 2 : 0);
      heldY = cy + 6 + wIdleBob;
    } else if (wType === 'rubber-duck-trebuchet') {
      heldBox = 15;
      heldX = cx + 14;
      heldY = cy + (atkActive ? 4 : 7) + wIdleBob;
    } else if (wType === 'royal-rake') {
      heldBox = 15;
      heldX = cx + 15;
      heldY = cy + 5 + (atkActive ? (phase === 0 ? -3 : 1) : wIdleBob);
    } else if (wType === 'yeet-a-goose') {
      heldBox = 16;
      heldX = cx + 14 - (atkActive ? 2 : 0);
      heldY = cy + 6 + wIdleBob;
    } else if (wType === 'orbital-toast') {
      heldBox = 14;
      heldX = cx + 15;
      heldY = cy + (atkActive ? 3 : 6) + wIdleBob;
    } else if (wType === 'destiny-cart') {
      heldBox = 16;
      heldX = cx + 14 + (atkActive ? 2 : 0);
      heldY = cy + 6 + wIdleBob;
    } else if (wType === 'butter-knife') {
      heldBox = 14;
      heldX = cx + 15;
      heldY = cy + 6 + (atkActive ? (phase === 0 ? -3 : 1) : wIdleBob);
    } else if (wType === 'bread-slingshot') {
      heldBox = 13;
      heldX = cx + 16;
      heldY = cy + 6 + (atkActive ? -1 : wIdleBob);
    }

    var drewWeaponSprite = drawWeaponIconFitted(c, wType, Math.round(heldX), Math.round(heldY), heldBox, heldBox, false);
    if (drewWeaponSprite) {
      if (atkActive) {
        if (wType === 'honk-megaphone') {
          pxRect(c, Math.round(heldX) + heldBox, Math.round(heldY) + 2, 1, 7, PAL.goldLit);
          pxRect(c, Math.round(heldX) + heldBox + 2, Math.round(heldY) + 1 + phase, 1, 9, '#f5c94c');
        } else if (wType === 'baguette-launcher' || wType === 'yeet-a-goose') {
          pxRect(c, Math.round(heldX) + heldBox - 1, Math.round(heldY) + 4, 3, 5, PAL.flame);
          pxRect(c, Math.round(heldX) + heldBox, Math.round(heldY) + 5, 2, 3, PAL.goldLit);
        } else if (wType === 'chaos-bell') {
          pxRect(c, Math.round(heldX) - 2, Math.round(heldY) + 4, 2, 1, '#fde047');
          pxRect(c, Math.round(heldX) + heldBox, Math.round(heldY) + 4, 2, 1, '#fde047');
        } else if (wType === 'butter-knife') {
          pxRect(c, Math.round(heldX) + heldBox - 1, Math.round(heldY) + 2 + phase, 2, 2, '#fde047');
        } else if (wType === 'royal-rake') {
          pxRect(c, Math.round(heldX) + heldBox - 1, Math.round(heldY) + 2 + phase, 2, 2, '#4ade80');
        } else if (wType === 'orbital-toast' || wType === 'destiny-cart') {
          pxRect(c, Math.round(heldX) + heldBox - 1, Math.round(heldY) + 1 + phase, 2, 2, '#fde047');
        }
      }
      var isHeldAug = opts.augmented !== undefined
        ? Boolean(opts.augmented)
        : (typeof isKingWeaponAugmented === 'function' && isKingWeaponAugmented(wType));
      if (isHeldAug) {
        var spTick = paused ? 0 : Math.floor(t * 7);
        var sp1x = Math.round(heldX) + (spTick % 2 === 0 ? 1 : heldBox - 2);
        var sp1y = Math.round(heldY) + (spTick % 3 === 0 ? 0 : 2);
        var sp2x = Math.round(heldX) + (spTick % 2 === 0 ? heldBox - 2 : 2);
        var sp2y = Math.round(heldY) + heldBox - 2;
        pxRect(c, sp1x, sp1y, 1, 1, '#fef9c3');
        pxRect(c, sp2x, sp2y, 1, 1, '#f5c94c');
        if (!paused && spTick % 3 === 1) {
          pxRect(c, Math.round(heldX) + Math.floor(heldBox * 0.5), Math.round(heldY) - 1, 1, 1, '#fde047');
        }
      }
    } else if (wType === 'butter-knife') {
      // Goose frantically waves a silver butter knife + yellow butter pat
      var ky = wy + (atkActive ? (phase === 0 ? -4 : 1) : 1);
      pxRect(c, wx - 1, ky, 3, 2, PAL.ink);
      pxRect(c, wx, ky, 2, 1, PAL.woodMid);
      pxRect(c, wx + 2, ky - 1, 6, 3, PAL.ink);
      pxRect(c, wx + 2, ky, 5, 1, '#e2e8f0');
      pxRect(c, wx + 6, ky - 1, 1, 1, PAL.white);
      if (atkActive) {
        pxRect(c, wx + 8, ky - 2 + phase, 2, 2, '#fde047');
      }
    } else if (wType === 'honk-megaphone') {
      // Tiny golden megaphone at the beak with expanding sound arc
      var my = cy + (atkActive ? 4 : 7);
      pxRect(c, wx, my, 4, 3, PAL.ink);
      pxRect(c, wx + 1, my + 1, 2, 1, PAL.goldMid);
      pxRect(c, wx + 3, my - 1, 4, 5, PAL.ink);
      pxRect(c, wx + 4, my, 2, 3, PAL.goldLit);
      if (atkActive) {
        pxRect(c, wx + 8, my - 2, 1, 7, PAL.goldLit);
        pxRect(c, wx + 10, my - 3 + phase, 1, 9, '#f5c94c');
      }
    } else if (wType === 'bread-slingshot') {
      // Wooden Y-slingshot pulled back
      pxRect(c, wx + 1, wy, 2, 6, PAL.ink);
      pxRect(c, wx + 1, wy + 1, 1, 4, PAL.woodLit);
      pxRect(c, wx - 1, wy - 2, 2, 3, PAL.woodMid);
      pxRect(c, wx + 3, wy - 2, 2, 3, PAL.woodMid);
      if (atkActive) {
        pxRect(c, wx - 3, wy - 1, 5, 1, '#f5d08a');
        pxRect(c, wx - 4, wy - 2, 3, 2, '#d99b52');
      }
    } else if (wType === 'chaos-bell') {
      // Brass bell shaken violently above the goose's head
      var bellX = cx + 13 + (atkActive ? swing : 0);
      var bellY = cy - (atkActive ? 6 : 2);
      pxRect(c, bellX, bellY, 6, 5, PAL.ink);
      pxRect(c, bellX + 1, bellY + 1, 4, 3, PAL.goldMid);
      pxRect(c, bellX + 2, bellY + 1, 2, 1, PAL.goldLit);
      pxRect(c, bellX + 2, bellY + 4, 2, 2, PAL.goldDark);
      if (atkActive) {
        pxRect(c, bellX - 3, bellY + 1, 2, 1, '#fde047');
        pxRect(c, bellX + 7, bellY + 1, 2, 1, '#fde047');
      }
    } else if (wType === 'baguette-launcher') {
      // Chunky artillery tube / baguette barrel recoiling on balcony
      var bx = wx - (atkActive ? 3 : 0);
      pxRect(c, bx - 2, wy - 1, 12, 5, PAL.ink);
      pxRect(c, bx - 1, wy, 10, 3, PAL.ironMid);
      pxRect(c, bx + 4, wy, 5, 3, '#e5a95c');
      pxRect(c, bx + 5, wy, 3, 1, '#fde68a');
      if (atkActive) {
        pxRect(c, bx + 10, wy - 1, 3, 5, PAL.flame);
        pxRect(c, bx + 11, wy, 2, 3, PAL.goldLit);
      }
    } else if (wType === 'plunger-crossbow') {
      // Wooden crossbow loaded with red rubber plunger
      pxRect(c, wx - 1, wy, 9, 3, PAL.ink);
      pxRect(c, wx, wy + 1, 7, 1, PAL.woodLit);
      pxRect(c, wx + 4, wy - 3, 2, 9, PAL.woodMid);
      if (!atkActive || phase === 0) {
        pxRect(c, wx + 7, wy - 1, 3, 5, PAL.ink);
        pxRect(c, wx + 8, wy, 2, 3, '#e05a4f');
      }
    } else if (wType === 'rubber-duck-trebuchet') {
      // Mini trebuchet arm swinging up with yellow rubber duck
      var armY = atkActive ? (cy + 1) : (cy + 7);
      pxRect(c, cx - 2, cy + 12, 4, 7, PAL.ink);
      pxRect(c, cx - 1, cy + 13, 2, 5, PAL.woodMid);
      pxRect(c, cx - 1, armY, 2, 12 - (armY - cy), PAL.woodLit);
      pxRect(c, cx - 2, armY - 3, 5, 4, PAL.ink);
      pxRect(c, cx - 1, armY - 2, 3, 2, '#fde047');
      pxRect(c, cx + 2, armY - 1, 2, 1, '#f97316');
    } else if (wType === 'royal-rake') {
      // Sweeping garden rake with chaotic green/gold glint
      var ry = wy + (atkActive ? (phase === 0 ? -4 : 2) : 0);
      pxRect(c, wx - 1, ry, 9, 2, PAL.ink);
      pxRect(c, wx, ry, 7, 1, PAL.woodLit);
      pxRect(c, wx + 7, ry - 3, 3, 8, PAL.ink);
      pxRect(c, wx + 8, ry - 2, 1, 6, PAL.stoneHi);
      pxRect(c, wx + 9, ry - 2, 1, 1, PAL.white);
      pxRect(c, wx + 9, ry, 1, 1, PAL.white);
      pxRect(c, wx + 9, ry + 2, 1, 1, PAL.white);
      if (atkActive) {
        pxRect(c, wx + 10, ry - 3 + phase, 2, 2, '#4ade80');
      }
    } else if (wType === 'yeet-a-goose') {
      // Chunky brass goose-launcher tube with a furious mini-goose peeking out
      var gx = wx - (atkActive ? 2 : 0);
      pxRect(c, gx - 1, wy - 1, 10, 5, PAL.ink);
      pxRect(c, gx, wy, 8, 3, PAL.goldDark);
      pxRect(c, gx + 1, wy, 6, 1, PAL.goldMid);
      if (!atkActive || phase === 0) {
        pxRect(c, gx + 8, wy - 2, 4, 4, PAL.ink);
        pxRect(c, gx + 9, wy - 1, 2, 2, PAL.white);
        pxRect(c, gx + 11, wy, 2, 1, PAL.flame);
      }
    } else if (wType === 'orbital-toast') {
      // Glowing golden satellite remote with blinking antenna above beak
      var oy = wy - (atkActive ? 3 : 1);
      pxRect(c, wx, oy, 5, 6, PAL.ink);
      pxRect(c, wx + 1, oy + 1, 3, 4, PAL.goldMid);
      pxRect(c, wx + 2, oy - 3, 1, 3, PAL.stoneHi);
      pxRect(c, wx + 2, oy - 4, 1, 1, atkActive ? '#fef08a' : '#f97316');
      if (atkActive) {
        pxRect(c, wx + 1, oy - 6 + phase, 3, 1, '#fde047');
      }
    } else if (wType === 'destiny-cart') {
      // Mini golden shopping cart handlebar & sparkling basket glint
      var dcx = wx + (atkActive ? 2 : 0);
      pxRect(c, dcx - 1, wy - 2, 9, 6, PAL.ink);
      pxRect(c, dcx, wy - 1, 7, 4, PAL.goldMid);
      pxRect(c, dcx + 1, wy, 5, 2, '#fef08a');
      pxRect(c, dcx, wy + 4, 2, 2, PAL.ink);
      pxRect(c, dcx + 5, wy + 4, 2, 2, PAL.ink);
      if (atkActive) {
        pxRect(c, dcx + 8, wy - 2 + phase, 2, 2, '#fde047');
      }
    }
  }
}

// ---- Compact, Simple Keep & Front Wall Tiers (Pixel Art) ----
function drawChunkyStoneBlock(c, x, y, w, h, cBase, cLit, cDark, openLeft) {
  pxRect(c, x, y, w, h, PAL.ink);
  var ix = openLeft ? x : (x + 1);
  var iw = openLeft ? (w - 1) : (w - 2);
  if (iw <= 0 || h <= 2) return;
  pxRect(c, ix, y + 1, iw, h - 2, cBase);
  pxRect(c, ix, y + 1, iw, 1, cLit);
  pxRect(c, ix, y + h - 2, iw, 1, cDark);
  // Sparse, chunky masonry seams (wide 8px courses with a few staggered vertical joints)
  var rowIdx = 0;
  for (var ry = y + 8; ry < y + h - 3; ry += 8) {
    pxRect(c, ix, ry, iw, 1, cDark);
    var offset = (rowIdx % 2 === 0) ? 7 : 13;
    for (var jx = ix + offset; jx < ix + iw - 3; jx += 14) {
      pxRect(c, jx, ry - 6, 1, 6, cDark);
    }
    rowIdx++;
  }
}

function drawChunkyTimberWall(c, x, y, w, h, cBase, cLit, cDark, openLeft) {
  pxRect(c, x, y, w, h, PAL.ink);
  var ix = openLeft ? x : (x + 1);
  var iw = openLeft ? (w - 1) : (w - 2);
  if (iw <= 0 || h <= 2) return;
  pxRect(c, ix, y + 1, iw, h - 2, cBase);
  pxRect(c, ix, y + 1, iw, 1, cLit);
  // Chunky 5px vertical logs/planks
  for (var lx = ix; lx < ix + iw; lx += 5) {
    pxRect(c, lx, y + 2, 1, h - 3, cLit);
    if (lx + 4 < ix + iw) {
      pxRect(c, lx + 4, y + 2, 1, h - 3, cDark);
    }
  }
}

function drawWavingPennant(c, fx, fy, poleH, colMain, colShade, colTrim, paused) {
  pxRect(c, fx, fy, 1, poleH, PAL.stoneHi);
  var wave = paused ? 0 : (Math.floor(anim.time * 4) % 2);
  pxRect(c, fx + 1, fy, 10, 6, PAL.ink);
  pxRect(c, fx + 1, fy + 1, 8, 4, colMain);
  pxRect(c, fx + 1, fy + 4, 8, 1, colShade);
  if (colTrim) {
    pxRect(c, fx + 1, fy + 1, 8, 1, colTrim);
  }
  // Fluttering pennant tail
  pxRect(c, fx + 9, fy + 1 + wave, 4, 3, PAL.ink);
  pxRect(c, fx + 9, fy + 2 + wave, 3, 1, colMain);
}

// Treasury: Buy the Enemy Army — tall gold-capped flagpole with 3-slice waving swallowtail crimson-and-gold pennant
function drawRoyalSwallowtailPennant(c, fx, fy, poleH, phase, paused) {
  var ix = Math.round(fx);
  var iy = Math.round(fy);
  var t = paused ? 0 : anim.time;
  var s1 = paused ? 0 : Math.round(Math.sin(t * 2.9 + phase));
  var s2 = paused ? 0 : Math.round(Math.sin(t * 2.9 + phase - 1.1));

  // Gold-capped flagpole (#14161f outline + antique gold shaft + 3x3 brass finial orb)
  pxRect(c, ix - 1, iy + 2, 3, Math.max(6, poleH - 1), PAL.ink);
  pxRect(c, ix, iy + 2, 1, Math.max(5, poleH - 2), '#f5c94c');
  pxRect(c, ix, iy + Math.max(5, Math.floor(poleH * 0.55)), 1, Math.max(2, Math.floor(poleH * 0.4)), '#b87f16');
  // Brass orb finial atop pole
  pxRect(c, ix - 1, iy - 1, 3, 3, PAL.ink);
  pxRect(c, ix - 1, iy, 3, 1, '#f5c94c');
  pxRect(c, ix, iy - 1, 1, 3, '#f5c94c');
  pxRect(c, ix, iy, 1, 1, '#fff2b2');

  // Slice 0 (hoist, x = ix+1..ix+4, fixed)
  var p0y = iy + 2;
  pxRect(c, ix + 1, p0y, 4, 7, PAL.ink);
  pxRect(c, ix + 1, p0y + 1, 4, 1, '#f5c94c'); // gold top border
  pxRect(c, ix + 1, p0y + 2, 4, 2, '#b82236'); // crimson body
  pxRect(c, ix + 1, p0y + 4, 4, 1, '#8f1829'); // deep crimson shade
  pxRect(c, ix + 1, p0y + 5, 4, 1, '#f5c94c'); // gold bottom border
  pxRect(c, ix + 2, p0y + 3, 2, 1, '#fff2b2'); // royal gold chevron accent

  // Slice 1 (mid-pennant, x = ix+5..ix+8, shifts +/-1px with s1)
  var p1y = p0y + s1;
  pxRect(c, ix + 5, p1y, 4, 7, PAL.ink);
  pxRect(c, ix + 5, p1y + 1, 4, 1, '#f5c94c');
  pxRect(c, ix + 5, p1y + 2, 4, 2, '#b82236');
  pxRect(c, ix + 5, p1y + 4, 4, 1, '#8f1829');
  pxRect(c, ix + 5, p1y + 5, 4, 1, '#f5c94c');

  // Slice 2 (tapered swallowtail tips, x = ix+9..ix+13, shifts +/-1px with s2)
  var p2y = p0y + s2;
  // Upper swallowtail fork
  pxRect(c, ix + 9, p2y, 4, 3, PAL.ink);
  pxRect(c, ix + 12, p2y + 1, 2, 2, PAL.ink);
  pxRect(c, ix + 9, p2y + 1, 3, 1, '#f5c94c');
  pxRect(c, ix + 9, p2y + 2, 2, 1, '#b82236');
  pxRect(c, ix + 12, p2y + 1, 1, 1, '#fff2b2');
  // Center V-notch bridge
  pxRect(c, ix + 9, p2y + 3, 2, 1, PAL.ink);
  pxRect(c, ix + 9, p2y + 3, 1, 1, '#8f1829');
  // Lower swallowtail fork
  pxRect(c, ix + 9, p2y + 4, 4, 3, PAL.ink);
  pxRect(c, ix + 12, p2y + 4, 2, 2, PAL.ink);
  pxRect(c, ix + 9, p2y + 4, 2, 1, '#8f1829');
  pxRect(c, ix + 9, p2y + 5, 3, 1, '#f5c94c');
  pxRect(c, ix + 12, p2y + 5, 1, 1, '#f5c94c');
}

// Treasury: Buy the Enemy Army — unmistakable 11x12 regal heraldic heater shield (crimson & navy quartered field + golden 3-point crown)
function drawRoyalCrestShield(c, sx, sy) {
  var ix = Math.round(sx);
  var iy = Math.round(sy);
  // Crisp 1px #14161f outer heater-shield silhouette (11x12)
  pxRect(c, ix, iy, 11, 7, PAL.ink);
  pxRect(c, ix + 1, iy + 7, 9, 1, PAL.ink);
  pxRect(c, ix + 2, iy + 8, 7, 1, PAL.ink);
  pxRect(c, ix + 3, iy + 9, 5, 1, PAL.ink);
  pxRect(c, ix + 4, iy + 10, 3, 1, PAL.ink);
  pxRect(c, ix + 5, iy + 11, 1, 1, PAL.ink);

  // Beveled antique-gold border frame
  pxRect(c, ix + 1, iy + 1, 9, 6, '#f5c94c');
  pxRect(c, ix + 1, iy + 1, 9, 1, '#fff2b2'); // upper highlight bevel
  pxRect(c, ix + 1, iy + 1, 1, 6, '#fff2b2'); // left highlight bevel
  pxRect(c, ix + 2, iy + 7, 7, 1, '#d9a838');
  pxRect(c, ix + 3, iy + 8, 5, 1, '#c48a1a');
  pxRect(c, ix + 4, iy + 9, 3, 1, '#9c6b12');
  pxRect(c, ix + 5, iy + 10, 1, 1, '#9c6b12');

  // Quartered crimson (#8f1829) & deep royal navy (#1d2240) interior field (7x8 tapered)
  pxRect(c, ix + 2, iy + 2, 4, 3, '#8f1829'); // top-left crimson
  pxRect(c, ix + 6, iy + 2, 3, 3, '#1d2240'); // top-right navy
  pxRect(c, ix + 2, iy + 5, 4, 2, '#1d2240'); // bottom-left navy
  pxRect(c, ix + 6, iy + 5, 3, 2, '#8f1829'); // bottom-right crimson
  pxRect(c, ix + 3, iy + 7, 3, 1, '#1d2240');
  pxRect(c, ix + 6, iy + 7, 2, 1, '#8f1829');
  pxRect(c, ix + 4, iy + 8, 3, 1, '#8f1829');
  pxRect(c, ix + 5, iy + 9, 1, 1, '#1d2240');

  // Bold centered golden 3-point crown emblem (5x4, unmistakably regal)
  pxRect(c, ix + 3, iy + 3, 1, 2, '#fff2b2'); // left crown point
  pxRect(c, ix + 5, iy + 2, 1, 3, '#fff2b2'); // tall center crown point
  pxRect(c, ix + 7, iy + 3, 1, 2, '#fff2b2'); // right crown point
  pxRect(c, ix + 3, iy + 5, 5, 2, '#f5c94c'); // solid gold crown base band
  pxRect(c, ix + 5, iy + 5, 1, 1, '#b82236'); // crimson royal center gem
  pxRect(c, ix + 4, iy + 4, 1, 1, '#f5c94c');
  pxRect(c, ix + 6, iy + 4, 1, 1, '#f5c94c');
}

function drawGatehouseArchway(c, gx, gy, archW, archH, lvl, flash) {
  var ay = gy - archH;
  // Crisp 1px arch outline + deep interior recess
  pxRect(c, gx, ay + 2, archW, archH - 2, PAL.ink);
  pxRect(c, gx + 1, ay + 1, archW - 2, 2, PAL.ink);
  pxRect(c, gx + 3, ay, archW - 6, 2, PAL.ink);

  // Recessed interior shadow
  pxRect(c, gx + 1, ay + 3, archW - 2, archH - 3, '#10121a');
  pxRect(c, gx + 2, ay + 2, archW - 4, 2, '#10121a');
  pxRect(c, gx + 4, ay + 1, archW - 8, 1, '#10121a');

  // 3/4 perspective left inner arch jamb for depth
  var jambCol = lvl === 0 ? PAL.woodDark : (lvl <= 2 ? PAL.stoneDark : PAL.ironDark);
  pxRect(c, gx + 1, ay + 3, 2, archH - 3, jambCol);

  if (lvl === 0) {
    // Tier 0: Chunky cross-braced wooden plank door
    var dBase = flash ? '#d96f52' : PAL.woodMid;
    var dLit = flash ? '#f09c7d' : PAL.woodLit;
    pxRect(c, gx + 3, ay + 3, archW - 4, archH - 3, dBase);
    pxRect(c, gx + 4, ay + 2, archW - 6, 1, dBase);
    for (var px0 = gx + 6; px0 < gx + archW - 2; px0 += 4) {
      pxRect(c, px0, ay + 3, 1, archH - 3, PAL.woodDark);
    }
    pxRect(c, gx + 3, ay + 7, archW - 4, 2, PAL.woodDark);
    pxRect(c, gx + 3, ay + 7, archW - 4, 1, dLit);
    pxRect(c, gx + 3, gy - 5, archW - 4, 2, PAL.woodDark);
    pxRect(c, gx + archW - 4, ay + 11, 2, 2, PAL.ink);
  } else if (lvl === 1) {
    // Tier 1: Reinforced plank gate with iron strap hinges
    var dBase1 = flash ? '#d96f52' : '#634832';
    pxRect(c, gx + 3, ay + 3, archW - 4, archH - 3, dBase1);
    pxRect(c, gx + 4, ay + 2, archW - 6, 1, dBase1);
    pxRect(c, gx + Math.floor(archW / 2) + 1, ay + 2, 1, archH - 2, PAL.ink);
    // Iron hinge straps & rivets
    pxRect(c, gx + 3, ay + 6, archW - 4, 2, PAL.ironDark);
    pxRect(c, gx + 3, ay + 6, archW - 4, 1, PAL.ironLit);
    pxRect(c, gx + 3, gy - 6, archW - 4, 2, PAL.ironDark);
    pxRect(c, gx + 3, gy - 6, archW - 4, 1, PAL.ironLit);
    pxRect(c, gx + 5, ay + 6, 1, 1, PAL.stoneHi);
    pxRect(c, gx + archW - 4, ay + 6, 1, 1, PAL.stoneHi);
    pxRect(c, gx + 5, gy - 6, 1, 1, PAL.stoneHi);
    pxRect(c, gx + archW - 4, gy - 6, 1, 1, PAL.stoneHi);
  } else if (lvl === 2) {
    // Tier 2: Arched dark doorway with sturdy oak & iron-hinged double doors + keystone
    pxRect(c, gx + 3, ay + 5, archW - 4, archH - 5, flash ? '#c45b44' : '#4a3525');
    pxRect(c, gx + 4, ay + 5, 2, archH - 5, '#5e4430');
    pxRect(c, gx + Math.floor(archW / 2) + 1, ay + 5, 1, archH - 5, PAL.ink);
    pxRect(c, gx + 3, ay + 8, archW - 4, 2, PAL.ironMid);
    pxRect(c, gx + 3, gy - 5, archW - 4, 2, PAL.ironMid);
    // Stone keystone at arch crown
    pxRect(c, gx + Math.floor(archW / 2) - 1, ay - 1, 3, 3, PAL.ink);
    pxRect(c, gx + Math.floor(archW / 2), ay, 1, 2, PAL.stoneHi);
  } else {
    // Tiers 3-4: Barred iron portcullis gate (+ gold trim & keystone on Tier 4)
    var barCol = lvl === 4 ? '#93a2b3' : PAL.ironLit;
    var barHi = lvl === 4 ? PAL.goldMid : PAL.stoneHi;
    if (lvl === 4) {
      // Gold arch trim
      pxRect(c, gx + 1, ay + 2, archW - 2, 1, PAL.goldMid);
      pxRect(c, gx + 3, ay + 1, archW - 6, 1, PAL.goldLit);
    }
    for (var bx = gx + 4; bx < gx + archW - 2; bx += 3) {
      pxRect(c, bx, ay + 3, 1, archH - 3, barCol);
      pxRect(c, bx, ay + 3, 1, 2, barHi);
    }
    for (var by = ay + 6; by < gy - 2; by += 5) {
      pxRect(c, gx + 3, by, archW - 4, 1, lvl === 4 ? PAL.goldDark : PAL.ironMid);
      if (lvl === 4) {
        pxRect(c, gx + 4, by, 1, 1, PAL.goldLit);
        pxRect(c, gx + archW - 5, by, 1, 1, PAL.goldLit);
      }
    }
    // Keystone at arch crown
    pxRect(c, gx + Math.floor(archW / 2) - 1, ay - 1, 3, 3, PAL.ink);
    pxRect(c, gx + Math.floor(archW / 2), ay, 1, 2, lvl === 4 ? PAL.goldLit : PAL.stoneLit);
  }
}

var _keepFlashCanvas = null;
var _keepCleanColCache = {};

// Builds and caches a static-cleaned offscreen copy of a keep.png column with only static painted
// torch/brazier flames and waving banners masked out (preserving sconces, brazier cups & crisp outlines).
function getKeepCleanColCanvas(col, kImg, srcX, srcY, srcW, srcH) {
  var flames = (KEEP_FLAME_ANCHORS && KEEP_FLAME_ANCHORS[col]) ? KEEP_FLAME_ANCHORS[col] : null;
  var banners = (KEEP_BANNER_ANCHORS && KEEP_BANNER_ANCHORS[col]) ? KEEP_BANNER_ANCHORS[col] : null;
  if ((!flames || !flames.length) && (!banners || !banners.length)) return null;
  var cacheKey = col + ':' + srcX + ',' + srcY + ',' + srcW + ',' + srcH;
  var cached = _keepCleanColCache[cacheKey];
  if (cached && cached.img === kImg && cached.canvas) return cached.canvas;
  try {
    var cv = document.createElement('canvas');
    cv.width = srcW;
    cv.height = srcH;
    var kctx = cv.getContext('2d');
    if (!kctx) return null;
    kctx.imageSmoothingEnabled = false;
    kctx.clearRect(0, 0, srcW, srcH);
    kctx.drawImage(kImg, srcX, srcY, srcW, srcH, 0, 0, srcW, srcH);
    var applyMasks = function (list) {
      if (!list) return;
      for (var i = 0; i < list.length; i++) {
        var masks = list[i].mask;
        if (!masks) continue;
        for (var m = 0; m < masks.length; m++) {
          var mr = masks[m];
          if (mr.fill === null) {
            kctx.clearRect(mr.tx, mr.ty, mr.w, mr.h);
          } else {
            kctx.fillStyle = mr.fill;
            kctx.fillRect(mr.tx, mr.ty, mr.w, mr.h);
          }
        }
      }
    };
    applyMasks(flames);
    applyMasks(banners);
    _keepCleanColCache[cacheKey] = { img: kImg, canvas: cv };
    return cv;
  } catch (_err) {
    return null;
  }
}

function drawKeepAnimatedBanners(c, col, kImg, srcX, srcY, drawX, drawY, sxRatio, syRatio, paused) {
  var banners = (KEEP_BANNER_ANCHORS && KEEP_BANNER_ANCHORS[col]) ? KEEP_BANNER_ANCHORS[col] : null;
  if (!banners || !banners.length) return;
  var t = anim.time;
  c.imageSmoothingEnabled = false;
  for (var bi = 0; bi < banners.length; bi++) {
    var b = banners[bi];
    var slices = b.slices || [];
    for (var si = 0; si < slices.length; si++) {
      var sl = slices[si];
      var wave = (paused || !sl.amp) ? 0 : Math.round(Math.sin(t * 2.4 + b.phase - (sl.lag || 0))) * sl.amp;
      var sSrcX = Math.round(srcX + b.tx);
      var sSrcY = Math.round(srcY + b.ty + sl.sy);
      var sDstX = Math.round(drawX + b.tx * sxRatio + wave);
      var sDstY = Math.round(drawY + (b.ty + sl.sy) * syRatio);
      var sDstW = Math.max(1, Math.round(b.w * sxRatio));
      var sDstH = Math.max(1, Math.round(sl.sh * syRatio));
      c.drawImage(kImg, sSrcX, sSrcY, b.w, sl.sh, sDstX, sDstY, sDstW, sDstH);
    }
  }
}

function drawKeepAnimatedFlames(c, col, drawX, drawY, sxRatio, syRatio, paused) {
  var flames = (KEEP_FLAME_ANCHORS && KEEP_FLAME_ANCHORS[col]) ? KEEP_FLAME_ANCHORS[col] : null;
  if (!flames || !flames.length) return;
  var t = paused ? 0 : anim.time;
  for (var fi = 0; fi < flames.length; fi++) {
    var fl = flames[fi];
    var fx = Math.round(drawX + fl.tx * sxRatio);
    var fy = Math.round(drawY + fl.ty * syRatio);
    drawTorchlightPool(c, fx, fy - 2, fl.rx || 11, fl.ry || 7, t, fl.phase || 0);
    drawPixelTorch(c, fx, fy, t + (fl.phase || 0), false);
  }
}

function getKeepColumnForWallLevel(lvl) {
  var v = clamp(lvl, 0, 4, 0);
  return v >= 3 ? 3 : v;
}

function getActiveKeepLayout() {
  var lvl = clamp(state.wallLevel, 0, 4, 0);
  var col = getKeepColumnForWallLevel(lvl);
  var anchor = KEEP_BALCONY_ANCHORS && KEEP_BALCONY_ANCHORS[col];
  if (!anchor) return null;
  var keepEntry = WORLD_SPRITES.keep && WORLD_SPRITES.keep.sheet;
  var usingSprite = !!(keepEntry && keepEntry.loaded && !keepEntry.failed && keepEntry.img && keepEntry.img.naturalWidth > 0);
  var cellBounds = null;
  if (usingSprite) {
    if (keepEntry.gridBounds && keepEntry.gridBounds[0] && keepEntry.gridBounds[0][col]) {
      cellBounds = keepEntry.gridBounds[0][col];
    } else if (KEEP_SPRITE_META && KEEP_SPRITE_META.fallbackBounds && KEEP_SPRITE_META.fallbackBounds[col]) {
      cellBounds = KEEP_SPRITE_META.fallbackBounds[col];
    } else {
      var fwFallback = Math.max(1, Math.floor(keepEntry.img.naturalWidth / 4));
      cellBounds = { x: 0, y: 0, w: fwFallback, h: keepEntry.img.naturalHeight };
    }
  }
  var dx = Math.round((KEEP_SPRITE_META && typeof KEEP_SPRITE_META.drawOffsetX === 'number') ? KEEP_SPRITE_META.drawOffsetX : -18);
  var dw = Math.round(anchor.dw);
  var groundBottomY = Math.round(anchor.groundBottomY);
  var dh = usingSprite && cellBounds
    ? Math.round(dw * (cellBounds.h / Math.max(1, cellBounds.w)))
    : Math.round(anchor.dh || (groundBottomY - anchor.turretTopY));
  var dy = Math.round(groundBottomY - dh);
  var turretTopY = usingSprite ? dy : Math.round(anchor.turretTopY);
  var balX = Math.round(anchor.balX);
  var balY = Math.round(anchor.balY);
  var balWidth = Math.round(anchor.balWidth || 34);
  var gateX = Math.round(anchor.gateX);
  var gateTopY = Math.round(anchor.gateTopY);
  var leftWallTopY = Math.round(anchor.leftWallTopY || (dy + Math.round(dh * 0.52)));
  return {
    lvl: lvl,
    col: col,
    usingSprite: usingSprite,
    entry: keepEntry || null,
    cellBounds: cellBounds,
    anchor: anchor,
    dx: dx,
    dy: dy,
    dw: dw,
    dh: dh,
    groundBottomY: groundBottomY,
    turretTopY: turretTopY,
    balX: balX,
    balY: balY,
    balWidth: balWidth,
    gateX: gateX,
    gateTopY: gateTopY,
    leftWallTopY: leftWallTopY,
    keepEndX: Math.round(60 + dx),
    kingWorldX: balX / WORLD_TO_PX,
    kingWorldY: CONFIG.world.groundY + (balY - BUF_GY) / WORLD_TO_PX
  };
}

function getKingAnchorBuf() {
  var layout = getActiveKeepLayout();
  if (layout) return { x: layout.balX, y: layout.balY };
  return { x: wxToPx(CONFIG.world.kingX), y: wyToPx(CONFIG.world.kingY) };
}

function getKingAnchorWorld() {
  var layout = getActiveKeepLayout();
  if (layout) return { x: layout.kingWorldX, y: layout.kingWorldY };
  return { x: CONFIG.world.kingX, y: CONFIG.world.kingY };
}

function getBalconyFloorY() {
  return getKingAnchorBuf().y;
}

// Treasury: Solid Gold Moat — one cohesive recessed 3/4-perspective molten-gold trench dug cleanly
// into the lower grass bank (separated by green grass from the Keep wall, laser-lawn, and bot-left-0),
// fed by a tiny stone/brass Keep-base trickle spout, with drifting diagonal ripples & popping bubbles.
function drawGoldMoatBase(c) {
  if (!isTreasuryActive('gold-moat')) return;
  var paused = isSimPaused();
  var t = paused ? 0 : anim.time;
  var drift = Math.floor(t * 7);

  // Recessed 3/4 polygonal trench rows (x0, w) at y = 186..195 (5px green grass below Keep base, ends at x=105 clear of bot-left-0 at x=126)
  var trenchY = LOWER_GRASS_Y + 7; // 186
  var rows = [
    { dy: 0, x: 14, w: 88 }, // y=186: beveled stone north curb
    { dy: 1, x: 13, w: 91 }, // y=187: dark recessed inner north trench wall
    { dy: 2, x: 12, w: 93 }, // y=188: deep amber shadow under north wall
    { dy: 3, x: 12, w: 94 }, // y=189: amber-gold transition
    { dy: 4, x: 12, w: 94 }, // y=190: flowing molten gold
    { dy: 5, x: 12, w: 93 }, // y=191: flowing molten gold
    { dy: 6, x: 13, w: 91 }, // y=192: flowing molten gold
    { dy: 7, x: 14, w: 89 }, // y=193: warm lower gold
    { dy: 8, x: 15, w: 86 }, // y=194: south rim shadow
    { dy: 9, x: 16, w: 84 }  // y=195: south beveled stone curb
  ];

  // 1) Crisp 1px #14161f outer curb framing the entire tapered 3/4 trench
  for (var oi = 0; oi < rows.length; oi++) {
    var rO = rows[oi];
    var ryO = trenchY + rO.dy;
    pxRect(c, rO.x - 1, ryO, rO.w + 2, 1, PAL.ink);
    if (oi === 0) pxRect(c, rO.x, ryO - 1, rO.w, 1, PAL.ink);
    if (oi === rows.length - 1) pxRect(c, rO.x, ryO + 1, rO.w, 1, PAL.ink);
  }

  // 2) Recessed stone curb & inner trench wall (makes the gold sit sunken into the ground)
  var rTop = rows[0];
  pxRect(c, rTop.x, trenchY, rTop.w, 1, '#606d7d');
  for (var mbx = rTop.x + 3; mbx < rTop.x + rTop.w - 4; mbx += 9) {
    pxRect(c, mbx, trenchY, 4, 1, '#93a2b3');
  }
  var rWall = rows[1];
  pxRect(c, rWall.x, trenchY + 1, rWall.w, 1, '#353e4c');
  for (var mwx = rWall.x + 6; mwx < rWall.x + rWall.w - 4; mwx += 11) {
    pxRect(c, mwx, trenchY + 1, 1, 1, '#242b38'); // masonry joint
  }
  var rBot = rows[rows.length - 1];
  pxRect(c, rBot.x, trenchY + rBot.dy, rBot.w, 1, '#353e4c');
  for (var sbx = rBot.x + 5; sbx < rBot.x + rBot.w - 4; sbx += 12) {
    pxRect(c, sbx, trenchY + rBot.dy, 3, 1, '#606d7d');
  }

  // 3) Living molten-gold liquid fill (deep amber north shadow -> rich #e5a928 / #f5c94c body)
  var liquidCols = ['#8f590e', '#b87f16', '#e5a928', '#f5c94c', '#e5a928', '#f5c94c', '#b87f16'];
  for (var li = 2; li <= 8; li++) {
    var rL = rows[li];
    var ly = trenchY + rL.dy;
    pxRect(c, rL.x, ly, rL.w, 1, liquidCols[li - 2]);
    // Recessed stone side-edge pixels at tapered 3/4 endcaps
    pxRect(c, rL.x, ly, 1, 1, '#353e4c');
    pxRect(c, rL.x + rL.w - 1, ly, 1, 1, '#353e4c');
    pxRect(c, rL.x + 1, ly, 1, 1, '#7a4f0a');
    pxRect(c, rL.x + rL.w - 2, ly, 1, 1, '#7a4f0a');
  }

  // 4) Animated drifting diagonal specular ripples (#fff2b2 / #ffe89a)
  var spanX = 82;
  for (var rx = 0; rx < spanX; rx += 13) {
    var rPos = 16 + ((rx + drift) % spanX);
    var rLen = Math.min(4, 101 - rPos);
    if (rLen > 1) {
      pxRect(c, rPos, trenchY + 4, rLen, 1, '#fff2b2');
      pxRect(c, Math.min(101, rPos + 2), trenchY + 5, Math.max(1, rLen - 1), 1, '#ffe89a');
    }
  }
  for (var rx2 = 6; rx2 < spanX; rx2 += 17) {
    var rPos2 = 16 + ((rx2 + Math.floor(drift * 0.7)) % spanX);
    var rLen2 = Math.min(3, 100 - rPos2);
    if (rLen2 > 0) {
      pxRect(c, rPos2, trenchY + 6, rLen2, 1, '#fff2b2');
    }
  }

  // 5) Tiny popping circular pixel bubbles (2x2 -> 3x3 open ring)
  var bubbles = [
    { x: 26, y: trenchY + 4, phase: 0.0 },
    { x: 58, y: trenchY + 5, phase: 0.37 },
    { x: 84, y: trenchY + 4, phase: 0.71 }
  ];
  for (var bi = 0; bi < bubbles.length; bi++) {
    var b = bubbles[bi];
    var bCycle = (t * 0.9 + b.phase) % 1;
    if (bCycle < 0.25) {
      // Emerging 2x2 golden bubble dome
      pxRect(c, b.x, b.y, 2, 2, '#fff2b2');
      pxRect(c, b.x, b.y, 1, 1, '#ffffff');
    } else if (bCycle < 0.50) {
      // Popping 3x3 open pixel ring
      pxRect(c, b.x - 1, b.y - 1, 3, 1, '#fff2b2');
      pxRect(c, b.x - 1, b.y + 1, 3, 1, '#8f590e');
      pxRect(c, b.x - 1, b.y, 1, 1, '#fff2b2');
      pxRect(c, b.x + 1, b.y, 1, 1, '#f5c94c');
      pxRect(c, b.x, b.y, 1, 1, '#e5a928');
    }
  }

  // 6) Tiny integrated stone & brass molten-gold trickle spout draining from Keep base into north curb
  var spX = 43;
  pxRect(c, spX - 1, trenchY - 6, 7, 7, PAL.ink);
  pxRect(c, spX, trenchY - 5, 5, 2, '#606d7d'); // stone culvert collar
  pxRect(c, spX + 1, trenchY - 5, 3, 1, '#93a2b3');
  pxRect(c, spX, trenchY - 3, 5, 2, '#b87f16'); // brass spout rim
  pxRect(c, spX + 1, trenchY - 3, 3, 1, '#f5c94c');
  // Animated molten-gold trickle pouring into trench
  var trkPhase = Math.floor(t * 8) % 2;
  pxRect(c, spX + 1, trenchY - 2, 3, 4, '#e5a928');
  pxRect(c, spX + 2, trenchY - 2 + trkPhase, 1, 3, '#fff2b2');
  // Splash highlight where trickle meets molten pool
  pxRect(c, spX + (trkPhase ? 0 : 1), trenchY + 2, 4, 1, '#fff2b2');

  // 7) Sparse slow-rising 1x1 shimmer sparks above the molten trench
  for (var si = 0; si < 3; si++) {
    var sCycle = (t * (0.65 + si * 0.14) + si * 0.34) % 1;
    var sx2 = 22 + si * 28 + ((si * 7) % 9);
    var sy2 = Math.round(trenchY + 1 - sCycle * 5);
    pxRect(c, sx2, sy2, 1, 1, sCycle < 0.4 ? '#ffffff' : (sCycle < 0.75 ? '#fff2b2' : '#f5c94c'));
  }
}

function getKeepRightParapetY(layout) {
  if (!layout || !layout.usingSprite) return layout ? layout.gateTopY : 126;
  var map = [106, 103, 99, 98];
  return map[layout.col] || 103;
}

// Live left-side Stronghold: renders the active column of ./assets/keep/keep.png (4x1 sheet,
// baked-in crisp outlines, zero runtime double-outline) shifted left off-screen (dx = -18) so
// no left outer wall border shows while its 3/4 slanted doorway aligns to the dirt road,
// keeping procedural rendering strictly as a silent fallback.
function drawKeepBack(c) {
  var layout = getActiveKeepLayout();
  var lvl = layout ? layout.lvl : clamp(state.wallLevel, 0, 4, 0);
  var gy = layout ? layout.groundBottomY : 182;
  var balX = layout ? layout.balX : 19;
  var balY = layout ? layout.balY : 96;
  var gateTopY = layout ? layout.gateTopY : 126;
  var turTop = layout ? layout.turretTopY : 72;
  var keepEndX = layout ? layout.keepEndX : 42;
  var gateFaceEndX = layout ? Math.round(95 + layout.dx) : 77;
  var endcapEndX = layout ? Math.round(layout.dx + layout.dw) : 86;
  var endcapW = endcapEndX - gateFaceEndX;
  var paused = isSimPaused() && !state.gameOver;
  var flash = anim.hitFlash > 0.15;

  // Ground contact shadow anchored cleanly to the 3/4 road & lower grass edge
  // (softened when Solid Gold Moat is owned so molten gold gleams flush against the Keep base)
  if (!isTreasuryActive('gold-moat')) {
    c.save();
    c.globalAlpha = 0.34;
    pxRect(c, 0, gy - 1, Math.max(42, Math.round(endcapEndX * 0.62)), 2, PAL.ink);
    pxRect(c, Math.round(endcapEndX * 0.58), gy - 5, Math.round(endcapEndX * 0.42), 2, PAL.ink);
    c.restore();
  }

  // P10+: Floating golden toast circling behind the Keep (back-half of orbit)
  if (hasPrestigePerk(10)) {
    drawKeepOrbitingToast(c, false);
  }

  var keepH = gy - balY;
  var gateH = gy - gateTopY;

  if (layout && layout.usingSprite && layout.entry && layout.entry.img && layout.cellBounds) {
    var kImg = layout.entry.img;
    var kCols = (KEEP_SPRITE_META && KEEP_SPRITE_META.cols) ? KEEP_SPRITE_META.cols : 4;
    var fw = Math.floor(kImg.naturalWidth / kCols);
    var cb = layout.cellBounds;
    var srcX = layout.col * fw + cb.x;
    var srcY = cb.y;
    var srcW = cb.w;
    var srcH = cb.h;
    var drawX = Math.round(layout.dx);
    var drawY = Math.round(layout.dy);
    var drawW = Math.round(layout.dw);
    var drawH = Math.round(layout.dh);

    // Draw trimmed keep column directly with nearest-neighbor scaling (no double outline!)
    // Use static-cleaned cached column when flames or banners are animated on this tier.
    var cleanColCanvas = getKeepCleanColCanvas(layout.col, kImg, srcX, srcY, srcW, srcH);
    var sxRatio = drawW / Math.max(1, srcW);
    var syRatio = drawH / Math.max(1, srcH);
    c.imageSmoothingEnabled = false;
    if (cleanColCanvas) {
      c.drawImage(cleanColCanvas, 0, 0, srcW, srcH, drawX, drawY, drawW, drawH);
    } else {
      c.drawImage(kImg, srcX, srcY, srcW, srcH, drawX, drawY, drawW, drawH);
    }

    // Waving Tier 4 royal blue banners (3 crisp horizontal pixel slices shifting +/-1px)
    drawKeepAnimatedBanners(c, layout.col, kImg, srcX, srcY, drawX, drawY, sxRatio, syRatio, paused);

    // Subtle silhouette-only warm hit-flash when enemies strike the gate
    if (anim.hitFlash > 0.08) {
      try {
        if (!_keepFlashCanvas) _keepFlashCanvas = document.createElement('canvas');
        if (_keepFlashCanvas.width !== drawW || _keepFlashCanvas.height !== drawH) {
          _keepFlashCanvas.width = drawW;
          _keepFlashCanvas.height = drawH;
        }
        var fctx = _keepFlashCanvas.getContext('2d');
        if (fctx) {
          fctx.imageSmoothingEnabled = false;
          fctx.clearRect(0, 0, drawW, drawH);
          fctx.globalCompositeOperation = 'source-over';
          fctx.drawImage(kImg, srcX, srcY, srcW, srcH, 0, 0, drawW, drawH);
          fctx.globalCompositeOperation = 'source-atop';
          var flashAlpha = Math.min(0.45, anim.hitFlash * 0.55);
          fctx.fillStyle = 'rgba(255, 224, 178, ' + flashAlpha.toFixed(3) + ')';
          fctx.fillRect(0, 0, drawW, drawH);
          fctx.globalCompositeOperation = 'source-over';
          c.drawImage(_keepFlashCanvas, drawX, drawY);
        }
      } catch (_err) {
        // Silent fallback if scratch canvas fails
      }
    }

    // Animated keep wall torches & braziers (matching front gate torch flame + stepped glow pool)
    drawKeepAnimatedFlames(c, layout.col, drawX, drawY, sxRatio, syRatio, paused);

    // Wall Level 4 (max tier): subtle stepped gold & brazier shimmer pixels so max tier feels extra special
    if (lvl === 4) {
      var shPhase = paused ? 0 : (Math.floor(anim.time * 5) % 4);
      var shSpots = [
        { x: drawX + 19, y: drawY + 12, col: '#fef08a' },
        { x: drawX + 51, y: drawY + 10, col: '#ffe89a' },
        { x: drawX + 61, y: drawY + 86, col: '#fef08a' },
        { x: drawX + 95, y: drawY + 71, col: '#fde047' }
      ];
      for (var shi = 0; shi < shSpots.length; shi++) {
        if (paused ? (shi % 2 === 0) : ((shPhase + shi) % 2 === 0)) {
          pxRect(c, shSpots[shi].x, shSpots[shi].y, 1, 1, shSpots[shi].col);
        }
      }
    }
  } else if (lvl === 0) {
    // =========================================================================
    // TIER 0: Timber Watchtower & Palisade
    // =========================================================================
    var tBase = flash ? '#c4664b' : PAL.woodMid;
    var tLit = flash ? '#e39074' : PAL.woodLit;
    var tDark = flash ? '#7a3b2a' : PAL.woodDark;

    // 1) Palisade curtain & gatehouse (x = 58..95) + 3/4 timber endcap (x = 95..103)
    drawChunkyTimberWall(c, keepEndX - 2, gateTopY + 3, gateFaceEndX - (keepEndX - 2) + 1, gateH - 3, tBase, tLit, tDark, false);
    // Pointed palisade log tips along top of curtain
    for (var plx = keepEndX; plx < gateFaceEndX - 2; plx += 5) {
      var tipH = (plx % 10 === 0) ? 4 : 3;
      pxRect(c, plx, gateTopY + 3 - tipH, 4, tipH + 1, PAL.ink);
      pxRect(c, plx + 1, gateTopY + 4 - tipH, 2, tipH, tLit);
    }
    // 3/4 shaded right-side timber endcap (steps 1px higher at bottom corner to hug 3/4 road)
    pxRect(c, gateFaceEndX, gateTopY + 4, endcapW, gateH - 5, PAL.ink);
    pxRect(c, gateFaceEndX, gateTopY + 5, endcapW - 1, gateH - 7, tDark);
    pxRect(c, gateFaceEndX, gateTopY + 5, endcapW - 1, 1, tBase);
    pxRect(c, gateFaceEndX + 3, gateTopY + 6, 1, gateH - 9, PAL.ink);
    // Angled timber gatehouse eave overhang
    pxRect(c, keepEndX + 2, gateTopY + 1, gateFaceEndX - keepEndX + 2, 4, PAL.ink);
    pxRect(c, keepEndX + 3, gateTopY + 2, gateFaceEndX - keepEndX, 2, tLit);
    pxRect(c, keepEndX + 3, gateTopY + 3, gateFaceEndX - keepEndX, 1, tDark);
    // Rope lashings across palisade & endcap
    pxRect(c, keepEndX - 1, gateTopY + 11, endcapEndX - keepEndX, 3, PAL.ink);
    pxRect(c, keepEndX, gateTopY + 12, gateFaceEndX - keepEndX, 1, '#d6be82');
    pxRect(c, gateFaceEndX, gateTopY + 12, endcapW - 1, 1, '#a67f5a');

    // 2) Main Timber Watchtower Base (flush to x = 0, no left outer border)
    drawChunkyTimberWall(c, 0, balY, keepEndX, keepH, PAL.woodMid, PAL.woodLit, PAL.woodDark, true);
    // Horizontal crossbeam + chunky rope bindings
    pxRect(c, 0, balY + 18, keepEndX - 1, 4, PAL.ink);
    pxRect(c, 0, balY + 19, keepEndX - 2, 2, PAL.woodDark);
    pxRect(c, 0, balY + 19, keepEndX - 2, 1, PAL.woodLit);
    [6, 22, 40, 52].forEach(function (rx) {
      pxRect(c, rx, balY + 18, 3, 4, PAL.ink);
      pxRect(c, rx + 1, balY + 19, 1, 2, '#d6be82');
    });
    // Left watchtower timber pier (flush to x = 0) + angled timber roof overhang (clear of King's crowns)
    drawChunkyTimberWall(c, 0, turTop + 4, 15, balY - (turTop + 4) + 1, PAL.woodMid, PAL.woodLit, PAL.woodDark, true);
    // Angled chunky timber roof over left pier
    pxRect(c, 0, turTop + 2, 18, 4, PAL.ink);
    pxRect(c, 0, turTop + 3, 17, 2, PAL.woodLit);
    pxRect(c, 0, turTop, 14, 3, PAL.ink);
    pxRect(c, 0, turTop + 1, 13, 1, '#b89068');
    // Right balcony timber corner post
    pxRect(c, 50, turTop + 6, 8, balY - (turTop + 6) + 1, PAL.ink);
    pxRect(c, 51, turTop + 7, 6, balY - (turTop + 7), PAL.woodMid);
    pxRect(c, 51, turTop + 7, 2, balY - (turTop + 7), PAL.woodLit);
    pxRect(c, 49, turTop + 5, 10, 3, PAL.ink);
    pxRect(c, 50, turTop + 6, 8, 1, PAL.woodLit);

    // 3) Small plank gatehouse door flush against the 3/4 dirt road
    drawGatehouseArchway(c, 73, gy, 18, 20, 0, flash);
  } else if (lvl === 1) {
    // =========================================================================
    // TIER 1: Stone & Timber Bastion
    // =========================================================================
    var sBase1 = flash ? '#c45b44' : PAL.stoneMid;
    var sLit1 = flash ? '#e88b70' : PAL.stoneLit;
    var sDark1 = flash ? '#7e3727' : PAL.stoneDark;
    var splitY = 148; // Stone lower base below y=148, warm timber upper tower above

    // 1) Gatehouse: stone lower base + timber upper hoarding + 3/4 endcap
    drawChunkyStoneBlock(c, keepEndX - 2, splitY, gateFaceEndX - (keepEndX - 2) + 1, gy - splitY, sBase1, sLit1, sDark1, false);
    drawChunkyTimberWall(c, keepEndX - 2, gateTopY, gateFaceEndX - (keepEndX - 2) + 1, splitY - gateTopY + 1, PAL.woodMid, PAL.woodLit, PAL.woodDark, false);
    // Timber hoarding crenellations
    for (var m1 = keepEndX; m1 < gateFaceEndX - 4; m1 += 9) {
      pxRect(c, m1, gateTopY - 3, 6, 4, PAL.ink);
      pxRect(c, m1 + 1, gateTopY - 2, 4, 2, PAL.woodLit);
    }
    // 3/4 shaded right-side stone & timber endcap
    pxRect(c, gateFaceEndX, splitY, endcapW, gy - splitY - 1, PAL.ink);
    pxRect(c, gateFaceEndX, splitY + 1, endcapW - 1, gy - splitY - 3, sDark1);
    pxRect(c, gateFaceEndX, splitY + 1, endcapW - 1, 1, sBase1);
    pxRect(c, gateFaceEndX, gateTopY + 1, endcapW, splitY - gateTopY, PAL.ink);
    pxRect(c, gateFaceEndX, gateTopY + 2, endcapW - 1, splitY - gateTopY - 2, PAL.woodDark);
    pxRect(c, gateFaceEndX, gateTopY + 2, endcapW - 1, 1, PAL.woodMid);

    // 2) Main Keep: chunky stone lower base + warm timber upper tower (flush to x = 0)
    drawChunkyStoneBlock(c, 0, splitY, keepEndX, gy - splitY, PAL.stoneMid, PAL.stoneLit, PAL.stoneDark, true);
    drawChunkyTimberWall(c, 0, balY, keepEndX, splitY - balY + 1, PAL.woodMid, PAL.woodLit, PAL.woodDark, true);
    // Stone/timber dividing belt course with iron rivets
    pxRect(c, 0, splitY - 1, keepEndX, 3, PAL.ink);
    pxRect(c, 0, splitY, keepEndX - 1, 1, PAL.stoneHi);
    // Flanking timber gallery turrets behind balcony (left flush to x = 0)
    drawChunkyTimberWall(c, 0, turTop, 15, balY - turTop + 1, PAL.woodMid, PAL.woodLit, PAL.woodDark, true);
    drawChunkyTimberWall(c, 49, turTop + 2, 11, balY - (turTop + 2) + 1, PAL.woodMid, PAL.woodLit, PAL.woodDark, false);
    // Recessed dark wood balcony back wall
    pxRect(c, 15, balY - 13, 34, 14, PAL.ink);
    pxRect(c, 16, balY - 12, 32, 12, PAL.woodDark);
    // Waving royal blue pennant atop left timber turret
    drawWavingPennant(c, 7, turTop - 13, 13, PAL.blue, '#2d5da6', '#93c5fd', paused);

    // 3) Reinforced plank gate with iron straps inside chunky stone arch
    drawGatehouseArchway(c, 73, gy, 19, 21, 1, flash);
  } else if (lvl === 2) {
    // =========================================================================
    // TIER 2: Mortared Stone Keep
    // =========================================================================
    var sBase2 = flash ? '#c45b44' : PAL.stoneMid;
    var sLit2 = flash ? '#e88b70' : PAL.stoneLit;
    var sDark2 = flash ? '#7e3727' : PAL.stoneDark;

    // 1) Solid stone curtain & gatehouse (x = 58..95) + 3/4 shaded endcap (x = 95..104)
    drawChunkyStoneBlock(c, keepEndX - 2, gateTopY, gateFaceEndX - (keepEndX - 2) + 1, gateH, sBase2, sLit2, sDark2, false);
    // Crisp stone crenellations across gatehouse parapet
    for (var m2 = keepEndX; m2 < gateFaceEndX - 3; m2 += 9) {
      pxRect(c, m2, gateTopY - 4, 6, 5, PAL.ink);
      pxRect(c, m2 + 1, gateTopY - 3, 4, 3, sLit2);
      pxRect(c, m2 + 1, gateTopY - 3, 4, 1, PAL.stoneHi);
    }
    // 3/4 shaded right-side stone endcap
    pxRect(c, gateFaceEndX, gateTopY + 1, endcapW, gateH - 2, PAL.ink);
    pxRect(c, gateFaceEndX, gateTopY + 2, endcapW - 1, gateH - 4, sDark2);
    pxRect(c, gateFaceEndX, gateTopY + 2, endcapW - 1, 1, sBase2);
    // 3/4 endcap corner merlon
    pxRect(c, gateFaceEndX + 1, gateTopY - 3, endcapW - 2, 5, PAL.ink);
    pxRect(c, gateFaceEndX + 2, gateTopY - 2, endcapW - 4, 3, sBase2);
    pxRect(c, gateFaceEndX + 2, gateTopY - 2, endcapW - 4, 1, sLit2);

    // 2) Main Mortared Stone Keep (flush to x = 0)
    drawChunkyStoneBlock(c, 0, balY, keepEndX, keepH, PAL.stoneMid, PAL.stoneLit, PAL.stoneDark, true);
    // Flanking stone turrets + recessed royal loggia back wall
    drawChunkyStoneBlock(c, 0, turTop, 15, balY - turTop + 1, PAL.stoneMid, PAL.stoneLit, PAL.stoneDark, true);
    drawChunkyStoneBlock(c, 49, turTop, 11, balY - turTop + 1, PAL.stoneMid, PAL.stoneLit, PAL.stoneDark, false);
    pxRect(c, 15, balY - 14, 34, 15, PAL.ink);
    pxRect(c, 16, balY - 13, 32, 13, PAL.stoneDark);
    // Turret crenellations (extending flush across x = 0)
    [0, 8, 49, 55].forEach(function (mx) {
      var mw = mx === 0 ? 5 : 5;
      pxRect(c, mx, turTop - 4, mw, 5, PAL.ink);
      pxRect(c, mx === 0 ? 0 : mx + 1, turTop - 3, mx === 0 ? 4 : 3, 3, PAL.stoneLit);
      pxRect(c, mx === 0 ? 0 : mx + 1, turTop - 3, mx === 0 ? 4 : 3, 1, PAL.stoneHi);
    });
    // Mossy lower stones nestled along the grass/road base
    [2, 11, 24, 41, 56, 65].forEach(function (msx, msi) {
      var msw = (msi % 2 === 0) ? 5 : 4;
      pxRect(c, msx, gy - 4, msw, 3, '#26382f');
      pxRect(c, msx + 1, gy - 5, msw - 2, 2, '#37523f');
    });
    // Hanging royal blue banner on left keep facade + waving pennant on turret
    pxRect(c, 4, balY + 5, 9, 17, PAL.ink);
    pxRect(c, 5, balY + 6, 7, 15, PAL.blue);
    pxRect(c, 5, balY + 6, 2, 15, '#93c5fd');
    pxRect(c, 10, balY + 6, 2, 15, '#2d5da6');
    pxRect(c, 6, balY + 19, 5, 2, PAL.goldMid);
    drawWavingPennant(c, 9, turTop - 15, 12, PAL.blue, '#2d5da6', '#93c5fd', paused);

    // 3) Arched dark doorway with oak & iron-hinged double doors
    drawGatehouseArchway(c, 73, gy, 19, 22, 2, flash);
  } else if (lvl === 3) {
    // =========================================================================
    // TIER 3: Slate & Iron Citadel
    // =========================================================================
    var slBase = flash ? '#b85442' : '#3f4b5e';
    var slLit = flash ? '#de816b' : '#606d7d';
    var slDark = flash ? '#6e2e24' : '#242b38';

    // 1) Slate gatehouse (x = 58..95) + spiked iron parapet + 3/4 endcap (x = 95..104)
    drawChunkyStoneBlock(c, keepEndX - 2, gateTopY, gateFaceEndX - (keepEndX - 2) + 1, gateH, slBase, slLit, slDark, false);
    for (var m3 = keepEndX; m3 < gateFaceEndX - 3; m3 += 9) {
      pxRect(c, m3, gateTopY - 4, 6, 5, PAL.ink);
      pxRect(c, m3 + 1, gateTopY - 3, 4, 3, slLit);
      pxRect(c, m3 + 1, gateTopY - 3, 4, 1, PAL.stoneLit);
      // Iron parapet spike
      pxRect(c, m3 + 2, gateTopY - 7, 2, 3, PAL.ink);
      pxRect(c, m3 + 2, gateTopY - 6, 1, 2, PAL.stoneHi);
    }
    // 3/4 shaded slate endcap
    pxRect(c, gateFaceEndX, gateTopY + 1, endcapW, gateH - 2, PAL.ink);
    pxRect(c, gateFaceEndX, gateTopY + 2, endcapW - 1, gateH - 4, slDark);
    pxRect(c, gateFaceEndX, gateTopY + 2, endcapW - 1, 1, slBase);
    pxRect(c, gateFaceEndX + 1, gateTopY - 3, endcapW - 2, 5, PAL.ink);
    pxRect(c, gateFaceEndX + 2, gateTopY - 2, endcapW - 4, 3, slBase);
    pxRect(c, gateFaceEndX + 3, gateTopY - 6, 2, 3, PAL.ink);
    pxRect(c, gateFaceEndX + 3, gateTopY - 5, 1, 2, PAL.stoneHi);

    // 2) Main Slate Keep (flush to x = 0)
    drawChunkyStoneBlock(c, 0, balY, keepEndX, keepH, '#3f4b5e', '#606d7d', '#242b38', true);
    // Horizontal iron reinforcement band across mid-keep
    pxRect(c, 0, balY + 24, keepEndX, 3, PAL.ink);
    pxRect(c, 0, balY + 25, keepEndX - 1, 1, PAL.stoneLit);
    // Flanking slate turrets + recessed loggia back wall
    drawChunkyStoneBlock(c, 0, turTop, 15, balY - turTop + 1, '#3f4b5e', '#606d7d', '#242b38', true);
    drawChunkyStoneBlock(c, 49, turTop, 11, balY - turTop + 1, '#3f4b5e', '#606d7d', '#242b38', false);
    pxRect(c, 15, balY - 15, 34, 16, PAL.ink);
    pxRect(c, 16, balY - 14, 32, 14, '#242b38');
    // Peaked blue-slate turret roof accent on left turret (flush to x = 0, clear of King)
    pxRect(c, 0, turTop - 3, 17, 4, PAL.ink);
    pxRect(c, 0, turTop - 2, 16, 2, '#38517a');
    pxRect(c, 0, turTop - 6, 13, 4, PAL.ink);
    pxRect(c, 0, turTop - 5, 12, 2, '#2d456b');
    pxRect(c, 0, turTop - 9, 9, 4, PAL.ink);
    pxRect(c, 0, turTop - 8, 8, 2, '#5b9ef0');
    pxRect(c, 0, turTop - 11, 5, 3, PAL.ink);
    pxRect(c, 0, turTop - 10, 4, 1, '#93c5fd');
    // Right turret iron-spiked battlements
    [49, 55].forEach(function (mx3) {
      pxRect(c, mx3, turTop - 4, 5, 5, PAL.ink);
      pxRect(c, mx3 + 1, turTop - 3, 3, 3, '#606d7d');
      pxRect(c, mx3 + 2, turTop - 7, 1, 3, PAL.stoneHi);
    });
    // Gold-trimmed royal blue banner on left facade + waving banner on right turret
    pxRect(c, 4, balY + 5, 9, 17, PAL.ink);
    pxRect(c, 5, balY + 6, 7, 15, PAL.goldMid);
    pxRect(c, 6, balY + 7, 5, 13, PAL.blue);
    pxRect(c, 6, balY + 7, 2, 13, '#93c5fd');
    drawWavingPennant(c, 53, turTop - 16, 13, PAL.blue, '#1e3a6e', PAL.goldMid, paused);

    // 3) Barred iron portcullis gate + hanging warm amber lantern
    drawGatehouseArchway(c, 73, gy, 19, 23, 3, flash);
    // Hanging warm amber lantern on iron bracket left of portcullis
    var lantX = 67;
    var lantY = 149;
    pxRect(c, lantX - 3, lantY - 2, 6, 2, PAL.ink);
    pxRect(c, lantX - 2, lantY - 1, 4, 1, PAL.ironLit);
    drawTorchlightPool(c, lantX + 1, lantY + 5, 11, 8, anim.time, 0.5);
    pxRect(c, lantX - 1, lantY, 5, 7, PAL.ink);
    pxRect(c, lantX, lantY + 1, 3, 5, '#f59e0b');
    pxRect(c, lantX + 1, lantY + 2, 1, 3, (paused || Math.floor(anim.time * 6) % 2 === 0) ? '#fef08a' : '#fde047');
  } else {
    // =========================================================================
    // TIER 4: Royal Gold Stronghold
    // =========================================================================
    var gBase = flash ? '#b85442' : '#303a4a';
    var gLit = flash ? '#de816b' : '#4b586e';
    var gDark = flash ? '#6e2e24' : '#1e2533';

    // 1) Grand slate-and-gold gatehouse (x = 58..95) + 3/4 endcap (x = 95..104)
    drawChunkyStoneBlock(c, keepEndX - 2, gateTopY, gateFaceEndX - (keepEndX - 2) + 1, gateH, gBase, gLit, gDark, false);
    // Bold gold horizontal parapet cornice
    pxRect(c, keepEndX - 2, gateTopY + 1, gateFaceEndX - (keepEndX - 2) + 1, 2, PAL.goldMid);
    pxRect(c, keepEndX - 2, gateTopY + 1, gateFaceEndX - (keepEndX - 2) + 1, 1, PAL.goldLit);
    // Gold-gilded crenellations across gatehouse parapet
    for (var m4 = keepEndX; m4 < gateFaceEndX - 3; m4 += 9) {
      pxRect(c, m4, gateTopY - 5, 6, 6, PAL.ink);
      pxRect(c, m4 + 1, gateTopY - 4, 4, 4, gLit);
      pxRect(c, m4 + 1, gateTopY - 4, 4, 2, PAL.goldMid);
      pxRect(c, m4 + 1, gateTopY - 4, 4, 1, PAL.goldLit);
    }
    // 3/4 shaded right-side stronghold endcap with gold trim
    pxRect(c, gateFaceEndX, gateTopY + 1, endcapW, gateH - 2, PAL.ink);
    pxRect(c, gateFaceEndX, gateTopY + 2, endcapW - 1, gateH - 4, gDark);
    pxRect(c, gateFaceEndX, gateTopY + 2, endcapW - 1, 2, PAL.goldDark);
    pxRect(c, gateFaceEndX + 1, gateTopY - 4, endcapW - 2, 6, PAL.ink);
    pxRect(c, gateFaceEndX + 2, gateTopY - 3, endcapW - 4, 4, gBase);
    pxRect(c, gateFaceEndX + 2, gateTopY - 3, endcapW - 4, 2, PAL.goldMid);

    // 2) Main Royal Gold Stronghold Keep (flush to x = 0)
    drawChunkyStoneBlock(c, 0, balY, keepEndX, keepH, '#303a4a', '#4b586e', '#1e2533', true);
    // Bold gold belt trim across Keep
    pxRect(c, 0, balY + 1, keepEndX - 1, 2, PAL.goldMid);
    pxRect(c, 0, balY + 1, keepEndX - 1, 1, PAL.goldLit);
    pxRect(c, 0, balY + 25, keepEndX, 3, PAL.ink);
    pxRect(c, 0, balY + 26, keepEndX - 1, 1, PAL.goldMid);
    // Flanking turrets + grand royal loggia back wall
    drawChunkyStoneBlock(c, 0, turTop, 15, balY - turTop + 1, '#303a4a', '#4b586e', '#1e2533', true);
    drawChunkyStoneBlock(c, 49, turTop, 11, balY - turTop + 1, '#303a4a', '#4b586e', '#1e2533', false);
    pxRect(c, 15, balY - 16, 34, 17, PAL.ink);
    pxRect(c, 16, balY - 15, 32, 15, '#1e2533');
    // Built-in Tier 4 crimson velvet balcony drapes framing The King
    pxRect(c, 16, balY - 15, 5, 15, PAL.ink);
    pxRect(c, 17, balY - 14, 3, 13, '#991b1b');
    pxRect(c, 18, balY - 14, 1, 13, '#dc2626');
    pxRect(c, 17, balY - 7, 3, 1, PAL.goldLit);
    pxRect(c, 43, balY - 15, 5, 15, PAL.ink);
    pxRect(c, 44, balY - 14, 3, 13, '#991b1b');
    pxRect(c, 45, balY - 14, 1, 13, '#dc2626');
    pxRect(c, 44, balY - 7, 3, 1, PAL.goldLit);
    // Peaked royal blue turret cap with gleaming gold finial on left turret (flush to x = 0)
    pxRect(c, 0, turTop - 3, 17, 4, PAL.ink);
    pxRect(c, 0, turTop - 2, 16, 2, PAL.goldMid);
    pxRect(c, 0, turTop - 7, 14, 5, PAL.ink);
    pxRect(c, 0, turTop - 6, 13, 3, '#1e3a6e');
    pxRect(c, 0, turTop - 6, 13, 1, '#5b9ef0');
    pxRect(c, 0, turTop - 11, 10, 5, PAL.ink);
    pxRect(c, 0, turTop - 10, 9, 3, '#2d5da6');
    pxRect(c, 0, turTop - 10, 9, 1, '#93c5fd');
    pxRect(c, 0, turTop - 14, 6, 4, PAL.ink);
    pxRect(c, 0, turTop - 13, 5, 2, '#5b9ef0');
    // Gold finial spire atop turret peak
    pxRect(c, 2, turTop - 20, 3, 7, PAL.ink);
    pxRect(c, 3, turTop - 19, 1, 6, PAL.goldLit);
    pxRect(c, 1, turTop - 17, 5, 2, PAL.goldMid);
    // Right turret gold-gilded battlements + royal blue/gold pennant
    [49, 55].forEach(function (mx4) {
      pxRect(c, mx4, turTop - 5, 5, 6, PAL.ink);
      pxRect(c, mx4 + 1, turTop - 4, 3, 4, gLit);
      pxRect(c, mx4 + 1, turTop - 4, 3, 2, PAL.goldMid);
      pxRect(c, mx4 + 1, turTop - 4, 3, 1, PAL.goldLit);
    });
    drawWavingPennant(c, 53, turTop - 17, 13, PAL.blue, '#1e3a6e', PAL.goldLit, paused);
    // Royal gold-trimmed crimson & blue heraldic banner on left facade
    pxRect(c, 4, balY + 5, 9, 18, PAL.ink);
    pxRect(c, 5, balY + 6, 7, 16, PAL.goldMid);
    pxRect(c, 6, balY + 7, 5, 14, '#1e3a6e');
    pxRect(c, 7, balY + 9, 3, 5, PAL.goldLit);
    pxRect(c, 8, balY + 14, 1, 4, PAL.goldMid);

    // 3) Gold-trimmed barred portcullis gate + twin glowing brass braziers flanking it
    drawGatehouseArchway(c, 73, gy, 19, 23, 4, flash);
    [68, 95].forEach(function (brx, bri) {
      // Warm stepped torchlight pool onto the 3/4 dirt road & stone
      drawTorchlightPool(c, brx, gy - 2, 13, 8, anim.time, 0.3 + bri * 1.4);
      // Brass brazier stand & bowl
      pxRect(c, brx - 2, gy - 8, 5, 8, PAL.ink);
      pxRect(c, brx - 1, gy - 7, 3, 6, PAL.goldDark);
      pxRect(c, brx - 3, gy - 11, 7, 4, PAL.ink);
      pxRect(c, brx - 2, gy - 10, 5, 2, PAL.goldMid);
      pxRect(c, brx - 2, gy - 10, 5, 1, PAL.goldLit);
      // Flickering flame atop brazier
      drawPixelTorch(c, brx, gy - 11, anim.time + bri * 0.5, false);
    });
  }

  // Treasury: Buy the Enemy Army — per-column architectural royal gilding (antique gold parapet caps,
  // 2x2 brass corner rivets & L-gusset brackets, slanted doorframe gold trim, 11x12 crimson-and-navy royal
  // crown crest shield, two tall gold-capped swallowtail pennants, and sparse slow-cycling white-gold glints).
  if (isTreasuryActive('buy-enemy-army')) {
    var gild = (layout && layout.usingSprite && KEEP_GILD_ANCHORS) ? KEEP_GILD_ANCHORS[layout.col] : null;
    if (gild) {
      // 1) Multi-tone antique gold parapet caps (#9c6b12 shadow / #f5c94c gold / #fff2b2 bevel)
      for (var gci = 0; gci < gild.parapetCaps.length; gci++) {
        var cap = gild.parapetCaps[gci];
        pxRect(c, cap.x - 1, cap.y - 1, cap.w + 2, 4, PAL.ink);
        pxRect(c, cap.x, cap.y, cap.w, 1, '#f5c94c');
        pxRect(c, cap.x, cap.y + 1, cap.w, 1, '#9c6b12');
        for (var gcx = cap.x + 1; gcx < cap.x + cap.w - 2; gcx += 5) {
          pxRect(c, gcx, cap.y, 2, 1, '#fff2b2');
        }
      }

      // 2) Vertical corner brass pillar with 2x2 rivets
      if (gild.pillar) {
        var pil = gild.pillar;
        var pilH = Math.max(4, pil.yBot - pil.yTop);
        pxRect(c, pil.x - 1, pil.yTop, 4, pilH, PAL.ink);
        pxRect(c, pil.x, pil.yTop + 1, 2, pilH - 2, '#9c6b12');
        pxRect(c, pil.x, pil.yTop + 1, 1, pilH - 2, '#d9a838');
        for (var rvY = pil.yTop + 2; rvY <= pil.yBot - 4; rvY += 6) {
          pxRect(c, pil.x, rvY, 2, 2, '#f5c94c');
          pxRect(c, pil.x, rvY, 1, 1, '#fff2b2');
        }
      }

      // 3) Small L-shaped gold gusset brackets at visible front wall corners
      for (var gsi = 0; gsi < gild.gussets.length; gsi++) {
        var gus = gild.gussets[gsi];
        pxRect(c, gus.x - 1, gus.y - 1, 6, 5, PAL.ink);
        pxRect(c, gus.x, gus.y, 4, 3, '#9c6b12');
        if (gus.dir > 0) {
          pxRect(c, gus.x, gus.y, 2, 3, '#f5c94c');
          pxRect(c, gus.x, gus.y + 1, 4, 2, '#f5c94c');
          pxRect(c, gus.x, gus.y, 1, 2, '#fff2b2');
        } else {
          pxRect(c, gus.x + 2, gus.y, 2, 3, '#f5c94c');
          pxRect(c, gus.x, gus.y + 1, 4, 2, '#f5c94c');
          pxRect(c, gus.x + 3, gus.y, 1, 2, '#fff2b2');
        }
      }

      // 4) Subtle gilded vertical doorframe trim accent facing the Red Carpet
      if (gild.doorTrim) {
        var dt2 = gild.doorTrim;
        pxRect(c, dt2.x - 1, dt2.yTop, 3, dt2.h, PAL.ink);
        pxRect(c, dt2.x, dt2.yTop + 1, 1, dt2.h - 2, '#b87f16');
        for (var dty = dt2.yTop + 2; dty < dt2.yTop + dt2.h - 2; dty += 4) {
          pxRect(c, dt2.x, dty, 1, 2, '#f5c94c');
        }
        pxRect(c, dt2.x, dt2.yTop + 1, 1, 1, '#fff2b2');
      }

      // 5) Crisp 11x12 royal heraldic heater shield (crimson & navy quartered field + golden crown)
      if (gild.shield) {
        drawRoyalCrestShield(c, gild.shield.x, gild.shield.y);
      }

      // 6) Two tall gold-capped flagpoles with waving swallowtail crimson-and-gold royal pennants
      for (var pni = 0; pni < gild.pennants.length; pni++) {
        var pn = gild.pennants[pni];
        drawRoyalSwallowtailPennant(c, pn.x, pn.y, pn.poleH, pni * 1.9, paused);
      }

      // 7) Sparse slow-cycling 3x3 white-gold glint pixels sweeping across shield & parapet corner every ~5s
      if (gild.glints && !paused) {
        for (var gli = 0; gli < gild.glints.length; gli++) {
          var gl = gild.glints[gli];
          var glCycle = (anim.time + gli * 2.5) % 5.0;
          if (glCycle < 0.42) {
            var glBright = glCycle > 0.12 && glCycle < 0.30;
            pxRect(c, gl.x, gl.y, 1, 1, '#ffffff');
            if (glBright) {
              pxRect(c, gl.x - 1, gl.y, 1, 1, '#fff2b2');
              pxRect(c, gl.x + 1, gl.y, 1, 1, '#fff2b2');
              pxRect(c, gl.x, gl.y - 1, 1, 1, '#fff2b2');
              pxRect(c, gl.x, gl.y + 1, 1, 1, '#fff2b2');
            }
          }
        }
      }
    } else {
      // Procedural fallback gilded trim, royal crest shield & swallowtail pennants
      pxRect(c, 0, balY + 1, keepEndX - 1, 2, '#f5c94c');
      pxRect(c, 0, balY + 1, keepEndX - 1, 1, '#fff2b2');
      pxRect(c, 72, gy - 20, 2, 19, '#f5c94c');
      pxRect(c, 91, gy - 20, 2, 19, '#f5c94c');
      drawRoyalCrestShield(c, 21, balY + 7);
      drawRoyalSwallowtailPennant(c, 48, turTop - 15, 15, 0.0, paused);
      drawRoyalSwallowtailPennant(c, 93, gateTopY - 16, 16, 1.9, paused);
    }
  }

  // Royal Trophies: up to 12 tiny 3x3 bronze, gold & cyan pixel plaques studded neatly along unobstructed
  // per-tier wall strips (KEEP_TROPHY_ANCHORS), clearing windows, sills, arches, torches & gold trim.
  var trophyCount = getUnlockedTrophyCount();
  if (trophyCount > 0) {
    var showPlaques = Math.min(12, trophyCount);
    var trophyAnchor = (layout && layout.usingSprite && KEEP_TROPHY_ANCHORS) ? KEEP_TROPHY_ANCHORS[layout.col] : null;
    if (trophyAnchor && Array.isArray(trophyAnchor.rows) && trophyAnchor.rows.length > 0) {
      var placedPlaques = 0;
      for (var tri = 0; tri < trophyAnchor.rows.length && placedPlaques < showPlaques; tri++) {
        var tRow = trophyAnchor.rows[tri];
        var rowCols = tRow.cols || 6;
        var rowStepX = tRow.stepX || 6;
        for (var tci = 0; tci < rowCols && placedPlaques < showPlaques; tci++) {
          var tpx = Math.round(tRow.x + tci * rowStepX);
          var tpy = Math.round(tRow.y);
          var tTier = placedPlaques < 4 ? 'bronze' : (placedPlaques < 8 ? 'gold' : 'cyan');
          var tBase = tTier === 'bronze' ? '#cd7f32' : (tTier === 'gold' ? '#f5c94c' : '#38bdf8');
          var tLit = tTier === 'bronze' ? '#f3b778' : (tTier === 'gold' ? '#fef08a' : '#bae6fd');
          pxRect(c, tpx, tpy, 3, 3, PAL.ink);
          pxRect(c, tpx, tpy, 2, 2, tBase);
          pxRect(c, tpx + (tTier === 'cyan' ? 0 : 1), tpy, 1, 1, tLit);
          placedPlaques++;
        }
      }
    } else {
      var plaqueBaseX = 5;
      var plaqueBaseY = balY + 6;
      for (var tpi = 0; tpi < showPlaques; tpi++) {
        var pCol = tpi % 6;
        var pRow = Math.floor(tpi / 6);
        var px = plaqueBaseX + pCol * 6;
        var py = plaqueBaseY + pRow * 6;
        var pTier = tpi < 4 ? 'bronze' : (tpi < 8 ? 'gold' : 'cyan');
        var pBase = pTier === 'bronze' ? '#cd7f32' : (pTier === 'gold' ? '#f5c94c' : '#38bdf8');
        var pLit = pTier === 'bronze' ? '#f3b778' : (pTier === 'gold' ? '#fef08a' : '#bae6fd');
        pxRect(c, px, py, 3, 3, PAL.ink);
        pxRect(c, px, py, 2, 2, pBase);
        pxRect(c, px + (pTier === 'cyan' ? 0 : 1), py, 1, 1, pLit);
      }
    }
  }

  // P2+: Crimson velvet drapes framing the royal balcony behind The King (procedural fallback tiers 0..3)
  if (hasPrestigePerk(2) && lvl < 4 && !(layout && layout.usingSprite)) {
    var drL = 16;
    var drR = 43;
    var drTop = balY - 15;
    pxRect(c, drL, drTop, 5, 15, PAL.ink);
    pxRect(c, drL + 1, drTop + 1, 3, 13, '#991b1b');
    pxRect(c, drL + 2, drTop + 1, 1, 13, '#dc2626');
    pxRect(c, drL + 1, drTop + 8, 3, 1, PAL.goldLit);

    pxRect(c, drR, drTop, 5, 15, PAL.ink);
    pxRect(c, drR + 1, drTop + 1, 3, 13, '#991b1b');
    pxRect(c, drR + 2, drTop + 1, 1, 13, '#dc2626');
    pxRect(c, drR + 1, drTop + 8, 3, 1, PAL.goldLit);
  }

  // P12+: Hovering golden royal throne glowing behind The King inside the balcony
  if (hasPrestigePerk(12)) {
    var thBob = paused ? 0 : Math.round(Math.sin(anim.time * 2.6) * 1.4);
    var thX = balX - 9;
    var thY = balY - 22 + thBob;
    c.save();
    c.globalAlpha = 0.35 + 0.15 * Math.sin(anim.time * 7);
    pxRect(c, thX + 2, balY - 4, 14, 3, '#38bdf8');
    pxRect(c, thX + 4, balY - 3, 10, 2, '#fef08a');
    c.restore();
    pxRect(c, thX, thY, 18, 17, PAL.ink);
    pxRect(c, thX + 1, thY + 1, 16, 15, PAL.goldDark);
    pxRect(c, thX + 2, thY + 1, 14, 2, PAL.goldLit);
    pxRect(c, thX + 3, thY + 3, 12, 11, '#991b1b');
    pxRect(c, thX + 4, thY + 4, 10, 9, '#b91c1c');
    pxRect(c, thX + 1, thY - 2, 3, 3, PAL.ink);
    pxRect(c, thX + 2, thY - 1, 1, 2, PAL.goldLit);
    pxRect(c, thX + 14, thY - 2, 3, 3, PAL.ink);
    pxRect(c, thX + 15, thY - 1, 1, 2, PAL.goldLit);
    pxRect(c, thX + 8, thY + 1, 2, 2, '#38bdf8');
  }

  // P5+: Flickering blue pixel rocket thrusters & exhaust puffs under Keep & gatehouse foundation
  if (hasPrestigePerk(5)) {
    var nozzles = [12, 34, 54, endcapEndX - 12];
    var flick = paused ? 0 : (Math.floor(anim.time * 18) % 3);
    for (var ni = 0; ni < nozzles.length; ni++) {
      var nx = nozzles[ni];
      var fLen = 3 + ((flick + ni) % 3);
      pxRect(c, nx - 3, gy - 2, 6, 3, PAL.ink);
      pxRect(c, nx - 2, gy - 1, 4, 2, PAL.ironLit);
      pxRect(c, nx - 2, gy + 1, 4, fLen, '#0284c7');
      pxRect(c, nx - 1, gy + 1, 2, Math.max(1, fLen - 1), '#38bdf8');
      pxRect(c, nx - 1, gy + 1, 2, 1, '#e0f2fe');
      var puffOff = paused ? 0 : Math.floor((anim.time * 16 + ni * 5) % 7);
      c.save();
      c.globalAlpha = Math.max(0.15, 0.55 - puffOff * 0.06);
      pxRect(c, nx - 4 - Math.floor(puffOff * 0.5), gy + 2 + Math.floor(puffOff * 0.4), 2, 2, '#bae6fd');
      pxRect(c, nx + 3 + Math.floor(puffOff * 0.4), gy + 3 + Math.floor(puffOff * 0.3), 2, 1, '#94a3b8');
      c.restore();
    }
  }
}

function drawKeepOrbitingToast(c, frontPass) {
  var kAnchor = getKingAnchorBuf();
  var cx = kAnchor.x;
  var cy = kAnchor.y - 10;
  var count = 2;
  for (var i = 0; i < count; i++) {
    var ang = anim.time * 1.15 + i * Math.PI;
    var isFront = Math.sin(ang) >= 0;
    if (isFront !== frontPass) continue;
    var tx = Math.round(cx + Math.cos(ang) * 32 - 4);
    var ty = Math.round(cy + Math.sin(ang) * 10 - 3);
    // Crisp 8x7 golden toast slice with butter pat
    pxRect(c, tx, ty, 8, 7, PAL.ink);
    pxRect(c, tx + 1, ty + 1, 6, 5, '#b45309');
    pxRect(c, tx + 2, ty + 2, 4, 3, '#fde68a');
    pxRect(c, tx + 3, ty + 2, 2, 2, '#fde047');
    pxRect(c, tx + 2, ty + 1, 4, 1, '#f59e0b');
  }
}

function drawHonkChoirGeese(c) {
  if (!hasPrestigePerk(3)) return;
  var keepLayout = getActiveKeepLayout();
  var lvl = keepLayout ? keepLayout.lvl : clamp(state.wallLevel, 0, 4, 0);
  var balY = getBalconyFloorY();
  var parapetY = keepLayout
    ? (keepLayout.usingSprite ? keepLayout.gateTopY : (lvl >= 3 ? keepLayout.gateTopY - 4 : keepLayout.turretTopY))
    : (balY - 18);
  var geeseX = (keepLayout && keepLayout.usingSprite)
    ? [Math.round(keepLayout.dx + 60), Math.round(keepLayout.dx + 67)]
    : (lvl >= 3 ? [44, 51] : [2, 9]);
  var flapping = combat.honkChoirFlapTimer > 0;
  var flapFrame = flapping ? (Math.floor(anim.time * 14) % 2) : 0;

  for (var i = 0; i < geeseX.length; i++) {
    var gx = geeseX[i];
    var gy = parapetY - 8 - (flapping && flapFrame === (i % 2) ? 1 : 0);
    // Tiny crisp backup-singer goose with #14161f outline
    pxRect(c, gx, gy + 3, 6, 5, PAL.ink);
    pxRect(c, gx + 1, gy + 4, 4, 3, '#f8fafc');
    // Head & upright neck
    pxRect(c, gx + 2, gy, 4, 4, PAL.ink);
    pxRect(c, gx + 3, gy + 1, 2, 3, '#f8fafc');
    pxRect(c, gx + 4, gy + 1, 1, 1, PAL.ink);
    // Orange beak (opens wide during HONK! burst)
    pxRect(c, gx + 6, gy + 1, 2, flapping ? 2 : 1, '#f97316');
    // Tiny flapping wing during HONK!
    if (flapping) {
      pxRect(c, gx - 1, gy + (flapFrame ? 1 : 4), 2, 2, '#e2e8f0');
      pxRect(c, gx + 8, gy - 1 - (flapFrame ? 1 : 0), 1, 2, '#fde047');
    }
  }
}

// Shared dedicated Keep-stoop coordinates for Treasury: Hired Hypeman
// Strictly clear of all 11 tower pads (wall-1 starts at x=122, bot-left-0 at x=111),
// the front gate torch (x=89, y=168..180), and marching enemies (y=156..178).
function getHypemanBufPos() {
  return { x: 97, footY: 152 };
}

function getHypemanWorldPos() {
  var bp = getHypemanBufPos();
  return {
    x: bp.x / WORLD_TO_PX,
    y: CONFIG.world.groundY + (bp.footY - BUF_GY) / WORLD_TO_PX
  };
}

function drawHypeman(c) {
  if (!isTreasuryActive('hired-hypeman')) return;
  var pos = getHypemanBufPos();
  var cx = Math.round(pos.x);
  var footY = Math.round(pos.footY);
  var paused = isAmbiancePaused();
  var t = paused ? 0 : anim.time;
  var playing = combat.hypemanNoteTimer > 0;
  var idleBob = (!paused && !playing && Math.sin(t * 4.2) > 0.35) ? 1 : 0;
  var playBob = (!paused && playing && Math.floor(t * 9) % 2 === 0) ? -1 : 0;
  var bob = idleBob + playBob;

  // Dedicated carved stone royal herald stoop/terrace right beside the Keep gatehouse corner
  pxRect(c, cx - 7, footY - 1, 14, 4, PAL.ink);
  pxRect(c, cx - 6, footY, 12, 2, '#606d7d');
  pxRect(c, cx - 6, footY, 12, 1, '#93a2b3');
  pxRect(c, cx - 5, footY + 1, 10, 1, '#353e4c');

  // Unmistakable ~14x18 pixel royal trumpeter (1px #14161f outline)
  var hy = footY - 16 + bob;

  // Flowing crimson royal cape behind him
  var capeFlutter = (!paused && Math.floor(t * (playing ? 10 : 4)) % 2 === 0) ? 1 : 0;
  pxRect(c, cx - 6 - capeFlutter, hy + 6, 4, 8, PAL.ink);
  pxRect(c, cx - 5 - capeFlutter, hy + 7, 3, 6, '#8f1829');
  pxRect(c, cx - 5 - capeFlutter, hy + 7, 2, 5, '#b82236');
  pxRect(c, cx - 5 - capeFlutter, hy + 12, 3, 1, '#f5c94c');

  // Boots & legs (planted solidly on the stone stoop)
  pxRect(c, cx - 3, footY - 4, 3, 4, PAL.ink);
  pxRect(c, cx + 1, footY - 4, 3, 4, PAL.ink);
  pxRect(c, cx - 2, footY - 3, 1, 2, '#334155');
  pxRect(c, cx + 2, footY - 3, 1, 2, '#334155');
  pxRect(c, cx - 2, footY - 1, 2, 1, '#1e293b');
  pxRect(c, cx + 2, footY - 1, 2, 1, '#1e293b');

  // Crimson-and-gold royal herald tabard torso
  pxRect(c, cx - 4, hy + 6, 8, 7, PAL.ink);
  pxRect(c, cx - 3, hy + 7, 6, 5, '#b82236');
  pxRect(c, cx - 1, hy + 7, 2, 5, '#f5c94c'); // central gold heraldic stripe
  pxRect(c, cx - 3, hy + 10, 6, 1, '#8f1829'); // belt shadow
  pxRect(c, cx - 1, hy + 10, 2, 1, '#fff2b2'); // brass buckle
  // Raised arm holding trumpet
  pxRect(c, cx + 2, hy + 7 - (playing ? 1 : 0), 3, 3, PAL.ink);
  pxRect(c, cx + 2, hy + 8 - (playing ? 1 : 0), 2, 1, '#b82236');
  pxRect(c, cx + 4, hy + 8 - (playing ? 1 : 0), 1, 1, PAL.skin);

  // Expressive head + puffed rosy cheeks during active fanfare
  pxRect(c, cx - 3, hy + 1, 7, 6, PAL.ink);
  pxRect(c, cx - 2, hy + 2, 5, 4, PAL.skin);
  pxRect(c, cx - 2, hy + 2, 2, 1, PAL.skinSh);
  pxRect(c, cx + 1, hy + 3, 1, 1, PAL.ink); // bright readable eye
  if (playing) {
    // Puffed-cheek fanfare expression
    pxRect(c, cx + 2, hy + 4, 2, 2, '#f4a3b5');
    pxRect(c, cx + 3, hy + 4, 1, 1, PAL.ink);
  }

  // Plumed crimson-and-gold herald cap
  pxRect(c, cx - 4, hy - 2, 8, 4, PAL.ink);
  pxRect(c, cx - 3, hy - 1, 6, 2, '#b82236');
  pxRect(c, cx - 3, hy + 1, 6, 1, '#f5c94c'); // gold cap band
  // Fluttering white-gold cap feather plume
  var plumeTip = (!paused && Math.floor(t * 6) % 2 === 0) ? -1 : 0;
  pxRect(c, cx - 5, hy - 4 + plumeTip, 3, 3, PAL.ink);
  pxRect(c, cx - 4, hy - 3 + plumeTip, 2, 2, '#fff2b2');
  pxRect(c, cx - 4, hy - 3 + plumeTip, 1, 1, '#ffffff');

  // Bright brass flared herald trumpet angled upward toward the sky
  var hornLift = playing ? -2 : 0;
  var tx0 = cx + 4;
  var ty0 = hy + 5 + hornLift;
  // Stepped angled brass tube with 1px dark outline
  pxRect(c, tx0, ty0, 3, 3, PAL.ink);
  pxRect(c, tx0 + 2, ty0 - 1, 3, 3, PAL.ink);
  pxRect(c, tx0 + 4, ty0 - 3, 4, 5, PAL.ink); // flared bell silhouette
  pxRect(c, tx0 + 1, ty0 + 1, 2, 1, '#c98f1d');
  pxRect(c, tx0 + 2, ty0, 3, 1, '#f5c94c');
  pxRect(c, tx0 + 5, ty0 - 2, 2, 3, '#f5c94c');
  pxRect(c, tx0 + 6, ty0 - 2, 1, 3, '#fff2b2');
  // Miniature crimson-and-gold royal banner hanging beneath the trumpet
  pxRect(c, tx0 + 2, ty0 + 2, 4, 4, PAL.ink);
  pxRect(c, tx0 + 3, ty0 + 2, 2, 3, '#b82236');
  pxRect(c, tx0 + 3, ty0 + 4, 2, 1, '#f5c94c');

  // Active fanfare: 4 crisp rising golden eighth-note pixels arcing into the sky
  if (playing) {
    for (var ni = 0; ni < 4; ni++) {
      var nCycle = (t * 1.45 + ni * 0.25) % 1;
      var nx = Math.round(tx0 + 8 + nCycle * 13 + (ni % 2) * 2);
      var ny = Math.round(ty0 - 3 - nCycle * 14 - Math.sin(nCycle * Math.PI) * 3);
      var nCol = (ni % 2 === 0) ? '#f5c94c' : '#fff2b2';
      // Crisp 1px-outlined eighth-note pixel glyph
      pxRect(c, nx - 1, ny, 4, 3, PAL.ink);
      pxRect(c, nx + 1, ny - 4, 3, 5, PAL.ink);
      pxRect(c, nx, ny + 1, 2, 1, nCol);
      pxRect(c, nx + 2, ny - 3, 1, 4, nCol);
      pxRect(c, nx + 3, ny - 3, 1, 1, '#ffffff');
    }
  }
}

// Shared unobstructed perches for Treasury: Paid Paparazzi Pigeons
// Strictly clear of all 11 tower pads, tower badges, Keep King, and marching enemies.
function getPaparazziPigeonSpots() {
  var keepLayout = getActiveKeepLayout();
  var rpY = getKeepRightParapetY(keepLayout) - (isTreasuryActive('buy-enemy-army') ? 1 : 0);
  var visW = typeof getVisibleRightPx === 'function' ? getVisibleRightPx() : BUF_W;
  var spots = [
    // 0: Upper Keep right parapet rail edge (wearing tiny press hat!)
    { x: 68, y: rpY, dir: 1, pressHat: true, lanyard: false },
    // 1: Far-right upper grass bank safely past lane-3 (ends at x=310)
    { x: 328, y: UPPER_GRASS_Y + 6, dir: -1, pressHat: false, lanyard: false },
    // 2: Far-right lower grass corner safely past lane-4 (ends at x=338)
    { x: 348, y: LOWER_GRASS_Y + 8, dir: -1, pressHat: false, lanyard: true }
  ];
  if (visW >= 395) {
    // 3: Extra far-right upper grass vantage point on standard/wide viewports
    spots.push({
      x: Math.min(visW - 18, 402),
      y: UPPER_GRASS_Y + 7,
      dir: -1,
      pressHat: false,
      lanyard: false
    });
  }
  return spots;
}

function drawPaparazziPigeons(c) {
  if (!isTreasuryActive('tiny-pigeons')) return;
  var spots = getPaparazziPigeonSpots();
  var paused = isAmbiancePaused();
  var t = paused ? 0 : anim.time;

  for (var pi = 0; pi < spots.length; pi++) {
    var sp = spots[pi];
    var cx = Math.round(sp.x);
    var py = Math.round(sp.y);
    var dir = sp.dir < 0 ? -1 : 1;
    var bob = (!paused && Math.sin(t * 3.8 + pi * 2.1) > 0.45) ? -1 : 0;
    var headShift = (!paused && Math.sin(t * 1.9 + pi * 1.7) > 0.65) ? 1 : 0;

    // Mirrored pixel helper around pigeon center (cx, py) so left/right silhouettes match cleanly
    var pg = function (ox, oy, w, h, col) {
      var rx = dir > 0 ? (cx + ox) : (cx - ox - w);
      pxRect(c, rx, py + oy, w, h, col);
    };

    // Tiny orange webbed feet planted solidly on the perch
    pg(-2, -2, 1, 2, '#ea580c');
    pg(1, -2, 1, 2, '#ea580c');
    pg(-1, -1, 1, 1, '#f97316');
    pg(2, -1, 1, 1, '#f97316');

    // Rounded slate-grey pigeon body (~11x9 logical px, crisp 1px #14161f outline)
    pg(-5, -6 + bob, 9, 5, PAL.ink);
    pg(-6, -5 + bob, 2, 2, PAL.ink); // tail tip silhouette
    pg(-5, -5 + bob, 1, 1, '#475569'); // tail feather
    pg(-4, -5 + bob, 7, 3, '#94a3b8'); // main slate body
    pg(-4, -3 + bob, 6, 1, '#64748b'); // lower body shade
    // Darker wingbar stripes across folded wing
    pg(-3, -5 + bob, 4, 2, '#64748b');
    pg(-3, -4 + bob, 3, 1, '#334155');
    pg(-2, -5 + bob, 2, 1, '#cbd5e1');
    // Subtle iridescent teal & purple neck sheen pixels
    pg(1, -6 + bob, 2, 2, '#2dd4bf');
    pg(2, -5 + bob, 1, 1, '#a78bfa');

    // Optional tiny press lanyard badge pixel on breast
    if (sp.lanyard) {
      pg(2, -4 + bob, 2, 2, '#f5c94c');
      pg(2, -4 + bob, 1, 1, '#ffffff');
    }

    // Crisp rounded pigeon head, bright white eye & tiny orange beak
    pg(0 + headShift, -9 + bob, 5, 4, PAL.ink);
    pg(1 + headShift, -8 + bob, 3, 3, '#cbd5e1');
    pg(2 + headShift, -8 + bob, 2, 1, '#e2e8f0');
    pg(3 + headShift, -7 + bob, 1, 1, '#ffffff'); // bright white eye
    pg(5 + headShift, -7 + bob, 2, 1, '#f97316'); // orange beak

    // Optional tiny dark press fedora + white "PRESS" card pixel on Pigeon 0
    if (sp.pressHat) {
      pg(0 + headShift, -11 + bob, 5, 2, PAL.ink);
      pg(1 + headShift, -11 + bob, 3, 1, '#334155');
      pg(2 + headShift, -10 + bob, 2, 1, '#ffffff'); // tiny white press card tucked in band!
    }

    // Miniature black press camera & glass lens tilted toward the action
    pg(3, -6 + bob, 5, 4, PAL.ink);
    pg(4, -5 + bob, 3, 2, '#1e293b');
    pg(4, -5 + bob, 2, 1, '#475569');
    pg(6, -5 + bob, 1, 2, '#7dd3fc'); // camera lens glint
    pg(5, -7 + bob, 2, 1, '#cbd5e1'); // tiny top flashbulb shoe

    // Gentle, strictly local white 4-point starburst camera flash (~0.18s decay, never full-screen)
    if (combat.pigeonFlashTimer > 0 && (combat.pigeonFlashIdx % spots.length) === pi) {
      var flFrac = clamp(combat.pigeonFlashTimer / 0.18, 0, 1, 0);
      var flArm = flFrac > 0.55 ? 4 : (flFrac > 0.25 ? 3 : 2);
      var fx = cx + dir * 7;
      var fy = py - 5 + bob;
      c.save();
      c.globalAlpha = Math.min(0.95, 0.45 + flFrac * 0.55);
      // Tapered 4-point pixel starburst centered right on the lens
      pxRect(c, fx - flArm, fy, flArm * 2 + 1, 1, '#fff6d6');
      pxRect(c, fx, fy - flArm, 1, flArm * 2 + 1, '#fff6d6');
      pxRect(c, fx - 1, fy - 1, 3, 3, '#ffffff');
      if (flArm >= 3) {
        pxRect(c, fx - 2, fy - 2, 1, 1, '#fef08a');
        pxRect(c, fx + 2, fy - 2, 1, 1, '#fef08a');
        pxRect(c, fx - 2, fy + 2, 1, 1, '#fef08a');
        pxRect(c, fx + 2, fy + 2, 1, 1, '#fef08a');
      }
      c.restore();
    }
  }
}

function drawKingInKeep(c) {
  var outfit = getEquippedItem('outfit');
  var mood = getAutoPersonality();
  var paused = isAmbiancePaused() && !state.gameOver;
  var hpRatio = state.wallHp / Math.max(1, getWallSpec().maxHp);
  var panicked = hpRatio <= 0.3 && !state.gameOver;
  // Stand the strictly symmetrical 24x28 King solidly inside the elevated royal balcony
  var kAnchor = getKingAnchorBuf();
  var balY = kAnchor.y;
  var kx = kAnchor.x - 12;
  var ky = balY - 25;

  // P6+: Tiny translucent golden satellite echo-goose hovering beside the King
  if (hasPrestigePerk(6)) {
    var egBob = paused ? 0 : Math.round(Math.sin(anim.time * 4.2) * 1.8);
    var egRec = anim.weaponRecoil > 0.2 ? -1 : 0;
    var egx = (kx >= 10) ? (kx - 8 + egRec) : (kx + 22 + egRec);
    var egy = ky + 2 + egBob;
    c.save();
    c.globalAlpha = 0.78;
    pxRect(c, egx, egy + 4, 8, 5, PAL.ink);
    pxRect(c, egx + 1, egy + 5, 6, 3, '#fde047');
    pxRect(c, egx + 3, egy, 5, 5, PAL.ink);
    pxRect(c, egx + 4, egy + 1, 3, 4, '#fef08a');
    pxRect(c, egx + 6, egy + 2, 1, 1, PAL.ink);
    pxRect(c, egx + 8, egy + 2, 2, 1, '#f97316');
    // Subtle sparkle aura pip
    if (!paused && Math.floor(anim.time * 6) % 2 === 0) {
      pxRect(c, egx + 2, egy - 2, 1, 1, '#fef08a');
    }
    c.restore();
  }

  pxRect(c, kx + 6, balY, 12, 1, PAL.ink);
  drawKingPixel(c, outfit, state.equipped.face, state.equipped.head, state.equipped.prop, kx, ky, {
    time: anim.time,
    paused: paused,
    panicked: panicked,
    cringe: anim.cringe,
    blinkOpen: anim.blinkOpen,
    happy: anim.waveClearTimer > 0 || anim.bounce > 0.2,
    jump: anim.bounce > 0.25,
    mood: mood,
    prestigeLevel: getPrestigeLevel(),
    secondCrown: isTreasuryActive('second-crown'),
    equippedWeapon: state.equippedKingWeapon,
    kingAnimTimer: anim.kingAnimTimer,
    kingAnimType: anim.kingAnimType,
    rageBeak: easterFx.kingRageTimer > 0
  });

  // Late-night micro-egg (12-4 AM): occasional tiny pixel "Z" drifting up from King while paused
  if (paused && easterFx.lateNightZParticles.length > 0) {
    for (var zi = 0; zi < easterFx.lateNightZParticles.length; zi++) {
      var zp = easterFx.lateNightZParticles[zi];
      var zx = Math.round(kx + 18 + zp.dx);
      var zy = Math.round(ky - 4 - zp.dy);
      pxRect(c, zx, zy, 3, 1, '#c7d2fe');
      pxRect(c, zx + 1, zy + 1, 1, 1, '#c7d2fe');
      pxRect(c, zx, zy + 2, 3, 1, '#a5b4fc');
    }
  }

  // Badger Barista T2C (Royal Cortado Delivery): golden steam aura around The King while active
  if (combat.kingCortadoTimer > 0) {
    var cPh = paused ? 0 : Math.floor(anim.time * 8) % 4;
    var cFlick = paused ? 0 : (Math.floor(anim.time * 12) % 2);
    // Tiny steaming cortado cup sitting on the balcony ledge beside The King
    pxRect(c, kx + 22, balY - 7, 5, 6, PAL.ink);
    pxRect(c, kx + 23, balY - 6, 3, 4, '#f8fafc');
    pxRect(c, kx + 23, balY - 6, 3, 1, '#d97706');
    pxRect(c, kx + 27, balY - 5, 1, 2, '#f8fafc');
    // Golden steam wisps & warm aura sparkles framing The King
    pxRect(c, kx + 23 + (cPh % 2), balY - 9 - (cPh % 3), 1, 2, '#fef08a');
    pxRect(c, kx + 25 - (cPh % 2), balY - 11 - ((cPh + 1) % 3), 1, 1, '#fde047');
    pxRect(c, kx + 2 + cFlick, ky + 6 - (cPh % 3), 1, 2, '#fde047');
    pxRect(c, kx + 20 - cFlick, ky + 4 - ((cPh + 2) % 3), 1, 2, '#fef08a');
    pxRect(c, kx + 5, ky + 14 - cFlick, 1, 1, '#f59e0b');
    pxRect(c, kx + 19, ky + 12 + cFlick, 1, 1, '#fde047');
  }
}

function drawKeepFrontArch(c) {
  var keepLayout = getActiveKeepLayout();
  var balX = keepLayout ? keepLayout.balX : 37;
  var balY = getBalconyFloorY();
  var lvl = keepLayout ? keepLayout.lvl : clamp(state.wallLevel, 0, 4, 0);
  var bw = keepLayout ? keepLayout.balWidth : 34;
  var bx = Math.round(balX - bw * 0.5);

  if (keepLayout && keepLayout.usingSprite) {
    // Layer cropped foreground balustrade rail / crenellation strips from the active keep frame
    // over The King's lower legs/feet so he stands genuinely inside the upper balcony on all 4 tiers.
    if (keepLayout.entry && keepLayout.entry.img && keepLayout.cellBounds &&
        keepLayout.anchor && Array.isArray(keepLayout.anchor.frontRailRects)) {
      var railImg = keepLayout.entry.img;
      var railCols = (KEEP_SPRITE_META && KEEP_SPRITE_META.cols) ? KEEP_SPRITE_META.cols : 4;
      var railFw = Math.floor(railImg.naturalWidth / railCols);
      var railCb = keepLayout.cellBounds;
      var sxRatio = keepLayout.dw / Math.max(1, railCb.w);
      var syRatio = keepLayout.dh / Math.max(1, railCb.h);
      var railRects = keepLayout.anchor.frontRailRects;
      c.imageSmoothingEnabled = false;
      for (var ri = 0; ri < railRects.length; ri++) {
        var rr = railRects[ri];
        var rSrcX = Math.round(keepLayout.col * railFw + railCb.x + rr.x / Math.max(0.01, sxRatio));
        var rSrcY = Math.round(railCb.y + rr.y / Math.max(0.01, syRatio));
        var rSrcW = Math.max(1, Math.round(rr.w / Math.max(0.01, sxRatio)));
        var rSrcH = Math.max(1, Math.round(rr.h / Math.max(0.01, syRatio)));
        var rDstX = Math.round(keepLayout.dx + rr.x);
        var rDstY = Math.round(keepLayout.dy + rr.y);
        c.drawImage(railImg, rSrcX, rSrcY, rSrcW, rSrcH, rDstX, rDstY, Math.round(rr.w), Math.round(rr.h));
      }
    }
    // Layer compact P2+ velvet valance & gold tassels neatly along the front balcony lip.
    if (hasPrestigePerk(2)) {
      var vx = bx + 2;
      var vw = Math.max(16, bw - 4);
      var vy = balY - 1;
      pxRect(c, vx, vy, vw, 4, PAL.ink);
      pxRect(c, vx + 1, vy + 1, vw - 2, 2, '#991b1b');
      pxRect(c, vx + 1, vy + 1, vw - 2, 1, '#dc2626');
      for (var tsxSprite = vx + 2; tsxSprite <= vx + vw - 4; tsxSprite += 6) {
        pxRect(c, tsxSprite, vy + 3, 3, 3, PAL.ink);
        pxRect(c, tsxSprite + 1, vy + 3, 1, 2, PAL.goldLit);
      }
    }
  } else {
    var railCol = lvl <= 1 ? PAL.woodLit : (lvl === 2 ? PAL.stoneLit : (lvl === 3 ? '#7c8ba1' : PAL.goldLit));
    var railDark = lvl <= 1 ? PAL.woodDark : (lvl === 2 ? PAL.stoneDark : PAL.ironDark);
    var railTop = balY - 6;

    // Crisp 1px #14161f-outlined waist-high balustrade drawn across The King's lower legs (procedural fallback)
    pxRect(c, bx - 1, railTop, bw + 2, 3, PAL.ink);
    pxRect(c, bx, railTop + 1, bw, 1, lvl === 4 ? PAL.goldMid : railCol);
    pxRect(c, bx - 1, balY, bw + 2, 3, PAL.ink);
    pxRect(c, bx, balY + 1, bw, 1, lvl === 4 ? PAL.goldMid : railCol);
    for (var px = bx + 2; px <= bx + bw - 4; px += 6) {
      pxRect(c, px, railTop + 2, 3, balY - railTop - 1, PAL.ink);
      pxRect(c, px + 1, railTop + 2, 1, balY - railTop - 2, railDark);
    }
    if (lvl >= 2) {
      var midX = Math.round(bx + bw / 2) - 2;
      pxRect(c, midX, railTop + 1, 4, 4, PAL.ink);
      pxRect(c, midX + 1, railTop + 2, 2, 2, PAL.goldMid);
    }

    // Tier 4 or P2+: Crimson velvet valance & hanging gold tassels along the royal balcony rail
    if (lvl === 4 || hasPrestigePerk(2)) {
      pxRect(c, bx, railTop + 2, bw, 4, PAL.ink);
      pxRect(c, bx + 1, railTop + 3, bw - 2, 2, '#991b1b');
      pxRect(c, bx + 1, railTop + 3, bw - 2, 1, '#dc2626');
      if (hasPrestigePerk(2)) {
        for (var tsx = bx + 2; tsx <= bx + bw - 4; tsx += 6) {
          pxRect(c, tsx, railTop + 5, 3, 3, PAL.ink);
          pxRect(c, tsx + 1, railTop + 5, 1, 2, PAL.goldLit);
          pxRect(c, tsx + 1, railTop + 7, 1, 1, PAL.goldMid);
        }
      } else {
        pxRect(c, bx + 1, railTop + 4, bw - 2, 1, PAL.goldMid);
      }
    }
  }

  // P3+: 2 backup-singer geese perched atop the Keep parapet
  drawHonkChoirGeese(c);

  // P10+: Floating golden toast circling in front of the Keep (front-half of orbit)
  if (hasPrestigePerk(10)) {
    drawKeepOrbitingToast(c, true);
  }
}

// Smooth twilight RGB LED wave sampler for Treasury: LED Gaming Fence (#5b9ef0 -> #b68df5 -> #5de4c7 -> #f5c94c)
function sampleLaserLawnColor(phase) {
  var stops = [
    [91, 158, 240],  // #5b9ef0 twilight royal blue
    [182, 141, 245], // #b68df5 twilight violet
    [93, 228, 199],  // #5de4c7 twilight mint-cyan
    [245, 201, 76]   // #f5c94c royal gold
  ];
  var wrapped = ((phase % stops.length) + stops.length) % stops.length;
  var i0 = Math.floor(wrapped);
  var i1 = (i0 + 1) % stops.length;
  var f = wrapped - i0;
  var r = Math.round(stops[i0][0] + (stops[i1][0] - stops[i0][0]) * f);
  var g = Math.round(stops[i0][1] + (stops[i1][1] - stops[i0][1]) * f);
  var b = Math.round(stops[i0][2] + (stops[i1][2] - stops[i0][2]) * f);
  return 'rgb(' + r + ',' + g + ',' + b + ')';
}

function drawPixelLedStripH(c, x0, y0, len, waveBase, rimAbove, rimBelow, bracketed) {
  if (len <= 4) return;
  var ix = Math.round(x0);
  var iy = Math.round(y0);
  // 1px #14161f dark housing channel framing the RGB LED tube
  pxRect(c, ix, iy - 1, len, 3, PAL.ink);
  // Continuous smooth-flowing twilight RGB wave (#5b9ef0 -> #b68df5 -> #5de4c7 -> #f5c94c)
  var cols = [];
  for (var dx = 0; dx < len; dx++) {
    var col = sampleLaserLawnColor(waveBase + dx * 0.065);
    cols.push(col);
    c.fillStyle = col;
    c.fillRect(ix + dx, iy, 1, 1);
  }
  // Crisp 1px pixel-snapped colored rim tint kissing only immediately adjacent wall/grass pixels (zero blur)
  if (rimAbove || rimBelow) {
    c.save();
    if (rimAbove) {
      c.globalAlpha = 0.25;
      for (var ra = 1; ra < len - 1; ra++) {
        c.fillStyle = cols[ra];
        c.fillRect(ix + ra, iy - 2, 1, 1);
      }
    }
    if (rimBelow) {
      c.globalAlpha = 0.24;
      for (var rb = 1; rb < len - 1; rb++) {
        c.fillStyle = cols[rb];
        c.fillRect(ix + rb, iy + 2, 1, 1);
      }
    }
    c.restore();
  }
  // Bright 1x1 / 2x1 diode specular pixels spaced evenly inside the casing
  c.fillStyle = '#ffffff';
  for (var bx = 3; bx < len - 3; bx += 6) {
    c.fillRect(ix + bx, iy, (bx % 12 === 3 && bx + 1 < len - 2) ? 2 : 1, 1);
  }
  // Matte-slate bolted mounting brackets / end-caps so strip reads as mounted gamer hardware
  if (bracketed) {
    // Left end-cap bracket
    pxRect(c, ix - 1, iy - 1, 2, 3, PAL.ink);
    pxRect(c, ix, iy - 1, 1, 3, '#475569');
    pxRect(c, ix, iy - 1, 1, 1, '#94a3b8');
    // Right end-cap bracket
    pxRect(c, ix + len - 1, iy - 1, 2, 3, PAL.ink);
    pxRect(c, ix + len - 1, iy - 1, 1, 3, '#475569');
    pxRect(c, ix + len - 1, iy - 1, 1, 1, '#94a3b8');
    // Center mounting clasp on longer strips
    if (len >= 26) {
      var midX = ix + Math.floor(len / 2);
      pxRect(c, midX, iy - 1, 2, 3, PAL.ink);
      pxRect(c, midX, iy - 1, 1, 3, '#475569');
      pxRect(c, midX, iy - 1, 1, 1, '#94a3b8');
    }
  }
}

function drawKeepLedFlankFence(c, baseY, waveBase) {
  // Short 3-stanchion low RGB perimeter fence tucked beside the Keep's upper-right flank
  // (clears hired-hypeman stoop at x=90..104 when active, and stops strictly before wall-1 pad at x=137)
  var posts = isTreasuryActive('hired-hypeman') ? [106, 114, 122] : [88, 99, 110];
  var railY = Math.round(baseY - 4);
  var firstX = posts[0];
  var lastX = posts[posts.length - 1];

  // Low encased RGB LED rail connecting the stanchion posts
  drawPixelLedStripH(c, firstX + 1, railY, Math.max(4, lastX - firstX - 1), waveBase + 1.8, false, true, false);

  // Dark pixel stanchion bollard posts with tiny glowing RGB tip diodes
  for (var pi = 0; pi < posts.length; pi++) {
    var px0 = posts[pi];
    pxRect(c, px0 - 1, baseY - 6, 3, 7, PAL.ink);
    pxRect(c, px0, baseY - 5, 1, 5, '#475569');
    pxRect(c, px0, baseY - 2, 1, 2, '#353e4c');
    // Glowing RGB cap pixel on top of each stanchion
    c.fillStyle = sampleLaserLawnColor(waveBase + 1.8 + (px0 - firstX) * 0.08);
    c.fillRect(px0, baseY - 6, 1, 1);
  }
}

// Front gatehouse interactive props & Caustic Toad wall talent overlays
function drawFrontWall(c) {
  var keepLayout = getActiveKeepLayout();
  var x = wxToPx(CONFIG.world.wallX); // 66
  var w = Math.round(CONFIG.world.wallW * WORLD_TO_PX); // 37
  var frontX = keepLayout ? (keepLayout.dx + keepLayout.dw - 11) : (x + w - 10);
  var frontW = 11;
  var topY = keepLayout ? keepLayout.gateTopY : wyToPx(CONFIG.world.parapetY);
  var gy = keepLayout ? keepLayout.groundBottomY : BUF_GY;

  // Treasury: LED Gaming Fence — cohesive, architecturally mounted RGB Gaming Rig per Keep tier
  // (bracketed parapet/ledge LED bezels + short 3-stanchion right-flank fence, zero overlap with moat or tower '+' pads)
  if (isTreasuryActive('laser-lawn')) {
    var ledWave = isSimPaused() ? 0 : (anim.time * 1.15);
    var ledRig = (keepLayout && keepLayout.usingSprite && KEEP_LED_RIG) ? KEEP_LED_RIG[keepLayout.col] : null;
    if (ledRig && Array.isArray(ledRig.strips)) {
      for (var lsi = 0; lsi < ledRig.strips.length; lsi++) {
        var st = ledRig.strips[lsi];
        drawPixelLedStripH(c, st.x, st.y, st.len, ledWave + (st.phase || 0), st.rimAbove, st.rimBelow, true);
      }
      drawKeepLedFlankFence(c, ledRig.flankFenceY || 151, ledWave);
    } else {
      // Procedural fallback bracketed bezel + flank stanchions
      drawPixelLedStripH(c, 4, topY + 2, 36, ledWave, false, true, true);
      drawKeepLedFlankFence(c, 151, ledWave);
    }
  }

  // Front flickering pixel torch (can be blown out for 4s by clicking 3x within 2s)
  var torchDrawX = keepLayout ? Math.round(keepLayout.dx + keepLayout.dw + 3) : (x + w + 5);
  var torchBaseY = gy - 2; // Flush against the lower edge of the 3/4 dirt road
  if (easterFx.frontTorchOutTimer > 0) {
    var txOut = Math.round(torchDrawX);
    var tyOut = Math.round(torchBaseY - 12);
    pxRect(c, txOut - 1, tyOut, 3, 12, PAL.ink);
    pxRect(c, txOut, tyOut + 1, 1, 11, PAL.woodMid);
    pxRect(c, txOut, tyOut - 1, 1, 1, '#475569');
    // Faint rising grey smoke pixel
    var smOff = isSimPaused() ? 0 : (Math.floor(anim.time * 5) % 4);
    pxRect(c, txOut + (smOff % 2), tyOut - 3 - smOff, 1, 1, '#94a3b8');
  } else {
    // Soft warm low-alpha torchlight pool on stone & road beneath front torch
    drawTorchlightPool(c, torchDrawX, torchBaseY - 3, 12, 7, anim.time, 0.9);
    drawPixelTorch(c, torchDrawX, torchBaseY - 12, anim.time, true);
  }

  // P7+: Crisp pixel lawn sign staked near the front gate flipping "NO SQUIRRELS" / "BRING GOLD"
  if (hasPrestigePerk(7)) {
    var lsx = Math.max(x + w + 14, torchDrawX + 9);
    var flipPeriod = CONFIG.prestigeRewards.lawnSignFlipSec;
    var flipPhase = (anim.time % flipPeriod) / flipPeriod;
    var edgeOn = flipPhase > 0.96 || flipPhase < 0.03;
    // Wooden stake grounded at BUF_GY
    pxRect(c, lsx - 1, BUF_GY - 11, 3, 12, PAL.ink);
    pxRect(c, lsx, BUF_GY - 10, 1, 10, PAL.woodLit);
    // Sign board
    var sbW = edgeOn ? 4 : 18;
    var sbX = lsx - Math.floor(sbW / 2);
    var sbY = BUF_GY - 18;
    pxRect(c, sbX, sbY, sbW, 9, PAL.ink);
    if (!edgeOn) {
      var isGoldFace = Math.floor(anim.time / flipPeriod) % 2 === 1;
      pxRect(c, sbX + 1, sbY + 1, sbW - 2, 7, isGoldFace ? '#fef08a' : '#f1f5f9');
      pxRect(c, sbX + 1, sbY + 1, sbW - 2, 1, isGoldFace ? '#f59e0b' : '#ef4444');
      pxRect(c, sbX + 3, sbY + 3, sbW - 6, 1, PAL.ink);
      pxRect(c, sbX + 4, sbY + 5, sbW - 8, 1, isGoldFace ? '#b45309' : '#dc2626');
    } else {
      pxRect(c, sbX + 1, sbY + 1, 2, 7, PAL.woodMid);
    }
  }

  // Caustic Toad T2 (Swamp-Glue Masonry): grey-and-lime pixel "swamp-tape" cross-braces on the Front Wall
  if (findBestTowerWithTalent('duct-tape-masonry')) {
    var tapeY1 = Math.max(topY + 4, gy - 26);
    var tapeY2 = gy - 14;
    pxRect(c, frontX + 1, tapeY1, 9, 4, PAL.ink);
    pxRect(c, frontX + 2, tapeY1 + 1, 7, 2, '#94a3b8');
    pxRect(c, frontX + 3, tapeY1 + 1, 2, 1, '#a3e635');
    pxRect(c, frontX + 6, tapeY1 + 2, 2, 1, '#bef264');
    pxRect(c, frontX + 2, tapeY2, 7, 4, PAL.ink);
    pxRect(c, frontX + 3, tapeY2 + 1, 5, 2, '#cbd5e1');
    pxRect(c, frontX + 4, tapeY2 + 1, 3, 1, '#84cc16');
  }

  // Caustic Toad T1 (Spiteful Brambles): thorny lime-dripping vine hugging the Front Wall edge (clear of the gate torch)
  if (findBestTowerWithTalent('spite-spikes')) {
    var brDrip = isSimPaused() ? 0 : (Math.floor(anim.time * 4) % 2);
    var brX = frontX + frontW - 2; // Right stone edge of the wall, leaving a gap before torchDrawX
    var vineTop = topY + 4;
    var vineBot = gy - 3;
    // Vertical meandering olive vine stem with dark ink edge
    for (var vy = vineTop; vy <= vineBot; vy += 2) {
      var sway = ((vy - vineTop) % 8 < 4) ? 0 : -1;
      var vx = brX + sway;
      pxRect(c, vx - 1, vy, 3, 2, PAL.ink);
      pxRect(c, vx, vy, 1, 2, ((vy - vineTop) % 6 === 0) ? '#65a30d' : '#3f6212');
    }
    // Alternating pointed thorn spurs & small lime drips (kept <= frontX + frontW near the torch)
    var thornIdx = 0;
    for (var ty = vineTop + 3; ty <= vineBot - 3; ty += 9) {
      var nearTorch = ty >= gy - 20;
      var spurRight = (thornIdx % 2 === 0) && !nearTorch;
      if (spurRight) {
        // Upper right-pointing thorn barb (above the torch flame)
        pxRect(c, brX + 1, ty - 1, 3, 3, PAL.ink);
        pxRect(c, brX + 1, ty, 2, 1, '#65a30d');
        pxRect(c, brX + 2, ty, 1, 1, '#bef264');
      } else {
        // Left-tucked thorn & dripping venom pixel (clear of the torch)
        pxRect(c, brX - 3, ty - 1, 3, 3, PAL.ink);
        pxRect(c, brX - 2, ty, 2, 1, '#84cc16');
        pxRect(c, brX - 2, ty + brDrip, 1, 1, '#bef264');
      }
      thornIdx++;
    }
    // Small low bramble tuft grounded at the wall base
    pxRect(c, brX - 4, gy - 4, 6, 4, PAL.ink);
    pxRect(c, brX - 3, gy - 3, 4, 2, '#3f6212');
    pxRect(c, brX - 2, gy - 3, 2, 1, '#84cc16');
    pxRect(c, brX, gy - 2, 1, 1, '#bef264');
  }

  // Caustic Toad T3 (Tidal Drool Surge): bubbling swamp-cauldron spout on the wall parapet
  if (findBestTowerWithTalent('boiling-oil-surplus')) {
    var spY = topY - 4;
    var spBub = isSimPaused() ? 0 : (Math.floor(anim.time * 6) % 3);
    pxRect(c, frontX + 4, spY - 3, 8, 6, PAL.ink);
    pxRect(c, frontX + 5, spY - 2, 6, 4, PAL.ironDark);
    pxRect(c, frontX + 5, spY - 2, 6, 1, '#84cc16');
    pxRect(c, frontX + 11, spY - 2, 3, 3, PAL.ink);
    pxRect(c, frontX + 11, spY - 1, 2, 1, '#a3e635');
    pxRect(c, frontX + 6 + (spBub % 2), spY - 4 - (spBub === 2 ? 1 : 0), 2, 1, '#bef264');
    pxRect(c, frontX + 12, spY + 1 + (spBub % 2), 1, 1, '#84cc16');
  }

  // Duct-Tape Masonry BOING! green shield-ripple flash on Front Wall
  if (combat.wallRippleTimer > 0) {
    var wrFrac = clamp(combat.wallRippleTimer / 0.34, 0, 1, 0);
    var wrOff = Math.round((1 - wrFrac) * 6);
    c.save();
    c.globalAlpha = Math.min(0.95, wrFrac * 1.4);
    pxRect(c, frontX + frontW + wrOff, topY, 3, gy - topY, '#84cc16');
    pxRect(c, frontX + frontW + wrOff + 1, topY + 2, 1, Math.max(4, gy - topY - 4), '#ecfccb');
    c.restore();
  }

  // Boiling Oil Surplus (Tidal Drool Surge): tall crested lime-gold tidal wave VFX in front of wall
  if (combat.boilingOilFx > 0) {
    var waveFrac = 1 - combat.boilingOilFx / 0.65;
    var waveW = Math.round(14 + waveFrac * 52);
    var waveH = Math.max(6, Math.round(16 * Math.sin(clamp(waveFrac, 0.08, 0.95, 0.5) * Math.PI) + 4));
    var wx0 = frontX + frontW;
    pxRect(c, wx0, gy - Math.round(waveH * 0.55) - 1, waveW + 1, Math.round(waveH * 0.55) + 2, PAL.ink);
    pxRect(c, wx0, gy - Math.round(waveH * 0.55), waveW, Math.round(waveH * 0.55), '#65a30d');
    pxRect(c, wx0 + 2, gy - Math.round(waveH * 0.55), Math.max(4, waveW - 4), 2, '#a3e635');
    var crestX = wx0 + waveW - 8;
    pxRect(c, crestX - 1, gy - waveH - 1, 10, waveH + 2, PAL.ink);
    pxRect(c, crestX, gy - waveH, 8, waveH, '#84cc16');
    pxRect(c, crestX + 1, gy - waveH, 6, 3, '#bef264');
    pxRect(c, crestX + 3, gy - waveH - 1, 4, 2, '#fef08a');
    pxRect(c, crestX + 7, gy - waveH + 2, 2, 2, '#fde047');
  }
}

// ---- Pixel Enemy Sprites (Left-Facing Squirrel Army — 10 types) ----
var ENEMY_SPRITES = {
  footman: [
    '..oo....oooo..',
    '.oCCo..oCCCCo.',
    'oCeCCooCCACCo.',
    'oCiCCoCCACCCC.',
    'oCCCtCCoCACCCo',
    '.oCCtCCoCCCCo.',
    '..oCtCCCCoCo..',
    '..oCtCCCCCo...',
    '...oCCCCCCo...',
    '...oAAooAAo...',
    '...ooo..ooo...'
  ],
  runner: [
    '..oo...ooo.',
    '.oCCo.oCCCo',
    'oCeCCoCACCo',
    'oCCCtCCACCo',
    '.oCtCCCCCo.',
    '..oCCCCCCo.',
    '..oAAooAAo.',
    '..ooo..ooo.'
  ],
  brute: [
    '....ooo......oooooo...',
    '...oCCCo...ooCCCCCCoo.',
    '..oCCCCCo.oCCAAAAACCo.',
    '.oCCeCCCCoCCACCCCCCCCo',
    'oCCCiCCCCoCCoACCCCCCCo',
    'oCCCCCCCCoCCoCACCCCCCo',
    'oCCCttCCCoCCoCCCCCCCCo',
    '.oCCtttCCCooCCCCCCACCo',
    '.oACtttCCCCoCCCCCCACo.',
    'oCCCttttCCCCooCCCCCo..',
    'oACCttttCCCCCCoCCCo...',
    'oCCCttttCCCCCCoCCo....',
    '.oACttttCCCCCCCCo.....',
    '.oAACttCCCCCCCCo......',
    '..oAACCCCCCCCCo.......',
    '...oAAAAooAAAAo.......',
    '...oAAAAooAAAAo.......',
    '...ooooo..ooooo.......'
  ],
  ram: [
    '.....ooo.............',
    '....oCCCo......oooo..',
    '...oCeCCCo...ooCCCCo.',
    '..oCiCCCCoo.oCCAAACCo',
    '.ooCCCCCCooooCACCCCCo',
    'oAAtCCCCCCCCCCCCCCCoo',
    'oAAttCCCCCCCCCCCCAAo.',
    'oAAtttCCCCCCCCCAAoo..',
    '.ooAttttCCCCCAAoo....',
    '...ooAttttCAAoo......',
    '.....ooAAAAoo........',
    '......oAAAAo.........',
    '.......oooo..........'
  ],
  boss: [
    '.........o..o..o........oooooooo....',
    '........ogggggggo.....ooCCCCCCCCoo..',
    '.......ooggCCCggoo...oCCAAAAAAAACCo.',
    '......ooCCCCCCCCCCo.oCCACCCCCCCCCCCo',
    '.....oCCeCCCCCCCCCooCCACCCCCCCCCCCCo',
    '....oCCeiCCCCCCCACoCCACCCCCCCCCCCCCo',
    '...oCCCeeCCCCCCoCCoCCoAAACCCCCCCCCCo',
    '...oCCCCCCCCCCCoCCoCCoCCCCCCCCCCCCCo',
    '....oCCCttCCCCCooCCooCCCCCCCCCCCCCo.',
    '...ooboCCtttCCCCCCoCCCCCCCCCCCCCCCo.',
    '..obbbboCCtttCCCCCoCCCCCCCCCCCCCCCo.',
    '.obbbbboACtttCCCCCoCCCCCCCCCCCCACCo.',
    '.onnnnnoACttttCCCCoCCCCCCCCCCCACCo..',
    '.onnnnnoACttttCCCCooCCCCCCCCCCACo...',
    '..onnnnoAACtttCCCCCoCCCCCCCCCACo....',
    '...onnooAACttttCCCCoCCCCCCCCCo......',
    '....oo..oACttttCCCCCooCCCCCCo.......',
    '........oACCttttCCCCCCoCCCCo........',
    '........oCCCttttCCCCCCCCCCo.........',
    '........oCCCttttCCCCCCCCCo..........',
    '........oACCttttCCCCCCCCo...........',
    '........oAACtttCCCCCCCCo............',
    '.........oAACCCCCCCCCCoo............',
    '.........oCCCCCCCCCCCCo.............',
    '..........oCCCCCCCCCCo..............',
    '..........oCCCCooCCCCo..............',
    '..........oAAAAooAAAAo..............',
    '.........oAAAAAoAAAAAAo.............',
    '.........oAAAAAoAAAAAAo.............',
    '.........oooooooooooooo.............'
  ],
  hopper: [
    '..oo....ooo..',
    '.oCCo..oCCCo.',
    'oCeCCooCACCo.',
    'oCCCtCCACCCC.',
    '.oCCtCCCCoCo.',
    '..oCCCCCCCo..',
    '...oCCCCCo...',
    '..oAAo..oAo..',
    '.oAAo...oAAo.',
    '.ooo.....ooo.'
  ],
  shielder: [
    '..oo..oo....oooo..',
    '.obbooCCo..oCCCCo.',
    'obbbboCeCooCCACCo.',
    'onnnboCCCoCCACCCC.',
    'onnnboCCtCCoCCCCCo',
    'onnnboCCtCCoCCCCo.',
    'onnnboACtCCCCACo..',
    'onnnboAACCCCCCCo..',
    'obbbboAACCCCCCo...',
    'obbbboACCCCCCCo...',
    '.obbo.oCCCCCCo....',
    '..oo..oAAooAAo....',
    '......oAAooAAo....',
    '......ooo..ooo....'
  ],
  burrower: [
    '..oo....oooo..',
    '.oCCo..oCCCCo.',
    'oCeCCooCCACCo.',
    'oCiCCoCCACCCC.',
    'oCCCtCCoCACCCo',
    '.oCCtCCoCCCCo.',
    '..oAtCCCCoCo..',
    '..oAtCCCCCo...',
    '...oCCCCCCo...',
    '..oAAAooAAAo..',
    '..oooo..oooo..'
  ],
  swooper: [
    '....oo.......ooo..',
    '...oCCo....ooCCCo.',
    '..oCeCCo..oCCACCo.',
    '.ooCCCCoooCACCCCCo',
    'oAAtCCCCCCCCCCCCoo',
    'oAAttCCCCCCCCCAAo.',
    '.ooAttttCCCCAAoo..',
    '...ooAttttAAoo....',
    '.....oAAAAoo......',
    '......oAAo........',
    '.......oo.........'
  ],
  sapper: [
    '..oo...f..ooo.',
    '.oCCo.ogoCCCCo',
    'oCeCCobbbCACCo',
    'oCiCCobnnCCCCo',
    'oCCCtConbCCCC.',
    '.oCCtCobnCCCo.',
    '..oCtCCCCoCo..',
    '..oCtCCCCCo...',
    '...oCCCCCCo...',
    '...oAAooAAo...',
    '...oAAooAAo...',
    '...ooo..ooo...'
  ],
  // 12 New Procedural Pixel Sprites (Left-Facing, 1px #14161f outlines, uniform widths)
  trenchcoat: [
    '....oooooo....',
    '...osssssso...',
    '.oossssssssoo.',
    '..oAAooooAAo..',
    '..oCCssssCCo..',
    '..oCCtCCtCCo..',
    '...oCCCCCCo...',
    '..ooCCCCCCoo..',
    '.oCCoCCCCoCCo.',
    '.oCCoCgCCoCCo.',
    '.oCCoCCCCoCCo.',
    '.oAAoCgCCoAAo.',
    '.oCCoCCCCoCCo.',
    '.oCCoCgCCoCCo.',
    '.oCCoCCCCoCCo.',
    '.oAAoAAAAoAAo.',
    '..ooCCCCCCoo..',
    '...oAAooAAo...',
    '...ooo..ooo...'
  ],
  skater: [
    '...oo....oooo..',
    '..oCCo..oCCCCo.',
    '.oCeCCooCCACCo.',
    '.oCiCCoCCACCCC.',
    '.oCCCtCCoCACCCo',
    '..oCCtCCoCCCCo.',
    '...oCtCCCCoCo..',
    '...oCCCCCCCo...',
    '..ooAAoooAAoo..',
    '.orrrrrrrrrrro.',
    'ooyyyyyyyyyyyoo',
    '..osoo...ooso..',
    '..oooo...oooo..'
  ],
  balloonist: [
    '.ooo.oooo.ooo..',
    'oppopyyyopkkko.',
    'opipoyiyopkiko.',
    'opppoyyyopkkko.',
    '.ooo.oooo.ooo..',
    '..o...o....o...',
    '...o..o...o....',
    '....o.o..o.....',
    '..oo..o..oooo..',
    '.oCCo.o.oCCCCo.',
    'oCeCCooCCACCo..',
    'oCiCCoCCACCCC..',
    'oCCCtCCoCACCCo.',
    '.oCCtCCoCCCCo..',
    '..oCtCCCCoCo...',
    '..oCtCCCCCo....',
    '...oCCCCCCo....',
    '...oAAooAAo....',
    '...ooo..ooo....'
  ],
  bard: [
    '....oovvvo.....',
    '...ovvvvvvo....',
    '..ooCCooCCo.oo.',
    '.oCeCCoCACoCCCo',
    '.oCiCCoCCCACCo.',
    'oCCCtCCoCACCCo.',
    'ogggoCtCoCCCCo.',
    'ognnoCCtCCoCo..',
    'ogggoCCCCCCo...',
    '.ooo.oCCCCCo...',
    '.....oAAooAAo..',
    '.....ooo..ooo..'
  ],
  'cart-rush': [
    '.....oo..oo.......',
    '....oCCooCCo...oo.',
    '...oCeCCoCeCo.omo.',
    '.oommmmmmmmmmomo..',
    'omwCCmwCCmwCCmo...',
    'ommmmmmmmmmmmmo...',
    'omwAAmwAAmwAAmo...',
    'ommmmmmmmmmmmmo...',
    '.omwmmmwmmmwmo....',
    '..ommmmmmmmmmo....',
    '...oooommmmoo.....',
    '..oroo....ooro....',
    '..osoo....ooso....',
    '..oooo....oooo....'
  ],
  'raccoon-tank': [
    '........oooo....ooo...',
    '.......ommmmo..oCCCo..',
    '......ommmmmmo.oCACCo.',
    '......ooCeCCoo.oCCCCo.',
    '.oo....oCiCCo..oCCACo.',
    'oyyobbbboCCtooCCCCo...',
    'oyyobbbbobbbbbbnnbbbo.',
    '.oo.oooobnnwwnnnnnnbo.',
    '.......obnwwnnnnnnnbo.',
    '.......obnnnnnwwnnnbo.',
    '.......obbbbbwwbbbbbo.',
    '......oossssssssssssoo',
    '.....oswswswswswswswso',
    '.....ossssssssssssssso',
    '......oosswssssswssoo.',
    '.......ooooooooooooo..'
  ],
  'traitor-goose': [
    '....ooooo.........',
    '...ossssso........',
    '..osieswsso.......',
    'ooyyoswsso....ooo.',
    'oyyyosssso...oCCCo',
    '.ooo.osssso.oCACCo',
    '.....ossssooCACCCo',
    '....osssiiioCACCCo',
    '...oCCiiiiioCCCCo.',
    '...oCCimmmioCCCo..',
    '....oCCiiioCCCo...',
    '.....oCCCCCCCo....',
    '.....ooyoooyo.....',
    '.....ooo..ooo.....'
  ],
  drone: [
    'oooo..oooo..oooo',
    '.oo..osssso..oo.',
    '..ooosrkkrsooo..',
    '....osssssso....',
    '......o..o......',
    '.....oo..oo.....',
    '...ooCCooCCoo...',
    '..oCeCCooCACCo..',
    '..oCCCtCCACCCC..',
    '...oCCbbbbCCo...',
    '...oCobnnboCo...',
    '....oobnnboo....',
    '.....obbbbo.....',
    '......oooo......'
  ],
  'airplane-squirrel': [
    '.......oo...........',
    '......oAAo....ooo...',
    '.....oCCCCo..oCCCo..',
    '....ooohhooo.oCACo..',
    '..oo..ohkto...oCCo..',
    '.omoooCCttCCoooCCo..',
    'ommoCCCCCCCCCCCCCo..',
    'ommoCCCCCCCCCCCCCAo.',
    '.omooAAAAnnnAAAAAo..',
    '..oo..oAnnnnoo......',
    '.....oCCCCCCo.......',
    '......osoooso.......',
    '......ooooooo.......'
  ],
  'hawk-rider': [
    '.......oo....oo.......',
    '......ohho..ohho......',
    '.....ohehhoohzho......',
    '.....ohhthorrrro......',
    '....ooohhhoorrro..ooo.',
    '...oCCCCCCCoooo..oCCCo',
    '.ooCeCCCCCCCCCoooCACCo',
    'oyyoCiCCCCCCCCCCCACCCo',
    '.oooCCCttttCCCCCCCCCo.',
    '...oCCCCttttCCCCCCCoo.',
    '....oCCCCttttCCCCAAo..',
    '.....ooCCCCCCCAAAoo...',
    '.......oooCCCCooo.....',
    '........ogooogo.......',
    '.......oggo.oggo......',
    '.......ooo...ooo......'
  ],
  'hawk-rider-ground': [
    '..oo....oooo..',
    '.ohho..ohhhho.',
    'ohehhoohhzhhro',
    'ohihhohhzrrro.',
    'ohhhthhhorrro.',
    '.ohhthhohhhho.',
    '..ohthhhhoro..',
    '..ohthhhhho...',
    '...ohhhhhho...',
    '...ozzoozzo...',
    '...ooo..ooo...'
  ],
  'pogo-squirrel': [
    '..oo....oooo...',
    '.oCCo..oCCCCo..',
    'oCeCCooCCACCo..',
    'oCiCCoCCACCCC..',
    'oCCCtCCoCACCCo.',
    '.oCCtCCoCCCCo..',
    '..oCtCCCCoCo...',
    '.ommmCCCCCo....',
    '..ooAAooAAo....',
    '....ommmmo.....',
    '.....oyyo......',
    '.....ommo......',
    '.....oyyo......',
    '.....ommo......',
    '.....osso......',
    '.....osso......',
    '.....oooo......'
  ],
  'wizard-squirrel': [
    '.....oo.........',
    '....oddo........',
    '...odyddo.......',
    '..oddddddo......',
    '.oddydddddo.....',
    'oddddddddddo.oo.',
    '.oooooooooo.oCCo',
    '.ouo.oCeCCooCACo',
    'oupouoCiCCoCACCo',
    '.ouo.oCCtCCoCCCo',
    '.obo..oCtCCCCCo.',
    '.obo..oCCCCCCo..',
    '.obo..oCCCCCCo..',
    '.obo...oCCCCo...',
    '.obo...oAooAo...',
    '.ooo...oo..oo...'
  ],
  'ninja-squirrel': [
    '..oo....oooo...',
    '.oCCo..oCCCCo..',
    'oCrrCooCCACCo..',
    'oCiCCrrrCACCCo.',
    'omCCtCCoCACCCo.',
    'ommCtCCoCCCCo..',
    '.moCtCCCCoCo...',
    '..oCtCCCCCo....',
    '...oCCCCCCo....',
    '...oAAooAAo....',
    '...oAAooAAo....',
    '...ooo..ooo....'
  ],
  'paratrooper-squirrel': [
    '....oooooooo....',
    '..oorriiiirroo..',
    '.orrrriiiirrrro.',
    'orrrriiiiiirrrro',
    'orrrriiiiiirrrro',
    '.oooooooooooooo.',
    '..o...o..o...o..',
    '...o..o..o..o...',
    '....o.oooo.o....',
    '....oovvvvoo....',
    '...oCvvAAvvCo...',
    '..oCeCCooCACCo..',
    '..oCiCCoCCACCCo.',
    '..oCCCtCCoCCCCo.',
    '...oCCtCCoCCCo..',
    '....oCtCCCCCo...',
    '....oCCCCCCo....',
    '.....oAooAo.....',
    '.....oAooAo.....',
    '.....oo..oo.....'
  ],
  'paratrooper-ground': [
    '..oooo..oooo..',
    '.ovvvvooCCCCo.',
    'oCeCCooCCACCo.',
    'oCiCCoCCACCCC.',
    'oCCCtCCoCACCCo',
    '.oCCtCCoCCCCo.',
    '..oCtCCCCoCo..',
    '..oCtCCCCCo...',
    '...oCCCCCCo...',
    '...oAAooAAo...',
    '...ooo..ooo...'
  ],
  'dj-squirrel': [
    '.........oo....ooo.',
    '........oCCo..oCCCo',
    '.oooooooCskCooCACCo',
    'osmmmmmsCskCoCACCCo',
    'oskksppsCCtCCoCCCCo',
    'oskksposCCtCCoCCCo.',
    'osmmmmmsCtCCCCoCo..',
    'ossswsssCtCCCCCo...',
    'osssssssCCCCCCCo...',
    '.oooooooCCCCCCo....',
    '........oCCCCCo....',
    '........oAAooAAo...',
    '........oAAooAAo...',
    '........ooo..ooo...'
  ],
  'birdfeeder-mech': [
    '........oooooooooo........',
    '......oobbbbbbbbbboo......',
    '....oobnnnnnnnnnnnnboo....',
    '...obbbbbbbbbbbbbbbbbbo...',
    '....ommmmmmmmmmmmmmmmo....',
    '....omssyyyyyyyyysssmo....',
    '....omssyiysysyiysssmo....',
    '....omssssssssssssssmo....',
    '....ommmmmmmmmmmmmmmmo....',
    '.oooobnnnnnnnnnnnnnnbooo..',
    'ossssobnnngggngggnnnbssso.',
    'ossssobnnngngngngnnnbssso.',
    '.oooobnnngggngggnnnnbooo..',
    '....obnnnnnnnnnnnnnnbo....',
    '....obbbbbbbbbbbbbbbbo....',
    '.....ommmmmooommmmmmo.....',
    '.....omwwmmo..omwwmmo.....',
    '.....ommmmmo..ommmmmo.....',
    '.....ossssso..ossssso.....',
    '.....ossssso..ossssso.....',
    '....osssssso..osssssso....',
    '....ommmmmmo..ommmmmmo....',
    '...oosssssso..ossssssoo...',
    '...ooooooooo..ooooooooo...'
  ],
  squirrelzilla: [
    '.........oo....oo....oooo.........',
    '........oCCo..oCCo..ovkkvo........',
    '.......oCCCCooCCCCo.ovkkvo........',
    '......oCCyCCCCCCCCCooCCCCo...ooo..',
    '.....oCCyeCCCCCCCCCkovkkvo..oCCCo.',
    '....oCCCiiCCCCCCCCkvovkkvo.oCACCCo',
    '....oCCCCCCCCCCCCCkvovkkvooCACCCCo',
    '.....oCCttttCCCCCCkooCCCCoCACCCCCo',
    '....ooCCtttttCCCCCCCovkkvoCCCCCCCo',
    '..ovvooCCttttCCCCCCCovkkvoCCCCCCCo',
    '.ovvvvoACCttttCCCCCCoCCCCoCCCCCACo',
    '.ovvvvoACCttttCCCCCCovkkvoCCCCACCo',
    '..ovbo.oCCttttCCCCCCovkkvoCCCCACo.',
    '...obo.oCCtttttCCCCCooCCCoCCCACo..',
    '...obo.oACCtttttCCCCCovkvoCCACo...',
    '...oo..oACCtttttCCCCCovkvoCACo....',
    '.......oACCCtttttCCCCCoooCACo.....',
    '.......oACCCttttttCCCCCCCCCo......',
    '.......oACCCttttttCCCCCCCCo.......',
    '........oACCttttttCCCCCCCoo.......',
    '........oAACCttttCCCCCCCoo........',
    '.........oAACCCCCCCCCCCoo.........',
    '.........oCCCCCCCCCCCCCo..........',
    '..........oCCCCCCCCCCCo...........',
    '..........oCCCCoooCCCCo...........',
    '..........oAAAAo.oAAAAo...........',
    '.........oAAAAAo.oAAAAAo..........',
    '.........oAAAAAo.oAAAAAo..........',
    '........oiiiiAAo.oiiiiAAo.........',
    '........oooooooo.oooooooo.........'
  ],
  'hoa-president': [
    '......oo....oo....ooo...',
    '.....oCCooooCCo..oCCCo..',
    '...oovvvvvvvvvvooCACCo..',
    '..ovvviiiiiiiivvoCACCCo.',
    '...ooCCeCCCCeCCooCACCCo.',
    '....oCCiCCCCiCCoCCCCCo..',
    '....oCCCttttCCCoCCCCo...',
    '..oooooooCCoooooCCCo....',
    '.onnnnooCkkCCkkoCCo.....',
    '.onrrnooCkrrCkkoCo......',
    '.onnnnooCkrrCkko........',
    '.onrrnooCkkCCkko........',
    'ommnnnooCkkkkkko........',
    'omrrooo.oCCCCCCo........',
    '.ooo....oCCggCCo........',
    '........oCCCCCCo........',
    '........oCCCCCCo........',
    '........oAAAAAAo........',
    '........osssosss........',
    '........osssosss........',
    '........osssosss........',
    '.......ossssosssso......',
    '.......ossssosssso......',
    '.......ooooo.ooooo......'
  ],
  'baron-nutcracker': [
    '.......oooooooooooooooooo.......',
    '......oCCCCCCCCCCCCCCCCCCo......',
    '.......oooonnooooooonnooo.......',
    '...........on..oohho.on.........',
    '..........oon.ohehho.noo........',
    '.....oooooooonoihihionooooooo...',
    '....oCCCCCCCCCoiiiioCCCCCCCCCo..',
    '.....ooooonnooohhhhooonnooooo...',
    '..oo......onooCCCCCCoo.on...ooo.',
    '.ommooo...onCCCCCCCCCCoon..oCCCo',
    'ommmoCCooooCCCCCCCCCCCCooooCACCo',
    'ommmoCCCCCCCCCCggCCCCCCCCCCCACCo',
    'ommmoCCCCCCCCCCggCCCCCCCCCCCCCo.',
    '.ommoooCCCCCCCCCCCCCCCCCCCCoo...',
    '..oo...oooooooCCCCooooooo.......',
    '.....oCCCCCCCCCCCCCCCCCCo.......',
    '......oooooooooooooooooo........',
    '.........o..o......o..o.........',
    '........osssso....osssso........',
    '........osggso....osggso........',
    '........osssso....osssso........',
    '.........oooo......oooo.........'
  ],
  'roomba-bear': [
    '.......oo....oo.....oooo..',
    '......oCCooooCCo..ooCCCCo.',
    '.....oCCCCCCCCCCooCCAAACCo',
    '.....oCCssssssCCoCACCCCCCo',
    '....oCCskksskkCCoCACCCCCCo',
    '....oCCssssssCCCoCACCCCCo.',
    '.....oCCCttttCCCoCCCCCCo..',
    '.....oCCCttttCCCoCCCCCo...',
    '....oCCCttttttCCoCCCCo....',
    '...oCCCttttttttCCoCCo.....',
    '...oCCAAttttttAACCoo......',
    '....oCCCCCCCCCCCCoo.......',
    '.....ooCCCCCCCCoo.........',
    '...oooossssssssssssoooo...',
    '..osssskkkkkkkkkkkksssso..',
    '.ossskksssssssssssskkssso.',
    'ossssksssmmmmmmmmsssksssso',
    'osssssssssssssssssssssssso',
    '.ossswwwwwwwwwwwwwwwwssso.',
    '..oossssssssssssssssssoo..',
    '....oooooooooooooooooo....'
  ],
  'scooter-squad': [
    '...........oooo.................',
    '..........oiiiio................',
    '.........oihhhhio.........oo....',
    '........ohhkhhkhho.......oRo....',
    '........ohhhtthhho........o.....',
    '........ooohhhhooo..oo....o.....',
    '....oooo..ohhhho...ohho...o.....',
    '...obnnbo.orrrro..ohehho.ohho...',
    '..obnnnnboorrrro..ohhthoohehho..',
    '..obbbbbboorrrro.oohhhhoohhtho..',
    '...oooommorrrrooohhhhhhohhhho...',
    '......ommoCCCCCCCCCCCCCCCCCo....',
    '.....ommoCCCCCCCCCCCCCCCCCCCo...',
    '....oCCCoCCCCggggggggggCCCCCo...',
    '...oCCCCoCCCCggggggggggCCCCCo...',
    '...oCCCCoCCCCCCCCCCCCCCCCCCCo...',
    '...oAAAAoAAAAAAAAAAAAAAAAAAAo...',
    '..oossssoooooooooooooooooooosoo.',
    '.ossgggssso...............ossgso',
    '.osgggggsso...............osggso',
    '.ossgggssso...............ossgso',
    '..oossssoo.................osoo.',
    '....oooo....................oo..'
  ],
  'biblically-accurate-squirrel': [
    '........oooooooooo........',
    '......ooggggggggggoo......',
    '.....oggyyiiiiiiyyggo.....',
    '....ogyiieiiiiiiieiygo....',
    '...oggyiiiiiiiiiiiiyggo...',
    '..ogggoooggggggggooogggo..',
    '.oggyioggyyyyyyyyggoiyggo.',
    '.ogyeiogyyCCooCCyygoieygo.',
    'oggyiiogyCCeCCeCCygoiiyggo',
    'ogyiioogyCCiCCiCCygooiyggo',
    'ogyeeoogyCCCttCCCygooeyggo',
    'ogyiioogyCCttttCCygooiyggo',
    'oggyiiogyCCCCCCCCygoiiyggo',
    '.ogyeiogyyCCCCCCyygoieygo.',
    '.oggyioggyyyyyyyyggoiyggo.',
    '..ogggoooggggggggooogggo..',
    '...oggyiiiiiiiiiiiiyggo...',
    '....ogyiieiiiiiiieiygo....',
    '.....oggyyiiiiiiyyggo.....',
    '......ooggggggggggoo......',
    '........oooooooooo........'
  ]
};

var BURROW_MOUND_SPRITE = [
  '....oooooo....',
  '..ooAAAAAAoo..',
  '.oAAoCCCCoAAo.',
  'oAACCCttCCCAAo',
  'oAAAAAAAAAAAoo'
];

function getEnemyPalette(type, mob, silhouette) {
  var spec = CONFIG.enemies[type] || CONFIG.enemies.footman;
  if (silhouette) {
    return {
      o: '#0c101d', C: '#182138', A: '#131b2e', t: '#182138',
      e: '#0c101d', i: '#182138', b: '#151d32', n: '#182138',
      g: '#1d2742', f: '#182138', r: '#182138', R: '#182138',
      p: '#182138', k: '#182138', y: '#182138', m: '#182138',
      s: '#131b2e', w: '#182138', v: '#182138', u: '#182138',
      d: '#151d32', h: '#182138', z: '#131b2e'
    };
  }
  var hit = mob && mob.hitFlash > 0;
  var frozen = mob && mob.freezeTimer > 0;
  var chilled = mob && mob.chillTimer > 0;
  var slowed = mob && mob.slowTimer > 0;
  var mainCol = hit ? PAL.white : (frozen ? '#bae6fd' : (chilled ? '#67e8f9' : (slowed ? '#6ca0d8' : spec.color)));
  var accCol = hit ? PAL.white : (frozen ? '#e0f2fe' : spec.accent);
  var bellyCol = hit ? PAL.white : (frozen ? '#f0f9ff' : '#ebd1a7');
  var fuseCol = (Math.floor(anim.time * 14) % 2 === 0) ? '#fde047' : '#f97316';
  return {
    o: PAL.ink,
    C: mainCol,
    A: accCol,
    t: bellyCol,
    e: PAL.ink,
    i: PAL.white,
    b: hit ? PAL.white : '#6b4226',
    n: hit ? PAL.white : '#c9975b',
    g: hit ? PAL.white : PAL.goldMid,
    f: hit ? PAL.white : fuseCol,
    r: hit ? PAL.white : '#ef4444',
    R: hit ? PAL.white : '#f97316',
    p: hit ? PAL.white : '#f472b6',
    k: hit ? PAL.white : '#38bdf8',
    y: hit ? PAL.white : '#fde047',
    m: hit ? PAL.white : '#cbd5e1',
    s: hit ? PAL.white : '#334155',
    w: hit ? PAL.white : '#94a3b8',
    v: hit ? PAL.white : '#4ade80',
    u: hit ? PAL.white : '#a855f7',
    d: hit ? PAL.white : '#1d4ed8',
    h: hit ? PAL.white : (frozen ? '#bae6fd' : '#b5673b'),
    z: hit ? PAL.white : (frozen ? '#7dd3fc' : '#6e3a1e')
  };
}

function drawEnemyExtras(c, type, ex, ey, drawW, drawH, mob, timeNow, hasPngSprite) {
  var t = typeof timeNow === 'number' ? timeNow : anim.time;
  // Acorn Lute Squirrel: golden music aura pulse
  if (type === 'bard' && mob && mob.bardPulseFx > 0) {
    var pulseProg = 1 - (mob.bardPulseFx / 0.75);
    var ringR = Math.round(6 + pulseProg * 14);
    var cx = ex + Math.floor(drawW * 0.5);
    var cy = ey + Math.floor(drawH * 0.5);
    pxRect(c, cx - ringR, cy - 1, 2, 2, '#fde047');
    pxRect(c, cx + ringR - 1, cy - 1, 2, 2, '#fde047');
    pxRect(c, cx - 1, cy - ringR, 2, 2, '#f5c94c');
    pxRect(c, cx - 2, ey - 5 - Math.round(pulseProg * 4), 2, 2, '#fde047');
    pxRect(c, cx + 2, ey - 7 - Math.round(pulseProg * 3), 2, 2, '#f5c94c');
  }
  // Biplane Squirrel: spinning nose propeller + white speed glint (procedural fallback only; PNG has baked-in prop)
  if (type === 'airplane-squirrel' && !hasPngSprite) {
    var propPh = Math.floor(t * 24) % 2;
    pxRect(c, ex - 1, ey + (propPh === 0 ? 4 : 5), 1, propPh === 0 ? 5 : 3, '#f8fafc');
    if (propPh === 0) pxRect(c, ex + drawW - 1, ey + 6, 2, 1, '#e2e8f0');
  }
  // Hawk-Rider Squirrel: animated flapping hawk wings while mounted (procedural fallback only; PNG has baked-in wings)
  if (type === 'hawk-rider' && !hasPngSprite && (!mob || !mob.poppedMount)) {
    var flapUp = Math.floor(t * 10) % 2 === 0;
    if (flapUp) {
      pxRect(c, ex + 8, ey + 2, 5, 2, PAL.ink);
      pxRect(c, ex + 9, ey + 3, 3, 1, '#8f5633');
    } else {
      pxRect(c, ex + 7, ey + 10, 6, 2, PAL.ink);
      pxRect(c, ex + 8, ey + 11, 4, 1, '#4d2b16');
    }
  }
  // Pogo-Stick Squirrel: animated bouncing spring highlight (procedural fallback only)
  if (type === 'pogo-squirrel' && !hasPngSprite) {
    var pgPh = Math.floor(t * 12) % 2;
    pxRect(c, ex + 5, ey + drawH - 6 + pgPh, 2, 1, '#fde047');
  }
  // Wiz-Nut the Intern: twinkling arcane crystal (fallback only) & shimmer cast aura
  if (type === 'wizard-squirrel') {
    if (!hasPngSprite) {
      var wzPh = Math.floor(t * 10) % 2;
      pxRect(c, ex + 1, ey + 7 - wzPh, 1, 1, wzPh === 0 ? '#fde047' : '#e879f9');
    }
    if (mob && mob.wizardShieldPulseFx > 0) {
      var wProg = 1 - (mob.wizardShieldPulseFx / 0.7);
      var wRad = Math.round(6 + wProg * 12);
      var wcx = ex + Math.floor(drawW * 0.5);
      var wcy = ey + Math.floor(drawH * 0.5);
      pxRect(c, wcx - wRad, wcy, 2, 2, '#c084fc');
      pxRect(c, wcx + wRad - 1, wcy, 2, 2, '#e879f9');
      pxRect(c, wcx, wcy - wRad, 2, 2, '#fde047');
    }
  }
  // Shadow-Tail Ninja: spinning pixel shuriken glint + crimson headband flutter (procedural fallback only)
  if (type === 'ninja-squirrel' && !hasPngSprite) {
    var njPh = Math.floor(t * 18) % 2;
    pxRect(c, ex - 1, ey + 4 + njPh, 2, 1, njPh === 0 ? '#f8fafc' : '#cbd5e1');
    pxRect(c, ex + 10, ey + 2 + njPh, 2, 1, '#ef4444');
  }
  // DJ Boombox Squirrel: pulsing neon cyan/pink equalizer soundbars (fallback only) + beat wave ring
  if (type === 'dj-squirrel') {
    if (!hasPngSprite) {
      var eq1 = 1 + (Math.floor(t * 14) % 3);
      var eq2 = 1 + (Math.floor(t * 14 + 1) % 3);
      pxRect(c, ex + 2, ey + 6 - eq1, 2, eq1, '#38bdf8');
      pxRect(c, ex + 5, ey + 6 - eq2, 2, eq2, '#f472b6');
    }
    if (mob && mob.djPulseFx > 0) {
      var djProg = 1 - (mob.djPulseFx / 0.75);
      var djR = Math.round(7 + djProg * 15);
      var dcx = ex + Math.floor(drawW * 0.5);
      var dcy = ey + Math.floor(drawH * 0.5);
      pxRect(c, dcx - djR, dcy - 1, 2, 2, '#38bdf8');
      pxRect(c, dcx + djR - 1, dcy - 1, 2, 2, '#f472b6');
      pxRect(c, dcx - 1, dcy - djR, 2, 2, '#fde047');
    }
  }
  // Delivery-Drone Squirrel: spinning quadcopter rotor blades
  if (type === 'drone') {
    var spinPhase = Math.floor(t * 22) % 2;
    var rx1 = spinPhase === 0 ? ex : ex + 1;
    var rx2 = spinPhase === 0 ? ex + drawW - 4 : ex + drawW - 5;
    pxRect(c, rx1, ey, 4, 1, '#e2e8f0');
    pxRect(c, rx2, ey, 4, 1, '#e2e8f0');
  }
  // SQUIRRELZILLA: pulsing dorsal spine plasma glow + fiery snout spark (procedural fallback only)
  if (type === 'squirrelzilla' && !hasPngSprite) {
    var gzPh = Math.floor(t * 8) % 3;
    var spineCol = gzPh === 0 ? '#7dd3fc' : (gzPh === 1 ? '#4ade80' : '#fde047');
    pxRect(c, ex + 21, ey + 3, 2, 2, spineCol);
    pxRect(c, ex + 21, ey + 9, 2, 2, spineCol);
    pxRect(c, ex + 21, ey + 14, 2, 2, spineCol);
    if (gzPh === 2) {
      pxRect(c, ex + 3, ey + 7, 2, 1, '#f97316');
      pxRect(c, ex + 2, ey + 7, 1, 1, '#fde047');
    }
  }
  // Baron Von Nutcracker: spinning triplane nose propeller + fluttering white silk scarf (procedural fallback only)
  if (type === 'baron-nutcracker' && !hasPngSprite) {
    var bnPh = Math.floor(t * 26) % 2;
    pxRect(c, ex, ey + (bnPh === 0 ? 8 : 9), 1, bnPh === 0 ? 7 : 5, '#f8fafc');
    pxRect(c, ex + 20, ey + 5 + bnPh, 3, 1, '#f8fafc');
    pxRect(c, ex + 22, ey + 6 - bnPh, 2, 1, '#e2e8f0');
  }
  // Roomba-Riding Overlord Squirrel: spinning blue LED indicator along Roomba rim (procedural fallback only)
  if (type === 'roomba-bear' && !hasPngSprite) {
    var ledX = ex + 4 + (Math.floor(t * 14) % Math.max(1, drawW - 8));
    pxRect(c, ledX, ey + drawH - 5, 2, 1, '#7dd3fc');
  }
  // Nana Edna's Scooter Gang: flashing safety flag atop rear antenna + hubcap glints (procedural fallback only)
  if (type === 'scooter-squad' && !hasPngSprite) {
    var scPh = Math.floor(t * 10) % 2;
    pxRect(c, ex + 25, ey + 2, 3, 2, scPh === 0 ? '#ef4444' : '#fde047');
    pxRect(c, ex + 28, ey + 2 + scPh, 2, 1, scPh === 0 ? '#fde047' : '#ef4444');
    pxRect(c, ex + 5, ey + drawH - 4, 1, 1, scPh === 0 ? '#ffffff' : '#fde047');
    pxRect(c, ex + 28, ey + drawH - 4, 1, 1, scPh === 0 ? '#fde047' : '#ffffff');
  }
  // Biblically Accurate Squirrel: spinning concentric golden rings & orbiting googly eyes
  if (type === 'biblically-accurate-squirrel') {
    var bcx = ex + Math.floor(drawW * 0.5);
    var bcy = ey + Math.floor(drawH * 0.5);
    var orbitR = Math.floor(drawW * 0.58);
    for (var oi = 0; oi < 6; oi++) {
      var ang = t * 2.4 + (oi * Math.PI * 2) / 6;
      var ox = Math.round(bcx + Math.cos(ang) * orbitR);
      var oy = Math.round(bcy + Math.sin(ang) * (orbitR * 0.72));
      pxRect(c, ox - 2, oy - 2, 4, 4, PAL.ink);
      pxRect(c, ox - 1, oy - 1, 2, 2, oi % 2 === 0 ? '#ffffff' : '#fde047');
      pxRect(c, ox - (oi % 2 === 0 ? 1 : 0), oy - 1, 1, 1, oi % 2 === 0 ? PAL.ink : '#f5c94c');
    }
  }
}

var ENEMY_TINT_HIT = Object.freeze({ color: PAL.white, alpha: 1 });
var ENEMY_TINT_FREEZE = Object.freeze({ color: '#bae6fd', alpha: 0.72 });
var ENEMY_TINT_CHILL = Object.freeze({ color: '#67e8f9', alpha: 0.55 });
var ENEMY_TINT_SLOW = Object.freeze({ color: '#6ca0d8', alpha: 0.45 });

function getEnemyTintColor(mob) {
  if (mob.hitFlash > 0) return ENEMY_TINT_HIT;
  if (mob.freezeTimer > 0) return ENEMY_TINT_FREEZE;
  if (mob.chillTimer > 0) return ENEMY_TINT_CHILL;
  if (mob.slowTimer > 0) return ENEMY_TINT_SLOW;
  return null;
}

function drawTintedEnemyFrame(ctx, img, sx, sy, sw, sh, dx, dy, tint) {
  if (!tint) {
    ctx.drawImage(img, sx, sy, sw, sh, dx, dy, sw, sh);
    return;
  }
  if (!_enemyTintCanvas) {
    _enemyTintCanvas = document.createElement('canvas');
    _enemyTintCtx = _enemyTintCanvas.getContext('2d');
  }
  if (!_enemyTintCtx) {
    ctx.drawImage(img, sx, sy, sw, sh, dx, dy, sw, sh);
    return;
  }
  if (_enemyTintCanvas.width < sw || _enemyTintCanvas.height < sh) {
    _enemyTintCanvas.width = Math.max(_enemyTintCanvas.width, sw);
    _enemyTintCanvas.height = Math.max(_enemyTintCanvas.height, sh);
  }
  _enemyTintCtx.globalCompositeOperation = 'source-over';
  _enemyTintCtx.globalAlpha = 1;
  _enemyTintCtx.imageSmoothingEnabled = false;
  _enemyTintCtx.clearRect(0, 0, sw, sh);
  _enemyTintCtx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
  _enemyTintCtx.globalCompositeOperation = 'source-atop';
  _enemyTintCtx.globalAlpha = tint.alpha;
  _enemyTintCtx.fillStyle = tint.color;
  _enemyTintCtx.fillRect(0, 0, sw, sh);
  _enemyTintCtx.globalCompositeOperation = 'source-over';
  _enemyTintCtx.globalAlpha = 1;
  ctx.drawImage(_enemyTintCanvas, 0, 0, sw, sh, dx, dy, sw, sh);
}

function getEnemyVisualGroundPx(mob) {
  var off = (mob && typeof mob.laneOffsetY === 'number' && Number.isFinite(mob.laneOffsetY)) ? mob.laneOffsetY : 0;
  return BUF_GY + Math.round(off * WORLD_TO_PX);
}

function drawEnemies(c) {
  c.imageSmoothingEnabled = false;
  var sortedEnemies = state.enemies.slice().sort(function (a, b) {
    var ya = getEnemyVisualGroundPx(a);
    var yb = getEnemyVisualGroundPx(b);
    if (ya !== yb) return ya - yb;
    return (a ? a.id : 0) - (b ? b.id : 0);
  });
  sortedEnemies.forEach(function (mob) {
    if (!mob) return;
    var spec = CONFIG.enemies[mob.type] || CONFIG.enemies.footman;
    var isBurrowed = Boolean(mob.burrowed);
    var fallbackKey = (mob.type === 'balloonist' && mob.poppedBalloon)
      ? 'footman'
      : ((mob.type === 'hawk-rider' && mob.poppedMount)
        ? 'hawk-rider-ground'
        : ((mob.type === 'paratrooper-squirrel' && mob.landed) ? 'paratrooper-ground' : mob.type));
    var fallbackRows = isBurrowed ? BURROW_MOUND_SPRITE : (ENEMY_SPRITES[fallbackKey] || ENEMY_SPRITES.footman);
    var stopX = mob.ranged
      ? (CONFIG.world.wallFrontX + (mob.throwRange || 135))
      : (CONFIG.world.wallFrontX + mob.radius * 0.8);
    var moving = mob.x > stopX;
    var isHopper = mob.moveStyle === 'hop' || (mob.moveStyle === 'skate' && (mob.vaultTimer || 0) > 0);
    var frozenOrStunned = mob.freezeTimer > 0 || mob.stunTimer > 0;
    var simPaused = typeof isSimPaused === 'function' && isSimPaused();
    var useAnimSheet = moving && !frozenOrStunned && !simPaused;

    var spriteKey = isBurrowed
      ? 'burrowMound'
      : ((mob.type === 'balloonist' && mob.poppedBalloon)
        ? 'footman'
        : ((mob.type === 'hawk-rider' && mob.poppedMount)
          ? 'footman'
          : ((mob.type === 'paratrooper-squirrel' && mob.landed) ? 'footman' : mob.type)));
    var idleEntry = getLoadedSpriteEntry('enemyIdle', spriteKey);
    var animEntry = getLoadedSpriteEntry('enemyAnim', spriteKey);
    var chosenImg = null;
    var chosenBounds = null;
    var srcX = 0;
    var drawW = fallbackRows[0].length;
    var drawH = fallbackRows.length;

    if (useAnimSheet && animEntry) {
      var aImg = animEntry.img;
      var idleW = idleEntry ? idleEntry.img.naturalWidth : 0;
      var idleH = idleEntry ? idleEntry.img.naturalHeight : 0;
      var animValid = idleEntry
        ? (aImg.naturalHeight === idleH && idleW > 0 && aImg.naturalWidth >= idleW && (aImg.naturalWidth % idleW === 0))
        : (aImg.naturalHeight > 0 && aImg.naturalHeight <= 64);
      if (animValid) {
        var frameW = idleEntry ? idleW : Math.floor(aImg.naturalWidth / ENEMY_ANIM_FRAMES);
        if (frameW > 0 && aImg.naturalWidth >= frameW) {
          var frameCount = Math.max(1, Math.floor(aImg.naturalWidth / frameW));
          var frameIdx = Math.abs(Math.floor(mob.bobPhase * 2)) % frameCount;
          chosenImg = aImg;
          srcX = frameIdx * frameW;
          drawW = frameW;
          drawH = aImg.naturalHeight;
          if (animEntry.gridBounds && animEntry.gridBounds[0] && animEntry.gridBounds[0][frameIdx]) {
            chosenBounds = animEntry.gridBounds[0][frameIdx];
          }
        }
      }
    }
    if (!chosenImg && idleEntry) {
      chosenImg = idleEntry.img;
      srcX = 0;
      drawW = idleEntry.img.naturalWidth;
      drawH = idleEntry.img.naturalHeight;
      chosenBounds = idleEntry.bounds || null;
    }

    // Keep PNG feet/base flush on their road laneOffsetY using non-transparent bottom bounds;
    // preserve gentle procedural bounce only for fallback
    var bottomPad = (chosenImg && chosenBounds && !mob.flying && !isHopper)
      ? Math.max(0, drawH - (chosenBounds.y + chosenBounds.h))
      : 0;
    var bounce = (!chosenImg && !mob.flying && !isHopper && !isBurrowed && moving)
      ? (Math.floor(mob.bobPhase * 2) % 2 === 0 ? 0 : -1)
      : 0;
    var paraSwayPx = (mob.type === 'paratrooper-squirrel' && !mob.landed && mob.flying)
      ? Math.round(Math.sin(mob.bobPhase * 1.8) * 2)
      : 0;
    var ex = Math.round(wxToPx(mob.x) - Math.floor(drawW / 2)) + paraSwayPx;
    var groundPx = getEnemyVisualGroundPx(mob);
    var liftPx = (mob.flying || isHopper) ? Math.round((CONFIG.world.groundY - mob.y) * WORLD_TO_PX) : 0;
    var baseY = groundPx - liftPx;
    var ey = Math.round(baseY - drawH + bottomPad + bounce);

    // Ground shadow anchored cleanly to this enemy's road groundPx
    var shadowPad = mob.flying ? 3 : (isHopper && (mob.hopY || 0) > 2 ? 2 : 1);
    pxRect(c, ex + shadowPad, groundPx, Math.max(4, drawW - shadowPad * 2), 1, PAL.ink);

    // Focus-fire pixel reticle
    if (state.focusEnemyId === mob.id) {
      var rx = ex - 2;
      var ry = ey - 2;
      var rw = drawW + 4;
      var rh = drawH + 4;
      pxRect(c, rx, ry, 2, 1, PAL.blue);
      pxRect(c, rx, ry, 1, 2, PAL.blue);
      pxRect(c, rx + rw - 2, ry, 2, 1, PAL.blue);
      pxRect(c, rx + rw - 1, ry, 1, 2, PAL.blue);
      pxRect(c, rx, ry + rh - 1, 2, 1, PAL.blue);
      pxRect(c, rx + rw - 2, ry + rh - 1, 2, 1, PAL.blue);
    }

    if (chosenImg) {
      drawTintedEnemyFrame(c, chosenImg, srcX, 0, drawW, drawH, ex, ey, getEnemyTintColor(mob));
    } else {
      drawSprite(c, fallbackRows, getEnemyPalette(mob.type, mob, false), ex, ey, false);
    }

    // Animated procedural extras (bard music aura, drone rotors, Roomba LED, Biblically Accurate Squirrel rings)
    drawEnemyExtras(c, mob.type, ex, ey, drawW, drawH, mob, anim.time, Boolean(chosenImg));

    // Bard speed-buff golden music note cue on buffed allies
    if (mob.bardBuffTimer > 0 && mob.type !== 'bard') {
      var nBob = Math.floor(anim.time * 8 + mob.id) % 2;
      pxRect(c, ex + drawW - 2, ey - 3 - nBob, 2, 2, '#fde047');
    }

    // DJ Boombox hype buff neon cyan/pink beat cue on hyped allies
    if ((mob.djBuffTimer || 0) > 0 && mob.type !== 'dj-squirrel') {
      var djBob = Math.floor(anim.time * 12 + mob.id) % 2;
      pxRect(c, ex + 1, ey - 3 - djBob, 2, 2, djBob === 0 ? '#38bdf8' : '#f472b6');
    }

    // Wiz-Nut shimmer shield glowing purple aura pixels
    if ((mob.wizardShieldTimer || 0) > 0) {
      var shPh = Math.floor(anim.time * 10 + mob.id) % 2;
      pxRect(c, ex - 1, ey + 2 + shPh, 1, 2, '#c084fc');
      pxRect(c, ex + drawW, ey + Math.max(2, drawH - 5 - shPh), 1, 2, '#e879f9');
      pxRect(c, ex + Math.floor(drawW * 0.5), ey - 1, 2, 1, shPh === 0 ? '#d8b4fe' : '#fde047');
    }

    // Cryo-Brittle sharp cyan fracture glints on chilled enemies
    if ((mob.chillTimer || 0) > 0 && mob.cryoBrittle) {
      var cbPh = Math.floor(anim.time * 10 + mob.id) % 3;
      pxRect(c, ex + 1 + cbPh, ey + 2, 2, 1, '#e0f2fe');
      pxRect(c, ex + drawW - 3 - (cbPh % 2), ey + Math.max(2, drawH - 5), 1, 2, '#7dd3fc');
      pxRect(c, ex + Math.floor(drawW * 0.5), ey + 1, 1, 2, '#bae6fd');
    }

    // Extra Chunky Drool: tiny dripping lime slime pixels on droolCoated enemies
    if ((mob.droolCoated || 0) > 0) {
      var drPh = Math.floor(anim.time * 8 + mob.id) % 4;
      pxRect(c, ex + 2, ey + drawH - 3 + (drPh % 2), 1, 2, '#84cc16');
      pxRect(c, ex + drawW - 3, ey + drawH - 4 + ((drPh + 1) % 3), 1, 2, '#bef264');
    }

    // Barbed Bleed Quills: periodic tiny crimson pixel bleed droplets falling off the enemy
    if ((mob.bleedTimer || 0) > 0) {
      var blPh = Math.floor(anim.time * 10 + mob.id * 3) % 5;
      if (blPh < 4) {
        pxRect(c, ex + Math.floor(drawW * 0.35), ey + Math.floor(drawH * 0.45) + blPh, 1, 2, '#ef4444');
        if (blPh >= 2) {
          pxRect(c, ex + Math.floor(drawW * 0.65), ey + Math.floor(drawH * 0.35) + (blPh - 1), 1, 1, '#f87171');
        }
      }
    }

    // Magpie Tax Collectors: subtle tiny gold coin glint on Magpie-tagged enemies
    if (mob.taxTagged) {
      var txPh = Math.floor(anim.time * 6 + mob.id) % 3;
      var tcx = ex + drawW - 2;
      var tcy = ey + 2;
      pxRect(c, tcx - 1, tcy - 1, 4, 4, PAL.ink);
      pxRect(c, tcx, tcy, 2, 2, txPh === 0 ? '#fef08a' : '#f5c94c');
    }

    // Flash-Freeze / Brain Freeze: encase enemy in a crisp translucent cyan pixel ice cube
    if (mob.freezeTimer > 0) {
      var icX = ex - 2;
      var icY = ey - 2;
      var icW = drawW + 4;
      var icH = drawH + 3;
      c.save();
      c.globalAlpha = 0.42;
      pxRect(c, icX + 1, icY + 1, icW - 2, icH - 2, '#38bdf8');
      c.globalAlpha = 0.92;
      // 1px #14161f outer outline + #bae6fd ice border
      pxRect(c, icX, icY, icW, 1, PAL.ink);
      pxRect(c, icX, icY + icH - 1, icW, 1, PAL.ink);
      pxRect(c, icX, icY, 1, icH, PAL.ink);
      pxRect(c, icX + icW - 1, icY, 1, icH, PAL.ink);
      pxRect(c, icX + 1, icY + 1, icW - 2, 1, '#bae6fd');
      pxRect(c, icX + 1, icY + icH - 2, icW - 2, 1, '#7dd3fc');
      pxRect(c, icX + 1, icY + 1, 1, icH - 2, '#bae6fd');
      pxRect(c, icX + icW - 2, icY + 1, 1, icH - 2, '#7dd3fc');
      // Crisp white diagonal corner glare
      pxRect(c, icX + 2, icY + 2, 2, 1, PAL.white);
      pxRect(c, icX + 2, icY + 3, 1, 1, PAL.white);
      c.restore();
    }

    // Amphibian Downpour: crisp pixel swamp vines / lime tendrils wrapping enemy's feet to the road
    if ((mob.rootTimer || 0) > 0) {
      var rtY = groundPx - 3;
      pxRect(c, ex - 2, rtY + 1, drawW + 4, 3, PAL.ink);
      pxRect(c, ex - 1, rtY + 2, drawW + 2, 1, '#4d7c0f');
      pxRect(c, ex, rtY + 1, Math.max(3, drawW - 2), 1, '#84cc16');
      pxRect(c, ex - 1, rtY - 1, 2, 3, '#a3e635');
      pxRect(c, ex + drawW - 1, rtY - 2, 2, 3, '#bef264');
      pxRect(c, ex + Math.floor(drawW * 0.5), rtY, 2, 2, '#84cc16');
    }

    // Mycelium Chain-Fuse (Spore-Primed): tiny pulsing red-spotted pixel mushroom cap on top of head!
    if ((mob.sporePrimedTimer || 0) > 0) {
      var spPulse = Math.floor(anim.time * 10 + mob.id) % 2;
      var spX = ex + Math.floor(drawW * 0.5) - 3;
      var spY = ey - 4 - spPulse;
      pxRect(c, spX, spY, 7, 4, PAL.ink);
      pxRect(c, spX + 1, spY + 1, 5, 2, spPulse ? '#ef4444' : '#dc2626');
      pxRect(c, spX + 2, spY + 1, 1, 1, '#fef3c7');
      pxRect(c, spX + 4, spY + 2, 1, 1, '#fef3c7');
      pxRect(c, spX + 2, spY + 3, 3, 2, PAL.ink);
      pxRect(c, spX + 3, spY + 3, 1, 1, '#fef3c7');
    }

    // Plunger debuff cue: red rubber plunger stuck visibly on enemy's head (oversized if augmented)
    if (mob.plungerTimer > 0) {
      var headMidX = ex + Math.floor(drawW * 0.35);
      if (mob.plungerAug) {
        pxRect(c, headMidX - 3, ey - 3, 6, 4, PAL.ink);
        pxRect(c, headMidX - 2, ey - 2, 4, 3, '#ef4444');
        pxRect(c, headMidX - 1, ey - 2, 2, 1, '#fca5a5');
        pxRect(c, headMidX - 1, ey - 7, 2, 4, PAL.ink);
        pxRect(c, headMidX, ey - 7, 1, 4, PAL.goldMid);
      } else {
        pxRect(c, headMidX - 2, ey - 2, 4, 3, PAL.ink);
        pxRect(c, headMidX - 1, ey - 1, 2, 2, '#e05a4f');
        pxRect(c, headMidX - 1, ey - 5, 2, 3, PAL.ink);
        pxRect(c, headMidX, ey - 5, 1, 3, PAL.woodLit);
      }
    }

    // Royal Heckling stun cue: tiny flashing star above enemy
    if (mob.stunTimer > 0) {
      var stOff = Math.floor(anim.time * 10) % 2;
      pxRect(c, ex + Math.floor(drawW / 2) - 2 + stOff * 2, ey - 3, 2, 1, PAL.goldLit);
      pxRect(c, ex + Math.floor(drawW / 2) + 1 - stOff * 2, ey - 2, 1, 1, PAL.goldMid);
    }

    // Chunky pixel HP bar (larger for brute/heavy, distinct gold-trimmed bar for any boss)
    var isBoss = isBossEnemy(mob);
    var isBrute = !isBoss && isHeavyEnemy(mob);
    var bw = isBoss ? 34 : (isBrute ? 20 : Math.max(12, drawW + 2));
    var bh = isBoss ? 5 : (isBrute ? 4 : 3);
    var bx = Math.round(wxToPx(mob.x) - bw / 2) + paraSwayPx;
    var by = Math.max(2, ey - (isBoss ? 7 : 5));
    var pct = Math.max(0, mob.hp / Math.max(1, mob.maxHp));
    pxRect(c, bx, by, bw, bh, PAL.ink);
    if (isBoss) {
      pxRect(c, bx - 1, by + 1, 1, bh - 2, PAL.goldMid);
      pxRect(c, bx + bw, by + 1, 1, bh - 2, PAL.goldMid);
    }
    if (pct > 0) {
      var barColor = isBoss ? PAL.goldMid : (mob.type === 'shielder' || mob.type === 'raccoon-tank' ? '#d4a359' : (mob.type === 'sapper' ? '#f97316' : (mob.type === 'brute' ? '#b68df5' : PAL.red)));
      pxRect(c, bx + 1, by + 1, Math.max(1, Math.round((bw - 2) * pct)), bh - 2, barColor);
    }

    // Acid-Shred bubbling lime armor-shred pips & Truffle-Crack broken-shield pip near HP bar
    if (mob.acidStacks > 0) {
      var acBub = Math.floor(anim.time * 8 + mob.id) % 2;
      for (var ap = 0; ap < Math.min(3, mob.acidStacks); ap++) {
        pxRect(c, bx + bw + 1 + ap * 2, by - acBub, 2, 3, PAL.ink);
        pxRect(c, bx + bw + 1 + ap * 2, by + 1 - acBub, 1, 1, '#4ade80');
      }
    }
    if ((mob.truffleCrackTimer || 0) > 0) {
      var shX = bx - 5;
      var shY = by - 1;
      pxRect(c, shX, shY, 4, 4, PAL.ink);
      pxRect(c, shX + 1, shY + 1, 2, 2, '#d4a359');
      pxRect(c, shX + 2, shY + 1, 1, 2, '#ef4444');
    }

    // Treasury: Buy the Enemy Army — crisp 7x5 golden royal crown/seal badge flush-left of each enemy's HP bar
    if (!isBurrowed && isTreasuryActive('buy-enemy-army')) {
      var crX = bx - ((mob.truffleCrackTimer || 0) > 0 ? 13 : 8);
      var crY = Math.max(1, by - 1);
      // 1px #14161f outline silhouette
      pxRect(c, crX + 1, crY, 1, 1, PAL.ink);
      pxRect(c, crX + 3, crY, 1, 1, PAL.ink);
      pxRect(c, crX + 5, crY, 1, 1, PAL.ink);
      pxRect(c, crX, crY + 1, 7, 3, PAL.ink);
      pxRect(c, crX + 1, crY + 4, 5, 1, PAL.ink);
      // 3-point bright gold crown tips + gold band + single ruby center pixel
      pxRect(c, crX + 1, crY + 1, 1, 1, '#fff2b2');
      pxRect(c, crX + 3, crY + 1, 1, 1, '#fff2b2');
      pxRect(c, crX + 5, crY + 1, 1, 1, '#fff2b2');
      pxRect(c, crX + 1, crY + 2, 5, 2, '#f5c94c');
      pxRect(c, crX + 3, crY + 2, 1, 1, '#d92d4a');
      pxRect(c, crX + 1, crY + 3, 5, 1, '#d9a838');
    }

    // Sky-Watchers / Red Rubber Bullseye: pulsing gold/red pixel target crosshair floating above HP bar
    if ((mob.markedTimer || 0) > 0) {
      var mkPh = Math.floor(anim.time * 10 + mob.id) % 2;
      var mkX = Math.round(wxToPx(mob.x));
      var mkY = by - 5 - mkPh;
      pxRect(c, mkX - 3, mkY, 7, 1, mkPh ? '#fde047' : '#ef4444');
      pxRect(c, mkX, mkY - 3, 1, 7, mkPh ? '#fde047' : '#ef4444');
      pxRect(c, mkX - 1, mkY - 1, 3, 3, PAL.ink);
      pxRect(c, mkX, mkY, 1, 1, mkPh ? '#ef4444' : '#fde047');
    }
  });
}

// Screen-space speech bubble so text stays crisp at every tile size!
function drawSpeechBubbleScreen(c) {
  var activeBubble = welcomeScreenOpen ? welcomeBubble : state.bubble;
  if (!activeBubble || !activeBubble.text) return;
  var alpha = (!activeBubble.sticky && activeBubble.remaining < 0.8) ? Math.max(0, activeBubble.remaining / 0.8) : 1;
  var pop = 1 + Math.sin(anim.bubblePop * Math.PI) * 0.1;
  var hatPxH = getHeadwearTopOverhang(state.equipped.head);
  var crownPxH = hatPxH + getPrestigeCrownPixelHeight(getPrestigeLevel()) + (isTreasuryActive('second-crown') ? 9 : 0);
  var choirPadPx = hasPrestigePerk(3) ? 8 : 0;
  var crownWorldH = (crownPxH + choirPadPx) / WORLD_TO_PX;
  var kWorld = getKingAnchorWorld();
  var anchor = worldToScreen(kWorld.x, kWorld.y - 46 - crownWorldH);
  var headAnchor = worldToScreen(kWorld.x, kWorld.y - 34);

  c.save();
  c.globalAlpha = alpha;
  c.font = '600 12px ' + theme.fontUi;
  var maxW = Math.min(240, Math.max(140, cam.cw * 0.42));
  var lines = wrapText(c, activeBubble.text, maxW).slice(0, 3);
  var textW = 0;
  lines.forEach(function (l) { textW = Math.max(textW, c.measureText(l).width); });
  var padX = 11, padY = 7, lineH = 15.5;
  var bw = Math.max(78, textW + padX * 2);
  var bh = lines.length * lineH + padY * 2;
  var minTopY = cam.ch > 180 ? 52 : 10;
  var popTopPad = Math.ceil(bh * 0.1);
  var safeTopY = minTopY + popTopPad;
  var preferredBy = anchor.y - bh - 12;
  var placeBeside = (preferredBy < safeTopY || crownPxH >= 18 || hasPrestigePerk(3)) && (crownPxH >= 10 || hasPrestigePerk(3)) && (cam.cw - (headAnchor.x + 30) >= bw + 12);

  var bx, by;
  if (placeBeside) {
    bx = clamp(headAnchor.x + 30, 10, Math.max(10, cam.cw - bw - 10), 12);
    by = clamp(headAnchor.y - bh * 0.65, safeTopY, Math.max(safeTopY, cam.ch - bh - 10), safeTopY);
  } else {
    bx = clamp(anchor.x - bw * 0.3, 10, Math.max(10, cam.cw - bw - 10), 12);
    by = clamp(preferredBy, safeTopY, Math.max(safeTopY, cam.ch - bh - 10), safeTopY);
  }

  c.translate(bx + bw / 2, by + bh);
  c.scale(pop, pop);
  c.translate(-(bx + bw / 2), -(by + bh));

  c.fillStyle = 'rgba(20, 24, 32, 0.96)';
  c.strokeStyle = (welcomeScreenOpen || activeBubble.sticky) ? '#f5c94c' : 'rgba(255,255,255,0.28)';
  c.lineWidth = 1.6;
  roundRectPath(c, bx, by, bw, bh, 11); c.fill(); c.stroke();

  if (placeBeside) {
    var sideTailY = clamp(headAnchor.y, by + 14, by + bh - 14, by + bh * 0.5);
    c.beginPath();
    c.moveTo(bx + 0.5, sideTailY - 6);
    c.lineTo(bx - 8.5, sideTailY);
    c.lineTo(bx + 0.5, sideTailY + 6);
    c.closePath();
    c.fillStyle = 'rgba(20, 24, 32, 0.96)';
    c.fill();
    c.stroke();
    c.fillStyle = 'rgba(20, 24, 32, 0.96)';
    c.fillRect(bx - 0.8, sideTailY - 5.2, 3.0, 10.4);
  } else {
    var tailX = clamp(anchor.x, bx + 16, bx + bw - 16, bx + 24);
    c.beginPath();
    c.moveTo(tailX - 6, by + bh - 0.5);
    c.lineTo(tailX, by + bh + 8.5);
    c.lineTo(tailX + 6, by + bh - 0.5);
    c.closePath();
    c.fillStyle = 'rgba(20, 24, 32, 0.96)';
    c.fill();
    c.stroke();
    c.fillStyle = 'rgba(20, 24, 32, 0.96)';
    c.fillRect(tailX - 5.2, by + bh - 2.2, 10.4, 3.0);
  }

  c.fillStyle = theme.text;
  c.textAlign = 'left';
  c.textBaseline = 'top';
  lines.forEach(function (l, i) { c.fillText(l, bx + padX, by + padY + i * lineH); });
  c.restore();
}

function drawTowerSlot(c, slotIdx) {
  var slot = CONFIG.towerSlots[slotIdx];
  if (!slot) return;
  var tower = state.towerSlots ? state.towerSlots[slotIdx] : null;
  var sx = wxToPx(slot.x);
  // Every tower slot (5 Top Bank + 6 Bottom Bank) is grounded flush to its bank y line
  var sy = wyToPx(slot.y);
  var isTowersOpen = !el.shopBackdrop.hidden && activeShopTab === 'towers';
  var isSelected = isTowersOpen && selectedTowerSlot === slotIdx;

  if (!tower) {
    // Subtle grounded build pad + low-glare '+' marker for empty slots
    pxRect(c, sx - 9, sy - 2, 18, 4, PAL.ink);
    pxRect(c, sx - 8, sy - 1, 16, 2, PAL.stoneDark);
    pxRect(c, sx - 7, sy - 1, 14, 1, PAL.stoneMid);
    pxRect(c, sx - 5, sy - 1, 10, 1, PAL.stoneLit);
    pxRect(c, sx - 10, sy, 2, 1, '#384a39');
    pxRect(c, sx + 8, sy, 2, 1, '#384a39');
    pxRect(c, sx - 9, sy + 1, 1, 1, '#223025');
    pxRect(c, sx + 8, sy + 1, 1, 1, '#223025');
    var pipCol = isSelected ? PAL.goldLit : (isTowersOpen ? PAL.goldMid : PAL.stoneLit);
    var pipY = sy - 7;
    pxRect(c, sx - 1, pipY, 3, 1, pipCol);
    pxRect(c, sx, pipY - 1, 1, 3, pipCol);
    if (isSelected) {
      pxRect(c, sx - 9, sy - 3, 2, 1, PAL.goldMid);
      pxRect(c, sx + 7, sy - 3, 2, 1, PAL.goldMid);
      pxRect(c, sx - 9, sy + 2, 18, 1, PAL.goldMid);
    }
    return;
  }

  // Subtle low-contrast contact shadow directly on the grass (no stone pedestal)
  c.save();
  c.globalAlpha = 0.25;
  pxRect(c, sx - 5, sy - 1, 10, 1, '#0e1712');
  pxRect(c, sx - 7, sy, 14, 1, '#0e1712');
  pxRect(c, sx - 5, sy + 1, 10, 1, '#0e1712');
  c.restore();

  // Badger Barista T3B (Rush-Hour Frenzy): compact per-tower golden pad glow flush under occupied slots only
  if (combat.happyHourRemaining > 0) {
    var hhPadPaused = isSimPaused();
    var hhPadPulse = hhPadPaused ? 0 : (Math.floor(anim.time * 6 + slotIdx * 1.3) % 2);
    c.save();
    c.globalAlpha = hhPadPulse ? 0.26 : 0.19;
    pxRect(c, sx - 6, sy - 2, 12, 1, '#fbbf24');
    pxRect(c, sx - 8, sy - 1, 16, 1, '#f5c94c');
    pxRect(c, sx - 9, sy, 18, 1, '#f5c94c');
    pxRect(c, sx - 8, sy + 1, 16, 1, '#f5c94c');
    pxRect(c, sx - 6, sy + 2, 12, 1, '#fbbf24');
    // Crisp stepped golden bracket ring edges flush on the pad
    c.globalAlpha = hhPadPulse ? 0.72 : 0.56;
    pxRect(c, sx - 9, sy - 1, 2, 1, '#fbbf24');
    pxRect(c, sx - 10, sy, 2, 1, '#fde047');
    pxRect(c, sx - 9, sy + 1, 2, 1, '#fbbf24');
    pxRect(c, sx + 7, sy - 1, 2, 1, '#fbbf24');
    pxRect(c, sx + 8, sy, 2, 1, '#fde047');
    pxRect(c, sx + 7, sy + 1, 2, 1, '#fbbf24');
    pxRect(c, sx - 5, sy + 2, 10, 1, '#f5c94c');
    pxRect(c, sx - 2 + hhPadPulse * 3, sy + 2, 2, 1, '#fde047');
    c.restore();
  }

  var lvl = Math.min(4, Math.max(1, tower.level || getRankVisualLevel(tower.rank || 1)));
  var rec = tower.recoil > 0.2 ? 1 : 0;

  // Subtle warm torchlight pool beneath Tar Brazier towers
  if (tower.type === 'tar') {
    drawTorchlightPool(c, sx, sy - 4, 12, 7, anim.time, slotIdx * 1.1);
  }

  // P12+: Tiny decorative golden pixel wings on Rank 25+ towers
  if (hasPrestigePerk(12) && (tower.rank || 1) >= CONFIG.prestigeRewards.hoverTowerWingsMinRank) {
    var wingFlap = Math.floor(anim.time * 5 + slotIdx) % 2;
    var wy = sy - 16 - wingFlap;
    // Left golden wing
    pxRect(c, sx - 11, wy, 5, 4, PAL.ink);
    pxRect(c, sx - 10, wy + 1, 4, 2, PAL.goldMid);
    pxRect(c, sx - 10, wy + 1, 3, 1, PAL.goldLit);
    pxRect(c, sx - 12, wy - 1, 2, 2, PAL.ink);
    pxRect(c, sx - 11, wy, 1, 1, '#fef08a');
    // Right golden wing
    pxRect(c, sx + 6, wy, 5, 4, PAL.ink);
    pxRect(c, sx + 6, wy + 1, 4, 2, PAL.goldMid);
    pxRect(c, sx + 7, wy + 1, 3, 1, PAL.goldLit);
    pxRect(c, sx + 10, wy - 1, 2, 2, PAL.ink);
    pxRect(c, sx + 10, wy, 1, 1, '#fef08a');
  }

  var towerSpriteEntry = getLoadedTowerSpriteEntry(tower.type, lvl);
  var towerSprite = towerSpriteEntry ? towerSpriteEntry.img : null;
  var flipTower = tower.facing === -1 && tower.type !== 'archer';
  var drawCx = Math.round(sx);

  if (tower.type === 'archer' && (towerSprite || getLoadedSongbirdSpriteEntry('sheet'))) {
    // Grounded Songbird Perch: native 1:1 4x4 songbird_all_tiers.png (120x120 = 30x30 cells, baked 1px #14161f outlines, zero double-outline, zero bounce/hop, flush to BUF_GY)
    var sbLvl = Math.min(4, Math.max(1, getRankVisualLevel(tower.rank || 1)));
    var sbRow = Math.max(0, Math.min(3, sbLvl - 1));
    var sbSilenced = (tower.silenceTimer || 0) > 0;
    var sbPaused = isSimPaused() || document.hidden;
    var sbDrawEntry = getLoadedSongbirdSpriteEntry('sheet') || getLoadedTowerSpriteEntry('archer', sbLvl) || towerSpriteEntry;
    var sbCols = SONGBIRD_SPRITE_META.cols || 4;
    var sbRows = SONGBIRD_SPRITE_META.rows || 4;
    var sbCol = (!sbSilenced && !sbPaused)
      ? (Math.floor(anim.time * 4.0 + slotIdx * 1.7) % sbCols)
      : 0;

    if (sbDrawEntry && sbDrawEntry.img) {
      var sbfW = Math.max(1, Math.floor(sbDrawEntry.img.naturalWidth / sbCols));
      var sbfH = Math.max(1, Math.floor(sbDrawEntry.img.naturalHeight / sbRows));
      var sbSize = 30;
      var sbBounds = (sbDrawEntry.gridBounds && sbDrawEntry.gridBounds[sbRow] && (sbDrawEntry.gridBounds[sbRow][sbCol] || sbDrawEntry.gridBounds[sbRow][0]))
        || sbDrawEntry.bounds || { x: 0, y: 0, w: sbfW, h: sbfH };
      var sbBottomRatio = Math.min(1, Math.max(0.5, (sbBounds.y + sbBounds.h) / sbfH));
      var sbBottomPx = Math.round(sbSize * sbBottomRatio);
      var sbdx = Math.round(sx - sbSize * 0.5);
      var sbdy = Math.round(sy - sbBottomPx) + 1;
      c.imageSmoothingEnabled = false;
      c.drawImage(sbDrawEntry.img, sbCol * sbfW, sbRow * sbfH, sbfW, sbfH, sbdx, sbdy, sbSize, sbSize);
    }
  } else if (tower.type === 'tar' && (towerSprite || getLoadedCausticToadSpriteEntry('idle', getRankVisualLevel(tower.rank || 1)) || getLoadedCausticToadSpriteEntry('attack', getRankVisualLevel(tower.rank || 1)))) {
    // Grounded Caustic Toad: zero vertical bounce or recoil wobble, flush to BUF_GY with 1px #14161f outline
    var toadLvl = Math.min(4, Math.max(1, getRankVisualLevel(tower.rank || 1)));
    var toadSilenced = (tower.silenceTimer || 0) > 0;
    var toadPaused = isSimPaused();
    var toadAttackEntry = getLoadedCausticToadSpriteEntry('attack', toadLvl);
    var toadIdleEntry = getLoadedCausticToadSpriteEntry('idle', toadLvl);
    var toadStaticEntry = getLoadedTowerSpriteEntry('tar', toadLvl) || towerSpriteEntry;
    var toadDrawEntry = null;
    var toadFrameCount = 1;
    var toadFrameIdx = 0;

    if (!toadSilenced && !toadPaused && tower.recoil > 0.15 && toadAttackEntry && toadAttackEntry.img) {
      toadDrawEntry = toadAttackEntry;
      toadFrameCount = CAUSTIC_TOAD_SPRITE_META.attackFrames;
      toadFrameIdx = tower.recoil > 0.55 ? 0 : 1;
    } else if (!toadSilenced && !toadPaused && toadIdleEntry && toadIdleEntry.img) {
      toadDrawEntry = toadIdleEntry;
      toadFrameCount = CAUSTIC_TOAD_SPRITE_META.idleFrames;
      toadFrameIdx = Math.floor(anim.time * 4.5 + slotIdx * 1.7) % toadFrameCount;
    } else if (toadStaticEntry && toadStaticEntry.img) {
      toadDrawEntry = toadStaticEntry;
      toadFrameCount = 1;
      toadFrameIdx = 0;
    } else if (toadIdleEntry && toadIdleEntry.img) {
      toadDrawEntry = toadIdleEntry;
      toadFrameCount = CAUSTIC_TOAD_SPRITE_META.idleFrames;
      toadFrameIdx = 0;
    } else if (toadAttackEntry && toadAttackEntry.img) {
      toadDrawEntry = toadAttackEntry;
      toadFrameCount = CAUSTIC_TOAD_SPRITE_META.attackFrames;
      toadFrameIdx = 0;
    }

    if (toadDrawEntry && toadDrawEntry.img) {
      var tfw = Math.max(1, Math.floor(toadDrawEntry.img.naturalWidth / toadFrameCount));
      var tfh = Math.max(1, toadDrawEntry.img.naturalHeight);
      var tSize = 32;
      var tBounds = toadDrawEntry.bounds || { x: 0, y: 0, w: tfw, h: tfh };
      var tBottomRatio = Math.min(1, Math.max(0.5, (tBounds.y + tBounds.h) / tfh));
      var tBottomPx = Math.round(tSize * tBottomRatio);
      var tdx = Math.round(sx - tSize * 0.5);
      var tdy = Math.round(sy - tBottomPx) + 1;
      c.save();
      c.imageSmoothingEnabled = false;
      if (flipTower) {
        c.translate(drawCx, 0);
        c.scale(-1, 1);
        c.translate(-drawCx, 0);
      }
      c.drawImage(toadDrawEntry.img, toadFrameIdx * tfw, 0, tfw, tfh, tdx, tdy, tSize, tSize);
      c.restore();
    }
  } else if (tower.type === 'mortar' && (towerSprite || getLoadedToadstoolSpriteEntry('idle', getRankVisualLevel(tower.rank || 1)) || getLoadedToadstoolSpriteEntry('attack', getRankVisualLevel(tower.rank || 1)))) {
    // Grounded Toadstool Bombardier: baked-in outlines (no double-outline), zero vertical bounce or recoil hop, flush to BUF_GY
    var tsLvl = Math.min(4, Math.max(1, getRankVisualLevel(tower.rank || 1)));
    var tsSilenced = (tower.silenceTimer || 0) > 0;
    var tsPaused = isSimPaused();
    var tsAttackEntry = getLoadedToadstoolSpriteEntry('attack', tsLvl);
    var tsIdleEntry = getLoadedToadstoolSpriteEntry('idle', tsLvl);
    var tsStaticEntry = getLoadedTowerSpriteEntry('mortar', tsLvl) || towerSpriteEntry;
    var tsDrawEntry = null;
    var tsFrameCount = 1;
    var tsFrameIdx = 0;

    if (!tsSilenced && !tsPaused && tower.recoil > 0.15 && tsAttackEntry && tsAttackEntry.img) {
      tsDrawEntry = tsAttackEntry;
      tsFrameCount = TOADSTOOL_SPRITE_META.attackFrames;
      // Frame 1 = firing/alert pose (mouth open + boom sparks), Frame 0 = ready pose
      tsFrameIdx = tower.recoil > 0.40 ? 1 : 0;
    } else if (!tsSilenced && !tsPaused && tsIdleEntry && tsIdleEntry.img) {
      tsDrawEntry = tsIdleEntry;
      tsFrameCount = TOADSTOOL_SPRITE_META.idleFrames;
      tsFrameIdx = Math.floor(anim.time * 4.5 + slotIdx * 1.7) % tsFrameCount;
    } else if (tsStaticEntry && tsStaticEntry.img) {
      tsDrawEntry = tsStaticEntry;
      tsFrameCount = 1;
      tsFrameIdx = 0;
    } else if (tsIdleEntry && tsIdleEntry.img) {
      tsDrawEntry = tsIdleEntry;
      tsFrameCount = TOADSTOOL_SPRITE_META.idleFrames;
      tsFrameIdx = 0;
    } else if (tsAttackEntry && tsAttackEntry.img) {
      tsDrawEntry = tsAttackEntry;
      tsFrameCount = TOADSTOOL_SPRITE_META.attackFrames;
      tsFrameIdx = 0;
    }

    if (tsDrawEntry && tsDrawEntry.img) {
      var tsfW = Math.max(1, Math.floor(tsDrawEntry.img.naturalWidth / tsFrameCount));
      var tsfH = Math.max(1, tsDrawEntry.img.naturalHeight);
      var tsSize = 34;
      var tsBounds = tsDrawEntry.bounds || { x: 0, y: 0, w: tsfW, h: tsfH };
      var tsBottomRatio = Math.min(1, Math.max(0.5, (tsBounds.y + tsBounds.h) / tsfH));
      var tsBottomPx = Math.round(tsSize * tsBottomRatio);
      var tsdx = Math.round(sx - tsSize * 0.5);
      var tsdy = Math.round(sy - tsBottomPx) + 1;
      c.save();
      c.imageSmoothingEnabled = false;
      if (flipTower) {
        c.translate(drawCx, 0);
        c.scale(-1, 1);
        c.translate(-drawCx, 0);
      }
      c.drawImage(tsDrawEntry.img, tsFrameIdx * tsfW, 0, tsfW, tsfH, tsdx, tsdy, tsSize, tsSize);
      c.restore();
    }
  } else if (tower.type === 'frost' && (towerSprite || getLoadedSealSentrySpriteEntry('idle', getRankVisualLevel(tower.rank || 1)) || getLoadedSealSentrySpriteEntry('attack', getRankVisualLevel(tower.rank || 1)))) {
    // Grounded Seal Sentry: baked-in outlines (no double-outline), zero vertical bounce or recoil hop, flush to BUF_GY
    var ssLvl = Math.min(4, Math.max(1, getRankVisualLevel(tower.rank || 1)));
    var ssSilenced = (tower.silenceTimer || 0) > 0;
    var ssPaused = isSimPaused();
    var ssAttackEntry = getLoadedSealSentrySpriteEntry('attack', ssLvl);
    var ssIdleEntry = getLoadedSealSentrySpriteEntry('idle', ssLvl);
    var ssStaticEntry = getLoadedTowerSpriteEntry('frost', ssLvl) || towerSpriteEntry;
    var ssDrawEntry = null;
    var ssFrameCount = 1;
    var ssFrameIdx = 0;

    if (!ssSilenced && !ssPaused && tower.recoil > 0.15 && ssAttackEntry && ssAttackEntry.img) {
      ssDrawEntry = ssAttackEntry;
      ssFrameCount = SEAL_SENTRY_SPRITE_META.attackFrames;
      // Frame 1 = snowball-flick pose, Frame 0 = resting pose
      ssFrameIdx = tower.recoil > 0.40 ? 1 : 0;
    } else if (!ssSilenced && !ssPaused && ssIdleEntry && ssIdleEntry.img) {
      ssDrawEntry = ssIdleEntry;
      ssFrameCount = SEAL_SENTRY_SPRITE_META.idleFrames;
      ssFrameIdx = Math.floor(anim.time * 4.0 + slotIdx * 1.7) % ssFrameCount;
    } else if (ssStaticEntry && ssStaticEntry.img) {
      ssDrawEntry = ssStaticEntry;
      ssFrameCount = 1;
      ssFrameIdx = 0;
    } else if (ssIdleEntry && ssIdleEntry.img) {
      ssDrawEntry = ssIdleEntry;
      ssFrameCount = SEAL_SENTRY_SPRITE_META.idleFrames;
      ssFrameIdx = 0;
    } else if (ssAttackEntry && ssAttackEntry.img) {
      ssDrawEntry = ssAttackEntry;
      ssFrameCount = SEAL_SENTRY_SPRITE_META.attackFrames;
      ssFrameIdx = 0;
    }

    if (ssDrawEntry && ssDrawEntry.img) {
      var ssfW = Math.max(1, Math.floor(ssDrawEntry.img.naturalWidth / ssFrameCount));
      var ssfH = Math.max(1, ssDrawEntry.img.naturalHeight);
      var ssSize = 30;
      var ssBounds = ssDrawEntry.bounds || { x: 0, y: 0, w: ssfW, h: ssfH };
      var ssBottomRatio = Math.min(1, Math.max(0.5, (ssBounds.y + ssBounds.h) / ssfH));
      var ssBottomPx = Math.round(ssSize * ssBottomRatio);
      var ssdx = Math.round(sx - ssSize * 0.5);
      var ssdy = Math.round(sy - ssBottomPx) + 1;
      c.save();
      c.imageSmoothingEnabled = false;
      if (flipTower) {
        c.translate(drawCx, 0);
        c.scale(-1, 1);
        c.translate(-drawCx, 0);
      }
      c.drawImage(ssDrawEntry.img, ssFrameIdx * ssfW, 0, ssfW, ssfH, ssdx, ssdy, ssSize, ssSize);
      c.restore();
    }
    // Blizzard Totem (Path B) chill aura is rendered in the road-lane ground layer via drawBlizzardAuras()
  } else if (tower.type === 'alchemist' && (towerSprite || getLoadedBadgerBaristaSpriteEntry('idle', getRankVisualLevel(tower.rank || 1)))) {
    // Grounded Badger Barista: single 4-frame strip (badger-tier-1..4.png), cached 1px #14161f 4-neighbor silhouette outline (baked once per tier/frame/size), zero bounce/hop, flush to BUF_GY
    var bbLvl = Math.min(4, Math.max(1, getRankVisualLevel(tower.rank || 1)));
    var bbSilenced = (tower.silenceTimer || 0) > 0;
    var bbPaused = isSimPaused();
    var bbDrawEntry = getLoadedBadgerBaristaSpriteEntry('idle', bbLvl) || getLoadedTowerSpriteEntry('alchemist', bbLvl) || towerSpriteEntry;
    var bbFrameCount = BADGER_BARISTA_SPRITE_META.idleFrames;
    var bbFrameIdx = (!bbSilenced && !bbPaused)
      ? (Math.floor(anim.time * 4.0 + slotIdx * 1.7) % bbFrameCount)
      : 0;

    if (bbDrawEntry && bbDrawEntry.img) {
      var bbfW = Math.max(1, Math.floor(bbDrawEntry.img.naturalWidth / bbFrameCount));
      var bbfH = Math.max(1, bbDrawEntry.img.naturalHeight);
      var bbSize = 30;
      var bbBounds = bbDrawEntry.bounds || { x: 0, y: 0, w: bbfW, h: bbfH };
      var bbBottomRatio = Math.min(1, Math.max(0.5, (bbBounds.y + bbBounds.h) / bbfH));
      var bbBottomPx = Math.round(bbSize * bbBottomRatio);
      var bbdx = Math.round(sx - bbSize * 0.5);
      var bbdy = Math.round(sy - bbBottomPx) + 1;
      var bbOutlined = getBadgerOutlinedFrameCanvas(bbDrawEntry, bbLvl, bbFrameIdx, bbSize);
      c.save();
      c.imageSmoothingEnabled = false;
      if (flipTower) {
        c.translate(drawCx, 0);
        c.scale(-1, 1);
        c.translate(-drawCx, 0);
      }
      if (bbOutlined) {
        c.drawImage(bbOutlined, bbdx - 1, bbdy - 1);
      } else {
        c.drawImage(bbDrawEntry.img, bbFrameIdx * bbfW, 0, bbfW, bbfH, bbdx, bbdy, bbSize, bbSize);
      }
      c.restore();
    }
  } else if (tower.type === 'ballista' && (towerSprite || getLoadedQuillMarksmanSpriteEntry('sheet'))) {
    // Grounded Quill Marksman: native 1:1 4x4 porcupine_all_tiers.png (120x120 = 30x30 cells, baked 1px #14161f outlines, zero double-outline, zero bounce/hop, flush to BUF_GY)
    var qmLvl = Math.min(4, Math.max(1, getRankVisualLevel(tower.rank || 1)));
    var qmRow = Math.max(0, Math.min(3, qmLvl - 1));
    var qmSilenced = (tower.silenceTimer || 0) > 0;
    var qmPaused = isSimPaused() || document.hidden;
    var qmDrawEntry = getLoadedQuillMarksmanSpriteEntry('sheet') || getLoadedTowerSpriteEntry('ballista', qmLvl) || towerSpriteEntry;
    var qmCols = QUILL_MARKSMAN_SPRITE_META.cols || 4;
    var qmRows = QUILL_MARKSMAN_SPRITE_META.rows || 4;
    var qmCol = (!qmSilenced && !qmPaused)
      ? (Math.floor(anim.time * 4.0 + slotIdx * 1.7) % qmCols)
      : 0;

    if (qmDrawEntry && qmDrawEntry.img) {
      var qmfW = Math.max(1, Math.floor(qmDrawEntry.img.naturalWidth / qmCols));
      var qmfH = Math.max(1, Math.floor(qmDrawEntry.img.naturalHeight / qmRows));
      var qmSize = 30;
      var qmBounds = (qmDrawEntry.gridBounds && qmDrawEntry.gridBounds[qmRow] && qmDrawEntry.gridBounds[qmRow][0])
        || qmDrawEntry.bounds || { x: 0, y: 0, w: qmfW, h: qmfH };
      var qmBottomRatio = Math.min(1, Math.max(0.5, (qmBounds.y + qmBounds.h) / qmfH));
      var qmBottomPx = Math.round(qmSize * qmBottomRatio);
      var qmdx = Math.round(sx - qmSize * 0.5);
      var qmdy = Math.round(sy - qmBottomPx) + 1;
      c.save();
      c.imageSmoothingEnabled = false;
      if (flipTower) {
        c.translate(drawCx, 0);
        c.scale(-1, 1);
        c.translate(-drawCx, 0);
      }
      c.drawImage(qmDrawEntry.img, qmCol * qmfW, qmRow * qmfH, qmfW, qmfH, qmdx, qmdy, qmSize, qmSize);
      c.restore();
    }
  } else if (towerSprite) {
    var sw = towerSprite.naturalWidth;
    var sh = towerSprite.naturalHeight;
    var dx = Math.round(sx - Math.floor(sw / 2) - rec);
    var dy = Math.round(sy - sh) + 1;
    c.save();
    c.imageSmoothingEnabled = false;
    if (flipTower) {
      c.translate(drawCx, 0);
      c.scale(-1, 1);
      c.translate(-drawCx, 0);
    }
    c.drawImage(towerSprite, dx, dy);
    c.restore();
    // Blizzard Totem (Path B) chill aura is rendered in the road-lane ground layer via drawBlizzardAuras()
  } else if (tower.type === 'archer') {
    var tw = 10;
    var th = 13 + lvl * 2;
    var tx = sx - 5;
    var ty = sy - th - 1;
    pxRect(c, tx, ty, tw, th, PAL.ink);
    pxRect(c, tx + 1, ty + 1, tw - 2, th - 2, lvl >= 3 || state.wallLevel >= 2 ? PAL.stoneMid : PAL.woodMid);
    pxRect(c, tx + 1, ty + 1, 1, th - 2, lvl >= 3 || state.wallLevel >= 2 ? PAL.stoneLit : PAL.woodLit);
    // Pitched roof
    var roofCol = lvl >= 3 ? PAL.blue : PAL.stoneLit;
    pxRect(c, tx - 2, ty - 2, tw + 4, 3, PAL.ink);
    pxRect(c, tx - 1, ty - 1, tw + 2, 1, roofCol);
    pxRect(c, tx + 1, ty - 4, tw - 2, 2, PAL.ink);
    pxRect(c, tx + 2, ty - 3, tw - 4, 1, lvl >= 4 ? PAL.goldMid : roofCol);
    // Tiny blue banner at Lv3-4
    if (lvl >= 3) {
      pxRect(c, tx + 1, ty + 4, 2, 3, PAL.blue);
      if (lvl === 4) pxRect(c, tx + 1, ty + 4, 2, 1, PAL.goldMid);
    }
    // Tiny pixel archer recoiling on shot
    pxRect(c, tx + tw - 4, ty + 2, 2, 2, PAL.white);
    pxRect(c, tx + tw - 2 - rec, ty + 2, 1, 4, PAL.woodLit);
  } else if (tower.type === 'tar') {
    var goldMoat = isTreasuryActive('gold-moat');
    var pedH = 7;
    var bw = lvl >= 3 ? 10 : 8;
    var bx = sx - Math.floor(bw / 2);
    var by = sy - pedH - 5 + (rec ? 1 : 0);
    // Tripod / stone pedestal
    pxRect(c, sx - 3, sy - pedH - 1, 2, pedH, PAL.ink);
    pxRect(c, sx + 1, sy - pedH - 1, 2, pedH, PAL.ink);
    pxRect(c, sx - 2, sy - pedH - 1, 4, pedH - 1, PAL.stoneDark);
    // Dark iron pitch cauldron (gleams gold with Solid Gold Moat)
    pxRect(c, bx, by, bw, 5, PAL.ink);
    pxRect(c, bx + 1, by + 1, bw - 2, 3, goldMoat ? PAL.goldDark : PAL.ironDark);
    pxRect(c, bx + 1, by + 1, bw - 2, 1, goldMoat ? PAL.goldLit : (lvl >= 3 ? PAL.amber : PAL.ironLit));
    // Animated pixel flame
    drawPixelTorch(c, sx, by + 1, anim.time + slotIdx * 0.7, false);
    if (lvl >= 3) {
      var fl2 = Math.floor(anim.time * 7 + slotIdx) % 2;
      pxRect(c, sx - 2 + fl2, by - 2, 1, 2, goldMoat ? PAL.goldLit : PAL.flame);
      pxRect(c, sx + 2 - fl2, by - 2, 1, 2, PAL.goldLit);
    }
  } else if (tower.type === 'mortar') {
    var baseH = 8;
    var mx = sx - 5;
    var my = sy - baseH - 1;
    c.save();
    if (flipTower) {
      c.translate(drawCx, 0);
      c.scale(-1, 1);
      c.translate(-drawCx, 0);
    }
    // Squat reinforced stone/iron turret base
    pxRect(c, mx, my, 10, baseH, PAL.ink);
    pxRect(c, mx + 1, my + 1, 8, baseH - 2, lvl >= 3 ? PAL.ironMid : PAL.stoneMid);
    pxRect(c, mx + 1, my + 1, 8, 1, lvl >= 3 ? PAL.ironLit : PAL.stoneLit);
    // Angled mortar barrel tilted up-right (recoils down-left)
    var rx = sx - 1 - rec;
    var ry = my - 3 + rec;
    pxRect(c, rx - 1, ry + 1, 5, 4, PAL.ink);
    pxRect(c, rx + 1, ry - 1, 5, 4, PAL.ink);
    pxRect(c, rx, ry + 1, 4, 2, PAL.ironDark);
    pxRect(c, rx + 2, ry, 3, 2, PAL.ironLit);
    if (lvl >= 3) {
      pxRect(c, rx + 1, ry + 1, 2, 1, PAL.goldMid);
      if (lvl === 4) pxRect(c, rx + 3, ry - 1, 2, 1, PAL.goldLit);
    }
    c.restore();
  } else if (tower.type === 'frost') {
    var fh = 14 + Math.min(4, lvl);
    var fx = sx - 4;
    var fy = sy - fh - 1;
    var fSpec = getTowerLevelSpec(tower);
    // Stone plinth
    pxRect(c, sx - 5, sy - 4, 10, 4, PAL.ink);
    pxRect(c, sx - 4, sy - 3, 8, 2, PAL.stoneMid);
    // Tapered ice obelisk
    pxRect(c, fx, fy + 2, 8, fh - 4, PAL.ink);
    pxRect(c, fx + 1, fy + 2, 6, fh - 4, tower.branch === 'b' ? '#38bdf8' : '#0284c7');
    pxRect(c, fx + 1, fy + 2, 2, fh - 4, '#bae6fd');
    // Pointed crystal tip
    pxRect(c, sx - 2, fy - 1, 4, 3, PAL.ink);
    pxRect(c, sx - 1, fy, 2, 2, '#e0f2fe');
    if (tower.branch === 'a') {
      // Glacial Spike tall shard crown
      pxRect(c, sx - 1, fy - 4, 2, 3, '#e0f2fe');
      pxRect(c, sx, fy - 5, 1, 1, PAL.white);
    } else if (tower.branch === 'b' && fSpec && fSpec.chillAuraRadius) {
      // Blizzard Totem orbiting snow pixels (road-lane chill aura drawn via drawBlizzardAuras())
      var boff = Math.floor(anim.time * 6 + slotIdx) % 3;
      pxRect(c, sx - 6 + boff, fy + 3, 1, 1, '#e0f2fe');
      pxRect(c, sx + 5 - boff, fy + 6, 1, 1, '#a5f3fc');
    }
  } else if (tower.type === 'alchemist') {
    var alh = 10;
    var alx = sx - 5;
    var aly = sy - alh - 1;
    // Wooden / iron workbench
    pxRect(c, alx, aly + 3, 10, alh - 3, PAL.ink);
    pxRect(c, alx + 1, aly + 4, 8, alh - 5, PAL.woodMid);
    pxRect(c, alx + 1, aly + 4, 8, 1, PAL.woodLit);
    // Bubbling glass flask
    var fCol = tower.branch === 'b' ? '#86efac' : '#4ade80';
    pxRect(c, sx - 3, aly - 2, 6, 6, PAL.ink);
    pxRect(c, sx - 2, aly - 1, 4, 4, fCol);
    pxRect(c, sx - 1, aly - 4, 2, 3, PAL.stoneHi);
    var bubbleOff = Math.floor(anim.time * 5 + slotIdx) % 3;
    pxRect(c, sx - 1 + (bubbleOff % 2), aly - 5 - (bubbleOff === 2 ? 1 : 0), 1, 1, '#bbf7d0');
    if (tower.branch === 'b') {
      pxRect(c, sx + 3, aly - 3, 2, 3, '#fde047');
    }
  } else if (tower.type === 'ballista') {
    var blh = 9;
    var blx = sx - 5;
    var bly = sy - blh - 1;
    c.save();
    if (flipTower) {
      c.translate(drawCx, 0);
      c.scale(-1, 1);
      c.translate(-drawCx, 0);
    }
    // Base frame
    pxRect(c, blx, bly + 2, 10, blh - 2, PAL.ink);
    pxRect(c, blx + 1, bly + 3, 8, blh - 4, lvl >= 3 ? PAL.ironMid : PAL.woodMid);
    // Bow arms
    pxRect(c, sx - 2 - rec, bly - 2, 2, 6, PAL.ink);
    pxRect(c, sx - 1 - rec, bly - 1, 1, 4, tower.branch === 'b' ? PAL.goldMid : PAL.woodLit);
    // Horizontal crossbow rail & loaded bolt
    pxRect(c, sx - 3 - rec, bly, 9, 2, PAL.ink);
    pxRect(c, sx - 2 - rec, bly, 7, 1, tower.branch === 'b' ? PAL.goldLit : PAL.stoneHi);
    if (tower.branch === 'a') {
      pxRect(c, sx + 5 - rec, bly - 1, 1, 3, '#cbd5e1');
    }
    c.restore();
  }

  // Visible on-tower talent props & mutations (1px #14161f outlined, pad-anchored, never obscuring faces/rank pips)
  drawTowerTalentProps(c, slot, tower, sx, sy, slotIdx);

  // Badger Barista T3B (Rush-Hour Frenzy): ambient rising pixel sparkles & gentle cafe steam wisps on buffed towers
  if (combat.happyHourRemaining > 0) {
    var hhPaused = isSimPaused();
    var hhStep = hhPaused ? 0 : Math.floor(anim.time * 7 + slotIdx * 2.3);
    var hhSpark1 = hhStep % 6;
    var hhSpark2 = (hhStep + 3) % 6;
    var hhSteam = (hhPaused ? 0 : Math.floor(anim.time * 5 + slotIdx * 1.7)) % 5;
    c.save();
    // Crisp rising gold & cream sparkles flanking shoulders/crown (clear of faces & badges)
    c.globalAlpha = hhSpark1 >= 4 ? 0.55 : 0.9;
    pxRect(c, sx - 8 + (hhSpark1 % 2), sy - 15 - hhSpark1 * 2, 2, 1, '#fde047');
    pxRect(c, sx - 8 + (hhSpark1 % 2), sy - 16 - hhSpark1 * 2, 1, 1, '#fef3c7');
    c.globalAlpha = hhSpark2 >= 4 ? 0.5 : 0.85;
    pxRect(c, sx + 7 - (hhSpark2 % 2), sy - 14 - hhSpark2 * 2, 1, 2, '#fde047');
    // Gentle tiny cafe steam wisp rising above tower shoulder
    c.globalAlpha = hhSteam >= 3 ? 0.38 : 0.62;
    var stX = sx - 5 + ((hhSteam % 2 === 0) ? 0 : 1);
    var stY = sy - 20 - hhSteam * 2;
    pxRect(c, stX, stY, 1, 2, '#fef3c7');
    pxRect(c, stX + 1, stY - 1, 1, 1, '#fef3c7');
    // Extra espresso-rig steam curl & gold glint on the Badger Barista itself
    if (tower.type === 'alchemist') {
      var bSteam = (hhSteam + 2) % 5;
      var bsX = sx + 4 - (bSteam % 2);
      var bsY = sy - 22 - bSteam * 2;
      c.globalAlpha = bSteam >= 3 ? 0.42 : 0.72;
      pxRect(c, bsX, bsY, 1, 2, '#fef3c7');
      pxRect(c, bsX - 1, bsY - 1, 1, 1, '#fde047');
    }
    c.restore();
  }

  // Floating haste elixir / espresso-steam spark cue when buffed by Alchemist / Badger Barista
  if (tower.hasteTimer > 0) {
    var hPaused = isSimPaused();
    var hBob = hPaused ? 0 : (Math.floor(anim.time * 8 + slotIdx) % 2);
    var hSteam = hPaused ? 0 : (Math.floor(anim.time * 5 + slotIdx) % 3);
    pxRect(c, sx + 4, sy - 18 - hBob, 3, 3, PAL.ink);
    pxRect(c, sx + 5, sy - 17 - hBob, 1, 1, '#86efac');
    pxRect(c, sx + 5, sy - 19 - hBob, 1, 1, '#fde047');
    pxRect(c, sx + 4 + (hSteam % 2), sy - 21 - hSteam, 1, 1, '#fef3c7');
    // Badger Barista T2A (Jittery Crit-Shots): jittery yellow caffeine sparks on buffed towers
    if (tower.hasteJittery && !hPaused) {
      var jPh = Math.floor(anim.time * 16 + slotIdx * 3) % 4;
      var jx1 = sx - 7 + (jPh % 2) * 2;
      var jy1 = sy - 14 - (jPh % 3) * 3;
      var jx2 = sx + 7 - ((jPh + 1) % 2) * 2;
      var jy2 = sy - 10 - ((jPh + 2) % 3) * 3;
      pxRect(c, jx1, jy1, 2, 1, '#fde047');
      pxRect(c, jx1, jy1 - 1, 1, 1, PAL.white);
      pxRect(c, jx2, jy2, 1, 2, '#facc15');
    }
  }

  // HOA President Nutley FINED! violation slip / paused cue on silenced towers
  if (tower.silenceTimer > 0) {
    var sBob = Math.floor(anim.time * 6 + slotIdx) % 2;
    pxRect(c, sx - 5, sy - 23 - sBob, 10, 7, PAL.ink);
    pxRect(c, sx - 4, sy - 22 - sBob, 8, 5, '#fef2f2');
    pxRect(c, sx - 4, sy - 22 - sBob, 8, 1, '#ef4444');
    // Tiny pause bars inside the red violation slip
    pxRect(c, sx - 2, sy - 20 - sBob, 1, 2, '#dc2626');
    pxRect(c, sx + 1, sy - 20 - sBob, 1, 2, '#dc2626');
  }

  // Selected highlight & exact horizontal lane range bracket along BUF_GY + 4
  if (isSelected) {
    pxRect(c, sx - 7, sy - 3, 2, 1, PAL.goldLit);
    pxRect(c, sx + 5, sy - 3, 2, 1, PAL.goldLit);
    pxRect(c, sx - 7, sy + 1, 14, 1, PAL.goldMid);

    var range = getTowerRange(slotIdx, tower);
    var rngBufW = c.canvas ? c.canvas.width : BUF_W;
    var minPx = Math.max(2, Math.min(rngBufW - 3, wxToPx(slot.x - range)));
    var maxPx = Math.max(2, Math.min(rngBufW - 3, wxToPx(slot.x + range)));
    if (maxPx > minPx) {
      pxRect(c, minPx, BUF_GY + 4, maxPx - minPx + 1, 1, PAL.goldMid);
      pxRect(c, minPx, BUF_GY + 3, 1, 3, PAL.goldLit);
      pxRect(c, maxPx, BUF_GY + 3, 1, 3, PAL.goldLit);
    }
  }
}

function drawTowerTalentProps(c, slot, tower, sx, sy, slotIdx) {
  var isWall = false;
  var paused = isSimPaused();
  var t = anim.time;
  var ph2 = paused ? 0 : (Math.floor(t * 6 + slotIdx * 1.7) % 2);
  var ph3 = paused ? 0 : (Math.floor(t * 5 + slotIdx * 1.3) % 3);
  var ph4 = paused ? 0 : (Math.floor(t * 7 + slotIdx * 2.1) % 4);
  var baseY = sy - (isWall ? 2 : 1);

  if (tower.type === 'archer') {
    var roofY = sy - (isWall ? 30 : 38);
    // T1A: tiny steaming white espresso mug perched on the post/base
    if (hasTowerTalent(tower, 'caffeinated-archers')) {
      var mx = sx - 8;
      var my = baseY - 5;
      pxRect(c, mx, my, 5, 5, PAL.ink);
      pxRect(c, mx + 1, my + 1, 3, 3, '#f8fafc');
      pxRect(c, mx + 1, my + 1, 3, 1, '#92400e');
      pxRect(c, mx + 4, my + 2, 1, 2, '#e2e8f0');
      if (!paused) {
        pxRect(c, mx + 1 + ph2, my - 2 - (ph3 % 2), 1, 2, '#fef3c7');
      }
    }
    // T2A: mini red rubber plunger propped against the perch base
    if (hasTowerTalent(tower, 'plunger-arrows')) {
      var px0 = sx + 5;
      var py0 = baseY - 6;
      pxRect(c, px0, py0, 2, 4, PAL.ink);
      pxRect(c, px0 + 1, py0, 1, 3, PAL.woodLit);
      pxRect(c, px0 - 1, py0 + 3, 4, 3, PAL.ink);
      pxRect(c, px0, py0 + 4, 2, 2, '#ef4444');
      pxRect(c, px0, py0 + 4, 1, 1, '#fca5a5');
    }
    // T2B: tiny gleaming gold coin sack hanging from the perch peg
    if (hasTowerTalent(tower, 'tax-collection')) {
      var cx0 = sx - 7;
      var cy0 = sy - (isWall ? 16 : 20);
      pxRect(c, cx0 + 1, cy0 - 1, 2, 1, PAL.woodMid);
      pxRect(c, cx0, cy0, 4, 5, PAL.ink);
      pxRect(c, cx0 + 1, cy0 + 1, 2, 3, '#d97706');
      pxRect(c, cx0 + 1, cy0 + 2, 2, 1, ph2 ? '#fef08a' : '#f5c94c');
    }
    // T1C: small brass spyglass/goggles glint near the roof
    if (hasTowerTalent(tower, 'dive-bomber-flock')) {
      var gx0 = sx + 4;
      var gy0 = roofY + 6;
      pxRect(c, gx0, gy0, 5, 3, PAL.ink);
      pxRect(c, gx0 + 1, gy0 + 1, 3, 1, '#f59e0b');
      pxRect(c, gx0 + 3, gy0 + 1, 1, 1, ph2 ? PAL.white : '#7dd3fc');
    }
    // T3A: golden feather crest above birdhouse
    if (hasTowerTalent(tower, 'panic-volley')) {
      pxRect(c, sx - 3, roofY - 4, 6, 4, PAL.ink);
      pxRect(c, sx - 2, roofY - 3, 4, 2, '#f5c94c');
      pxRect(c, sx - 1, roofY - 4, 2, 2, '#fef08a');
    }
    // T3B: drifting tiny gold pixel music notes above birdhouse
    if (hasTowerTalent(tower, 'symphony-of-feathers')) {
      var ny = roofY - 5 - ph3;
      pxRect(c, sx + 3, ny, 3, 3, PAL.ink);
      pxRect(c, sx + 4, ny + 1, 1, 1, '#fde047');
      pxRect(c, sx + 5, ny - 3, 1, 4, '#fde047');
      pxRect(c, sx + 6, ny - 3, 2, 1, '#fef08a');
    }
  } else if (tower.type === 'tar') {
    // T1A: tiny bubbling lime drip-puddle right under the toad's log
    if (hasTowerTalent(tower, 'chunky-gravy')) {
      pxRect(c, sx - 9, sy, 18, 2, PAL.ink);
      pxRect(c, sx - 8, sy, 16, 1, '#84cc16');
      pxRect(c, sx - 5 + ph3 * 3, sy - 1, 2, 1, '#bef264');
    }
    // T2A: flickering pixel jalapeno/amber flame bobbing beside the toad
    if (hasTowerTalent(tower, 'flaming-croutons')) {
      var fx0 = sx + (isWall ? 7 : 10);
      var fy0 = baseY - 6 - ph2;
      pxRect(c, fx0 - 1, fy0 - 1, 4, 6, PAL.ink);
      pxRect(c, fx0, fy0, 2, 4, '#f97316');
      pxRect(c, fx0, fy0 + 1, 2, 2, '#fde047');
      pxRect(c, fx0 + ph2, fy0 - 2, 1, 2, '#fb923c');
    }
    // T3B: tiny glowing raincloud droplets above the toad
    if (hasTowerTalent(tower, 'ribbit-monsoon')) {
      var ry0 = sy - (isWall ? 24 : 31);
      pxRect(c, sx - 5, ry0, 10, 4, PAL.ink);
      pxRect(c, sx - 4, ry0 + 1, 8, 2, '#64748b');
      pxRect(c, sx - 3, ry0 + 1, 5, 1, '#cbd5e1');
      pxRect(c, sx - 3, ry0 + 4 + ph3, 1, 2, '#bef264');
      pxRect(c, sx + 1, ry0 + 5 + ((ph3 + 1) % 3), 1, 2, '#84cc16');
    }
  } else if (tower.type === 'mortar') {
    // T1A: faint drifting purple-coral spore motes around the log barrel
    if (hasTowerTalent(tower, 'extra-gunpowder')) {
      var smY = sy - (isWall ? 16 : 22);
      pxRect(c, sx - 8 + ph3, smY - ph2, 2, 2, '#c084fc');
      pxRect(c, sx + 7 - ph2, smY - 3 - (ph3 % 2), 2, 2, '#fb7185');
    }
    // T1C / T2B: extra stacked red-spotted mini-shrooms beside the deer's feet
    if (hasTowerTalent(tower, 'rapid-loader') || hasTowerTalent(tower, 'mortar-arc-barrage')) {
      var shx = sx - (isWall ? 9 : 12);
      var shy = baseY - 5;
      pxRect(c, shx, shy, 5, 5, PAL.ink);
      pxRect(c, shx + 1, shy + 1, 3, 2, '#dc2626');
      pxRect(c, shx + 2, shy + 1, 1, 1, '#fef3c7');
      pxRect(c, shx + 2, shy + 3, 1, 2, '#fef3c7');
      if (hasTowerTalent(tower, 'mortar-arc-barrage')) {
        pxRect(c, shx + 3, shy + 1, 4, 4, PAL.ink);
        pxRect(c, shx + 4, shy + 2, 2, 1, '#ef4444');
        pxRect(c, shx + 4, shy + 3, 2, 1, '#fef3c7');
      }
    }
    // T3A: glowing golden-rimmed truffle bomb by the barrel
    if (hasTowerTalent(tower, 'cluster-bombard')) {
      var tbx = sx + (isWall ? 6 : 10);
      var tby = baseY - 6;
      pxRect(c, tbx, tby, 6, 6, PAL.ink);
      pxRect(c, tbx + 1, tby + 1, 4, 4, '#92400e');
      pxRect(c, tbx + 1, tby + 1, 4, 1, '#f5c94c');
      pxRect(c, tbx + 2, tby - 1, 2, 1, ph2 ? '#fef08a' : '#f97316');
    }
    // T3B: 3 tiny glowing ring-mushrooms sprouting around the pad base
    if (hasTowerTalent(tower, 'fairy-ring-artillery')) {
      [-9, 0, 8].forEach(function (ox, idx) {
        var fmx = sx + ox;
        var fmy = baseY - 3;
        pxRect(c, fmx - 1, fmy, 3, 3, PAL.ink);
        pxRect(c, fmx, fmy, 1, 1, (ph2 === (idx % 2)) ? '#f0abfc' : '#fde047');
        pxRect(c, fmx, fmy + 1, 1, 1, '#fef3c7');
      });
    }
  } else if (tower.type === 'frost') {
    // T1A: stacked snowboulders jutting out of the seal's snowbank
    if (hasTowerTalent(tower, 'deep-chill')) {
      var sbx = sx + (isWall ? 6 : 9);
      var sby = baseY - 5;
      pxRect(c, sbx, sby, 5, 5, PAL.ink);
      pxRect(c, sbx + 1, sby + 1, 3, 3, '#e0f2fe');
      pxRect(c, sbx + 1, sby + 1, 2, 1, PAL.white);
      pxRect(c, sbx + 1, sby - 3, 4, 4, PAL.ink);
      pxRect(c, sbx + 2, sby - 2, 2, 2, '#f8fafc');
    }
    // T1C: sharp cyan icicle spikes jutting out of snowbank
    if (hasTowerTalent(tower, 'icicle-hail')) {
      var icx = sx - (isWall ? 9 : 11);
      var icy = baseY - 7;
      pxRect(c, icx, icy, 4, 7, PAL.ink);
      pxRect(c, icx + 1, icy + 1, 2, 5, '#38bdf8');
      pxRect(c, icx + 1, icy + 1, 1, 3, '#e0f2fe');
    }
    // T2B / T1B: shimmering pale-cyan frost crystal floating behind the seal
    if (hasTowerTalent(tower, 'flash-freeze') || hasTowerTalent(tower, 'cryo-brittle')) {
      var crx = sx - (isWall ? 7 : 9);
      var cry = sy - (isWall ? 18 : 24) - ph2;
      pxRect(c, crx, cry, 4, 6, PAL.ink);
      pxRect(c, crx + 1, cry + 1, 2, 4, '#7dd3fc');
      pxRect(c, crx + 1, cry + 1, 1, 2, PAL.white);
    }
    // T3A: miniature orbiting frost shards
    if (hasTowerTalent(tower, 'shatter-storm')) {
      var shOx = ph4 === 0 ? -9 : (ph4 === 1 ? 0 : (ph4 === 2 ? 9 : 2));
      var shOy = sy - (isWall ? 15 : 21) + (ph4 % 2 === 0 ? -1 : 1);
      pxRect(c, sx + shOx - 1, shOy - 1, 3, 3, PAL.ink);
      pxRect(c, sx + shOx, shOy, 1, 1, '#e0f2fe');
    }
    // T3B: tiny crisp snow-block bricks flanking the snowbank
    if (hasTowerTalent(tower, 'glacier-barricade')) {
      pxRect(c, sx - (isWall ? 10 : 12), baseY - 4, 5, 4, PAL.ink);
      pxRect(c, sx - (isWall ? 9 : 11), baseY - 3, 3, 2, '#bae6fd');
      pxRect(c, sx + (isWall ? 5 : 8), baseY - 4, 5, 4, PAL.ink);
      pxRect(c, sx + (isWall ? 6 : 9), baseY - 3, 3, 2, '#e0f2fe');
    }
  } else if (tower.type === 'alchemist') {
    // T1A: chunky silver thermos sitting on the booth counter
    if (hasTowerTalent(tower, 'double-corked')) {
      var thx = sx + (isWall ? 5 : 8);
      var thy = baseY - 7;
      pxRect(c, thx, thy, 4, 7, PAL.ink);
      pxRect(c, thx + 1, thy + 1, 2, 5, '#cbd5e1');
      pxRect(c, thx + 1, thy + 1, 2, 1, '#14161f');
      pxRect(c, thx + 1, thy + 2, 1, 3, PAL.white);
    }
    // T1C: blue-rimmed iced-coffee cup on the counter
    if (hasTowerTalent(tower, 'iced-coffee-tonic')) {
      var iccx = sx - (isWall ? 8 : 11);
      var iccy = baseY - 6;
      pxRect(c, iccx, iccy, 4, 6, PAL.ink);
      pxRect(c, iccx + 1, iccy + 1, 2, 4, '#78350f');
      pxRect(c, iccx + 1, iccy + 1, 2, 1, '#38bdf8');
      pxRect(c, iccx + 2, iccy - 2, 1, 3, '#7dd3fc');
    }
    // T2A: jittery yellow caffeine sparks beside the booth
    if (hasTowerTalent(tower, 'liquid-courage') && !paused) {
      pxRect(c, sx - 8 + ph2 * 2, sy - 16 - ph3, 2, 1, '#fde047');
      pxRect(c, sx + 8 - ph2, sy - 14 - ((ph3 + 1) % 3), 1, 2, '#facc15');
    }
    // T2B: extra stacked to-go cups beside the booth
    if (hasTowerTalent(tower, 'splash-brew')) {
      var cpx = sx + (isWall ? 6 : 10);
      var cpy = baseY - 6;
      pxRect(c, cpx, cpy, 4, 6, PAL.ink);
      pxRect(c, cpx + 1, cpy + 1, 2, 2, '#f8fafc');
      pxRect(c, cpx + 1, cpy + 3, 2, 2, '#e2e8f0');
      pxRect(c, cpx + 1, cpy + 1, 2, 1, '#86efac');
    }
    // T3A: gleaming twin-tap copper cold-brew keg beside the stand
    if (hasTowerTalent(tower, 'philosophers-keg')) {
      var kgx = sx - (isWall ? 10 : 13);
      var kgy = baseY - 7;
      pxRect(c, kgx, kgy, 6, 7, PAL.ink);
      pxRect(c, kgx + 1, kgy + 1, 4, 5, '#b45309');
      pxRect(c, kgx + 1, kgy + 2, 4, 1, '#f59e0b');
      pxRect(c, kgx + 1, kgy + 4, 4, 1, '#f59e0b');
      pxRect(c, kgx + 2, kgy - 2, 1, 2, '#fde047');
      pxRect(c, kgx + 4, kgy - 2, 1, 2, '#fde047');
    }
    // T3B: warm golden cafe awning twinkle lights
    if (hasTowerTalent(tower, 'espresso-overdrive')) {
      var awY = sy - (isWall ? 20 : 27);
      var hhActive = combat.happyHourRemaining > 0;
      var twinklePh = paused ? 0 : Math.floor(t * (hhActive ? 10 : 6) + slotIdx * 1.7);
      pxRect(c, sx - 7, awY, 15, 1, PAL.ink);
      [-6, -2, 2, 6].forEach(function (lx, idx) {
        var lit = ((twinklePh + idx) % 2 === 0);
        pxRect(c, sx + lx, awY + 1, 2, 2, lit ? '#fde047' : '#f59e0b');
        if (hhActive && lit) {
          pxRect(c, sx + lx, awY + 1, 1, 1, '#fef9c3');
        }
      });
    }
  } else if (tower.type === 'ballista') {
    // T1A: crimson-tipped quill quiver resting by the sniper post
    if (hasTowerTalent(tower, 'barbed-tips')) {
      var qvx = sx - (isWall ? 8 : 11);
      var qvy = baseY - 7;
      pxRect(c, qvx, qvy, 4, 7, PAL.ink);
      pxRect(c, qvx + 1, qvy + 2, 2, 4, PAL.woodMid);
      pxRect(c, qvx + 1, qvy, 1, 2, '#ef4444');
      pxRect(c, qvx + 2, qvy + 1, 1, 1, '#fca5a5');
    }
    // T2B: heavy steel-banded bolts resting by the post
    if (hasTowerTalent(tower, 'heavy-bolts')) {
      var hbx = sx + (isWall ? 6 : 9);
      var hby = baseY - 4;
      pxRect(c, hbx, hby, 6, 4, PAL.ink);
      pxRect(c, hbx + 1, hby + 1, 4, 2, '#94a3b8');
      pxRect(c, hbx + 2, hby + 1, 1, 2, '#f8fafc');
      pxRect(c, hbx + 4, hby + 1, 1, 2, '#e2e8f0');
    }
    // T1C: coiled bright-green thorny vine spool beside the porcupine
    if (hasTowerTalent(tower, 'harpooning-tether')) {
      var vnx = sx - (isWall ? 9 : 12);
      var vny = baseY - 4;
      pxRect(c, vnx, vny, 5, 4, PAL.ink);
      pxRect(c, vnx + 1, vny + 1, 3, 2, '#22c55e');
      pxRect(c, vnx + 2, vny + 1, 1, 1, '#bbf7d0');
    }
    // T2C: glinting crimson laser-lens dot on the scope
    if (hasTowerTalent(tower, 'synergy-marksman-debuff')) {
      var scx = sx + (isWall ? 5 : 8);
      var scy = sy - (isWall ? 13 : 18);
      pxRect(c, scx - 1, scy - 1, 3, 3, PAL.ink);
      pxRect(c, scx, scy, 1, 1, ph2 ? '#ef4444' : '#fca5a5');
    }
    // T3A: gleaming golden rail-trim along the sniper rest
    if (hasTowerTalent(tower, 'siege-skewer')) {
      var rty = sy - (isWall ? 10 : 14);
      pxRect(c, sx - 1, rty, 9, 2, PAL.ink);
      pxRect(c, sx, rty, 7, 1, ph2 ? '#fef08a' : '#f5c94c');
    }
    // T3B: crossed mini-quill emblem on the pad
    if (hasTowerTalent(tower, 'quill-storm-execute')) {
      pxRect(c, sx + 4, sy - 3, 5, 4, PAL.ink);
      pxRect(c, sx + 5, sy - 2, 1, 1, '#fde047');
      pxRect(c, sx + 7, sy - 2, 1, 1, '#fde047');
      pxRect(c, sx + 6, sy - 1, 1, 1, '#ef4444');
      pxRect(c, sx + 5, sy, 1, 1, '#fde047');
      pxRect(c, sx + 7, sy, 1, 1, '#fde047');
    }
  }
}

// Layered native-grid pixel blizzard gust for Seal Sentry Path B (Blizzard Totem / Flurry Beanie / Whiteout Seal).
// Anchors smoothly over the active/chilled enemy cluster on the 3/4 dirt road and fades out when idle.
// Drawn on the ground-zone layer so enemies, HP bars, splashes, and projectiles stay crisp on top.
var blizzardVisState = [];

function drawBlizzardAura(c, slot, tower, slotIdx) {
  var spec = getTowerLevelSpec(tower);
  if (!spec || !spec.chillAuraRadius) return;

  var bufW = c.canvas ? c.canvas.width : BUF_W;
  var maxRightPx = Math.min(bufW - 3, wxToPx(getActiveRightWorldX()) + 4);
  if (maxRightPx < 10) return;

  var auraRadius = spec.chillAuraRadius;
  var auraRadiusPx = Math.max(12, Math.round(auraRadius * WORLD_TO_PX));
  var paused = isSimPaused() || document.hidden;
  var silenced = (tower.silenceTimer || 0) > 0;

  var vs = blizzardVisState[slotIdx];
  if (!vs) {
    vs = {
      phase: slotIdx * 1.37,
      lastT: anim.time,
      x: slot.x,
      halfPx: Math.min(auraRadiusPx, 36),
      alpha: 0
    };
    blizzardVisState[slotIdx] = vs;
  }

  var dT = anim.time - vs.lastT;
  vs.lastT = anim.time;
  if (dT < 0) dT = 0;
  if (dT > 0.25) dT = 0.25;

  // Locate living enemies inside this seal's chill aura radius (visual-only; combat math untouched)
  var sumX = 0;
  var count = 0;
  var chilledSumX = 0;
  var chilledCount = 0;
  var minEnX = Infinity;
  var maxEnX = -Infinity;
  var minChilledX = Infinity;
  var maxChilledX = -Infinity;

  for (var ei = 0; ei < state.enemies.length; ei++) {
    var en = state.enemies[ei];
    if (!en || en.hp <= 0) continue;
    if (Math.abs(en.x - slot.x) <= auraRadius) {
      sumX += en.x;
      count++;
      if (en.x < minEnX) minEnX = en.x;
      if (en.x > maxEnX) maxEnX = en.x;
      if ((en.chillTimer || 0) > 0 || (en.freezeTimer || 0) > 0) {
        chilledSumX += en.x;
        chilledCount++;
        if (en.x < minChilledX) minChilledX = en.x;
        if (en.x > maxChilledX) maxChilledX = en.x;
      }
    }
  }

  var hasTarget = count > 0;
  var targetWorldX = vs.x;
  var targetHalfPx = vs.halfPx;
  if (hasTarget) {
    if (chilledCount > 0) {
      targetWorldX = chilledSumX / chilledCount;
      var cSpreadPx = Math.round((maxChilledX - minChilledX) * 0.5 * WORLD_TO_PX);
      targetHalfPx = Math.max(24, Math.min(Math.min(auraRadiusPx, 58), cSpreadPx + 20));
    } else {
      targetWorldX = sumX / count;
      var eSpreadPx = Math.round((maxEnX - minEnX) * 0.5 * WORLD_TO_PX);
      targetHalfPx = Math.max(24, Math.min(Math.min(auraRadiusPx, 58), eSpreadPx + 20));
    }
  }

  if (!paused && !silenced) {
    if (dT > 0) vs.phase += dT;
    var alphaGoal = hasTarget ? 1 : 0;
    var alphaRate = hasTarget ? 8.0 : 4.5;
    vs.alpha += (alphaGoal - vs.alpha) * (1 - Math.exp(-dT * alphaRate));
    if (Math.abs(vs.alpha - alphaGoal) < 0.01) vs.alpha = alphaGoal;

    if (hasTarget) {
      if (vs.alpha <= 0.12) {
        // Snap onto the enemy cluster when waking from idle instead of sliding from a stale spot
        vs.x = targetWorldX;
        vs.halfPx = targetHalfPx;
      } else {
        var moveLerp = 1 - Math.exp(-dT * 7.5);
        vs.x += (targetWorldX - vs.x) * moveLerp;
        vs.halfPx += (targetHalfPx - vs.halfPx) * moveLerp;
      }
    }
  }

  var visAlpha = vs.alpha;
  if (visAlpha <= 0.02) return;

  var t = vs.phase;
  var cx = wxToPx(vs.x);
  var half = Math.round(vs.halfPx);
  var aMin = Math.max(2, Math.min(maxRightPx - 8, cx - half));
  var aMax = Math.max(aMin, Math.min(maxRightPx, cx + half));
  var span = aMax - aMin;
  if (span < 8) return;

  var minY = ROAD_TOP_Y + 2;
  var maxY = ROAD_BOT_Y - 3;

  c.save();

  // 1) Subtle grounded frost mist hugging the road interior over the enemy cluster
  c.globalAlpha = 0.08 * visAlpha;
  pxRect(c, aMin + 2, ROAD_TOP_Y + 3, Math.max(1, span - 4), ROAD_BOT_Y - ROAD_TOP_Y - 6, '#5b9ef0');
  c.globalAlpha = 0.07 * visAlpha;
  pxRect(c, aMin + 7, ROAD_TOP_Y + 5, Math.max(1, span - 14), ROAD_BOT_Y - ROAD_TOP_Y - 10, '#67e8f9');

  // 2) Flowing stepped pixel wind ribbons with curling swirl eddies across the 3/4 dirt road
  var ribbons = [
    { baseY: ROAD_TOP_Y + 5, amp: 1.8, freq: 0.14, speed: 0.42, len: 22, main: '#38bdf8', hi: '#d8f1ff', alpha: 0.62, seed: 0.0, curlDir: -1 },
    { baseY: BUF_GY,         amp: 2.2, freq: 0.11, speed: 0.56, len: 28, main: '#67e8f9', hi: '#eef7ff', alpha: 0.72, seed: 2.1, curlDir: -1 },
    { baseY: ROAD_BOT_Y - 5, amp: 1.6, freq: 0.16, speed: 0.35, len: 20, main: '#5b9ef0', hi: '#d8f1ff', alpha: 0.56, seed: 4.3, curlDir: 1 }
  ];

  for (var ri = 0; ri < ribbons.length; ri++) {
    var rb = ribbons[ri];
    var cycle = (t * rb.speed + ri * 0.34 + slotIdx * 0.19) % 1;
    var headX = Math.round(aMin - 8 + cycle * (span + rb.len + 16));
    var tailX = headX - rb.len;
    var drawStart = Math.max(aMin, tailX);
    var drawEnd = Math.min(aMax, headX);
    if (drawEnd <= drawStart) continue;

    // Gentle fade near gust left/right edges so ribbons emerge & dissolve organically
    var edgeFade = 1;
    var center = (drawStart + drawEnd) * 0.5;
    if (center - aMin < 10) edgeFade = Math.max(0.25, (center - aMin) / 10);
    else if (aMax - center < 10) edgeFade = Math.max(0.25, (aMax - center) / 10);

    var prevY = rb.baseY;
    for (var rx = drawStart; rx <= drawEnd; rx += 2) {
      var segW = Math.min(2, drawEnd - rx + 1);
      var wy = Math.round(rb.baseY + Math.sin(rx * rb.freq - t * 3.8 + rb.seed) * rb.amp);
      if (wy < minY) wy = minY;
      if (wy > maxY) wy = maxY;
      var u = (rx - tailX) / Math.max(1, rb.len);
      var isCore = (u > 0.35 && u < 0.78);
      c.globalAlpha = rb.alpha * edgeFade * visAlpha * (isCore ? 1 : 0.72);
      pxRect(c, rx, wy, segW, 1, rb.main);
      if (isCore && (rx % 4 === 0 || (ri === 1 && segW === 2))) {
        c.globalAlpha = Math.min(0.95, rb.alpha * 1.15 * edgeFade) * visAlpha;
        pxRect(c, rx, wy, 1, 1, rb.hi);
      }
      prevY = wy;
    }

    // Curling swirl tip / eddy at the leading end when inside gust bounds
    if (headX >= aMin + 3 && headX <= aMax - 2) {
      var cd = rb.curlDir;
      var cy1 = Math.max(minY, Math.min(maxY, prevY + cd));
      var cy2 = Math.max(minY, Math.min(maxY, prevY + cd * 2));
      var cy3 = Math.max(minY, Math.min(maxY, prevY + cd * 3));
      c.globalAlpha = rb.alpha * 0.9 * edgeFade * visAlpha;
      pxRect(c, headX, cy1, 1, 1, rb.main);
      pxRect(c, headX - 1, cy2, 2, 1, rb.hi);
      pxRect(c, headX - 2, cy1, 1, 1, rb.main);
      if (ri === 1) {
        c.globalAlpha = rb.alpha * 0.65 * edgeFade * visAlpha;
        pxRect(c, headX - 3, cy3, 2, 1, '#5b9ef0');
      }
    }

    // Subtle trailing curl on middle ribbon
    if (ri === 1 && tailX >= aMin + 2 && tailX <= aMax - 3) {
      var ty0 = Math.round(rb.baseY + Math.sin(tailX * rb.freq - t * 3.8 + rb.seed) * rb.amp);
      ty0 = Math.max(minY, Math.min(maxY, ty0));
      c.globalAlpha = rb.alpha * 0.55 * edgeFade * visAlpha;
      pxRect(c, tailX - 1, Math.max(minY, Math.min(maxY, ty0 + 1)), 1, 1, '#5b9ef0');
      pxRect(c, tailX - 2, Math.max(minY, Math.min(maxY, ty0 + 2)), 2, 1, '#38bdf8');
    }
  }

  // 3) Staggered drifting pixel snowflakes (3×3 cross) & twinkling frost motes (1×1 / 2×1)
  var flakeCount = auraRadius > 80 ? 12 : 9;
  var roadH = Math.max(6, (ROAD_BOT_Y - 2) - (ROAD_TOP_Y + 2));
  for (var fi = 0; fi < flakeCount; fi++) {
    var seedA = ((fi * 73 + slotIdx * 31) % 97) / 97;
    var seedB = ((fi * 41 + slotIdx * 53) % 89) / 89;
    var speed = 10 + (fi % 4) * 4.5;
    var fxRaw = (aMin + (seedA * span + t * speed) % span);
    var fx = Math.round(fxRaw);
    var bob = Math.sin(t * (2.0 + (fi % 3) * 0.7) + fi * 1.9 + slotIdx) * 1.6;
    var fy = Math.round((ROAD_TOP_Y + 2) + seedB * roadH + bob);
    if (fy < minY) fy = minY;
    if (fy > maxY) fy = maxY;

    var pulse = 0.45 + 0.45 * Math.sin(t * 4.2 + fi * 2.3 + slotIdx * 0.9);
    var fEdge = Math.min(1, Math.min(fx - aMin, aMax - fx) / 7);
    c.globalAlpha = Math.max(0.18, pulse * Math.max(0.25, fEdge)) * visAlpha;

    if (fi % 3 === 0) {
      // Crisp 3×3 pixel snowflake cross
      var armCol = (Math.floor(t * 3 + fi) % 2 === 0) ? '#d8f1ff' : '#67e8f9';
      pxRect(c, fx - 1, fy, 3, 1, armCol);
      pxRect(c, fx, fy - 1, 1, 3, armCol);
      pxRect(c, fx, fy, 1, 1, '#eef7ff');
    } else if (fi % 2 === 0) {
      // 2×1 frost streak mote
      pxRect(c, fx, fy, 2, 1, '#67e8f9');
    } else {
      // 1×1 twinkling frost speck
      pxRect(c, fx, fy, 1, 1, (fi % 5 === 1) ? '#eef7ff' : '#bae6fd');
    }
  }

  c.restore();
}

function drawBlizzardAuras(c) {
  for (var bi = 0; bi < CONFIG.towerSlots.length; bi++) {
    var bTower = state.towerSlots[bi];
    if (!bTower || bTower.type !== 'frost' || bTower.branch !== 'b') continue;
    drawBlizzardAura(c, CONFIG.towerSlots[bi], bTower, bi);
  }
}

function drawTowerSlotsByZone(c, zone) {
  for (var i = 0; i < CONFIG.towerSlots.length; i++) {
    if (CONFIG.towerSlots[i].zone === zone) drawTowerSlot(c, i);
  }
}

function drawTowerSlotsByRow(c, row) {
  for (var i = 0; i < CONFIG.towerSlots.length; i++) {
    if (CONFIG.towerSlots[i].row === row) drawTowerSlot(c, i);
  }
}

function drawSongbirdFrame(c, entry, frameCount, frameIdx, cx, cy, drawSize, facingDir, fallbackLvl) {
  var dx = Math.round(cx);
  var dy = Math.round(cy);
  if (entry && entry.img) {
    var fw = Math.max(1, Math.floor(entry.img.naturalWidth / frameCount));
    var fh = entry.img.naturalHeight;
    var safeIdx = ((frameIdx % frameCount) + frameCount) % frameCount;
    var size = Math.max(1, Math.round(drawSize));
    var half = Math.floor(size * 0.5);
    c.save();
    c.imageSmoothingEnabled = false;
    if (facingDir < 0) {
      c.translate(dx - half + size, dy - half);
      c.scale(-1, 1);
      c.drawImage(entry.img, safeIdx * fw, 0, fw, fh, 0, 0, size, size);
    } else {
      c.drawImage(entry.img, safeIdx * fw, 0, fw, fh, dx - half, dy - half, size, size);
    }
    c.restore();
    return;
  }
  // Procedural crisp 1px-outlined fallback bird if PNG fails to load
  var bCol = fallbackLvl >= 4 ? '#f5c94c' : (fallbackLvl === 3 ? '#38bdf8' : (fallbackLvl === 2 ? '#fb923c' : '#93c5fd'));
  var wingUp = (frameIdx % 2) === 1;
  var dir = facingDir < 0 ? -1 : 1;
  pxRect(c, dx - 3, dy - 2, 6, 4, PAL.ink);
  pxRect(c, dx - 2, dy - 1, 4, 2, bCol);
  pxRect(c, dx + (dir > 0 ? 2 : -3), dy - 1, 1, 1, PAL.goldLit);
  pxRect(c, dx - 1, dy + (wingUp ? -3 : 1), 2, 1, PAL.white);
}

function drawAmbientSongbirds(c, rowFilter) {
  var slots = state.towerSlots || [];
  var paused = isSimPaused();
  var flapCycle = [0, 1, 2, 3, 2, 1];
  for (var i = 0; i < CONFIG.towerSlots.length; i++) {
    var tower = slots[i];
    if (!tower || tower.type !== 'archer') continue;
    var slot = CONFIG.towerSlots[i];
    if (rowFilter && slot.row !== rowFilter) continue;
    var lvl = Math.min(4, Math.max(1, tower.level || getRankVisualLevel(tower.rank || 1)));
    var silenced = (tower.silenceTimer || 0) > 0;
    var birdCount = lvl >= 3 ? 2 : 1;
    var basePxX = wxToPx(slot.x);
    var perchTopY = wyToPx(slot.y) - 24 - lvl * 2;
    var birdEntry = getLoadedSongbirdSpriteEntry('birdAmbient', lvl);
    var drawSize = lvl >= 3 ? 11 : 10;
    for (var bi = 0; bi < birdCount; bi++) {
      var seed = i * 2.17 + bi * 3.14;
      var t = paused || silenced ? 0 : anim.time;
      var ox = silenced ? (bi === 0 ? -4 : 4) : Math.round(Math.sin(t * (1.85 + bi * 0.25) + seed) * (6 + bi * 3));
      var oy = silenced ? (-2 - bi * 3) : Math.round(Math.cos(t * (3.1 + bi * 0.35) + seed) * 2.5 - 3 - bi * 5);
      var dir = silenced ? 1 : (Math.cos(t * (1.85 + bi * 0.25) + seed) >= 0 ? 1 : -1);
      var frameIdx = 0;
      if (silenced) {
        frameIdx = 0;
      } else if (tower.recoil > 0.25 && bi === 0) {
        frameIdx = 5; // chirp / alert on dispatch
      } else {
        frameIdx = flapCycle[Math.floor(t * 8.5 + i * 2 + bi * 3) % flapCycle.length];
      }
      drawSongbirdFrame(c, birdEntry, SONGBIRD_SPRITE_META.birdAmbientFrames, frameIdx, Math.round(basePxX + ox), Math.round(perchTopY + oy), drawSize, dir, lvl);
    }
  }
}

function drawSwoopingSongbirds(c) {
  if (songbirds.length === 0) return;
  for (var i = 0; i < songbirds.length; i++) {
    var bird = songbirds[i];
    var atkEntry = getLoadedSongbirdSpriteEntry('birdAttack', bird.lvl);
    var frameIdx = 0;
    if (bird.phase === 'swoop') {
      var u = Math.min(0.999, bird.t / Math.max(0.01, bird.swoopDur));
      frameIdx = Math.min(3, Math.floor(u * 4)); // 0: ready, 1: wing lift, 2: full flap, 3: launch/drop
    } else {
      var ru = Math.min(0.999, bird.t / Math.max(0.01, bird.returnDur));
      frameIdx = ru < 0.28 ? 4 : (ru < 0.56 ? 5 : (1 + (Math.floor(bird.t * 14) % 2))); // recoil -> return -> flap
    }
    var drawSize = bird.lvl >= 3 ? 13 : 12;
    var bpx = Math.round(wxToPx(bird.x));
    var bpy = Math.round(wyToPx(bird.y));
    if (bird.ghostColor) {
      c.save();
      c.globalAlpha = 0.72;
      pxRect(c, bpx - 4, bpy - 2, 8, 4, bird.ghostColor);
      pxRect(c, bpx - 2, bpy - 4, 4, 2, '#e0f2fe');
      drawSongbirdFrame(c, atkEntry, SONGBIRD_SPRITE_META.birdAttackFrames, frameIdx, bpx, bpy, drawSize, bird.dir, bird.lvl);
      c.restore();
    } else {
      drawSongbirdFrame(c, atkEntry, SONGBIRD_SPRITE_META.birdAttackFrames, frameIdx, bpx, bpy, drawSize, bird.dir, bird.lvl);
    }
  }
}

function drawMiniToadstoolCap(c, x, y, capCol) {
  var mx = Math.round(x);
  var my = Math.round(y);
  // Crisp 1px #14161f-outlined mini pixel mushroom (4x4 total, flush cap + cream stem)
  pxRect(c, mx - 1, my, 5, 2, PAL.ink);
  pxRect(c, mx, my - 1, 3, 1, PAL.ink);
  pxRect(c, mx, my, 3, 1, capCol);
  pxRect(c, mx + 1, my, 1, 1, '#fef3c7');
  pxRect(c, mx, my + 2, 3, 2, PAL.ink);
  pxRect(c, mx + 1, my + 2, 1, 1, '#fef3c7');
}

function drawSteppedSporeOval(c, cx, cy, halfW, halfH, outerCol, midCol, innerCol, alphaScale, seed) {
  var minY = ROAD_TOP_Y + 1;
  var maxY = ROAD_BOT_Y - 1;
  var ix = Math.round(cx);
  var iy = Math.round(cy);
  var hw = Math.max(6, Math.round(halfW));
  var hh = Math.max(4, Math.round(halfH));

  c.save();
  for (var dy = -hh; dy <= hh; dy++) {
    var py = iy + dy;
    if (py < minY || py > maxY) continue;
    var norm = Math.abs(dy) / (hh + 0.6);
    var span = Math.round(hw * Math.sqrt(Math.max(0.06, 1 - norm * norm * 0.94)));
    // Subtle deterministic stepped pixel puff notches so the silhouette feels organic
    var notchL = ((seed + Math.abs(dy * 3)) % 4 === 0 && Math.abs(dy) >= 2) ? 1 : 0;
    var notchR = ((seed + Math.abs(dy * 2) + 1) % 4 === 0 && Math.abs(dy) >= 2) ? 1 : 0;
    var rowW = Math.max(4, span * 2 - notchL - notchR);
    var x0 = ix - span + notchL;

    // Outer muted plum mist layer
    c.globalAlpha = alphaScale * 0.22;
    pxRect(c, x0, py, rowW, 1, outerCol);

    // Mid muted violet mist band
    if (Math.abs(dy) <= hh - 1 && rowW > 6) {
      var mInset = Math.max(2, Math.round(rowW * 0.16));
      c.globalAlpha = alphaScale * 0.18;
      pxRect(c, x0 + mInset, py, Math.max(2, rowW - mInset * 2), 1, midCol);
    }

    // Soft pale-lavender inner core tint
    if (Math.abs(dy) <= Math.max(1, hh - 3) && rowW > 12) {
      var iInset = Math.max(4, Math.round(rowW * 0.32));
      c.globalAlpha = alphaScale * 0.13;
      pxRect(c, x0 + iInset, py, Math.max(2, rowW - iInset * 2), 1, innerCol);
    }
  }
  c.restore();
}

function drawSporeMotes(c, cx, baseY, halfW, timeVal, count, alphaScale, seed) {
  var ix = Math.round(cx);
  var iy = Math.round(baseY);
  var hw = Math.max(6, Math.round(halfW));
  var colors = ['#fde047', '#e9d5ff', '#fef3c7'];
  var alphaSteps = [0.82, 0.52, 0.26];

  c.save();
  for (var i = 0; i < count; i++) {
    var cycle = (timeVal * (0.48 + (i % 3) * 0.14) + i * 0.31 + seed * 0.17) % 1;
    var step = cycle < 0.38 ? 0 : (cycle < 0.72 ? 1 : 2);
    var fracX = ((seed * 13 + i * 29) % 17) / 16; // 0..1 deterministic spread
    var drift = Math.round(Math.sin(cycle * Math.PI * 2 + i + seed) * 1.4);
    var mx = Math.round(ix + (fracX * 2 - 1) * (hw - 2) + drift);
    var my = Math.round(iy + 2 - cycle * 14);
    var sz = (i % 3 === 0 && step === 0) ? 2 : 1;
    c.globalAlpha = alphaSteps[step] * alphaScale;
    pxRect(c, mx, my, sz, sz, colors[(i + seed) % colors.length]);
  }
  c.restore();
}

function drawFairyRings(c) {
  if (!combat.fairyRings || combat.fairyRings.length === 0) return;
  var roadCy = BUF_GY + 1;

  for (var fri = 0; fri < combat.fairyRings.length; fri++) {
    var fr = combat.fairyRings[fri];
    var frx = wxToPx(fr.x);
    var frr = Math.max(10, Math.round(fr.radius * WORLD_TO_PX));
    var frFade = clamp((fr.remaining / Math.max(0.1, fr.maxLife)) * 2.2, 0, 1, 0);
    var frPulse = Math.floor(anim.time * 4 + fri) % 2;
    var seed = Math.abs(Math.round(fr.x * 3 + fri * 7)) % 11;

    // 1) Low-opacity rounded stepped 3/4 oval mist flush inside the road lane
    drawSteppedSporeOval(c, frx, roadCy, frr, 7, '#5b21b6', '#7c3aed', '#c4b5fd', frFade, seed);

    // 2) Crisp stepped dotted oval perimeter arc (replaces the old rectangular box)
    c.save();
    c.globalAlpha = frFade * (frPulse ? 0.62 : 0.48);
    var arcPts = Math.max(10, Math.min(20, Math.round(frr * 0.85)));
    for (var ai = 0; ai < arcPts; ai++) {
      var ang = (ai / arcPts) * Math.PI * 2;
      var ax = Math.round(frx + Math.cos(ang) * frr);
      var ay = Math.round(roadCy + Math.sin(ang) * 6.5);
      if (ay < ROAD_TOP_Y + 1 || ay > ROAD_BOT_Y - 1) continue;
      pxRect(c, ax, ay, 2, 1, (ai + frPulse) % 2 === 0 ? '#c4b5fd' : '#e9d5ff');
    }
    c.restore();

    // 3) Tiny 1px #14161f-outlined pixel toadstool caps ringing the oval edge
    c.save();
    c.globalAlpha = Math.min(0.95, frFade * 1.15);
    var capOffsets = [
      { dx: -Math.max(6, frr - 2), dy: -1, col: '#ef4444' },
      { dx: -Math.round(frr * 0.48), dy: -7, col: '#e9d5ff' },
      { dx: Math.round(frr * 0.46), dy: -6, col: '#ef4444' },
      { dx: Math.max(5, frr - 4), dy: 0, col: '#e9d5ff' },
      { dx: -Math.round(frr * 0.36), dy: 5, col: frPulse ? '#e9d5ff' : '#ef4444' },
      { dx: Math.round(frr * 0.38), dy: 5, col: '#ef4444' }
    ];
    for (var ci = 0; ci < capOffsets.length; ci++) {
      var cp = capOffsets[ci];
      var my = Math.max(ROAD_TOP_Y, Math.min(ROAD_BOT_Y - 4, roadCy + cp.dy));
      drawMiniToadstoolCap(c, frx + cp.dx, my, cp.col);
    }
    c.restore();

    // 4) Sparse rising pixel spore motes
    drawSporeMotes(c, frx, roadCy - 2, Math.max(8, frr - 2), anim.time, 5, frFade, seed + 3);
  }
}

function drawSporeCloudsGround(c) {
  if (!combat.sporeClouds || combat.sporeClouds.length === 0) return;
  var roadCy = BUF_GY + 1;

  for (var sci = 0; sci < combat.sporeClouds.length; sci++) {
    var sc = combat.sporeClouds[sci];
    var scx = wxToPx(sc.x);
    var scr = Math.max(9, Math.round(sc.radius * WORLD_TO_PX));
    var scRatio = clamp(sc.remaining / Math.max(0.1, sc.maxLife), 0, 1, 0);
    var scFade = Math.min(1, scRatio * 1.6);
    var seed = Math.abs(Math.round(sc.x * 5 + sci * 11)) % 13;

    // 1) Compact, tapered 3/4 perspective spore mist flush inside the road lane
    drawSteppedSporeOval(c, scx, roadCy, scr, 6, '#5b21b6', '#7c3aed', '#c4b5fd', scFade, seed);

    // 2) Subtle tiny 1px #14161f-outlined mushroom dots around the mist edges
    c.save();
    c.globalAlpha = Math.min(0.85, scFade * 0.95);
    var leftX = scx - Math.max(5, Math.round(scr * 0.72));
    var rightX = scx + Math.max(4, Math.round(scr * 0.62));
    drawMiniToadstoolCap(c, leftX, Math.max(ROAD_TOP_Y, roadCy - 5), '#e9d5ff');
    drawMiniToadstoolCap(c, rightX, Math.min(ROAD_BOT_Y - 4, roadCy + 3), '#ef4444');
    if (scr >= 16) {
      drawMiniToadstoolCap(c, scx - 1, Math.min(ROAD_BOT_Y - 4, roadCy + 4), '#e9d5ff');
    }
    c.restore();
  }
}

function drawSporeCloudMotes(c) {
  if (!combat.sporeClouds || combat.sporeClouds.length === 0) return;
  var roadCy = BUF_GY + 1;

  for (var sci = 0; sci < combat.sporeClouds.length; sci++) {
    var sc = combat.sporeClouds[sci];
    var scx = wxToPx(sc.x);
    var scr = Math.max(9, Math.round(sc.radius * WORLD_TO_PX));
    var scRatio = clamp(sc.remaining / Math.max(0.1, sc.maxLife), 0, 1, 0);
    var scFade = Math.min(1, scRatio * 1.4);
    var seed = Math.abs(Math.round(sc.x * 5 + sci * 11)) % 13;

    // Sparse crisp 1x1–2x2 rising spores drifting above the mist without obscuring enemies/float text
    drawSporeMotes(c, scx, roadCy - 3, Math.max(7, scr - 2), anim.time, 4, scFade, seed);
  }
}

function drawTarZones(c) {
  if (!state.tarZones || state.tarZones.length === 0) return;
  var goldMoat = isTreasuryActive('gold-moat');
  // Vertically center puddles squarely inside the 3/4 dirt road band (ROAD_TOP_Y .. ROAD_BOT_Y)
  var roadCy = BUF_GY + 1;
  var minY = ROAD_TOP_Y + 2;
  var maxY = ROAD_BOT_Y - 2;

  for (var zi = 0; zi < state.tarZones.length; zi++) {
    var zone = state.tarZones[zi];
    var zx = Math.round(wxToPx(zone.x));
    var zr = Math.max(9, Math.round(zone.radius * WORLD_TO_PX));
    var chunkyGravy = Boolean(zone.chunkyGravy);
    var hasCroutons = Boolean(zone.flamingCroutons);
    var isLava50 = Boolean(zone.mutated50);
    var isGarlicButter = Boolean(zone.garlicButter);
    var isSoapZone = Boolean(zone.soapZone);
    var isAisleSpill = Boolean(zone.aisleSpill);
    var isCoffeePuddle = Boolean(zone.coffeePuddle);
    var isJacuzzi = zone.jacuzziTimer > 0;
    var isStandardAcid = !isCoffeePuddle && !isSoapZone && !isAisleSpill && !isGarlicButter;

    // Deterministic per-puddle wobble so each splat has an organic, non-boxy stepped silhouette
    var seed = Math.abs(Math.round(zone.x * 3)) % 7;
    var topShift = (seed % 3) - 1;
    var botShift = -topShift;
    var tall = (chunkyGravy && isStandardAcid) || zr >= 28;
    var halfH = tall ? 6 : 5;

    // Build stepped horizontal scanlines (left/right half-widths per pixel row)
    var rows = [];
    for (var dy = -halfH; dy <= halfH; dy++) {
      var py = roadCy + dy;
      if (py < minY || py > maxY) continue;
      var norm = Math.abs(dy) / (halfH + 0.5);
      // Rounded elliptical base inset + organic stepped edge notches
      var baseSpan = Math.round(zr * Math.sqrt(Math.max(0.08, 1 - norm * norm * 0.92)));
      var shift = dy <= -2 ? topShift * 2 : (dy >= 2 ? botShift * 2 : 0);
      var notchL = ((seed + Math.abs(dy * 2)) % 4 === 0 && Math.abs(dy) >= 2) ? 1 : 0;
      var notchR = ((seed + Math.abs(dy * 3) + 1) % 4 === 0 && Math.abs(dy) >= 2) ? 1 : 0;
      var x0 = zx - Math.max(3, baseSpan - notchL) + shift;
      var x1 = zx + Math.max(3, baseSpan - notchR) + shift;
      rows.push({ y: py, x0: x0, w: Math.max(4, x1 - x0) });
    }
    if (rows.length === 0) continue;

    // Select layered pixel palette (dark rim, main fill, highlight sheen)
    var rimCol = '#4d7c0f';
    var midCol = '#65a30d';
    var litCol = '#84cc16';
    var specCol = '#bef264';
    if (isJacuzzi) {
      rimCol = '#b45309';
      midCol = '#f59e0b';
      litCol = '#fde047';
      specCol = '#fef9c3';
    } else if (isCoffeePuddle) {
      rimCol = '#2c1102';
      midCol = '#451a03';
      litCol = '#92400e';
      specCol = '#d97706';
    } else if (isSoapZone) {
      rimCol = '#0284c7';
      midCol = '#38bdf8';
      litCol = '#bae6fd';
      specCol = PAL.white;
    } else if (isAisleSpill) {
      rimCol = '#93c5fd';
      midCol = '#e0f2fe';
      litCol = PAL.white;
      specCol = PAL.white;
    } else if (isGarlicButter) {
      rimCol = '#a16207';
      midCol = '#eab308';
      litCol = '#fef08a';
      specCol = '#fefce8';
    } else if (isLava50) {
      rimCol = goldMoat ? '#b45309' : '#991b1b';
      midCol = goldMoat ? '#f59e0b' : '#dc2626';
      litCol = goldMoat ? '#fef08a' : '#f97316';
      specCol = goldMoat ? PAL.white : '#fde047';
    } else if (goldMoat) {
      rimCol = '#7a4f0a';
      midCol = '#e5a928';
      litCol = '#f5c94c';
      specCol = '#fff2b2';
    }

    // 1) Crisp 1px #14161f outer pixel outline around every step of the organic silhouette
    for (var ri = 0; ri < rows.length; ri++) {
      var r0 = rows[ri];
      pxRect(c, r0.x0 - 1, r0.y, r0.w + 2, 1, PAL.ink);
      pxRect(c, r0.x0, r0.y - 1, r0.w, 1, PAL.ink);
      pxRect(c, r0.x0, r0.y + 1, r0.w, 1, PAL.ink);
    }

    // 2) Darker outer rim fill + main liquid body
    for (var fi = 0; fi < rows.length; fi++) {
      var rf = rows[fi];
      var isEdgeRow = (fi === 0 || fi === rows.length - 1);
      pxRect(c, rf.x0, rf.y, rf.w, 1, isEdgeRow ? rimCol : midCol);
      if (!isEdgeRow && rf.w > 4) {
        pxRect(c, rf.x0, rf.y, 1, 1, rimCol);
        pxRect(c, rf.x0 + rf.w - 1, rf.y, 1, 1, rimCol);
      }
    }

    // 3) Upper-center organic sheen band + crisp specular highlight pixels
    var sheenTop = Math.max(1, Math.floor(rows.length * 0.2));
    var sheenBot = Math.min(rows.length - 2, sheenTop + 2);
    for (var si = sheenTop; si <= sheenBot; si++) {
      var rs = rows[si];
      var inset = si === sheenTop ? 3 : 2;
      if (rs.w > inset * 2 + 2) {
        pxRect(c, rs.x0 + inset, rs.y, rs.w - inset * 2, 1, litCol);
      }
    }
    var hlRow = rows[sheenTop];
    if (hlRow && hlRow.w > 10) {
      pxRect(c, hlRow.x0 + 4, hlRow.y, Math.min(4, Math.floor(hlRow.w * 0.22)), 1, specCol);
      pxRect(c, hlRow.x0 + Math.floor(hlRow.w * 0.62), hlRow.y, 2, 1, specCol);
    }

    // 4) Small peripheral splat droplets on the dirt road (reads as spit drool, never boxy)
    var dropL = zx - zr - 2;
    var dropLy = Math.max(minY + 1, Math.min(maxY - 2, roadCy + (seed % 2 === 0 ? -2 : 2)));
    pxRect(c, dropL - 1, dropLy - 1, 4, 3, PAL.ink);
    pxRect(c, dropL, dropLy, 2, 1, midCol);
    var dropR = zx + zr + 1;
    var dropRy = Math.max(minY + 1, Math.min(maxY - 2, roadCy + (seed % 2 === 0 ? 2 : -2)));
    pxRect(c, dropR - 1, dropRy - 1, 3, 3, PAL.ink);
    pxRect(c, dropR, dropRy, 1, 1, litCol);

    // 5) Surface details & animated rising bubble specks per puddle type
    var topY = rows[0].y;
    var innerSpan = Math.max(4, zr - 5);
    if (isCoffeePuddle) {
      var cfPh = Math.floor(anim.time * 7 + zx);
      for (var cfx = -innerSpan; cfx <= innerSpan; cfx += 5) {
        var cfSwirl = ((cfPh + Math.abs(cfx)) % 3);
        pxRect(c, zx + cfx, roadCy - 2 + cfSwirl * 2, 2, 1, cfSwirl === 0 ? '#d97706' : (cfSwirl === 1 ? '#86efac' : '#fef3c7'));
        if (cfSwirl === 0) {
          pxRect(c, zx + cfx, topY - 2 - (cfPh % 2), 1, 2, '#fef3c7');
        }
      }
    } else if (isSoapZone) {
      var sPhase = Math.floor(anim.time * 8 + zx);
      for (var sx = -innerSpan; sx <= innerSpan; sx += 5) {
        var sbPop = ((sPhase + sx) % 3 === 0);
        pxRect(c, zx + sx, roadCy - 3 + (Math.abs(sx) % 3) * 2 - (sbPop ? 1 : 0), 2, 2, sbPop ? PAL.white : '#bae6fd');
      }
    } else if (isAisleSpill) {
      var spillCols = ['#ef4444', '#4ade80', '#fde047', '#f97316'];
      for (var ax = -innerSpan; ax <= innerSpan; ax += 6) {
        pxRect(c, zx + ax, roadCy - 2 + (Math.abs(ax) % 3) * 2, 2, 2, spillCols[Math.abs(ax) % spillCols.length]);
      }
    } else if (isGarlicButter) {
      var gPhase = Math.floor(anim.time * 7 + zx);
      for (var gx = -innerSpan; gx <= innerSpan; gx += 5) {
        pxRect(c, zx + gx, roadCy - 2 + (Math.abs(gx) % 3) * 2, 1, 1, ((gPhase + gx) % 2 === 0) ? '#4ade80' : '#fde047');
      }
    } else if (isLava50) {
      var bPhase = Math.floor(anim.time * 8 + zx);
      for (var bx = -innerSpan; bx <= innerSpan; bx += 6) {
        var pop = ((bPhase + bx) % 3 === 0);
        pxRect(c, zx + bx, roadCy - 3 + (Math.abs(bx) % 3) * 2 - (pop ? 1 : 0), 2, pop ? 2 : 1, goldMoat ? PAL.white : '#fde047');
        if (pop && ((bPhase + Math.abs(bx)) % 6 === 0)) {
          pxRect(c, zx + bx, topY - 2, 1, 1, goldMoat ? '#fef08a' : '#f97316');
        }
      }
    } else {
      var acidPhase = Math.floor(anim.time * 6 + zx);
      for (var acx = -innerSpan; acx <= innerSpan; acx += 6) {
        var acCycle = (acidPhase + Math.abs(acx)) % 4;
        var bubY = roadCy - 2 + (Math.abs(acx) % 3) * 2 - (acCycle === 0 ? 1 : 0);
        if (goldMoat) {
          if (acCycle === 0) {
            // Crisp tiny popping molten-gold bubble ring (3x2 hollow pixel ring)
            pxRect(c, zx + acx - 1, bubY, 3, 2, '#7a4f0a');
            pxRect(c, zx + acx - 1, bubY, 3, 1, '#fff2b2');
            pxRect(c, zx + acx, bubY + 1, 1, 1, '#c98f1d');
          } else if (acCycle === 1) {
            pxRect(c, zx + acx, bubY, 2, 1, '#fff2b2');
            pxRect(c, zx + acx, bubY, 1, 1, '#ffffff');
          } else if (acCycle === 2 && (Math.abs(acx) % 12 === 0)) {
            pxRect(c, zx + acx, topY - 2, 1, 1, '#fff2b2');
          }
        } else {
          if (acCycle === 0) {
            pxRect(c, zx + acx, bubY, 2, 1, '#bef264');
          } else if (acCycle === 1) {
            pxRect(c, zx + acx, bubY, 1, 1, '#a3e635');
          } else if (acCycle === 2 && (Math.abs(acx) % 12 === 0)) {
            // Occasional rising bubble speck above puddle surface
            pxRect(c, zx + acx, topY - 2, 1, 1, '#d9f99d');
          }
        }
      }
    }

    // 6) Talent overlays: Extra Chunky Drool blobs, Flaming Croutons embers, Jacuzzi steam
    if (chunkyGravy && isStandardAcid) {
      var cgPh = Math.floor(anim.time * 7 + zx);
      for (var cgx = -innerSpan; cgx <= innerSpan; cgx += 7) {
        var cgPop = ((cgPh + Math.abs(cgx)) % 3 === 0);
        var cgy = roadCy - 2 + (Math.abs(cgx) % 2) * 3 - (cgPop ? 2 : 0);
        pxRect(c, zx + cgx - 1, cgy, 4, cgPop ? 3 : 2, PAL.ink);
        pxRect(c, zx + cgx, cgy, 2, cgPop ? 2 : 1, goldMoat ? '#fef08a' : '#bef264');
      }
    }
    if (isStandardAcid && hasCroutons) {
      var embPh = Math.floor(anim.time * 10 + zx);
      for (var ex = -innerSpan; ex <= innerSpan; ex += 8) {
        var ePop = ((embPh + ex) % 3 === 0);
        pxRect(c, zx + ex, roadCy - 2 + (Math.abs(ex) % 3) * 2 - (ePop ? 1 : 0), 2, 2, ePop ? '#fde047' : '#f97316');
      }
    }
    if (isJacuzzi) {
      var jzPh = Math.floor(anim.time * 9 + zx);
      for (var jzx = -innerSpan; jzx <= innerSpan; jzx += 5) {
        var jzLift = (jzPh + Math.abs(jzx)) % 4;
        pxRect(c, zx + jzx, topY - 1 - jzLift, 2, 2, jzLift % 2 === 0 ? '#e0f2fe' : '#fde047');
      }
    }
  }
}

function render() {
  if (devBenchmarkActive) return;
  measureStageSize();
  var dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
  var cw = cachedStageW;
  var ch = cachedStageH;

  if (el.canvas.width !== Math.floor(cw * dpr) || el.canvas.height !== Math.floor(ch * dpr)) {
    el.canvas.width = Math.floor(cw * dpr);
    el.canvas.height = Math.floor(ch * dpr);
  }

  cam.cw = cw;
  cam.ch = ch;
  updateCameraTransform();
  if (typeof syncTowerBadgesLayout === 'function') syncTowerBadgesLayout();

  // Dynamically widen offscreen pixel buffer (+6px shake overscan so entering enemies never clip at the right edge)
  var pxBufW = getVisibleRightPx() + 6;
  if (pxCanvas.width !== pxBufW || pxCanvas.height !== BUF_H) {
    pxCanvas.width = pxBufW;
    pxCanvas.height = BUF_H;
  }

  // 1) Draw entire game scene onto the low-res pixel buffer (pxBufW x 220) in strict back-to-front depth order
  pxCtx.imageSmoothingEnabled = false;
  drawAtmosphere(pxCtx);
  drawGoldMoatBase(pxCtx);
  drawKeepBack(pxCtx);
  drawKingInKeep(pxCtx);
  drawKeepFrontArch(pxCtx);
  drawFrontWall(pxCtx);
  drawHypeman(pxCtx);
  drawPaparazziPigeons(pxCtx);

  // 2) Ground/road layer: organic stepped pixel tar/acid/coffee/soap puddles strictly underneath towers & enemies
  var goldMoat = isTreasuryActive('gold-moat');
  drawTarZones(pxCtx);

  // Toadstool T3 (The Fairy Ring) & T1 (Overripe Puffballs) ground-layer mist beneath enemies
  drawFairyRings(pxCtx);
  drawSporeCloudsGround(pxCtx);

  // Seal Sentry T3 (Emergency Igloo Wall): crisp pixel Igloo Blocks stalling mid-lane
  if (combat.iglooBlocks && combat.iglooBlocks.length > 0) {
    for (var igi = 0; igi < combat.iglooBlocks.length; igi++) {
      var ig = combat.iglooBlocks[igi];
      var igx = Math.round(wxToPx(ig.x));
      var igAlpha = Math.min(1, (ig.remaining / Math.max(0.1, ig.maxLife)) * 2.4);
      pxCtx.save();
      pxCtx.globalAlpha = igAlpha;
      // Igloo dome with 1px #14161f outline & stepped ice bricks
      pxRect(pxCtx, igx - 9, BUF_GY - 8, 18, 9, PAL.ink);
      pxRect(pxCtx, igx - 7, BUF_GY - 11, 14, 4, PAL.ink);
      pxRect(pxCtx, igx - 5, BUF_GY - 13, 10, 3, PAL.ink);
      pxRect(pxCtx, igx - 8, BUF_GY - 7, 16, 7, '#bae6fd');
      pxRect(pxCtx, igx - 6, BUF_GY - 10, 12, 4, '#e0f2fe');
      pxRect(pxCtx, igx - 4, BUF_GY - 12, 8, 2, PAL.white);
      // Brick seam lines + dark cozy archway
      pxRect(pxCtx, igx - 7, BUF_GY - 5, 14, 1, '#38bdf8');
      pxRect(pxCtx, igx - 5, BUF_GY - 8, 10, 1, '#7dd3fc');
      pxRect(pxCtx, igx - 3, BUF_GY - 4, 6, 4, PAL.ink);
      pxRect(pxCtx, igx - 2, BUF_GY - 3, 4, 3, '#0c4a6e');
      // Progressive melt cracks as igloo nears nova detonation
      var igRatio = ig.remaining / Math.max(0.1, ig.maxLife);
      if (igRatio < 0.6) {
        pxRect(pxCtx, igx - 4, BUF_GY - 11, 1, 3, '#0284c7');
        pxRect(pxCtx, igx - 3, BUF_GY - 9, 2, 1, '#0284c7');
      }
      if (igRatio < 0.3) {
        pxRect(pxCtx, igx + 3, BUF_GY - 10, 1, 4, PAL.ink);
        pxRect(pxCtx, igx + 2, BUF_GY - 7, 2, 1, PAL.ink);
        if (Math.floor(anim.time * 16) % 2 === 0) {
          pxRect(pxCtx, igx - 6, BUF_GY - 12, 12, 1, PAL.white);
        }
      }
      pxCtx.restore();
    }
  }

  // Baguette Launcher T3B (Leaning Tower of Bread): tall pixel baguette barricade on the road
  if (combat.breadWalls && combat.breadWalls.length > 0) {
    for (var bwi = 0; bwi < combat.breadWalls.length; bwi++) {
      var bw = combat.breadWalls[bwi];
      var bwx = Math.round(wxToPx(bw.x));
      var bwAlpha = Math.min(1, (bw.remaining / Math.max(0.1, bw.maxLife)) * 2.5);
      var bwFlash = bw.remaining < 0.7 && (Math.floor(anim.time * 14) % 2 === 0);
      pxCtx.save();
      pxCtx.globalAlpha = bwAlpha;
      pxRect(pxCtx, bwx - 4, BUF_GY - 24, 9, 25, PAL.ink);
      pxRect(pxCtx, bwx - 3, BUF_GY - 23, 7, 23, bwFlash ? '#f97316' : '#d99b52');
      pxRect(pxCtx, bwx - 2, BUF_GY - 22, 2, 21, bwFlash ? '#fef08a' : '#fde68a');
      // Classic diagonal bread scoring notches
      pxRect(pxCtx, bwx - 2, BUF_GY - 19, 4, 1, '#92400e');
      pxRect(pxCtx, bwx - 2, BUF_GY - 13, 4, 1, '#92400e');
      pxRect(pxCtx, bwx - 2, BUF_GY - 7, 4, 1, '#92400e');
      pxCtx.restore();
    }
  }

  // Quill Marksman / Plunger Harpoon bold pixel thorny vine tether lines
  if (combat.tetherLines && combat.tetherLines.length > 0) {
    for (var tlni = 0; tlni < combat.tetherLines.length; tlni++) {
      var tl = combat.tetherLines[tlni];
      var tx1 = Math.round(wxToPx(tl.x1));
      var ty1 = Math.round(wyToPx(tl.y1));
      var tx2 = Math.round(wxToPx(tl.x2));
      var ty2 = Math.round(wyToPx(tl.y2));
      var steps = Math.max(4, Math.min(26, Math.round(Math.hypot(tx2 - tx1, ty2 - ty1) / 3)));
      var c1 = tl.color || '#22c55e';
      var c2 = tl.color ? '#fca5a5' : '#86efac';
      pxCtx.save();
      pxCtx.globalAlpha = Math.min(1, tl.life / Math.max(0.05, tl.maxLife || 0.32));
      for (var ts2 = 0; ts2 <= steps; ts2++) {
        var u = ts2 / steps;
        var vx = Math.round(tx1 + (tx2 - tx1) * u);
        var vy = Math.round(ty1 + (ty2 - ty1) * u + Math.sin(u * Math.PI) * 2);
        pxRect(pxCtx, vx - 1, vy - 1, 4, 3, PAL.ink);
        pxRect(pxCtx, vx, vy, 2, 1, (ts2 % 2 === 0) ? c1 : c2);
        if (!tl.color && ts2 > 0 && ts2 < steps && ts2 % 3 === 0) {
          pxRect(pxCtx, vx, vy + ((ts2 % 2 === 0) ? -2 : 2), 1, 1, '#bef264');
        }
      }
      pxCtx.restore();
    }
  }

  // Brief charred toast ground patches left by Orbital Toast Satellite (widened for 3/4 road)
  if (prestigeFx.toastPatches.length > 0) {
    for (var tpi = 0; tpi < prestigeFx.toastPatches.length; tpi++) {
      var tp = prestigeFx.toastPatches[tpi];
      var tpx = wxToPx(tp.x);
      var tpr = Math.max(7, Math.round(tp.radius * WORLD_TO_PX));
      pxCtx.save();
      pxCtx.globalAlpha = Math.min(0.9, (tp.life / Math.max(0.01, tp.maxLife)) * 1.4);
      pxRect(pxCtx, tpx - tpr, BUF_GY - 5, tpr * 2, 12, '#291a10');
      pxRect(pxCtx, tpx - tpr + 2, BUF_GY - 4, tpr * 2 - 4, 3, tp.jamDrip ? '#a855f7' : '#92400e');
      if (tp.jamDrip) {
        for (var jx = -tpr + 3; jx <= tpr - 4; jx += 6) {
          pxRect(pxCtx, tpx + jx, BUF_GY - 1 + (Math.abs(jx) % 3) * 2, 2, 1, (Math.abs(jx) % 2 === 0) ? '#c084fc' : '#fb923c');
        }
      }
      if (tp.blazing) {
        var flPh = Math.floor(anim.time * 12 + tpi);
        for (var fx = -tpr + 3; fx <= tpr - 4; fx += 5) {
          var fTall = ((flPh + fx) % 2 === 0);
          pxRect(pxCtx, tpx + fx, BUF_GY - 5 - (fTall ? 2 : 1), 2, fTall ? 3 : 2, fTall ? '#f97316' : '#fde047');
        }
      } else if (Math.floor(anim.time * 10 + tpi) % 2 === 0) {
        pxRect(pxCtx, tpx - Math.floor(tpr * 0.4), BUF_GY - 2, 1, 1, '#f97316');
        pxRect(pxCtx, tpx + Math.floor(tpr * 0.3), BUF_GY + 2, 1, 1, '#fde047');
      }
      pxCtx.restore();
    }
  }

  // 2.5) Seal Sentry Path B (Blizzard Totem / Flurry Beanie / Whiteout Seal) layered pixel wind aura along the road
  drawBlizzardAuras(pxCtx);

  // 3) Top-row 5 towers on the upper grass bank (behind the road & enemies)
  drawTowerSlotsByRow(pxCtx, 'top');
  drawAmbientSongbirds(pxCtx, 'top');

  // 4) Cameos & Y-sorted enemies marching down the 3/4 road (in front of top row, behind bottom row)
  drawCameos(pxCtx);
  drawEnemies(pxCtx);

  // 5) Bottom-row 6 towers on the lower grass bank (framing the front edge of the road)
  drawTowerSlotsByRow(pxCtx, 'bottom');
  drawAmbientSongbirds(pxCtx, 'bottom');

  drawSwoopingSongbirds(pxCtx);

  // Directional pixel projectiles & stepped trails
  state.projectiles.forEach(function (proj) {
    var px = wxToPx(proj.x);
    var py = wyToPx(proj.y);
    if (proj.isEcho) {
      // P6 Echo-Goose: smaller translucent golden echo projectile
      pxCtx.save();
      pxCtx.globalAlpha = 0.78;
      pxRect(pxCtx, px - 2, py - 2, 5, 5, PAL.ink);
      pxRect(pxCtx, px - 1, py - 1, 3, 3, '#fde047');
      pxRect(pxCtx, px, py - 1, 1, 1, '#fef9c3');
      pxCtx.restore();
      return;
    }
    var pvx = proj.vx || 0;
    var pvy = proj.vy || 0;
    var dirX = pvx < 0 ? -1 : 1;
    var pLen = Math.hypot(pvx, pvy) || 1;
    var ux = pvx / pLen;
    var uy = pvy / pLen;

    // Style-specific trails (stepped smoke puffs for mortar/boulder, faint pixel trail for others)
    if (proj.trail && proj.trail.length > 0) {
      if (proj.style === 'mortar' || proj.style === 'boulder' || proj.style === 'cannon') {
        for (var ti = 0; ti < proj.trail.length; ti++) {
          if (ti % 2 !== 0 && proj.trail.length > 2) continue;
          var stPt = proj.trail[ti];
          var smSz = ti === 0 ? 2 : 1;
          pxCtx.save();
          pxCtx.globalAlpha = 0.25 + (ti / proj.trail.length) * 0.25;
          pxRect(pxCtx, wxToPx(stPt.x), wyToPx(stPt.y), smSz, smSz, ti === proj.trail.length - 1 ? PAL.stoneMid : '#475569');
          pxCtx.restore();
        }
      } else if (proj.isDiamond) {
        // Treasury: Diamond Pebbles — light, capped 4-point cross-twinkle glint trail behind flying King shots
        var dTrailMax = Math.min(3, proj.trail.length);
        for (var dti = 0; dti < dTrailMax; dti++) {
          var dPt = proj.trail[dti];
          var dtx = wxToPx(dPt.x);
          var dty = wyToPx(dPt.y);
          if (dti === 0) {
            drawCrossStar(pxCtx, dtx, dty, 3, '#ffffff', '#a5f3fc', '#5eead4', 0.88);
          } else {
            pxCtx.save();
            pxCtx.globalAlpha = dti === 1 ? 0.65 : 0.42;
            pxRect(pxCtx, dtx, dty, 1, 1, dti === 1 ? '#5eead4' : '#f5c94c');
            pxCtx.restore();
          }
        }
      } else {
        var tr = proj.trail[0];
        var trCol =
          (proj.style === 'arcane' ? PAL.purple :
          (proj.style === 'frost' || proj.style === 'shard' ? '#7dd3fc' :
          (proj.style === 'acid' ? '#86efac' :
          (proj.style === 'tar' ? (goldMoat ? '#f5c94c' : '#a3e635') : '#94a3b8'))));
        pxCtx.save();
        pxCtx.globalAlpha = 0.45;
        pxRect(pxCtx, wxToPx(tr.x), wyToPx(tr.y), 1, 1, trCol);
        pxCtx.restore();
      }
    }

    var drewKingWeaponProj = false;
    if (getWeaponSpriteIndex(proj.style) >= 0) {
      var wpFlightCount = (WEAPON_SPRITE_META && WEAPON_SPRITE_META.projFlightFrames) || 3;
      var wpSpeed = (proj.style === 'yeet-a-goose' || proj.style === 'destiny-cart')
        ? 14
        : (proj.style === 'butter-knife' || proj.style === 'royal-rake' ? 0.65 : 0.55);
      var wpFrame = (proj.style === 'yeet-a-goose' || proj.style === 'destiny-cart')
        ? (Math.floor(anim.time * wpSpeed + (proj.spin || 0)) % wpFlightCount)
        : (Math.floor(((proj.spin || (anim.time * 10)) * wpSpeed)) % wpFlightCount);
      if (wpFrame < 0) wpFrame = (wpFrame + wpFlightCount) % wpFlightCount;
      var wpSize = 13;
      if (proj.style === 'butter-knife') wpSize = proj.bkCarving ? 18 : (proj.bkSkim ? 13 : 12);
      else if (proj.style === 'honk-megaphone') wpSize = proj.hmSonicBoom ? 22 : (proj.hmWide ? 16 : 13);
      else if (proj.style === 'bread-slingshot') wpSize = proj.giantChallah ? 18 : (proj.isCrumbPellet ? 7 : 12);
      else if (proj.style === 'chaos-bell') wpSize = proj.augmented ? 15 : 13;
      else if (proj.style === 'baguette-launcher') wpSize = proj.blLance ? 18 : 15;
      else if (proj.style === 'plunger-crossbow') wpSize = proj.giantPlunger ? 18 : 14;
      else if (proj.style === 'rubber-duck-trebuchet') wpSize = proj.megaDuck ? 19 : (proj.isDuckling ? 9 : 13);
      else if (proj.style === 'royal-rake') wpSize = 15;
      else if (proj.style === 'yeet-a-goose') wpSize = proj.heavyGander ? 19 : (proj.smallGoose ? 11 : 15);
      else if (proj.style === 'destiny-cart') wpSize = proj.isMiniCart ? 11 : (proj.dcBulk ? 19 : 16);
      var wpFlipX = (proj.vx || 0) < 0;
      drewKingWeaponProj = drawWeaponProjectileFrame(pxCtx, proj.style, wpFrame, px, py, wpSize, wpFlipX);
      if (drewKingWeaponProj) {
        if (proj.style === 'butter-knife' && (proj.augmented || proj.bkSkim)) {
          pxRect(pxCtx, px - dirX * 5, py + 1, 2, 1, proj.augmented ? '#f97316' : '#fde047');
        } else if (proj.style === 'honk-megaphone' && (proj.hmSonicBoom || proj.hmWide || proj.augmented)) {
          var rH = (proj.hmSonicBoom ? 15 : (proj.hmWide ? 7 : 5)) + Math.min(3, Math.floor((proj.spin || 0) * 0.4));
          pxRect(pxCtx, px + Math.round(wpSize * 0.45), py - rH, proj.hmSonicBoom ? 2 : 1, rH * 2 + 1, proj.hmSonicBoom ? '#fef08a' : PAL.goldLit);
        } else if (proj.style === 'rubber-duck-trebuchet' && proj.megaDuck) {
          // Tiny royal crown above Bathzilla Duck
          pxRect(pxCtx, px - 3, py - 11, 7, 3, PAL.ink);
          pxRect(pxCtx, px - 2, py - 10, 5, 2, PAL.goldMid);
          pxRect(pxCtx, px - 2, py - 11, 1, 1, PAL.goldLit);
          pxRect(pxCtx, px, py - 11, 1, 1, PAL.goldLit);
          pxRect(pxCtx, px + 2, py - 11, 1, 1, PAL.goldLit);
        } else if (proj.style === 'royal-rake' && proj.augmented) {
          pxRect(pxCtx, px + 5, py - 4, 1, 1, '#fef08a');
          pxRect(pxCtx, px - 5, py + 4, 1, 1, PAL.goldLit);
        } else if (proj.style === 'yeet-a-goose' && proj.ygHiss) {
          pxRect(pxCtx, px + 8, py - 3, 2, 1, '#fb923c');
          pxRect(pxCtx, px + 9, py - 1, 2, 1, '#fde047');
        } else if (proj.style === 'destiny-cart') {
          if (proj.dcExpress) {
            var spDirSp = proj.vx < 0 ? 1 : -1;
            pxRect(pxCtx, px + spDirSp * 9, py - 2, 4, 1, '#38bdf8');
            pxRect(pxCtx, px + spDirSp * 10, py + 1, 5, 1, '#e2e8f0');
          }
          if (proj.augmented) {
            pxRect(pxCtx, px - 9, py + 5, 4, 1, '#f97316');
            pxRect(pxCtx, px - 11, py + 6, 5, 1, '#fef08a');
          }
        }
      }
    }

    if (drewKingWeaponProj) {
      // Rendered via projectile_all_tiers.png
    } else if (proj.style === 'butter-knife') {
      if (proj.bkCarving) {
        // Oversized gleaming royal carving blade (Sunday Roast Carving)
        pxRect(pxCtx, px - 6, py - 2, 13, 5, PAL.ink);
        pxRect(pxCtx, px - 5, py - 1, 3, 3, PAL.goldMid);
        pxRect(pxCtx, px - 3, py - 2, 1, 5, PAL.goldLit);
        pxRect(pxCtx, px - 2, py - 1, 8, 3, '#f1f5f9');
        pxRect(pxCtx, px - 1, py - 1, 6, 1, PAL.white);
        pxRect(pxCtx, px + 5, py, 2, 1, '#fef08a');
      } else if (proj.bkSkim) {
        // Flat spinning ground-skimming butter knife
        pxRect(pxCtx, px - 4, py - 1, 9, 3, PAL.ink);
        pxRect(pxCtx, px - 3, py, 2, 1, PAL.woodMid);
        pxRect(pxCtx, px - 1, py, 5, 1, '#f1f5f9');
        pxRect(pxCtx, px - 6, py + 1, 4, 1, '#fde047');
      } else {
        // Spinning butter knife slash (glowing orange-gold if Heated Butter Knife augment)
        var kf = Math.floor(proj.spin || 0) % 2;
        var bladeCol = proj.augmented ? '#fb923c' : '#e2e8f0';
        var glintCol = proj.augmented ? '#fef08a' : PAL.white;
        if (kf === 0) {
          pxRect(pxCtx, px - 3, py - 1, 7, 3, PAL.ink);
          pxRect(pxCtx, px - 2, py, 2, 1, PAL.woodMid);
          pxRect(pxCtx, px, py, 3, 1, bladeCol);
          pxRect(pxCtx, px + 2, py - 1, 1, 1, glintCol);
        } else {
          pxRect(pxCtx, px - 1, py - 3, 3, 7, PAL.ink);
          pxRect(pxCtx, px, py - 2, 1, 2, PAL.woodMid);
          pxRect(pxCtx, px, py, 1, 3, bladeCol);
        }
        pxRect(pxCtx, px - dirX * 2, py + 1, 1, 1, proj.augmented ? '#f97316' : '#fde047');
      }
    } else if (proj.style === 'honk-megaphone') {
      // Expanding concentric golden sound rings (taller for Wide-Angle / huge lane-wide for Feedback Loop)
      var rGrow = Math.min(4, Math.floor((proj.spin || 0) * 0.45));
      var r1 = (proj.hmSonicBoom ? 16 : (proj.hmWide ? 5 : 2)) + rGrow;
      pxRect(pxCtx, px + 1, py - r1, proj.hmSonicBoom ? 2 : 1, r1 * 2 + 1, proj.hmSonicBoom ? '#fef08a' : PAL.goldLit);
      pxRect(pxCtx, px - 1, py - Math.max(1, r1 - 1), 1, Math.max(3, r1 * 2 - 1), PAL.goldMid);
      pxRect(pxCtx, px - 3, py - Math.max(1, r1 - 2), 1, Math.max(1, r1 * 2 - 3), PAL.amber);
      if (proj.augmented || proj.hmSonicBoom) {
        pxRect(pxCtx, px + 3, py - (r1 + 1), 1, (r1 + 1) * 2 + 1, '#fef08a');
        pxRect(pxCtx, px - 5, py - Math.max(1, r1 - 1), 1, Math.max(3, r1 * 2 - 1), PAL.goldLit);
      }
    } else if (proj.style === 'bread-slingshot') {
      if (proj.isCrumbPellet) {
        pxRect(pxCtx, px - 1, py - 1, 3, 3, PAL.ink);
        pxRect(pxCtx, px, py, 1, 1, '#fde68a');
      } else if (proj.giantChallah) {
        // Giant braided Challah loaf
        pxRect(pxCtx, px - 6, py - 4, 12, 8, PAL.ink);
        pxRect(pxCtx, px - 5, py - 3, 10, 6, '#d99b52');
        pxRect(pxCtx, px - 4, py - 2, 3, 2, '#fde68a');
        pxRect(pxCtx, px, py - 2, 3, 2, '#fde68a');
        pxRect(pxCtx, px - 2, py, 3, 2, '#b45309');
      } else if (proj.bsPretzel || proj.bakeryVariant === 1) {
        // Spinning salted pixel pretzel knot
        pxRect(pxCtx, px - 4, py - 3, 8, 6, PAL.ink);
        pxRect(pxCtx, px - 3, py - 2, 6, 4, '#b45309');
        pxRect(pxCtx, px - 2, py - 1, 1, 1, PAL.ink);
        pxRect(pxCtx, px + 1, py - 1, 1, 1, PAL.ink);
        pxRect(pxCtx, px - 2, py - 2, 1, 1, PAL.white);
        pxRect(pxCtx, px + 1, py, 1, 1, PAL.white);
      } else if (proj.bakeryVariant === 2) {
        // Crusty round pixel dinner roll
        pxRect(pxCtx, px - 3, py - 3, 6, 6, PAL.ink);
        pxRect(pxCtx, px - 2, py - 2, 4, 4, '#d99b52');
        pxRect(pxCtx, px - 1, py - 2, 2, 1, '#fde68a');
      } else {
        // Tumbling pixel bread loaf
        var bf = Math.floor(proj.spin || 0) % 2;
        if (bf === 0) {
          pxRect(pxCtx, px - 3, py - 2, 6, 4, PAL.ink);
          pxRect(pxCtx, px - 2, py - 1, 4, 2, '#d99b52');
          pxRect(pxCtx, px - 1, py - 1, 2, 1, '#fde68a');
        } else {
          pxRect(pxCtx, px - 2, py - 3, 4, 6, PAL.ink);
          pxRect(pxCtx, px - 1, py - 2, 2, 4, '#d99b52');
          pxRect(pxCtx, px - 1, py - 1, 1, 2, '#fde68a');
        }
      }
    } else if (proj.style === 'chaos-bell') {
      // Drifting pixel music note
      pxRect(pxCtx, px - 2, py, 3, 3, PAL.ink);
      pxRect(pxCtx, px - 1, py + 1, 2, 1, PAL.goldLit);
      pxRect(pxCtx, px + 1, py - 3, 1, 5, PAL.goldMid);
      pxRect(pxCtx, px + 2, py - 3, 2, 2, '#fde047');
    } else if (proj.style === 'baguette-launcher') {
      if (proj.blCroissant) {
        // Curving golden crescent croissant pastry
        pxRect(pxCtx, px - 4, py - 3, 8, 6, PAL.ink);
        pxRect(pxCtx, px - 3, py - 2, 6, 2, '#f59e0b');
        pxRect(pxCtx, px - 2, py - 2, 4, 1, '#fef08a');
        pxRect(pxCtx, px - 3, py, 2, 2, '#d97706');
        pxRect(pxCtx, px + 1, py, 2, 2, '#d97706');
      } else {
        // Long flying pixel baguette (extra-long gleaming jousting lance when blLance)
        var bw = proj.blLance ? 14 : 10;
        var bx0 = px - Math.floor(bw * 0.5);
        pxRect(pxCtx, bx0, py - 2, bw, 4, PAL.ink);
        pxRect(pxCtx, bx0 + 1, py - 1, bw - 2, 2, '#d99b52');
        pxRect(pxCtx, bx0 + 2, py - 1, 2, 1, '#fde68a');
        pxRect(pxCtx, bx0 + 5, py - 1, 2, 1, '#fde68a');
        pxRect(pxCtx, bx0 + bw - 3, py - 1, 2, 1, proj.blLance ? PAL.white : '#92400e');
      }
    } else if (proj.style === 'plunger-crossbow') {
      if (proj.giantPlunger) {
        // Giant Golden Plunger (Tactical Toilet Siege)
        pxRect(pxCtx, px - 6, py - 2, 7, 4, PAL.ink);
        pxRect(pxCtx, px - 5, py - 1, 5, 2, PAL.goldMid);
        pxRect(pxCtx, px + 1, py - 4, 5, 8, PAL.ink);
        pxRect(pxCtx, px + 2, py - 3, 3, 6, PAL.goldLit);
        pxRect(pxCtx, px + 2, py - 2, 1, 2, PAL.white);
      } else {
        // Red rubber plunger with wooden handle
        pxRect(pxCtx, px - 4, py - 1, 5, 2, PAL.ink);
        pxRect(pxCtx, px - 3, py, 4, 1, PAL.woodLit);
        pxRect(pxCtx, px + 1, py - 2, 3, 5, PAL.ink);
        pxRect(pxCtx, px + 2, py - 1, 2, 3, '#e05a4f');
        pxRect(pxCtx, px + 2, py - 1, 1, 1, '#fca5a5');
      }
    } else if (proj.style === 'rubber-duck-trebuchet') {
      // Chunky bright yellow pixel rubber duck (tiny duckling, standard, or giant crowned Bathzilla Duck)
      var df = Math.floor(proj.spin || 0) % 2;
      if (proj.megaDuck) {
        pxRect(pxCtx, px - 6, py - 4, 11, 8, PAL.ink);
        pxRect(pxCtx, px - 5, py - 3, 9, 6, '#fde047');
        pxRect(pxCtx, px - 4, py - 3, 5, 2, '#fef9c3');
        // Tiny royal crown on Bathzilla Duck
        pxRect(pxCtx, px - 3, py - 7, 7, 3, PAL.ink);
        pxRect(pxCtx, px - 2, py - 6, 5, 2, PAL.goldMid);
        pxRect(pxCtx, px - 2, py - 7, 1, 1, PAL.goldLit);
        pxRect(pxCtx, px, py - 7, 1, 1, PAL.goldLit);
        pxRect(pxCtx, px + 2, py - 7, 1, 1, PAL.goldLit);
        pxRect(pxCtx, px + 5, py - 2, 3, 3, PAL.ink);
        pxRect(pxCtx, px + 5, py - 1, 2, 1, '#f97316');
        pxRect(pxCtx, px + 2, py - 2, 1, 1, PAL.ink);
      } else if (proj.isDuckling) {
        pxRect(pxCtx, px - 2, py - 1, 4, 3, PAL.ink);
        pxRect(pxCtx, px - 1, py, 2, 1, '#fde047');
        pxRect(pxCtx, px + 2, py, 1, 1, '#f97316');
      } else {
        pxRect(pxCtx, px - 3, py - 2, 6, 5, PAL.ink);
        pxRect(pxCtx, px - 2, py - 1, 4, 3, '#fde047');
        if (df === 0) {
          pxRect(pxCtx, px + 2, py - 1, 2, 2, '#f97316');
          pxRect(pxCtx, px + 1, py - 1, 1, 1, PAL.ink);
        } else {
          pxRect(pxCtx, px - 4, py, 2, 2, '#f97316');
          pxRect(pxCtx, px - 1, py + 1, 1, 1, PAL.ink);
        }
      }
    } else if (proj.style === 'royal-rake') {
      // Spinning garden rake (golden glint tines if Golden Lawn-Care Rake)
      var rf = Math.floor(proj.spin || 0) % 2;
      var tineCol = proj.augmented ? PAL.goldLit : PAL.stoneHi;
      var tipCol = proj.augmented ? '#fef08a' : '#6ee787';
      if (rf === 0) {
        pxRect(pxCtx, px - 4, py - 1, 7, 2, PAL.ink);
        pxRect(pxCtx, px - 3, py, 5, 1, proj.augmented ? PAL.goldMid : PAL.woodLit);
        pxRect(pxCtx, px + 2, py - 3, 3, 7, PAL.ink);
        pxRect(pxCtx, px + 3, py - 2, 1, 5, tineCol);
        pxRect(pxCtx, px + 4, py - 2, 1, 1, tipCol);
        pxRect(pxCtx, px + 4, py + 2, 1, 1, tipCol);
      } else {
        pxRect(pxCtx, px - 1, py - 4, 2, 7, PAL.ink);
        pxRect(pxCtx, px, py - 3, 1, 5, proj.augmented ? PAL.goldMid : PAL.woodLit);
        pxRect(pxCtx, px - 3, py + 2, 7, 3, PAL.ink);
        pxRect(pxCtx, px - 2, py + 3, 5, 1, tineCol);
      }
    } else if (proj.style === 'yeet-a-goose') {
      // Furious white goose flapping down the lane (Heavyweight Gander, V-Formation small goose, or standard)
      var flapUp = Math.floor(anim.time * 18 + px) % 2 === 0;
      if (proj.heavyGander) {
        pxRect(pxCtx, px - 6, py - 3, 11, 7, PAL.ink);
        pxRect(pxCtx, px - 5, py - 2, 9, 5, PAL.white);
        pxRect(pxCtx, px + 3, py - 6, 5, 5, PAL.ink);
        pxRect(pxCtx, px + 4, py - 5, 3, 3, PAL.white);
        pxRect(pxCtx, px + 7, py - 4, 4, 2, PAL.flame);
        pxRect(pxCtx, px + 6, py - 5, 1, 1, PAL.ink);
        if (flapUp) pxRect(pxCtx, px - 3, py - 7, 5, 4, '#e2e8f0');
        else pxRect(pxCtx, px - 3, py + 4, 5, 4, '#e2e8f0');
      } else if (proj.smallGoose) {
        pxRect(pxCtx, px - 3, py - 1, 6, 3, PAL.ink);
        pxRect(pxCtx, px - 2, py, 4, 1, PAL.white);
        pxRect(pxCtx, px + 2, py - 2, 3, 2, PAL.ink);
        pxRect(pxCtx, px + 4, py - 1, 2, 1, PAL.flame);
        pxRect(pxCtx, px - 1, flapUp ? (py - 3) : (py + 2), 3, 2, '#e2e8f0');
      } else {
        pxRect(pxCtx, px - 4, py - 2, 8, 5, PAL.ink);
        pxRect(pxCtx, px - 3, py - 1, 6, 3, PAL.white);
        pxRect(pxCtx, px + 2, py - 4, 4, 4, PAL.ink);
        pxRect(pxCtx, px + 3, py - 3, 2, 2, PAL.white);
        pxRect(pxCtx, px + 5, py - 2, 3, 2, PAL.flame);
        pxRect(pxCtx, px + 4, py - 3, 1, 1, PAL.ink);
        if (flapUp) {
          pxRect(pxCtx, px - 2, py - 5, 4, 3, '#e2e8f0');
        } else {
          pxRect(pxCtx, px - 2, py + 2, 4, 3, '#e2e8f0');
        }
      }
      if (proj.ygHiss) {
        pxRect(pxCtx, px + 8, py - 3, 2, 1, '#fb923c');
        pxRect(pxCtx, px + 9, py - 1, 2, 1, '#fde047');
      }
    } else if (proj.style === 'destiny-cart') {
      // Glittering golden grocery cart (or Chrome Express / Black Friday Mini-Cart) rolling along the road
      var cPhase = Math.floor(anim.time * 18) % 2;
      if (proj.isMiniCart) {
        pxRect(pxCtx, px - 5, py - 4, 10, 6, PAL.ink);
        pxRect(pxCtx, px - 4, py - 3, 8, 4, '#f472b6');
        pxRect(pxCtx, px - 3, py - 2, 2, 2, '#fef08a');
        pxRect(pxCtx, px + 1, py - 2, 2, 2, '#fef08a');
        pxRect(pxCtx, px - 4, py + 2, 2, 2, PAL.ink);
        pxRect(pxCtx, px + 2, py + 2, 2, 2, PAL.ink);
      } else {
        var cartBodyCol = proj.dcExpress ? '#cbd5e1' : PAL.goldMid;
        var cartBarCol = proj.dcExpress ? '#f8fafc' : '#fef08a';
        if (proj.dcBulk) {
          // Overflowing giant sourdough loaf & stacked colorful grocery cans
          pxRect(pxCtx, px - 5, py - 9, 7, 5, PAL.ink);
          pxRect(pxCtx, px - 4, py - 8, 5, 3, '#d99b52');
          pxRect(pxCtx, px - 3, py - 8, 3, 1, '#fde68a');
          pxRect(pxCtx, px + 1, py - 8, 4, 4, PAL.ink);
          pxRect(pxCtx, px + 2, py - 7, 2, 2, '#ef4444');
        }
        pxRect(pxCtx, px - 7, py - 5, 13, 8, PAL.ink);
        pxRect(pxCtx, px - 6, py - 4, 11, 6, cartBodyCol);
        pxRect(pxCtx, px - 5, py - 3, 2, 4, cartBarCol);
        pxRect(pxCtx, px - 1, py - 3, 2, 4, cartBarCol);
        pxRect(pxCtx, px + 3, py - 3, 2, 4, cartBarCol);
        pxRect(pxCtx, px - 9, py - 6, 3, 2, proj.dcExpress ? '#38bdf8' : PAL.flame);
        // Rolling wheels (blazing gold trail when Turbo Costco Cart augmented)
        pxRect(pxCtx, px - 5, py + 3, 3, 3, PAL.ink);
        pxRect(pxCtx, px + 2, py + 3, 3, 3, PAL.ink);
        pxRect(pxCtx, px - 4, py + 4, 1, 1, cPhase === 0 ? PAL.white : PAL.goldLit);
        pxRect(pxCtx, px + 3, py + 4, 1, 1, cPhase === 0 ? PAL.goldLit : PAL.white);
        if (proj.dcExpress) {
          var spDir = proj.vx < 0 ? 1 : -1;
          pxRect(pxCtx, px + spDir * 8, py - 2, 4, 1, '#38bdf8');
          pxRect(pxCtx, px + spDir * 9, py + 1, 5, 1, '#e2e8f0');
        }
        if (proj.augmented) {
          pxRect(pxCtx, px - 9, py + 4, 4, 1, '#f97316');
          pxRect(pxCtx, px - 11, py + 5, 5, 1, '#fef08a');
        }
      }
    } else if (proj.style === 'soup-can') {
      pxRect(pxCtx, px - 3, py - 3, 6, 6, PAL.ink);
      pxRect(pxCtx, px - 2, py - 2, 4, 4, '#ef4444');
      pxRect(pxCtx, px - 2, py - 1, 4, 2, '#fef08a');
    } else if (proj.style === 'spoon') {
      var sf = Math.floor(proj.spin || 0) % 2;
      if (sf === 0) {
        pxRect(pxCtx, px - 2, py, 4, 1, PAL.white);
        pxRect(pxCtx, px + 1, py - 1, 2, 2, PAL.stoneHi);
      } else {
        pxRect(pxCtx, px, py - 2, 1, 4, PAL.white);
        pxRect(pxCtx, px - 1, py + 1, 2, 2, PAL.stoneHi);
      }
    } else if (proj.style === 'boulder') {
      pxRect(pxCtx, px - 2, py - 2, 4, 4, PAL.ink);
      pxRect(pxCtx, px - 1, py - 1, 2, 2, PAL.woodDark);
      pxRect(pxCtx, px - 2, py - 2, 2, 1, PAL.flame);
      pxRect(pxCtx, px, py - 2, 1, 1, PAL.goldLit);
    } else if (proj.style === 'mortar') {
      var tsProjLvl = Math.min(4, Math.max(1, Math.floor(proj.towerLvl || 1)));
      var tsProjEntry = getLoadedToadstoolSpriteEntry('projectile', tsProjLvl);
      if (proj.isBomblet) {
        // Cluster Bombard: distinct tiny red-spotted pixel toadstool bomblet with 1px #14161f outline
        pxRect(pxCtx, px - 3, py - 3, 7, 4, PAL.ink);
        pxRect(pxCtx, px - 2, py - 2, 5, 2, '#ef4444');
        pxRect(pxCtx, px - 1, py - 2, 1, 1, '#fef3c7');
        pxRect(pxCtx, px + 1, py - 1, 1, 1, '#fef3c7');
        pxRect(pxCtx, px - 2, py + 1, 5, 3, PAL.ink);
        pxRect(pxCtx, px - 1, py + 1, 3, 2, '#fef3c7');
        if (Math.floor(anim.time * 18 + px) % 2 === 0) {
          pxRect(pxCtx, px - dirX * 4, py - 1, 1, 1, '#fb923c');
        }
      } else if (proj.mutated50) {
        // Rank 50+ Mutation: Giant flaming pixel bowling ball / golden truffle!
        pxRect(pxCtx, px - 4, py - 4, 8, 8, PAL.ink);
        pxRect(pxCtx, px - 3, py - 3, 6, 6, '#1e1b4b');
        pxRect(pxCtx, px - 2, py - 3, 4, 2, '#312e81');
        // 3 classic bowling-ball finger holes
        pxRect(pxCtx, px - 1, py - 1, 1, 1, '#94a3b8');
        pxRect(pxCtx, px + 1, py - 1, 1, 1, '#94a3b8');
        pxRect(pxCtx, px, py + 1, 1, 1, '#94a3b8');
        // Flaming crown + bright orange-gold trailing sparks
        pxRect(pxCtx, px - dirX * 4, py - 2, 2, 4, PAL.flame);
        pxRect(pxCtx, px - dirX * 5, py - 1, 2, 2, '#fde047');
        pxRect(pxCtx, px - 2, py - 5, 4, 1, PAL.flame);
        if (Math.floor(anim.time * 20 + px) % 2 === 0) {
          pxRect(pxCtx, px - dirX * 6, py - 2, 1, 1, '#f5c94c');
          pxRect(pxCtx, px - dirX * 5, py + 2, 1, 1, '#fb923c');
        }
      } else if (tsProjEntry && tsProjEntry.img) {
        var mpw = Math.max(1, Math.floor(tsProjEntry.img.naturalWidth / TOADSTOOL_SPRITE_META.projectileFrames));
        var mph = Math.max(1, tsProjEntry.img.naturalHeight);
        // Arc-synced 4-frame progression: 0=launch, 1=rising, 2=cruising w/ speed lines, 3=impact burst
        var mpFrame = 2;
        if (proj.vy < -55) {
          mpFrame = 0;
        } else if (proj.vy < -15) {
          mpFrame = 1;
        } else if (proj.vy > 0 && proj.y >= CONFIG.world.groundY - 22) {
          mpFrame = 3;
        }
        var mpSize = proj.isBomblet ? 9 : 13;
        var mpHalf = Math.floor(mpSize * 0.5);
        var mpxi = Math.round(px);
        var mpyi = Math.round(py);
        pxCtx.save();
        pxCtx.imageSmoothingEnabled = false;
        if (proj.vx < 0) {
          pxCtx.translate(mpxi, mpyi);
          pxCtx.scale(-1, 1);
          pxCtx.drawImage(tsProjEntry.img, mpFrame * mpw, 0, mpw, mph, -mpHalf, -mpHalf, mpSize, mpSize);
        } else {
          pxCtx.drawImage(tsProjEntry.img, mpFrame * mpw, 0, mpw, mph, mpxi - mpHalf, mpyi - mpHalf, mpSize, mpSize);
        }
        pxCtx.restore();
        // Subtle spore & smoke puffs trailing behind
        if (Math.floor(anim.time * 16 + mpxi) % 2 === 0) {
          pxRect(pxCtx, Math.round(mpxi - dirX * 5), Math.round(mpyi - 2), 1, 1, '#fef3c7');
          pxRect(pxCtx, Math.round(mpxi - dirX * 6), Math.round(mpyi), 1, 1, '#f5c94c');
        }
      } else {
        // Procedural red-spotted mushroom shell fallback with 1px #14161f outline
        pxRect(pxCtx, px - 3, py - 3, 6, 4, PAL.ink);
        pxRect(pxCtx, px - 2, py - 2, 4, 2, '#dc2626');
        pxRect(pxCtx, px - 1, py - 2, 1, 1, '#fef3c7');
        pxRect(pxCtx, px + 1, py - 1, 1, 1, '#fef3c7');
        pxRect(pxCtx, px - 2, py + 1, 4, 2, PAL.ink);
        pxRect(pxCtx, px - 1, py + 1, 2, 1, '#fef3c7');
      }
    } else if (proj.style === 'arrow') {
      var sbProjLvl = Math.min(4, Math.max(1, Math.floor(proj.towerLvl || 1)));
      var sbProjEntry = getLoadedSongbirdSpriteEntry('projectile', sbProjLvl);
      if (sbProjEntry && sbProjEntry.img) {
        var spw = Math.max(1, Math.floor(sbProjEntry.img.naturalWidth / SONGBIRD_SPRITE_META.projectileFrames));
        var sph = sbProjEntry.img.naturalHeight;
        var spFrame = Math.floor(anim.time * 14 + (proj.x * 0.04)) % SONGBIRD_SPRITE_META.projectileFrames;
        var spSize = proj.mutated50 ? 14 : 11;
        var spHalf = Math.floor(spSize * 0.5);
        var pxi = Math.round(px);
        var pyi = Math.round(py);
        // Subtle golden glint/sparkle trail (plus coffee-steam trail for caffeinated-archers & ghost aura for twin bird)
        var gtX = Math.round(pxi - ux * 4);
        var gtY = Math.round(pyi - uy * 4);
        pxRect(pxCtx, gtX, gtY, 2, 1, proj.isTwinBird ? '#7dd3fc' : '#fde047');
        if (proj.caffeinated) {
          pxRect(pxCtx, Math.round(pxi - ux * 5), Math.round(pyi - uy * 5) - 1, 2, 2, '#fef3c7');
          pxRect(pxCtx, Math.round(pxi - ux * 8), Math.round(pyi - uy * 8) - 2, 1, 1, '#d97706');
        }
        if (proj.isTwinBird) {
          pxRect(pxCtx, pxi - spHalf, pyi - 1, spSize, 2, '#7dd3fc');
          pxRect(pxCtx, pxi - 1, pyi - spHalf, 2, spSize, '#a3e635');
        }
        if (Math.floor(anim.time * 18 + pxi) % 2 === 0) {
          pxRect(pxCtx, Math.round(pxi - ux * 6), Math.round(pyi - uy * 6) - 1, 1, 1, '#fef9c3');
        }
        if (proj.mutated50) {
          // Rank 50+ Mutation: Radiant golden feather-beam & sparkle aura around the dropped payload
          var gTailX = Math.round(pxi - ux * 5);
          var gTailY = Math.round(pyi - uy * 5);
          pxRect(pxCtx, gTailX - 1, gTailY, 3, 2, '#f59e0b');
          pxRect(pxCtx, pxi - spHalf - 1, pyi, spSize + 2, 1, '#fde047');
          pxRect(pxCtx, pxi, pyi - spHalf - 1, 1, spSize + 2, '#fde047');
          if (Math.floor(anim.time * 22 + pxi) % 2 === 0) {
            pxRect(pxCtx, pxi - spHalf, pyi - spHalf, 1, 1, PAL.white);
            pxRect(pxCtx, pxi + spHalf, pyi + spHalf, 1, 1, '#fef08a');
          } else {
            pxRect(pxCtx, pxi + spHalf, pyi - spHalf, 1, 1, PAL.white);
            pxRect(pxCtx, pxi - spHalf, pyi + spHalf, 1, 1, '#fef08a');
          }
        }
        pxCtx.save();
        pxCtx.imageSmoothingEnabled = false;
        pxCtx.drawImage(sbProjEntry.img, spFrame * spw, 0, spw, sph, pxi - spHalf, pyi - spHalf, spSize, spSize);
        pxCtx.restore();
      } else if (proj.mutated50) {
        // Rank 50+ Mutation fallback: Glowing golden feather-beam bolt with tiny sparkle trail
        var gTipX = Math.round(px + ux * 3);
        var gTipY = Math.round(py + uy * 3);
        var gTailX2 = Math.round(px - ux * 3);
        var gTailY2 = Math.round(py - uy * 3);
        pxRect(pxCtx, gTailX2, gTailY2, 2, 1, '#f59e0b');
        pxRect(pxCtx, px - 1, py, 3, 1, '#fde047');
        pxRect(pxCtx, gTipX, gTipY, 2, 1, PAL.white);
        if (Math.floor(anim.time * 22 + px) % 2 === 0) {
          pxRect(pxCtx, gTailX2 - dirX, gTailY2 - 1, 1, 1, '#fef08a');
        }
      } else {
        // Procedural fallback: Thin directional 4px shaft oriented along vx/vy + bright tip + subtle tail pixel
        var aTipX = Math.round(px + ux * 2);
        var aTipY = Math.round(py + uy * 2);
        var aMidX = Math.round(px + ux * 0.5);
        var aMidY = Math.round(py + uy * 0.5);
        var aTailX = Math.round(px - ux * 1.5);
        var aTailY = Math.round(py - uy * 1.5);
        pxRect(pxCtx, aTailX, aTailY, 1, 1, PAL.woodMid);
        pxRect(pxCtx, aMidX, aMidY, 1, 1, proj.color || PAL.stoneHi);
        pxRect(pxCtx, px, py, 1, 1, proj.color || PAL.stoneHi);
        pxRect(pxCtx, aTipX, aTipY, 1, 1, PAL.white);
      }
    } else if (proj.style === 'bolt' || proj.style === 'spear') {
      var qmProjLvl = Math.min(4, Math.max(1, Math.floor(proj.towerLvl || 1)));
      var qmProjEntry = proj.style === 'bolt' ? getLoadedQuillMarksmanSpriteEntry('projectile') : null;
      if (proj.isMiniQuill && proj.style === 'bolt') {
        // Crowned Executioner: spinning radial mini-quill
        var mqf = Math.floor(anim.time * 24 + px) % 2;
        if (mqf === 0) {
          pxRect(pxCtx, px - 3, py - 1, 7, 3, PAL.ink);
          pxRect(pxCtx, px - 2, py, 4, 1, '#fde047');
          pxRect(pxCtx, px + 2, py, 1, 1, '#ef4444');
        } else {
          pxRect(pxCtx, px - 1, py - 3, 3, 7, PAL.ink);
          pxRect(pxCtx, px, py - 2, 1, 4, '#fde047');
          pxRect(pxCtx, px, py + 2, 1, 1, '#ef4444');
        }
      } else if (proj.isRailQuill && proj.style === 'bolt') {
        // Blinding golden rail-quill beam streak
        pxRect(pxCtx, Math.round(px - ux * 12), py - 1, 14, 3, PAL.ink);
        pxRect(pxCtx, Math.round(px - ux * 11), py, 13, 1, '#fef08a');
        pxRect(pxCtx, px - 2, py - 1, 5, 3, '#f5c94c');
        pxRect(pxCtx, px + 1, py, 2, 1, PAL.white);
      } else if (proj.mutated50 && proj.style === 'bolt') {
        // Rank 50+ Mutation: Spinning wooden park bench!
        var benchF = Math.floor(proj.spin || 0) % 2;
        if (benchF === 0) {
          pxRect(pxCtx, px - 5, py - 3, 10, 6, PAL.ink);
          pxRect(pxCtx, px - 4, py - 2, 8, 1, PAL.woodLit);
          pxRect(pxCtx, px - 4, py, 8, 2, PAL.woodMid);
          pxRect(pxCtx, px - 4, py + 2, 2, 2, PAL.ironDark);
          pxRect(pxCtx, px + 2, py + 2, 2, 2, PAL.ironDark);
        } else {
          pxRect(pxCtx, px - 3, py - 5, 6, 10, PAL.ink);
          pxRect(pxCtx, px - 2, py - 4, 1, 8, PAL.woodLit);
          pxRect(pxCtx, px, py - 4, 2, 8, PAL.woodMid);
          pxRect(pxCtx, px + 2, py - 4, 2, 2, PAL.ironDark);
          pxRect(pxCtx, px + 2, py + 2, 2, 2, PAL.ironDark);
        }
      } else if (qmProjEntry && qmProjEntry.img) {
        var qpCols = QUILL_MARKSMAN_SPRITE_META.projectileCols || 4;
        var qpRows = QUILL_MARKSMAN_SPRITE_META.projectileRows || 4;
        var qpRow = Math.max(0, Math.min(qpRows - 1, qmProjLvl - 1));
        var qpw = Math.max(1, Math.floor(qmProjEntry.img.naturalWidth / qpCols));
        var qph = Math.max(1, Math.floor(qmProjEntry.img.naturalHeight / qpRows));
        var qpElapsed = Math.max(0, 2.2 - (proj.life || 0));
        // Cycle flight frames 0..2 from row (lvl - 1) of quills_all_tiers.png (col 3 reserved for impact bursts)
        var qpFlightCount = QUILL_MARKSMAN_SPRITE_META.projectileFlightFrames || 3;
        var qpFrame = Math.floor(qpElapsed * 15) % qpFlightCount;
        var qb = (qmProjEntry.gridBounds && qmProjEntry.gridBounds[qpRow] && qmProjEntry.gridBounds[qpRow][qpFrame])
          || { x: 0, y: 0, w: qpw, h: qph };
        var qpTargetMax = 14;
        var qpScale = (qb.w <= qpTargetMax && qb.h <= qpTargetMax)
          ? 1
          : Math.min(qpTargetMax / Math.max(1, qb.w), qpTargetMax / Math.max(1, qb.h));
        var qpDw = Math.max(4, Math.round(qb.w * qpScale));
        var qpDh = Math.max(3, Math.round(qb.h * qpScale));
        var qpHalfW = Math.floor(qpDw * 0.5);
        var qpHalfH = Math.floor(qpDh * 0.5);
        var qpxi = Math.round(px);
        var qpyi = Math.round(py);
        // Progressive heat-color/trail brightening per pierce for Combo Kebabs (silver -> gold -> fiery orange-white)
        var pHeat = proj.perPierceBonus ? (proj.piercedCount || 0) : 0;
        var trailC1 = pHeat >= 2 ? '#f97316' : (pHeat >= 1 ? '#fde047' : '#5b9ef0');
        var trailC2 = pHeat >= 2 ? '#fef9c3' : (pHeat >= 1 ? PAL.white : '#fef3c7');
        pxRect(pxCtx, Math.round(qpxi - ux * 6), Math.round(qpyi - uy * 6), pHeat >= 2 ? 4 : 2, pHeat >= 2 ? 2 : 1, trailC1);
        pxRect(pxCtx, Math.round(qpxi - ux * 9), Math.round(qpyi - uy * 9), pHeat >= 1 ? 2 : 1, 1, trailC2);
        pxCtx.save();
        pxCtx.imageSmoothingEnabled = false;
        var qSrcX = qpFrame * qpw + qb.x;
        var qSrcY = qpRow * qph + qb.y;
        if (proj.vx < 0) {
          pxCtx.translate(qpxi, qpyi);
          pxCtx.scale(-1, 1);
          pxCtx.drawImage(qmProjEntry.img, qSrcX, qSrcY, qb.w, qb.h, -qpHalfW, -qpHalfH, qpDw, qpDh);
        } else {
          pxCtx.drawImage(qmProjEntry.img, qSrcX, qSrcY, qb.w, qb.h, qpxi - qpHalfW, qpyi - qpHalfH, qpDw, qpDh);
        }
        pxCtx.restore();
        // Barbed Bleed Quills: crimson-barbed tip accent
        if ((proj.bleedDps || 0) > 0) {
          pxRect(pxCtx, Math.round(qpxi + ux * 4), Math.round(qpyi + uy * 4) - 1, 3, 3, PAL.ink);
          pxRect(pxCtx, Math.round(qpxi + ux * 5), Math.round(qpyi + uy * 5), 2, 1, '#ef4444');
        }
        // Heavy Bolts: steel-banded jumbo collar
        if (proj.isHeavyBolt) {
          pxRect(pxCtx, qpxi - 1, qpyi - 2, 3, 5, PAL.ink);
          pxRect(pxCtx, qpxi, qpyi - 1, 1, 3, '#cbd5e1');
        }
      } else if (proj.style === 'bolt') {
        // Procedural fallback: Crisp directional cream/royal-blue/gold quill with 1px #14161f outline
        var qTipX = Math.round(px + ux * 3);
        var qTipY = Math.round(py + uy * 3);
        var qMidX = Math.round(px + ux * 1);
        var qMidY = Math.round(py + uy * 1);
        var qTailX = Math.round(px - ux * 2);
        var qTailY = Math.round(py - uy * 2);
        pxRect(pxCtx, qTailX - 1, qTailY - 1, 3, 3, PAL.ink);
        pxRect(pxCtx, px - 1, py - 1, 3, 3, PAL.ink);
        pxRect(pxCtx, qTipX - 1, qTipY - 1, 3, 3, PAL.ink);
        pxRect(pxCtx, qTailX, qTailY, 1, 1, '#5b9ef0');
        pxRect(pxCtx, Math.round(px - ux * 1), Math.round(py - uy * 1), 1, 1, '#fef3c7');
        pxRect(pxCtx, px, py, 1, 1, proj.color || '#fef3c7');
        pxRect(pxCtx, qMidX, qMidY, 1, 1, PAL.goldMid);
        pxRect(pxCtx, qTipX, qTipY, 1, 1, PAL.goldLit);
      } else {
        // Sleek steel/gold spear oriented along vx/vy
        var bLen = 3;
        var bTipX = Math.round(px + ux * bLen);
        var bTipY = Math.round(py + uy * bLen);
        var bMidX = Math.round(px + ux * 1);
        var bMidY = Math.round(py + uy * 1);
        var bTailX = Math.round(px - ux * 2);
        var bTailY = Math.round(py - uy * 2);
        pxRect(pxCtx, bTailX, bTailY, 1, 1, PAL.woodDark);
        pxRect(pxCtx, Math.round(px - ux * 1), Math.round(py - uy * 1), 1, 1, PAL.stoneMid);
        pxRect(pxCtx, px, py, 1, 1, proj.color || PAL.stoneHi);
        pxRect(pxCtx, bMidX, bMidY, 1, 1, PAL.stoneHi);
        pxRect(pxCtx, bTipX, bTipY, 1, 1, PAL.goldLit);
      }
    } else if (proj.style === 'frost' || proj.style === 'shard') {
      var ssProjLvl = Math.min(4, Math.max(1, Math.floor(proj.towerLvl || 1)));
      var ssProjEntry = proj.style === 'frost' ? getLoadedSealSentrySpriteEntry('projectile', ssProjLvl) : null;
      if (proj.rollingBoulder && proj.style === 'frost') {
        // Rolling Snowboulder: grows visually as it rolls along the road with trailing snow puffs!
        var growR = Math.min(6, 3 + Math.floor((proj.rollDist || 0) / 55));
        pxRect(pxCtx, px - growR - 1, py - growR - 1, growR * 2 + 2, growR * 2 + 2, PAL.ink);
        pxRect(pxCtx, px - growR, py - growR, growR * 2, growR * 2, '#e0f2fe');
        pxRect(pxCtx, px - growR + 1, py - growR, Math.max(2, growR), Math.max(2, growR - 1), PAL.white);
        var spOff = Math.floor(proj.spin || 0) % 2;
        pxRect(pxCtx, px + (spOff ? 1 : -2), py + (spOff ? -1 : 1), 2, 1, '#38bdf8');
        // Trailing snow puffs behind the rolling boulder
        pxRect(pxCtx, px - dirX * (growR + 3), py + growR - 2, 3, 2, '#e0f2fe');
        pxRect(pxCtx, px - dirX * (growR + 6), py + growR - 3 - spOff, 2, 2, '#bae6fd');
      } else if (proj.isIcicle && proj.style === 'frost') {
        // Sharp angled translucent cyan icicle
        pxCtx.save();
        pxCtx.globalAlpha = 0.92;
        pxRect(pxCtx, px - 2, py - 4, 5, 7, PAL.ink);
        pxRect(pxCtx, px - 1, py - 3, 3, 4, '#38bdf8');
        pxRect(pxCtx, px - 1, py - 3, 1, 3, PAL.white);
        pxRect(pxCtx, px, py + 1, 1, 2, '#e0f2fe');
        pxCtx.restore();
      } else if (proj.mutated50 && proj.style === 'frost') {
        // Rank 50+ Mutation: Tumbling miniature pixel refrigerator!
        var frF = Math.floor(proj.spin || 0) % 2;
        if (frF === 0) {
          pxRect(pxCtx, px - 3, py - 4, 6, 8, PAL.ink);
          pxRect(pxCtx, px - 2, py - 3, 4, 6, '#e0f2fe');
          pxRect(pxCtx, px - 2, py - 1, 4, 1, '#94a3b8');
          pxRect(pxCtx, px + 1, py - 2, 1, 1, '#38bdf8');
          pxRect(pxCtx, px + 1, py + 1, 1, 2, '#38bdf8');
        } else {
          pxRect(pxCtx, px - 4, py - 3, 8, 6, PAL.ink);
          pxRect(pxCtx, px - 3, py - 2, 6, 4, '#e0f2fe');
          pxRect(pxCtx, px - 1, py - 2, 1, 4, '#94a3b8');
          pxRect(pxCtx, px - 2, py + 1, 1, 1, '#38bdf8');
          pxRect(pxCtx, px + 1, py + 1, 2, 1, '#38bdf8');
        }
      } else if (ssProjEntry && ssProjEntry.img) {
        var fpw = Math.max(1, Math.floor(ssProjEntry.img.naturalWidth / SEAL_SENTRY_SPRITE_META.projectileFrames));
        var fph = Math.max(1, ssProjEntry.img.naturalHeight);
        var fpElapsed = Math.max(0, 2.2 - (proj.life || 0));
        // 4-frame snowball progression: 0=launch, 1=forming, 2=cruising w/ speed lines, 3=pre-impact burst
        var fpFrame = fpElapsed < 0.05 ? 0 : (fpElapsed < 0.12 ? 1 : (proj.life < 0.10 ? 3 : 2));
        var fpSize = 11;
        var fpHalf = Math.floor(fpSize * 0.5);
        var fpxi = Math.round(px);
        var fpyi = Math.round(py);
        pxCtx.save();
        pxCtx.imageSmoothingEnabled = false;
        if (proj.vx < 0) {
          pxCtx.translate(fpxi, fpyi);
          pxCtx.scale(-1, 1);
          pxCtx.drawImage(ssProjEntry.img, fpFrame * fpw, 0, fpw, fph, -fpHalf, -fpHalf, fpSize, fpSize);
        } else {
          pxCtx.drawImage(ssProjEntry.img, fpFrame * fpw, 0, fpw, fph, fpxi - fpHalf, fpyi - fpHalf, fpSize, fpSize);
        }
        pxCtx.restore();
        // Subtle icy sparkle puffs trailing behind
        if (Math.floor(anim.time * 18 + fpxi) % 2 === 0) {
          pxRect(pxCtx, Math.round(fpxi - ux * 5), Math.round(fpyi - uy * 5), 1, 1, '#e0f2fe');
          pxRect(pxCtx, Math.round(fpxi - ux * 7), Math.round(fpyi - uy * 7) + 1, 1, 1, '#7dd3fc');
        }
      } else {
        // Crisp angled cyan/ice-blue crystal shard with trailing sparkle
        var fTipX = Math.round(px + ux * 1.5);
        var fTipY = Math.round(py + uy * 1.5);
        var fTailX = Math.round(px - ux * 1.5);
        var fTailY = Math.round(py - uy * 1.5);
        pxRect(pxCtx, fTailX, fTailY, 1, 1, '#38bdf8');
        pxRect(pxCtx, px, py, 2, 1, '#7dd3fc');
        pxRect(pxCtx, px, py - 1, 1, 2, '#7dd3fc');
        pxRect(pxCtx, fTipX, fTipY, 1, 1, '#e0f2fe');
      }
    } else if (proj.style === 'acid') {
      var bbProjLvl = Math.min(4, Math.max(1, Math.floor(proj.towerLvl || 1)));
      var bbProjEntry = getLoadedBadgerBaristaSpriteEntry('projectile', bbProjLvl);
      if (proj.mutated50) {
        // Rank 50+ Mutation: Bright neon lime radioactive fizz cloud
        pxRect(pxCtx, px - 3, py - 2, 7, 5, '#4d7c0f');
        pxRect(pxCtx, px - 2, py - 3, 5, 6, '#84cc16');
        pxRect(pxCtx, px - 1, py - 2, 3, 3, '#bef264');
        if (Math.floor(anim.time * 18 + px) % 2 === 0) {
          pxRect(pxCtx, px - 3, py - 4, 1, 1, '#ecfccb');
          pxRect(pxCtx, px + 3, py - 3, 1, 1, '#a3e635');
        }
      } else if (bbProjEntry && bbProjEntry.img) {
        var bpw = Math.max(1, Math.floor(bbProjEntry.img.naturalWidth / BADGER_BARISTA_SPRITE_META.projectileFrames));
        var bph = Math.max(1, bbProjEntry.img.naturalHeight);
        var bpElapsed = Math.max(0, 2.0 - (proj.life || 0));
        // 4-frame coffee/brew progression: 0=launch, 1=rising, 2=cruising, 3=pre-impact splash
        var bpFrame = bpElapsed < 0.05 ? 0 : (bpElapsed < 0.12 ? 1 : (proj.life < 0.10 ? 3 : 2));
        var bpSize = 11;
        var bpHalf = Math.floor(bpSize * 0.5);
        var bpxi = Math.round(px);
        var bpyi = Math.round(py);
        pxCtx.save();
        pxCtx.imageSmoothingEnabled = false;
        if (proj.vx < 0) {
          pxCtx.translate(bpxi, bpyi);
          pxCtx.scale(-1, 1);
          pxCtx.drawImage(bbProjEntry.img, bpFrame * bpw, 0, bpw, bph, -bpHalf, -bpHalf, bpSize, bpSize);
        } else {
          pxCtx.drawImage(bbProjEntry.img, bpFrame * bpw, 0, bpw, bph, bpxi - bpHalf, bpyi - bpHalf, bpSize, bpSize);
        }
        pxCtx.restore();
        // Subtle bubbly lime/amber brew trail behind the flying cup
        if (Math.floor(anim.time * 18 + bpxi) % 2 === 0) {
          pxRect(pxCtx, Math.round(bpxi - ux * 5), Math.round(bpyi - uy * 5), 1, 1, '#86efac');
          pxRect(pxCtx, Math.round(bpxi - ux * 7), Math.round(bpyi - uy * 7) + 1, 1, 1, '#f59e0b');
        } else {
          pxRect(pxCtx, Math.round(bpxi - ux * 6), Math.round(bpyi - uy * 6) - 1, 1, 1, '#fef3c7');
        }
      } else {
        // Distinct bubbling lime/green alchemist droplet fallback
        pxRect(pxCtx, px - 1, py - 1, 3, 3, PAL.ink);
        pxRect(pxCtx, px, py, 2, 2, '#4ade80');
        pxRect(pxCtx, px - dirX, py - 1, 1, 1, '#bbf7d0');
      }
    } else if (proj.style === 'tar') {
      // Animated 4-frame Caustic Toad saliva glob (with Solid Gold Moat aura & Rank 50+ volcano-gold/lime sparks)
      var ctProjLvl = Math.min(4, Math.max(1, Math.floor(proj.towerLvl || 1)));
      var ctProjEntry = getLoadedCausticToadSpriteEntry('projectile', ctProjLvl);
      var cpxi = Math.round(px);
      var cpyi = Math.round(py);
      if (ctProjEntry && ctProjEntry.img) {
        var cpw = Math.max(1, Math.floor(ctProjEntry.img.naturalWidth / CAUSTIC_TOAD_SPRITE_META.projectileFrames));
        var cph = Math.max(1, ctProjEntry.img.naturalHeight);
        var cpElapsed = Math.max(0, 2.5 - (proj.life || 0));
        var cpFrame = Math.floor(cpElapsed * 7) % CAUSTIC_TOAD_SPRITE_META.projectileFrames;
        var cpSize = proj.mutated50 ? 14 : 12;
        var cpHalf = Math.floor(cpSize * 0.5);
        // Subtle neon-lime/amber drip trail
        var dtX = Math.round(cpxi - ux * 4);
        var dtY = Math.round(cpyi - uy * 4);
        pxRect(pxCtx, dtX, dtY, 2, 1, goldMoat ? '#f5c94c' : '#84cc16');
        if (Math.floor(anim.time * 16 + cpxi) % 2 === 0) {
          pxRect(pxCtx, Math.round(cpxi - ux * 6), Math.round(cpyi - uy * 6) + 1, 1, 1, goldMoat ? '#fef08a' : PAL.amber);
        }
        if (goldMoat) {
          // Solid Gold Moat gleaming #f5c94c sparkle aura
          pxRect(pxCtx, cpxi - cpHalf, cpyi - 1, 1, 2, '#f5c94c');
          pxRect(pxCtx, cpxi + cpHalf, cpyi - 1, 1, 2, '#f5c94c');
          if (Math.floor(anim.time * 18 + cpxi) % 2 === 0) {
            pxRect(pxCtx, cpxi - cpHalf + 1, cpyi - cpHalf, 1, 1, '#fef08a');
            pxRect(pxCtx, cpxi + cpHalf - 1, cpyi + cpHalf, 1, 1, '#f5c94c');
          } else {
            pxRect(pxCtx, cpxi + cpHalf - 1, cpyi - cpHalf, 1, 1, '#fef08a');
            pxRect(pxCtx, cpxi - cpHalf + 1, cpyi + cpHalf, 1, 1, '#f5c94c');
          }
        }
        if (proj.mutated50) {
          // Rank 50+ Mutation: Extra bubbling volcano-gold/lime spark trail
          var vTailX = Math.round(cpxi - ux * 5);
          var vTailY = Math.round(cpyi - uy * 5);
          pxRect(pxCtx, vTailX - 1, vTailY, 3, 2, '#f59e0b');
          pxRect(pxCtx, vTailX, vTailY - 1, 2, 1, '#bef264');
          if (Math.floor(anim.time * 22 + cpxi) % 2 === 0) {
            pxRect(pxCtx, cpxi - cpHalf - 1, cpyi - cpHalf, 1, 1, '#fde047');
            pxRect(pxCtx, cpxi + cpHalf, cpyi - cpHalf + 1, 1, 1, '#a3e635');
          } else {
            pxRect(pxCtx, cpxi + cpHalf, cpyi - cpHalf, 1, 1, '#fde047');
            pxRect(pxCtx, cpxi - cpHalf - 1, cpyi + cpHalf - 1, 1, 1, '#f97316');
          }
        }
        pxCtx.save();
        pxCtx.imageSmoothingEnabled = false;
        pxCtx.drawImage(ctProjEntry.img, cpFrame * cpw, 0, cpw, cph, cpxi - cpHalf, cpyi - cpHalf, cpSize, cpSize);
        pxCtx.restore();
      } else {
        // Procedural fallback: bubbling caustic glob (volcano-gold lava at R50+ or molten gold with Solid Gold Moat)
        pxRect(pxCtx, cpxi - 1, cpyi - 1, 3, 3, PAL.ink);
        pxRect(pxCtx, cpxi, cpyi, 2, 2, proj.mutated50 ? (goldMoat ? '#fef08a' : '#f97316') : (goldMoat ? PAL.goldMid : '#65a30d'));
        pxRect(pxCtx, cpxi - dirX, cpyi - 1, 1, 1, proj.mutated50 ? '#fde047' : (goldMoat ? PAL.goldLit : '#bef264'));
      }
    } else if (proj.style === 'pebble' || proj.style === 'stone') {
      if (proj.isDiamond) {
        // Treasury: Diamond Pebbles — sharp spinning 5x5 faceted pixel diamond
        var dSpin = Math.floor((proj.spin || anim.time * 12)) % 2;
        pxRect(pxCtx, px, py - 3, 1, 7, PAL.ink);
        pxRect(pxCtx, px - 3, py, 7, 1, PAL.ink);
        pxRect(pxCtx, px - 2, py - 1, 5, 3, PAL.ink);
        pxRect(pxCtx, px - 1, py - 2, 3, 5, PAL.ink);
        pxRect(pxCtx, px, py - 2, 1, 5, '#5eead4');
        pxRect(pxCtx, px - 2, py, 5, 1, '#a5f3fc');
        pxRect(pxCtx, px - 1, py - 1, 3, 3, dSpin === 0 ? '#a5f3fc' : '#5eead4');
        pxRect(pxCtx, px - 1, py - 1, 1, 1, '#ffffff');
        pxRect(pxCtx, px + 1, py + 1, 1, 1, '#f5c94c');
      } else {
        // Stepped stone/pebble chunk
        pxRect(pxCtx, px - 1, py - 1, 2, 2, PAL.stoneMid);
        pxRect(pxCtx, px - 1, py - 1, 1, 1, proj.color || PAL.stoneHi);
      }
    } else if (proj.style === 'arcane') {
      pxRect(pxCtx, px - 1, py - 1, 3, 3, PAL.purple);
      pxRect(pxCtx, px, py, 1, 1, PAL.white);
    } else {
      // Cannon / fallback projectile
      pxRect(pxCtx, px - 1, py - 1, 3, 3, PAL.ink);
      pxRect(pxCtx, px, py, 2, 2, proj.color || PAL.ironMid);
      pxRect(pxCtx, px, py - 1, 1, 1, PAL.goldLit);
    }

    // Treasury: Diamond Pebbles — crisp faceted crystalline rim glints & orbiting 4-point cross-twinkle
    // on EVERY King projectile (including all 11 sprite-rendered Arsenal weapons!).
    if (proj.isDiamond && proj.style !== 'pebble' && proj.style !== 'stone') {
      var dgPh = Math.floor(anim.time * 16 + (proj.spin || 0) * 2) % 4;
      var dgRad = drewKingWeaponProj ? 6 : 4;
      var g1x = px + (dgPh === 0 ? dgRad : (dgPh === 1 ? 0 : (dgPh === 2 ? -dgRad : -Math.round(dgRad * 0.6))));
      var g1y = py + (dgPh === 0 ? -Math.round(dgRad * 0.5) : (dgPh === 1 ? -dgRad : (dgPh === 2 ? Math.round(dgRad * 0.5) : dgRad)));
      var g2x = px - (g1x - px);
      var g2y = py - (g1y - py);
      drawCrossStar(pxCtx, g1x, g1y, 3, '#ffffff', '#a5f3fc', '#5eead4', 0.94);
      pxRect(pxCtx, g2x, g2y, 1, 1, dgPh % 2 === 0 ? '#5eead4' : '#f5c94c');
      pxRect(pxCtx, Math.round(px - ux * 3), Math.round(py - uy * 3), 1, 1, '#ffffff');
    }
  });

  // Enemy ranged projectiles (acorns, bread slices, sunflower seeds, HOA fines, divine acorns)
  enemyProjectiles.forEach(function (ep) {
    var ax = wxToPx(ep.x);
    var ay = wyToPx(ep.y);
    var af = Math.floor(ep.spin || 0) % 4;
    if (ep.style === 'bread') {
      pxRect(pxCtx, ax - 3, ay - 2, 6, 5, PAL.ink);
      pxRect(pxCtx, ax - 2, ay - 1, 4, 3, '#d99b52');
      pxRect(pxCtx, ax - 1, ay, 2, 1, '#fef3c7');
    } else if (ep.style === 'seed') {
      pxRect(pxCtx, ax - 2, ay - 1, 4, 3, PAL.ink);
      pxRect(pxCtx, ax - 1, ay, 2, 1, '#e2e8f0');
    } else if (ep.style === 'fine') {
      pxRect(pxCtx, ax - 3, ay - 3, 7, 6, PAL.ink);
      pxRect(pxCtx, ax - 2, ay - 2, 5, 4, '#fef2f2');
      pxRect(pxCtx, ax - 2, ay - 2, 5, 1, '#ef4444');
      pxRect(pxCtx, ax - 1, ay, 3, 1, '#dc2626');
    } else if (ep.style === 'hex-acorn') {
      pxRect(pxCtx, ax - 3, ay - 3, 6, 6, PAL.ink);
      pxRect(pxCtx, ax - 2, ay - 2, 4, 2, '#7e22ce');
      pxRect(pxCtx, ax - 2, ay, 4, 2, '#c084fc');
      pxRect(pxCtx, ax - 1, ay - 1, 2, 2, af % 2 === 0 ? '#fde047' : '#e879f9');
    } else if (ep.style === 'ember') {
      pxRect(pxCtx, ax - 4, ay - 3, 8, 7, PAL.ink);
      pxRect(pxCtx, ax - 3, ay - 2, 6, 5, '#f97316');
      pxRect(pxCtx, ax - 2, ay - 1, 4, 3, '#fde047');
      pxRect(pxCtx, ax - 1, ay, 2, 1, af % 2 === 0 ? PAL.white : '#ef4444');
    } else if (ep.style === 'divine-acorn') {
      pxRect(pxCtx, ax - 4, ay - 4, 8, 8, PAL.ink);
      pxRect(pxCtx, ax - 3, ay - 3, 6, 6, '#f5c94c');
      pxRect(pxCtx, ax - 2, ay - 2, 4, 4, '#fef08a');
      pxRect(pxCtx, ax - 1, ay - 1, 2, 2, af % 2 === 0 ? PAL.white : '#f59e0b');
    } else {
      pxRect(pxCtx, ax - 3, ay - 3, 6, 6, PAL.ink);
      if (af === 0) {
        pxRect(pxCtx, ax - 2, ay - 2, 4, 2, '#6b4226');
        pxRect(pxCtx, ax - 1, ay - 3, 2, 1, '#4a2c18');
        pxRect(pxCtx, ax - 2, ay, 4, 2, '#c9975b');
        pxRect(pxCtx, ax - 1, ay, 2, 1, '#ebd1a7');
      } else if (af === 1) {
        pxRect(pxCtx, ax, ay - 2, 2, 4, '#6b4226');
        pxRect(pxCtx, ax + 2, ay - 1, 1, 2, '#4a2c18');
        pxRect(pxCtx, ax - 2, ay - 2, 2, 4, '#c9975b');
        pxRect(pxCtx, ax - 2, ay - 1, 1, 2, '#ebd1a7');
      } else if (af === 2) {
        pxRect(pxCtx, ax - 2, ay, 4, 2, '#6b4226');
        pxRect(pxCtx, ax - 1, ay + 2, 2, 1, '#4a2c18');
        pxRect(pxCtx, ax - 2, ay - 2, 4, 2, '#c9975b');
        pxRect(pxCtx, ax - 1, ay - 2, 2, 1, '#ebd1a7');
      } else {
        pxRect(pxCtx, ax - 2, ay - 2, 2, 4, '#6b4226');
        pxRect(pxCtx, ax - 3, ay - 1, 1, 2, '#4a2c18');
        pxRect(pxCtx, ax, ay - 2, 2, 4, '#c9975b');
        pxRect(pxCtx, ax, ay - 1, 1, 2, '#ebd1a7');
      }
    }
  });

  // Pixel spark/splinter/smoke/firework particles drawn unclipped on main canvas after enemies

  // Plunger Crossbow T3B (Backflow Geyser): crisp pixel water column erupting from the road
  if (combat.waterGeysers && combat.waterGeysers.length > 0) {
    for (var wgi = 0; wgi < combat.waterGeysers.length; wgi++) {
      var wg = combat.waterGeysers[wgi];
      var wgx = Math.round(wxToPx(wg.x));
      var wgFrac = clamp(wg.life / Math.max(0.05, wg.maxLife), 0, 1, 0);
      var wgH = Math.max(6, Math.round(36 * Math.sin(wgFrac * Math.PI)));
      pxCtx.save();
      pxCtx.globalAlpha = Math.min(0.95, wgFrac * 1.6);
      pxRect(pxCtx, wgx - 5, BUF_GY - wgH, 10, wgH + 1, PAL.ink);
      pxRect(pxCtx, wgx - 4, BUF_GY - wgH + 1, 8, wgH, '#0284c7');
      pxRect(pxCtx, wgx - 2, BUF_GY - wgH + 1, 4, wgH, '#38bdf8');
      pxRect(pxCtx, wgx - 6, BUF_GY - wgH - 2, 12, 3, '#e0f2fe');
      pxCtx.restore();
    }
  }

  // Rubber Duck T3B (Bath-Time Armada): floating giant pastel soap bubbles
  if (combat.soapBubbles && combat.soapBubbles.length > 0) {
    for (var sbi = 0; sbi < combat.soapBubbles.length; sbi++) {
      var sb = combat.soapBubbles[sbi];
      var sbx = Math.round(wxToPx(sb.x));
      var sby = Math.round(wyToPx(sb.y));
      pxCtx.save();
      pxCtx.globalAlpha = 0.85;
      pxRect(pxCtx, sbx - 5, sby - 5, 10, 10, PAL.ink);
      pxRect(pxCtx, sbx - 4, sby - 4, 8, 8, sb.color || '#bae6fd');
      pxRect(pxCtx, sbx - 3, sby - 3, 6, 6, '#e0f2fe');
      pxRect(pxCtx, sbx - 3, sby - 3, 2, 2, PAL.white);
      pxCtx.restore();
    }
  }

  // Royal Rake T3B (Runaway Lawn-Rake) is drawn unclipped on main ctx after pxCanvas blit.

  // Yeet-a-Goose T3B (Category-5 Goosenado): spinning white feather funnel mid-lane
  if (combat.gooseNados && combat.gooseNados.length > 0) {
    for (var gni = 0; gni < combat.gooseNados.length; gni++) {
      var gn = combat.gooseNados[gni];
      var gnx = Math.round(wxToPx(gn.x));
      var gnPh = Math.floor(anim.time * 20) % 2;
      pxCtx.save();
      pxCtx.globalAlpha = 0.94;
      pxRect(pxCtx, gnx - 11, BUF_GY - 30, 22, 6, PAL.ink);
      pxRect(pxCtx, gnx - 10, BUF_GY - 29, 20, 4, gnPh ? PAL.white : '#e2e8f0');
      pxRect(pxCtx, gnx - 8, BUF_GY - 24, 16, 6, PAL.ink);
      pxRect(pxCtx, gnx - 7, BUF_GY - 23, 14, 4, gnPh ? '#e2e8f0' : PAL.white);
      pxRect(pxCtx, gnx - 6, BUF_GY - 18, 12, 6, PAL.ink);
      pxRect(pxCtx, gnx - 5, BUF_GY - 17, 10, 4, PAL.white);
      pxRect(pxCtx, gnx - 4, BUF_GY - 12, 8, 12, PAL.ink);
      pxRect(pxCtx, gnx - 3, BUF_GY - 11, 6, 10, '#cbd5e1');
      // Angry goose beaks peeking out of the swirl
      pxRect(pxCtx, gnx + (gnPh ? 7 : -10), BUF_GY - 27, 3, 2, PAL.flame);
      pxRect(pxCtx, gnx + (gnPh ? -8 : 5), BUF_GY - 16, 3, 2, PAL.flame);
      pxCtx.restore();
    }
  }

  // Orbital Toast T1C (Refracted Butter Prism): horizontal golden laser chains
  if (combat.prismBeams && combat.prismBeams.length > 0) {
    for (var pbi3 = 0; pbi3 < combat.prismBeams.length; pbi3++) {
      var pb = combat.prismBeams[pbi3];
      var pbRatio = clamp(pb.life / Math.max(0.01, pb.maxLife), 0, 1, 0);
      var px1 = Math.round(wxToPx(pb.x1));
      var py1 = Math.round(wyToPx(pb.y1));
      var px2 = Math.round(wxToPx(pb.x2));
      var py2 = Math.round(wyToPx(pb.y2));
      var pSteps = Math.max(4, Math.min(28, Math.ceil(Math.hypot(px2 - px1, py2 - py1) / 3)));
      pxCtx.save();
      pxCtx.globalAlpha = Math.min(1, pbRatio * 1.4);
      for (var ps = 0; ps <= pSteps; ps++) {
        var pt = ps / pSteps;
        var bx3 = Math.round(px1 + (px2 - px1) * pt);
        var by3 = Math.round(py1 + (py2 - py1) * pt);
        pxRect(pxCtx, bx3 - 1, by3 - 1, 3, 3, '#f59e0b');
        pxRect(pxCtx, bx3, by3, 1, 1, '#fef9c3');
      }
      pxCtx.restore();
    }
  }

  // Orbital Toast T3B (Sourdough Supernova): charging orbital toaster pod
  if (combat.toasterPods && combat.toasterPods.length > 0) {
    for (var tpi3 = 0; tpi3 < combat.toasterPods.length; tpi3++) {
      var pod = combat.toasterPods[tpi3];
      var podX = Math.round(wxToPx(pod.x));
      var podRatio = 1 - clamp(pod.charge / Math.max(0.01, pod.maxCharge), 0, 1, 0);
      var podPulse = Math.floor(anim.time * 24) % 2;
      pxCtx.save();
      // Charging glow ring
      pxRect(pxCtx, podX - 9, BUF_GY - 2, 18, 3, podPulse ? '#fde047' : '#f97316');
      // Chrome toaster pod body
      pxRect(pxCtx, podX - 7, BUF_GY - 13, 14, 12, PAL.ink);
      pxRect(pxCtx, podX - 6, BUF_GY - 12, 12, 10, '#cbd5e1');
      pxRect(pxCtx, podX - 5, BUF_GY - 11, 10, 3, '#f8fafc');
      // Glowing toast slots + charge bar
      pxRect(pxCtx, podX - 4, BUF_GY - 15, 8, 3, PAL.ink);
      pxRect(pxCtx, podX - 3, BUF_GY - 14, 6, 2, podPulse ? '#fef9c3' : '#fde047');
      var chW = Math.max(2, Math.round(10 * podRatio));
      pxRect(pxCtx, podX - 5, BUF_GY - 5, chW, 2, '#f97316');
      pxCtx.restore();
    }
  }

  // Shopping Cart of Destiny T3B (Black Friday Stampede): glowing pixel store doorway
  if (combat.storeDoors && combat.storeDoors.length > 0) {
    for (var sdi2 = 0; sdi2 < combat.storeDoors.length; sdi2++) {
      var sd = combat.storeDoors[sdi2];
      var sdx = Math.round(wxToPx(sd.x));
      var sdRatio = clamp(sd.life / Math.max(0.01, sd.maxLife), 0, 1, 0);
      pxCtx.save();
      pxCtx.globalAlpha = Math.min(1, sdRatio * 1.4);
      pxRect(pxCtx, sdx - 7, BUF_GY - 26, 14, 26, PAL.ink);
      pxRect(pxCtx, sdx - 6, BUF_GY - 25, 12, 24, '#fef08a');
      pxRect(pxCtx, sdx - 4, BUF_GY - 21, 8, 20, '#38bdf8');
      pxRect(pxCtx, sdx - 6, BUF_GY - 28, 12, 4, PAL.ink);
      pxRect(pxCtx, sdx - 5, BUF_GY - 27, 10, 2, '#ef4444');
      pxCtx.restore();
    }
  }

  // Toadstool T1 (Overripe Puffballs): sparse rising pixel spore motes (ground mist draws beneath enemies)
  drawSporeCloudMotes(pxCtx);

  // Caustic Toad T1 (Sticky Tongue Lash): elastic pink pixel tongue snap
  if (combat.tongueLashes && combat.tongueLashes.length > 0) {
    for (var tli = 0; tli < combat.tongueLashes.length; tli++) {
      var tl = combat.tongueLashes[tli];
      var tx1 = wxToPx(tl.x1);
      var ty1 = wyToPx(tl.y1);
      var tx2 = wxToPx(tl.x2);
      var ty2 = wyToPx(tl.y2);
      var steps = Math.max(4, Math.min(28, Math.round(Math.hypot(tx2 - tx1, ty2 - ty1) / 2)));
      for (var ts = 0; ts <= steps; ts++) {
        var u = ts / steps;
        var lx = Math.round(tx1 + (tx2 - tx1) * u);
        var ly = Math.round(ty1 + (ty2 - ty1) * u);
        pxRect(pxCtx, lx, ly - 1, 2, 3, PAL.ink);
        pxRect(pxCtx, lx, ly, 2, 1, ts === steps ? '#fbcfe8' : '#f472b6');
      }
      pxRect(pxCtx, tx2 - 1, ty2 - 1, 3, 3, '#f472b6');
    }
  }

  // Songbird T3 (Dawn Chorus Conductor): golden musical wave sweeping down the lane
  if (combat.chorusWaves && combat.chorusWaves.length > 0) {
    for (var cwi = 0; cwi < combat.chorusWaves.length; cwi++) {
      var chWave = combat.chorusWaves[cwi];
      var cwx = wxToPx(chWave.x);
      var cwy = wyToPx(chWave.y);
      var noteBob = Math.round(Math.sin(anim.time * 18 + cwi) * 3);
      pxCtx.save();
      pxCtx.globalAlpha = 0.88;
      pxRect(pxCtx, cwx - 2, BUF_GY - 42, 4, 42, '#f59e0b');
      pxRect(pxCtx, cwx - 1, BUF_GY - 44, 2, 44, '#fde047');
      pxRect(pxCtx, cwx - 4, BUF_GY - 34, 2, 28, '#fef08a');
      // Pixel music note riding the wave crest
      pxRect(pxCtx, cwx + 2, cwy - 4 + noteBob, 3, 3, PAL.ink);
      pxRect(pxCtx, cwx + 3, cwy - 3 + noteBob, 1, 1, '#fef08a');
      pxRect(pxCtx, cwx + 4, cwy - 8 + noteBob, 1, 5, '#fde047');
      pxRect(pxCtx, cwx + 5, cwy - 8 + noteBob, 2, 2, '#fde047');
      pxCtx.restore();
    }
  }

  // Honk Megaphone T1C (Passive-Aggressive PSA): focused megaphone beam
  if (combat.psaBeams && combat.psaBeams.length > 0) {
    for (var pbi = 0; pbi < combat.psaBeams.length; pbi++) {
      var pb = combat.psaBeams[pbi];
      var pbAlpha = clamp(pb.life / Math.max(0.01, pb.maxLife), 0, 1, 0.7);
      var px1 = wxToPx(pb.x1), py1 = wyToPx(pb.y1);
      var px2 = wxToPx(pb.x2), py2 = wyToPx(pb.y2);
      pxCtx.save();
      pxCtx.globalAlpha = pbAlpha * 0.85;
      var stepsPb = Math.max(4, Math.min(28, Math.round(Math.hypot(px2 - px1, py2 - py1) / 3)));
      for (var pbs = 0; pbs <= stepsPb; pbs++) {
        var tPb = pbs / stepsPb;
        var bx = Math.round(px1 + (px2 - px1) * tPb);
        var by = Math.round(py1 + (py2 - py1) * tPb);
        pxRect(pxCtx, bx, by - 1, 2, 2, pbs % 2 === 0 ? '#fde047' : '#ef4444');
      }
      pxCtx.restore();
    }
  }

  // Honk Megaphone T2C (Parapet Pep-Talk): expanding acoustic rings over courtyard
  if (combat.rallyRings && combat.rallyRings.length > 0) {
    for (var rri = 0; rri < combat.rallyRings.length; rri++) {
      var rr = combat.rallyRings[rri];
      var rrAlpha = clamp(rr.life / Math.max(0.01, rr.maxLife), 0, 1, 0.6);
      var rrx = wxToPx(rr.x);
      var rry = wyToPx(rr.y);
      var rrRad = Math.max(4, Math.round(rr.radius * WORLD_TO_PX));
      pxCtx.save();
      pxCtx.globalAlpha = rrAlpha * 0.8;
      pxRect(pxCtx, rrx + rrRad, rry - Math.round(rrRad * 0.45), 2, Math.max(4, Math.round(rrRad * 0.9)), '#fde047');
      pxRect(pxCtx, rrx + Math.round(rrRad * 0.7), rry - Math.round(rrRad * 0.35), 1, Math.max(4, Math.round(rrRad * 0.7)), '#fef08a');
      pxCtx.restore();
    }
  }

  // Honk Megaphone T3B (Glass-Shattering High C): piercing cyan-violet pitch wave
  if (combat.highCWaves && combat.highCWaves.length > 0) {
    for (var hci = 0; hci < combat.highCWaves.length; hci++) {
      var hc = combat.highCWaves[hci];
      var hcx = wxToPx(hc.x);
      pxCtx.save();
      pxCtx.globalAlpha = 0.9;
      pxRect(pxCtx, hcx - 2, BUF_GY - 46, 4, 46, '#38bdf8');
      pxRect(pxCtx, hcx - 1, BUF_GY - 48, 2, 48, '#e0f2fe');
      pxRect(pxCtx, hcx - 4, BUF_GY - 38, 2, 32, '#c084fc');
      pxCtx.restore();
    }
  }

  // Chaos Bell T3B (Grand Belfry Resonance): expanding golden shockwave pulses
  if (combat.belfryPulses && combat.belfryPulses.length > 0) {
    for (var bpi3 = 0; bpi3 < combat.belfryPulses.length; bpi3++) {
      var bp = combat.belfryPulses[bpi3];
      if (bp.delay > 0) continue;
      var bpx = wxToPx(bp.x);
      pxCtx.save();
      pxCtx.globalAlpha = 0.88;
      pxRect(pxCtx, bpx - 2, BUF_GY - 36, 4, 36, '#f59e0b');
      pxRect(pxCtx, bpx - 1, BUF_GY - 40, 2, 40, '#fef08a');
      pxRect(pxCtx, bpx - 5, BUF_GY - 26, 2, 24, '#fde047');
      pxCtx.restore();
    }
  }

  // Secret P4 Weapon: Thick vertical glowing golden Orbital Toast Satellite beams
  if (prestigeFx.toastBeams.length > 0) {
    for (var tbi = 0; tbi < prestigeFx.toastBeams.length; tbi++) {
      var tb = prestigeFx.toastBeams[tbi];
      var tbRatio = clamp(tb.life / Math.max(0.01, tb.maxLife), 0, 1, 0);
      var tbx = wxToPx(tb.x);
      var tbBase = tb.isEcho ? 6 : (tb.narrow ? 8 : 11);
      var tbHalf = Math.max(4, Math.round(tbBase * (0.45 + 0.55 * tbRatio)));
      pxCtx.save();
      pxCtx.globalAlpha = Math.min(1, tbRatio * 1.35);
      pxRect(pxCtx, tbx - tbHalf, 0, tbHalf * 2, BUF_GY + 2, '#f59e0b');
      pxRect(pxCtx, tbx - Math.max(2, tbHalf - 3), 0, Math.max(4, (tbHalf - 3) * 2), BUF_GY + 2, '#fde047');
      if (tbRatio > 0.35) {
        pxRect(pxCtx, tbx - Math.max(1, Math.floor(tbHalf * 0.35)), 0, Math.max(2, Math.floor(tbHalf * 0.7)), BUF_GY + 1, '#fef9c3');
      }
      // Ground scorch flare ring
      pxRect(pxCtx, tbx - tbHalf - 4, BUF_GY - 2, (tbHalf + 4) * 2, 4, '#fbbf24');
      // Animated Orbital Toast sprite from Row 9 of projectile_all_tiers.png
      var otFrame = tbRatio > 0.66 ? 0 : (tbRatio > 0.33 ? 1 : 2);
      drawWeaponProjectileFrame(pxCtx, 'orbital-toast', otFrame, tbx, BUF_GY - 18, tb.isEcho ? 14 : 18, false);
      pxCtx.restore();
    }
  }

  // Orbital Toast T3 (Orbital Brunch Strike): sweeping golden toaster laser across the road
  if (prestigeFx.brunchLasers.length > 0) {
    for (var bli = 0; bli < prestigeFx.brunchLasers.length; bli++) {
      var bls = prestigeFx.brunchLasers[bli];
      var blx = wxToPx(bls.x);
      var pulse = Math.floor(anim.time * 24) % 2;
      pxCtx.save();
      pxCtx.globalAlpha = 0.94;
      pxRect(pxCtx, blx - 7 - pulse, 0, 14 + pulse * 2, BUF_GY + 2, '#f97316');
      pxRect(pxCtx, blx - 4, 0, 8, BUF_GY + 2, '#fde047');
      pxRect(pxCtx, blx - 1, 0, 2, BUF_GY + 1, '#fef9c3');
      pxRect(pxCtx, blx - 11, BUF_GY - 3, 22, 5, '#fbbf24');
      pxRect(pxCtx, blx - 6, BUF_GY - 2, 12, 3, PAL.white);
      pxCtx.restore();
    }
  }

  // Royal Rake T1B (Leaf-Blower Cyclone) is drawn unclipped on main ctx after pxCanvas blit.

  // P8+: Twin cyan/gold laser eye beams spanning straight across the lane
  if (prestigeFx.laserBeams.length > 0) {
    var kLaserAnchor = getKingAnchorBuf();
    var lStartX = kLaserAnchor.x + 3;
    var lEyeY = kLaserAnchor.y - 22;
    for (var li = 0; li < prestigeFx.laserBeams.length; li++) {
      var lb = prestigeFx.laserBeams[li];
      var ratio = clamp(lb.life / Math.max(0.01, lb.maxLife), 0, 1, 0);
      pxCtx.save();
      pxCtx.globalAlpha = Math.min(1, ratio * 1.4);
      // Twin eye beams (upper & lower 1px parallel beams) spanning full visible width
      var beamW = pxBufW - lStartX;
      pxRect(pxCtx, lStartX, lEyeY - 1, beamW, 5, lb.isSuperCrit ? '#f59e0b' : '#0284c7');
      pxRect(pxCtx, lStartX, lEyeY, beamW, 1, '#38bdf8');
      pxRect(pxCtx, lStartX, lEyeY + 2, beamW, 1, '#fde047');
      if (ratio > 0.45) {
        pxRect(pxCtx, lStartX, lEyeY + 1, beamW, 1, '#e0f2fe');
      }
      // Bright eye flare
      pxRect(pxCtx, lStartX - 1, lEyeY - 1, 3, 5, '#fef08a');
      pxCtx.restore();
    }
  }

  // Chaos Bell T3 (Midnight Carillon): falling giant phantom golden bells
  if (combat.fallingBells && combat.fallingBells.length > 0) {
    for (var fbi = 0; fbi < combat.fallingBells.length; fbi++) {
      var fb = combat.fallingBells[fbi];
      var fbx = wxToPx(fb.x);
      var fby = wyToPx(fb.y);
      pxCtx.save();
      pxCtx.globalAlpha = 0.9;
      // Top handle + crown
      pxRect(pxCtx, fbx - 3, fby - 12, 6, 3, PAL.ink);
      pxRect(pxCtx, fbx - 2, fby - 11, 4, 2, PAL.goldLit);
      // Bell dome
      pxRect(pxCtx, fbx - 6, fby - 9, 12, 6, PAL.ink);
      pxRect(pxCtx, fbx - 5, fby - 8, 10, 4, PAL.goldMid);
      pxRect(pxCtx, fbx - 4, fby - 8, 3, 4, PAL.goldLit);
      // Flared rim + clapper
      pxRect(pxCtx, fbx - 8, fby - 3, 16, 4, PAL.ink);
      pxRect(pxCtx, fbx - 7, fby - 2, 14, 2, PAL.goldLit);
      pxRect(pxCtx, fbx - 2, fby + 1, 4, 3, PAL.ink);
      pxRect(pxCtx, fbx - 1, fby + 1, 2, 2, '#fef08a');
      pxCtx.restore();
    }
  }

  // P9+: Parachuting yellow rubber ducks drifting down from the sky
  if (prestigeFx.parachuteDucks.length > 0) {
    for (var pdi = 0; pdi < prestigeFx.parachuteDucks.length; pdi++) {
      var pd = prestigeFx.parachuteDucks[pdi];
      var pdx = wxToPx(pd.x);
      var pdy = wyToPx(pd.y);
      // Red & white pixel parachute canopy
      pxRect(pxCtx, pdx - 5, pdy - 11, 10, 4, PAL.ink);
      pxRect(pxCtx, pdx - 4, pdy - 10, 2, 2, '#ef4444');
      pxRect(pxCtx, pdx - 2, pdy - 10, 4, 2, '#f8fafc');
      pxRect(pxCtx, pdx + 2, pdy - 10, 2, 2, '#ef4444');
      // Parachute strings
      pxRect(pxCtx, pdx - 3, pdy - 7, 1, 4, '#cbd5e1');
      pxRect(pxCtx, pdx + 2, pdy - 7, 1, 4, '#cbd5e1');
      // Yellow rubber duck with #14161f outline
      pxRect(pxCtx, pdx - 3, pdy - 3, 6, 5, PAL.ink);
      pxRect(pxCtx, pdx - 2, pdy - 2, 4, 3, '#fde047');
      pxRect(pxCtx, pdx + 2, pdy - 1, 2, 2, '#f97316');
      pxRect(pxCtx, pdx + 1, pdy - 2, 1, 1, PAL.ink);
    }
  }

  // 2) Seamless full-viewport twilight sky & band extensions (zero letterboxing seam)
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.imageSmoothingEnabled = false;
  var sx = Math.round(cam.offsetX + anim.shakeX * WORLD_TO_PX * cam.scale);
  var sy = Math.round(cam.offsetY + anim.shakeY * WORLD_TO_PX * cam.scale);
  var bw = Math.round(pxBufW * cam.scale);
  var bh = Math.round(BUF_H * cam.scale);

  if (sy > 0) {
    var skyGrad = ctx.createLinearGradient(0, 0, 0, sy + 1);
    skyGrad.addColorStop(0, PAL.skyZenith);
    skyGrad.addColorStop(1, SKY_BANDS[0].color);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, cw, sy + 1);

    // Sparse twinkling stars across the extended upper night sky
    for (var usi = 0; usi < UPPER_STARS.length; usi++) {
      var ust = UPPER_STARS[usi];
      var utw = Math.sin(anim.time * 1.3 + ust.phase);
      if (utw < -0.5) continue;
      var ustSz = Math.max(1, Math.round(cam.scale * 0.8));
      var ux = Math.round(ust.fx * cw);
      var uy = Math.round(ust.fy * sy);
      ctx.save();
      ctx.fillStyle = utw > 0.5 ? PAL.moonHi : PAL.starDim;
      ctx.globalAlpha = Math.max(0.28, Math.min(0.95, 0.55 + utw * 0.4));
      ctx.fillRect(ux, uy, ustSz, ustSz);
      if (ust.sparkle && utw > 0.1) {
        ctx.globalAlpha = Math.max(0.12, Math.min(0.55, utw * 0.5));
        ctx.fillRect(ux - ustSz, uy, ustSz, ustSz);
        ctx.fillRect(ux + ustSz, uy, ustSz, ustSz);
        ctx.fillRect(ux, uy - ustSz, ustSz, ustSz);
        ctx.fillRect(ux, uy + ustSz, ustSz, ustSz);
      }
      ctx.restore();
    }

    // Rare pixel-art Easter egg flybys in the extended upper sky
    drawSkyEvents('upper', sy);

    // Treasury: Disco Ball Moon — extend segmented metallic rigging cable straight up to viewport y = 0
    if (isTreasuryActive('disco-moon')) {
      var dMoonPos = getMoonBufPos(pxBufW);
      var dWobX = easterFx.moonWobbleTimer > 0 ? Math.round(Math.sin(easterFx.moonWobbleTimer * 44) * 2) : 0;
      var cableX = Math.round(sx + (dMoonPos.cx + dWobX) * cam.scale);
      var linkW = Math.max(1, Math.round(cam.scale));
      var linkStep = Math.max(1, Math.round(cam.scale));
      for (var cyExt = 0; cyExt <= sy; cyExt += linkStep) {
        var cIdx = Math.floor(cyExt / linkStep) % 3;
        ctx.fillStyle = cIdx === 0 ? '#cbd5e1' : (cIdx === 1 ? '#64748b' : '#334155');
        ctx.fillRect(cableX, cyExt, linkW, Math.min(linkStep, sy - cyExt + 1));
      }
    }
  }

  // Extend horizontal sky, rolling hills & 3/4 woodland road bands across full width (zero side seams)
  var yUpperGrass = Math.round(sy + UPPER_GRASS_Y * cam.scale);
  var yUpperGrassLit = Math.round(sy + (UPPER_GRASS_Y + 2) * cam.scale);
  var yRoadTop = Math.round(sy + ROAD_TOP_Y * cam.scale);
  var yRoadMain = Math.round(sy + (ROAD_TOP_Y + 2) * cam.scale);
  var yRoadWear = Math.round(sy + (BUF_GY - 3) * cam.scale);
  var yRoadWearEnd = Math.round(sy + (BUF_GY + 4) * cam.scale);
  var yRoadBotEdge = Math.round(sy + (ROAD_BOT_Y - 1) * cam.scale);
  var yLowerGrass = Math.round(sy + LOWER_GRASS_Y * cam.scale);
  var yLowerGrassLit = Math.round(sy + (LOWER_GRASS_Y + 2) * cam.scale);
  var yEarthStart = Math.round(sy + EARTH_START_Y * cam.scale);
  var yEarthMid = Math.round(sy + (EARTH_START_Y + 10) * cam.scale);
  var yDeep = Math.round(sy + (EARTH_START_Y + 20) * cam.scale);
  var yBot = sy + bh;

  if (sx + bw < cw) {
    var rxRight = Math.max(0, sx + bw);
    var rightW = cw - rxRight;
    // Matching cohesive twilight sky bands extending only to the right of the buffer
    for (var sbi = 0; sbi < SKY_BANDS.length; sbi++) {
      var sbd = SKY_BANDS[sbi];
      var by0 = Math.round(sy + sbd.y * cam.scale);
      var by1 = Math.round(sy + (sbd.y + sbd.h) * cam.scale);
      if (by1 > by0) {
        ctx.fillStyle = sbd.color;
        ctx.fillRect(rxRight, by0, rightW, by1 - by0);
      }
    }

    // Seamless rolling hill extensions matching getHillY() continuously past x=BUF_W
    var stepPx = Math.max(1, Math.round(2 * cam.scale));
    var rimH = Math.max(1, Math.round(cam.scale));
    var invScale = 1 / Math.max(0.5, cam.scale);
    var drawWingHill = function (xStart, xEnd, originBufX, dir, fn, color, rimColor) {
      if (xEnd <= xStart) return;
      ctx.fillStyle = color;
      for (var rx = xStart; rx < xEnd; rx += stepPx) {
        var rw = Math.min(stepPx, xEnd - rx);
        var dist = dir < 0 ? (xEnd - rx) : (rx - xStart);
        var bufX = originBufX + dir * (dist * invScale);
        var rh = Math.min(UPPER_GRASS_Y - 1, fn(bufX));
        var ry = Math.round(sy + rh * cam.scale);
        if (ry < yUpperGrass) {
          ctx.fillRect(rx, ry, rw, yUpperGrass - ry);
        }
      }
      if (rimColor) {
        ctx.save();
        ctx.fillStyle = rimColor;
        ctx.globalAlpha = 0.28;
        for (var rrx2 = xStart; rrx2 < xEnd; rrx2 += stepPx) {
          var rrw = Math.min(stepPx, xEnd - rrx2);
          var rdist = dir < 0 ? (xEnd - rrx2) : (rrx2 - xStart);
          var rbufX = originBufX + dir * (rdist * invScale);
          var rrh = Math.min(UPPER_GRASS_Y - 1, fn(rbufX));
          var rry = Math.round(sy + rrh * cam.scale);
          if (rry < yUpperGrass) {
            ctx.fillRect(rrx2, rry, rrw, rimH);
          }
        }
        ctx.restore();
      }
    };
    var farWingFn = function (bx) { return getHillY(bx, 100, 11, 0.022, 0.4, 5, 0.048, 1.8); };
    var midWingFn = function (bx) { return getHillY(bx, 118, 8, 0.026, 2.2, 4, 0.056, 0.7); };
    var nearWingFn = function (bx) { return getHillY(bx, 134, 5, 0.030, 1.1, 2, 0.064, 2.9); };

    drawWingHill(rxRight, cw, pxBufW, 1, farWingFn, PAL.mtnFar, '#cfc2df');
    drawWingHill(rxRight, cw, pxBufW, 1, midWingFn, PAL.mtnMid, '#9a92ba');
    drawWingHill(rxRight, cw, pxBufW, 1, nearWingFn, PAL.mtnNear, '#696891');

    // Upper grass bank
    ctx.fillStyle = '#2c3b2e';
    ctx.fillRect(rxRight, yUpperGrass, rightW, Math.max(1, yRoadTop - yUpperGrass));
    ctx.fillStyle = '#384a39';
    ctx.fillRect(rxRight, yUpperGrass, rightW, Math.max(1, yUpperGrassLit - yUpperGrass));

    // Central 3/4 dirt/cobble road
    ctx.fillStyle = '#3b2c20';
    ctx.fillRect(rxRight, yRoadTop, rightW, Math.max(1, yRoadMain - yRoadTop));
    ctx.fillStyle = PAL.dirt0;
    ctx.fillRect(rxRight, yRoadMain, rightW, Math.max(0, yRoadBotEdge - yRoadMain));
    ctx.fillStyle = '#5a4331';
    ctx.fillRect(rxRight, yRoadWear, rightW, Math.max(1, yRoadWearEnd - yRoadWear));
    ctx.fillStyle = '#3b2c20';
    ctx.fillRect(rxRight, yRoadBotEdge, rightW, Math.max(1, yLowerGrass - yRoadBotEdge));

    // Lower grass bank
    ctx.fillStyle = '#2c3b2e';
    ctx.fillRect(rxRight, yLowerGrass, rightW, Math.max(1, yEarthStart - yLowerGrass));
    ctx.fillStyle = '#384a39';
    ctx.fillRect(rxRight, yLowerGrass, rightW, Math.max(1, yLowerGrassLit - yLowerGrass));

    // Seamless twilight green grass skirt
    ctx.fillStyle = '#26382f';
    ctx.fillRect(rxRight, yEarthStart, rightW, Math.max(0, yEarthMid - yEarthStart));
    ctx.fillStyle = '#1e2d26';
    ctx.fillRect(rxRight, yEarthMid, rightW, Math.max(0, yDeep - yEarthMid));
    ctx.fillStyle = '#18241f';
    ctx.fillRect(rxRight, yDeep, rightW, Math.max(0, yBot - yDeep));
  }

  if (yBot < ch) {
    ctx.fillStyle = '#18241f';
    ctx.fillRect(0, yBot, cw, ch - yBot);
  }

  // Extend left-most sky/hills/grass column and matching wood/stone wall continuation
  // from x = 0 to sx + 2 whenever sx > 0 (ultrawide / maximized viewports / positive screen shake)
  // so zero sky/hill gap shows to the left of the keep.
  if (sx > 0) {
    var leftFillW = Math.ceil(sx) + 2;
    ctx.drawImage(pxCanvas, 0, 0, 1, BUF_H, 0, sy, leftFillW, bh);
    var sxKeep = getActiveKeepLayout();
    if (sxKeep && sxKeep.anchor) {
      var wTopY = Math.round(sy + sxKeep.leftWallTopY * cam.scale);
      var wBotY = Math.round(sy + sxKeep.groundBottomY * cam.scale);
      var wHeight = Math.max(2, wBotY - wTopY);
      var capH = Math.max(2, Math.round(3 * cam.scale));
      var inkH = Math.max(1, Math.round(cam.scale));
      var plinthH = Math.max(2, Math.round(5 * cam.scale));
      ctx.fillStyle = sxKeep.anchor.leftWallColor;
      ctx.fillRect(0, wTopY, leftFillW, wHeight);
      ctx.fillStyle = sxKeep.anchor.leftWallLit;
      ctx.fillRect(0, wTopY + inkH, leftFillW, capH);
      ctx.fillStyle = sxKeep.anchor.leftWallTrim;
      ctx.fillRect(0, wBotY - plinthH, leftFillW, plinthH);
      // Subtle horizontal timber/masonry seam bands
      var seamStep = Math.max(6, Math.round(9 * cam.scale));
      for (var smY = wTopY + capH + seamStep; smY < wBotY - plinthH; smY += seamStep) {
        ctx.fillRect(0, smY, leftFillW, inkH);
      }
      ctx.fillStyle = PAL.ink;
      ctx.fillRect(0, wTopY, leftFillW, inkH);
      ctx.fillRect(0, wBotY - inkH, leftFillW, inkH);
    }
  }

  ctx.drawImage(pxCanvas, sx, sy, bw, bh);

  // Draw transient VFX, tornadoes, leaf vortices, and particles directly on the main canvas
  // in pixel-buffer space above the depth-sorted scene.
  ctx.save();
  ctx.translate(sx, sy);
  ctx.scale(cam.scale, cam.scale);
  ctx.imageSmoothingEnabled = false;
  // Render transient tower talent VFX unclipped in pixel-buffer space
  if (combat.talentFx && combat.talentFx.length > 0) {
    for (var tfxIdx = 0; tfxIdx < combat.talentFx.length; tfxIdx++) {
      var fx = combat.talentFx[tfxIdx];
      var fxFrac = clamp(fx.life / Math.max(0.01, fx.maxLife || 0.3), 0, 1, 0);
      var fxProg = 1 - fxFrac;
      ctx.save();
      ctx.globalAlpha = Math.min(1, fxFrac * 1.5);
      if (fx.kind === 'ring') {
        var rcx = Math.round(wxToPx(fx.x));
        var rcy = Math.round(wyToPx(fx.y));
        var radPx = Math.max(4, Math.round((fx.maxR || 40) * WORLD_TO_PX * (0.25 + 0.75 * fxProg)));
        var pts = fx.style === 'starburst' || fx.style === 'execute' ? 8 : 12;
        for (var rp = 0; rp < pts; rp++) {
          var rang = (rp / pts) * Math.PI * 2 + (fx.style === 'wind' ? fxProg * 2.4 : 0);
          var rpx = Math.round(rcx + Math.cos(rang) * radPx);
          var rpy = Math.round(rcy + Math.sin(rang) * Math.round(radPx * (fx.style === 'dust' ? 0.32 : 0.58)));
          if (fx.style === 'starburst' || fx.style === 'execute') {
            pxRect(ctx, rpx - 1, rpy - 1, 3, 3, PAL.ink);
            pxRect(ctx, rpx, rpy, 2, 2, rp % 2 === 0 ? fx.color : (fx.color2 || PAL.white));
          } else {
            pxRect(ctx, rpx, rpy, 2, 2, rp % 2 === 0 ? fx.color : (fx.color2 || fx.color));
          }
        }
        if (fx.style === 'concussive') {
          // Shattered music notes flying off concussive blast
          pxRect(ctx, rcx - radPx, rcy - 6 - Math.round(fxProg * 6), 2, 2, '#fde047');
          pxRect(ctx, rcx + radPx - 2, rcy - 5 - Math.round(fxProg * 5), 2, 2, '#e879f9');
        }
      } else if (fx.kind === 'arc') {
        var ax1 = Math.round(wxToPx(fx.x1));
        var ay1 = Math.round(wyToPx(fx.y1));
        var ax2 = Math.round(wxToPx(fx.x2));
        var ay2 = Math.round(wyToPx(fx.y2));
        var arcPxH = Math.round((fx.arcH || 20) * WORLD_TO_PX);
        if (fx.item === 'dash') {
          var dSteps = 7;
          for (var ds = 0; ds <= dSteps; ds++) {
            if (ds % 2 === 1) continue;
            var du = ds / dSteps;
            var dxp = Math.round(ax1 + (ax2 - ax1) * du);
            var dyp = Math.round(ay1 + (ay2 - ay1) * du - Math.sin(du * Math.PI) * arcPxH);
            pxRect(ctx, dxp, dyp, 2, 1, fx.color || '#fde047');
          }
        } else {
          var pu = clamp(fxProg, 0, 1, 0);
          var curX = Math.round(ax1 + (ax2 - ax1) * pu);
          var curY = Math.round(ay1 + (ay2 - ay1) * pu - Math.sin(pu * Math.PI) * arcPxH);
          if (fx.item === 'coin') {
            pxRect(ctx, curX - 2, curY - 2, 4, 4, PAL.ink);
            pxRect(ctx, curX - 1, curY - 1, 2, 2, '#f5c94c');
            pxRect(ctx, curX - 1, curY - 1, 1, 1, '#fef08a');
          } else if (fx.item === 'mug' || fx.item === 'cortado') {
            pxRect(ctx, curX - 2, curY - 2, 5, 5, PAL.ink);
            pxRect(ctx, curX - 1, curY - 1, 3, 3, '#f8fafc');
            pxRect(ctx, curX - 1, curY - 1, 3, 1, fx.item === 'cortado' ? '#f59e0b' : '#78350f');
            pxRect(ctx, curX, curY - 4, 1, 2, '#fef3c7');
          }
        }
      } else if (fx.kind === 'line') {
        var lx1 = Math.round(wxToPx(fx.x1));
        var ly1 = Math.round(wyToPx(fx.y1));
        var lx2 = Math.round(wxToPx(fx.x2));
        var ly2 = Math.round(wyToPx(fx.y2));
        if (fx.kind2 === 'rail') {
          var rw = Math.max(8, lx2 - lx1);
          pxRect(ctx, lx1, ly1 - 2, rw, 5, PAL.ink);
          pxRect(ctx, lx1, ly1 - 1, rw, 3, fx.color || '#f5c94c');
          pxRect(ctx, lx1, ly1, rw, 1, fx.color2 || '#fef9c3');
          // Supersonic golden rings along the rail beam
          for (var rrx = lx1 + 14; rrx < lx2 - 6; rrx += 26) {
            pxRect(ctx, rrx, ly1 - 4, 2, 9, '#fde047');
          }
        } else {
          // Brief red-gold sniper laser sightline
          var lSteps = Math.max(4, Math.min(36, Math.round(Math.hypot(lx2 - lx1, ly2 - ly1) / 3)));
          for (var ls = 0; ls <= lSteps; ls++) {
            var lu = ls / lSteps;
            pxRect(ctx, Math.round(lx1 + (lx2 - lx1) * lu), Math.round(ly1 + (ly2 - ly1) * lu), 2, 1, ls % 3 === 0 ? (fx.color2 || '#fde047') : (fx.color || '#ef4444'));
          }
        }
      } else if (fx.kind === 'fan') {
        var fanX = Math.round(wxToPx(fx.x));
        var fanY = Math.round(wyToPx(fx.y));
        var fDir = fx.dir || 1;
        var fRad = Math.round(10 + fxProg * 20);
        for (var fa = -3; fa <= 3; fa++) {
          var fAng = fa * 0.24;
          var fpx = Math.round(fanX + fDir * Math.cos(fAng) * fRad);
          var fpy = Math.round(fanY + Math.sin(fAng) * fRad);
          pxRect(ctx, fpx - 1, fpy - 1, 3, 2, PAL.ink);
          pxRect(ctx, fpx, fpy, 2, 1, fa % 2 === 0 ? '#fde047' : '#fef08a');
        }
      } else if (fx.kind === 'burpCloud') {
        var bcx = Math.round(wxToPx(fx.x));
        var bcy = Math.round(wyToPx(fx.y)) - Math.round(fxProg * 8);
        var bcr = Math.round((fx.r || 22) * WORLD_TO_PX * (0.6 + 0.5 * fxProg));
        pxRect(ctx, bcx - bcr, bcy - 4, bcr * 2, 8, '#4d7c0f');
        pxRect(ctx, bcx - Math.floor(bcr * 0.7), bcy - 6, Math.floor(bcr * 1.4), 5, '#78350f');
        pxRect(ctx, bcx - 3, bcy - 3, 2, 2, '#bef264');
        pxRect(ctx, bcx + 2, bcy - 5, 2, 2, '#a3e635');
      } else if (fx.kind === 'quill-impact') {
        var qiEntry = getLoadedQuillMarksmanSpriteEntry('projectile');
        if (qiEntry && qiEntry.img) {
          var qiCols = QUILL_MARKSMAN_SPRITE_META.projectileCols || 4;
          var qiRows = QUILL_MARKSMAN_SPRITE_META.projectileRows || 4;
          var qiRow = Math.max(0, Math.min(qiRows - 1, Math.floor(fx.tier || 1) - 1));
          var qiCol = QUILL_MARKSMAN_SPRITE_META.projectileImpactFrame || 3;
          var qiFw = Math.max(1, Math.floor(qiEntry.img.naturalWidth / qiCols));
          var qiFh = Math.max(1, Math.floor(qiEntry.img.naturalHeight / qiRows));
          var qib = (qiEntry.gridBounds && qiEntry.gridBounds[qiRow] && qiEntry.gridBounds[qiRow][qiCol])
            || { x: 0, y: 0, w: qiFw, h: qiFh };
          var qiTarget = 14;
          var qiScale = (qib.w <= qiTarget && qib.h <= qiTarget)
            ? 1
            : Math.min(qiTarget / Math.max(1, qib.w), qiTarget / Math.max(1, qib.h));
          var qiDw = Math.max(4, Math.round(qib.w * qiScale));
          var qiDh = Math.max(4, Math.round(qib.h * qiScale));
          var qiX = Math.round(wxToPx(fx.x) - qiDw * 0.5);
          var qiY = Math.round(wyToPx(fx.y) - qiDh * 0.5);
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(qiEntry.img, qiCol * qiFw + qib.x, qiRow * qiFh + qib.y, qib.w, qib.h, qiX, qiY, qiDw, qiDh);
        }
      } else if (fx.kind === 'weapon-impact') {
        var wiCol = (WEAPON_SPRITE_META && WEAPON_SPRITE_META.projImpactCol) || 3;
        drawWeaponProjectileFrame(ctx, fx.weaponId, wiCol, wxToPx(fx.x), wyToPx(fx.y), fx.size || 16, false);
      } else if (fx.kind === 'iceSplash') {
        var isx = Math.round(wxToPx(fx.x));
        var isy = Math.round(wyToPx(fx.y)) - Math.round(fxProg * 6);
        [-5, 0, 5].forEach(function (ox, idx) {
          var cyo = isy + (idx === 1 ? -3 : 1);
          pxRect(ctx, isx + ox - 1, cyo - 1, 4, 4, PAL.ink);
          pxRect(ctx, isx + ox, cyo, 2, 2, '#bae6fd');
          pxRect(ctx, isx + ox, cyo, 1, 1, PAL.white);
        });
      } else if (fx.kind === 'reboundFlash') {
        var rfx = Math.round(wxToPx(fx.x));
        var rfy = Math.round(wyToPx(fx.y));
        pxRect(ctx, rfx - 4, rfy - 3, 4, 7, PAL.ink);
        pxRect(ctx, rfx - 3, rfy - 2, 2, 5, '#7dd3fc');
        pxRect(ctx, rfx - 1, rfy - 1, 2, 3, PAL.white);
      }
      ctx.restore();
    }
  }
  // Draw Royal Rake tornadoes & leaf-blower cyclones unclipped in pixel-buffer space
  if (combat.rakeTornadoes && combat.rakeTornadoes.length > 0) {
    for (var rti = 0; rti < combat.rakeTornadoes.length; rti++) {
      var rt = combat.rakeTornadoes[rti];
      var rtx = Math.round(wxToPx(rt.x));
      var rPh = Math.floor(anim.time * 18 + rti * 3) % 4;
      var rBase = Math.round(BUF_GY);
      ctx.save();
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 0.94;
      // Swirling stepped green-and-gold funnel with crisp 1px #14161f outlines
      var tRings = [
        { y: rBase - 5, w: 6, col: '#bbf7d0' },
        { y: rBase - 10, w: 8, col: rPh % 2 === 0 ? '#4ade80' : '#22c55e' },
        { y: rBase - 15, w: 12, col: rPh % 2 === 0 ? '#fde047' : '#4ade80' },
        { y: rBase - 20, w: 16, col: rPh % 2 === 0 ? '#22c55e' : '#fde047' },
        { y: rBase - 25, w: 20, col: rPh % 2 === 0 ? '#fde047' : '#4ade80' }
      ];
      for (var tr = 0; tr < tRings.length; tr++) {
        var rObj = tRings[tr];
        var rHalf = Math.round(rObj.w * 0.5);
        var rOff = ((rPh + tr) % 2 === 0) ? -1 : 1;
        pxRect(ctx, rtx - rHalf - 1 + rOff, rObj.y - 1, rObj.w + 2, 5, PAL.ink);
        pxRect(ctx, rtx - rHalf + rOff, rObj.y, rObj.w, 3, rObj.col);
        if (tr >= 2) {
          pxRect(ctx, rtx - rHalf + 1 + rOff, rObj.y, Math.max(2, Math.round(rObj.w * 0.35)), 1, '#fef9c3');
        }
      }
      // 3 tiny spinning leaf pixels orbiting the funnel
      var lf1x = rtx + (rPh === 0 ? -11 : (rPh === 1 ? 0 : (rPh === 2 ? 10 : 2)));
      var lf2x = rtx + (rPh === 0 ? 10 : (rPh === 1 ? -9 : (rPh === 2 ? -3 : 11)));
      var lf3x = rtx + (rPh === 0 ? -4 : (rPh === 1 ? 9 : (rPh === 2 ? -10 : 5)));
      pxRect(ctx, lf1x - 1, rBase - 23, 3, 2, PAL.ink);
      pxRect(ctx, lf1x, rBase - 22, 1, 1, '#4ade80');
      pxRect(ctx, lf2x - 1, rBase - 14, 3, 2, PAL.ink);
      pxRect(ctx, lf2x, rBase - 13, 1, 1, '#fde047');
      pxRect(ctx, lf3x - 1, rBase - 8, 3, 2, PAL.ink);
      pxRect(ctx, lf3x, rBase - 7, 1, 1, '#bbf7d0');
      ctx.restore();
    }
  }
  if (prestigeFx.leafVortices.length > 0) {
    for (var lvi = 0; lvi < prestigeFx.leafVortices.length; lvi++) {
      var lv = prestigeFx.leafVortices[lvi];
      var lvx = Math.round(wxToPx(lv.x));
      var lvy = Math.round(wyToPx(lv.y));
      var lvRatio = clamp(lv.life / Math.max(0.01, lv.maxLife), 0, 1, 0);
      var spinPh = Math.floor(anim.time * 20 + lvi * 3) % 4;
      ctx.save();
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = Math.min(1, lvRatio * 1.35);
      // Compact spinning green-and-gold pixel cyclone silhouette (3 stepped rings)
      var vRings = [
        { dy: 4, w: 8, col: '#bbf7d0' },
        { dy: -1, w: 12, col: spinPh % 2 === 0 ? '#4ade80' : '#fde047' },
        { dy: -6, w: 16, col: spinPh % 2 === 0 ? '#22c55e' : '#4ade80' }
      ];
      for (var vr = 0; vr < vRings.length; vr++) {
        var vObj = vRings[vr];
        var vHalf = Math.round(vObj.w * 0.5);
        var vOff = ((spinPh + vr) % 2 === 0) ? -1 : 1;
        pxRect(ctx, lvx - vHalf - 1 + vOff, lvy + vObj.dy - 1, vObj.w + 2, 4, PAL.ink);
        pxRect(ctx, lvx - vHalf + vOff, lvy + vObj.dy, vObj.w, 2, vObj.col);
        if (vr === 2) {
          pxRect(ctx, lvx - vHalf + 1 + vOff, lvy + vObj.dy, 4, 1, '#fef08a');
        }
      }
      // 2 tiny orbiting leaf pixels
      var olx1 = lvx + (spinPh < 2 ? -9 : 8);
      var olx2 = lvx + (spinPh % 2 === 0 ? 7 : -8);
      pxRect(ctx, olx1 - 1, lvy - 9, 3, 2, PAL.ink);
      pxRect(ctx, olx1, lvy - 8, 1, 1, '#4ade80');
      pxRect(ctx, olx2 - 1, lvy - 3, 3, 2, PAL.ink);
      pxRect(ctx, olx2, lvy - 2, 1, 1, '#fde047');
      ctx.restore();
    }
  }
  particles.forEach(function (pt) {
    if (pt.kind === 'diamond') {
      var dpx = wxToPx(pt.x);
      var dpy = wyToPx(pt.y);
      if (pt.life > (pt.maxLife || 0.4) * 0.42) {
        drawCrossStar(ctx, dpx, dpy, 3, '#ffffff', pt.color || '#a5f3fc', '#5eead4', 0.92);
      } else {
        pxRect(ctx, dpx, dpy, 1, 1, pt.color || '#a5f3fc');
      }
      return;
    }
    var sz = pt.kind === 'smoke' ? 3 : (pt.kind === 'splinter' ? 2 : 1);
    pxRect(ctx, wxToPx(pt.x), wyToPx(pt.y), sz, sz, pt.color);
  });
  ctx.restore();

  // Short-window fallback: subtle flyby along top y=14–36 sky band
  drawSkyEvents('top', sy);

  // P7+: Crisp screen-space label on the staked front-gate lawn sign ("NO SQUIRRELS" / "BRING GOLD")
  if (hasPrestigePerk(7)) {
    var flipPeriodS = CONFIG.prestigeRewards.lawnSignFlipSec;
    var flipPhaseS = (anim.time % flipPeriodS) / flipPeriodS;
    if (flipPhaseS >= 0.03 && flipPhaseS <= 0.96) {
      var isGoldFaceS = Math.floor(anim.time / flipPeriodS) % 2 === 1;
      var signBufX = wxToPx(CONFIG.world.wallX) + Math.round(CONFIG.world.wallW * WORLD_TO_PX) + 14;
      var signScreenX = sx + signBufX * cam.scale;
      var signScreenY = sy + (BUF_GY - 21) * cam.scale;
      var signText = isGoldFaceS ? 'BRING GOLD' : 'NO SQUIRRELS';
      var signFontSz = Math.round(clamp(cam.scale * 3.4, 7.5, 10, 8.5));
      ctx.save();
      ctx.font = '800 ' + signFontSz + 'px ' + theme.fontUi;
      var sTw = ctx.measureText(signText).width;
      var sPw = Math.ceil(sTw + 8);
      var sPh = Math.ceil(signFontSz + 4);
      var sPx = Math.round(signScreenX - sPw * 0.5);
      var sPy = Math.round(signScreenY - sPh);
      ctx.fillStyle = isGoldFaceS ? '#fef08a' : '#f8fafc';
      ctx.strokeStyle = PAL.ink;
      ctx.lineWidth = 1.4;
      roundRectPath(ctx, sPx, sPy, sPw, sPh, 3);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = isGoldFaceS ? '#92400e' : '#b91c1c';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(signText, signScreenX, sPy + sPh * 0.5 + 0.5);
      ctx.restore();
    }
  }

  // 3) Crisp screen-space floating gold/damage texts, wave banner & speech bubble
  // (Under-tower named rank-up & Talent Available badges render via #tower-badges-layer DOM overlay)

  if (floatTexts.length > 0) {
    ctx.save();
    ctx.font = '700 11px ' + theme.fontMono;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    for (var fti = 0; fti < floatTexts.length; fti++) {
      var ft = floatTexts[fti];
      var pos = worldToScreen(ft.x, ft.y);
      ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
      ctx.fillStyle = PAL.ink;
      ctx.fillText(ft.text, pos.x + 1, pos.y + 1);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, pos.x, pos.y);
    }
    ctx.restore();
  }

  // Rounded Wall/Fence Health Bar above the active keep's gatehouse/parapet (hidden at full HP)
  var wallMaxHp = Math.max(1, getWallSpec().maxHp);
  var showWallHpBar = state.wallHp < wallMaxHp;
  if (showWallHpBar) {
    var gateHpPct = Math.max(0, Math.min(1, state.wallHp / wallMaxHp));
    var hpKeepLayout = getActiveKeepLayout();
    var frontWallBufX = wxToPx(CONFIG.world.wallX) + Math.round(CONFIG.world.wallW * WORLD_TO_PX) - 10;
    var frontWallCenterX = hpKeepLayout
      ? Math.round(hpKeepLayout.gateX * cam.scale + cam.offsetX)
      : Math.round((frontWallBufX + 5.5) * cam.scale + cam.offsetX);
    var fenceTopBufY = hpKeepLayout
      ? (hpKeepLayout.gateTopY - 4)
      : (wyToPx(CONFIG.world.parapetY) - 10);
    var fenceTopScreenY = fenceTopBufY * cam.scale + cam.offsetY;
    var barW = Math.round(clamp(CONFIG.world.wallW * WORLD_TO_PX * cam.scale * 1.05, 72, 118, 92));
    var barH = Math.round(clamp(cam.scale * 5.0, 9, 12, 10));
    var labelFontSz = Math.round(clamp(cam.scale * 5.4, 10, 12, 11));
    var clearancePx = Math.round(clamp(cam.scale * 5.5, 8, 15, 11));
    var minBarX = hpKeepLayout ? Math.max(4, Math.round((hpKeepLayout.balX + 16) * cam.scale + cam.offsetX)) : 4;
    var barX = Math.round(clamp(frontWallCenterX - barW * 0.5, minBarX, Math.max(minBarX, cw - barW - 4), frontWallCenterX - barW * 0.5));
    var minBarTopY = cam.ch > 180 ? Math.max(54, labelFontSz + 10) : (labelFontSz + 6);
    var barY = Math.round(Math.max(minBarTopY, fenceTopScreenY - clearancePx - barH));
    var barCenterX = Math.round(barX + barW * 0.5);
    var barRad = Math.min(6, barH * 0.5);

    ctx.save();
    ctx.fillStyle = 'rgba(11, 17, 34, 0.92)';
    ctx.strokeStyle = '#14161f';
    ctx.lineWidth = 2;
    roundRectPath(ctx, barX, barY, barW, barH, barRad);
    ctx.fill();
    ctx.stroke();

    if (gateHpPct > 0) {
      var fillPad = 1.5;
      var fillMaxW = barW - fillPad * 2;
      var fillW = Math.max(barH - fillPad * 2, fillMaxW * gateHpPct);
      var fillColor = gateHpPct > 0.55 ? '#3da88a' : (gateHpPct > 0.25 ? '#f5c94c' : '#cf6f68');
      ctx.fillStyle = fillColor;
      roundRectPath(ctx, barX + fillPad, barY + fillPad, Math.min(fillMaxW, fillW), barH - fillPad * 2, Math.max(2, barRad - 1));
      ctx.fill();
    }

    var hpLabel = 'HP ' + formatNum(state.wallHp) + '/' + formatNum(wallMaxHp);
    ctx.font = '700 ' + labelFontSz + 'px ' + theme.fontMono;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 3.2;
    ctx.strokeStyle = '#0b1122';
    ctx.strokeText(hpLabel, barCenterX, barY - 3);
    ctx.fillStyle = gateHpPct <= 0.25 ? '#cf6f68' : '#eef1f6';
    ctx.fillText(hpLabel, barCenterX, barY - 3);
    ctx.restore();
  }

  if (anim.bossFlashTimer > 0) {
    var bfAlpha = clamp(anim.bossFlashTimer / Math.max(0.05, anim.bossFlashDur || 0.34), 0, 1, 0) * 0.42;
    ctx.save();
    ctx.fillStyle = 'rgba(255, 240, 170, ' + bfAlpha.toFixed(3) + ')';
    ctx.fillRect(0, 0, cw, ch);
    ctx.restore();
  }

  if (anim.bannerTimer > 0 && anim.bannerText) {
    var ba = Math.min(1, anim.bannerTimer * 1.6);
    var isBossBanner = Boolean(anim.bannerIsBoss);
    var hasSub = Boolean(anim.bannerSub);
    var titleSize = isBossBanner
      ? Math.round(clamp(cw * 0.042, 20, 28, 25))
      : Math.round(clamp(cw * 0.036, 19, 24, 22));
    var subSize = isBossBanner
      ? Math.round(clamp(cw * 0.025, 13, 16, 14))
      : Math.round(clamp(cw * 0.022, 12, 14, 13));

    ctx.save();
    ctx.globalAlpha = ba;
    ctx.font = (isBossBanner ? '900 ' : '800 ') + titleSize + 'px ' + theme.fontUi;
    var titleW = ctx.measureText(anim.bannerText).width;
    var subW = 0;
    if (hasSub) {
      ctx.font = (isBossBanner ? '700 ' : '600 ') + subSize + 'px ' + theme.fontUi;
      subW = ctx.measureText(anim.bannerSub).width;
    }
    var padX = isBossBanner ? 64 : 52;
    var cardW = Math.min(cw - 24, Math.max(titleW, subW) + padX);
    var cardH = hasSub
      ? (titleSize + subSize + (isBossBanner ? 40 : 32))
      : (titleSize + (isBossBanner ? 34 : 28));
    var cardX = Math.round((cw - cardW) * 0.5);
    var cardY = Math.round((ch - cardH) * 0.5);

    ctx.shadowColor = isBossBanner ? 'rgba(245, 201, 76, 0.35)' : 'rgba(0, 0, 0, 0.55)';
    ctx.shadowBlur = isBossBanner ? 24 : 18;
    ctx.shadowOffsetY = 6;
    ctx.fillStyle = isBossBanner ? 'rgba(18, 22, 40, 0.96)' : 'rgba(15, 20, 34, 0.92)';
    ctx.strokeStyle = '#f5c94c';
    ctx.lineWidth = isBossBanner ? 3 : 2;
    roundRectPath(ctx, cardX, cardY, cardW, cardH, 14);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.stroke();

    if (isBossBanner) {
      ctx.strokeStyle = 'rgba(254, 240, 138, 0.55)';
      ctx.lineWidth = 1;
      roundRectPath(ctx, cardX + 4, cardY + 4, cardW - 8, cardH - 8, 10);
      ctx.stroke();
    }

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = (isBossBanner ? '900 ' : '800 ') + titleSize + 'px ' + theme.fontUi;
    ctx.fillStyle = isBossBanner ? '#fef08a' : '#f5c94c';
    var titleY = hasSub ? (cardY + (isBossBanner ? 17 : 14) + titleSize * 0.5) : (cardY + cardH * 0.5);
    ctx.fillText(anim.bannerText, cw * 0.5, titleY);

    if (hasSub) {
      ctx.font = (isBossBanner ? '700 ' : '600 ') + subSize + 'px ' + theme.fontUi;
      ctx.fillStyle = isBossBanner ? '#f5c94c' : '#e6edf3';
      ctx.fillText(anim.bannerSub, cw * 0.5, cardY + cardH - (isBossBanner ? 16 : 13) - subSize * 0.45);
    }
    ctx.restore();
  }

  drawHonkRainScreen();

  if (bossIntro.active) {
    drawBossIntro(ctx, cw, ch);
  } else {
    drawSpeechBubbleScreen(ctx);
  }
}

function skipBossIntro() {
  if (!bossIntro.active) return;
  bossIntro.active = false;
  bossIntro.timer = 0;
  bossIntro.slammed = false;
  sfxClick();
  render(true);
}

function fitBossIntroFontSize(ctx, text, baseSize, minSize, maxW, weight) {
  var sz = Math.max(minSize, Math.round(baseSize));
  var w = weight || '900';
  while (sz > minSize) {
    ctx.font = w + ' ' + sz + 'px ' + theme.fontUi;
    if (ctx.measureText(text).width <= maxW) break;
    sz -= 1;
  }
  ctx.font = w + ' ' + sz + 'px ' + theme.fontUi;
  return sz;
}

function drawBossIntro(ctx, cw, ch) {
  var elapsed = clamp(bossIntro.duration - bossIntro.timer, 0, bossIntro.duration, 0);
  var dur = bossIntro.duration;

  // Fade-out over 2.35s - 2.80s
  var fadeAlpha = elapsed > 2.35 ? clamp((dur - elapsed) / (dur - 2.35), 0, 1, 0) : 1;
  // Slide-in progress 0.0s - 0.45s (easeOutCubic)
  var slideRaw = clamp(elapsed / 0.45, 0, 1, 1);
  var slideT = 1 - Math.pow(1 - slideRaw, 3);
  var slant = clamp(cw * 0.07, 16, 72, 44);
  var halfX = cw * 0.5;
  var slideOffset = (1 - slideT) * (halfX + slant + 40);

  // Bottom-up vertical layout budget so sprites, nameplates, and pill never collide
  var subBaseSize = Math.round(clamp(cw * 0.022, 10, 15, 13));
  var subText = String(bossIntro.sub || '');
  var subSize = fitBossIntroFontSize(ctx, subText, subBaseSize, 9, Math.max(80, cw - 52), '800');
  var subW = ctx.measureText(subText).width;
  var pillW = Math.min(cw - 20, Math.round(subW + 32));
  var pillH = subSize + 14;
  var pillX = Math.round(halfX - pillW * 0.5);
  var pillY = Math.round(ch - pillH - 22);

  var baseNameSize = Math.round(clamp(Math.min(cw * 0.032, ch * 0.066), 12, 26, 20));
  var nameY = Math.max(44, Math.round(pillY - Math.max(15, baseNameSize * 0.85) - 6));
  var spriteTop = Math.max(10, Math.round(ch * 0.055));
  var spriteBottom = Math.max(spriteTop + 36, nameY - Math.round(baseNameSize * 0.72) - 10);
  var spriteZoneH = Math.max(36, spriteBottom - spriteTop);
  var spriteCY = Math.round(spriteTop + spriteZoneH * 0.5);

  function dividerXAt(y) {
    return halfX + slant * (1 - 2 * (y / Math.max(1, ch)));
  }

  var seamPad = Math.max(18, Math.round(cw * 0.036));
  var edgePad = Math.max(10, Math.round(cw * 0.02));
  var spriteDivX = dividerXAt(spriteCY);
  var leftSpriteMaxW = Math.max(44, Math.floor(spriteDivX - seamPad - edgePad));
  var leftSpriteCX = Math.round(edgePad + leftSpriteMaxW * 0.5);
  var rightSpriteMaxW = Math.max(44, Math.floor(cw - spriteDivX - seamPad - edgePad));
  var rightSpriteCX = Math.round(spriteDivX + seamPad + rightSpriteMaxW * 0.5);

  var nameDivX = dividerXAt(nameY);
  var leftNameMaxW = Math.max(54, Math.floor(nameDivX - edgePad - 12));
  var leftNameCX = Math.round(edgePad + leftNameMaxW * 0.5);
  var rightNameMaxW = Math.max(54, Math.floor(cw - nameDivX - edgePad - 12));
  var rightNameCX = Math.round(nameDivX + 12 + rightNameMaxW * 0.5);

  ctx.save();
  ctx.globalAlpha = fadeAlpha;

  // Dim backdrop behind sliding panels
  ctx.fillStyle = 'rgba(5, 8, 18, 0.72)';
  ctx.fillRect(0, 0, cw, ch);

  // Left panel (Goose King — royal blue / gold)
  ctx.save();
  ctx.translate(-slideOffset, 0);
  ctx.beginPath();
  ctx.moveTo(-40, 0);
  ctx.lineTo(halfX + slant, 0);
  ctx.lineTo(halfX - slant, ch);
  ctx.lineTo(-40, ch);
  ctx.closePath();
  var leftGrad = ctx.createLinearGradient(0, 0, halfX + slant, ch);
  leftGrad.addColorStop(0, '#0b1c40');
  leftGrad.addColorStop(0.65, '#132d63');
  leftGrad.addColorStop(1, '#09152e');
  ctx.fillStyle = leftGrad;
  ctx.fill();

  // Subtle diagonal gold speed stripes (clipped to the left trapezoid path before stroking divider)
  ctx.save();
  ctx.clip();
  ctx.fillStyle = 'rgba(245, 201, 76, 0.06)';
  for (var ls = -ch; ls < cw; ls += 34) {
    ctx.beginPath();
    ctx.moveTo(ls + 120, 0);
    ctx.lineTo(ls + 134, 0);
    ctx.lineTo(ls + 134 - slant * 2, ch);
    ctx.lineTo(ls + 120 - slant * 2, ch);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  ctx.strokeStyle = '#f5c94c';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(halfX + slant, 0);
  ctx.lineTo(halfX - slant, ch);
  ctx.stroke();

  // Render live Goose King into dynamically sized offscreen pixel buffer (never clips tall hats, capes, crowns or orbiters)
  var pLvl = getPrestigeLevel();
  var crownH = getPrestigeCrownPixelHeight(pLvl);
  var hatOverhang = getHeadwearTopOverhang(state.equipped.head);
  var hasSecond = isTreasuryActive('second-crown');
  var kingBufW = pLvl >= 6 ? 64 : 48;
  var kingTopMargin = Math.max(10, crownH + hatOverhang + (hasSecond ? 10 : 0) + 6);
  var kingBufH = Math.max(52, kingTopMargin + 36);
  if (bossIntroKingCanvas.width !== kingBufW || bossIntroKingCanvas.height !== kingBufH) {
    bossIntroKingCanvas.width = kingBufW;
    bossIntroKingCanvas.height = kingBufH;
  }
  bossIntroKingCtx.clearRect(0, 0, kingBufW, kingBufH);
  bossIntroKingCtx.imageSmoothingEnabled = false;
  var kingPxX = Math.floor((kingBufW - 24) * 0.5);
  drawKingPixel(
    bossIntroKingCtx,
    getEquippedItem('outfit'),
    state.equipped.face,
    state.equipped.head,
    state.equipped.prop,
    kingPxX,
    kingTopMargin,
    {
      prestigeLevel: pLvl,
      secondCrown: hasSecond,
      equippedWeapon: state.equippedKingWeapon,
      paused: false,
      mood: getAutoPersonality(),
      time: anim.time,
      blinkOpen: anim.blinkOpen
    }
  );
  // Crisp pixel-art royal balcony ledge/parapet rail seated over The King's lower feet
  var balW = 34;
  var balX = Math.floor((kingBufW - balW) * 0.5);
  var balY = kingTopMargin + 23;
  var wLvl = clamp(state.wallLevel || 0, 0, 4, 0);
  var balDark = wLvl >= 2 ? PAL.stoneDark : PAL.woodDark;
  var balMid = wLvl >= 2 ? PAL.stoneMid : PAL.woodMid;
  var balLit = wLvl >= 3 ? PAL.goldMid : (wLvl === 2 ? PAL.stoneLit : PAL.woodLit);
  // Outer ink silhouette of balcony rail + corbel base
  pxRect(bossIntroKingCtx, balX, balY, balW, 10, PAL.ink);
  pxRect(bossIntroKingCtx, balX + 2, balY + 10, balW - 4, 2, PAL.ink);
  // Top rail cap & crenellated stones/planks
  pxRect(bossIntroKingCtx, balX + 1, balY + 1, balW - 2, 2, balLit);
  pxRect(bossIntroKingCtx, balX + 1, balY + 3, balW - 2, 5, balMid);
  pxRect(bossIntroKingCtx, balX + 1, balY + 8, balW - 2, 1, balDark);
  pxRect(bossIntroKingCtx, balX + 3, balY + 10, balW - 6, 1, balDark);
  // Balustrade vertical slots / trim
  for (var bxSlot = balX + 4; bxSlot <= balX + balW - 6; bxSlot += 5) {
    pxRect(bossIntroKingCtx, bxSlot, balY + 4, 2, 3, balDark);
  }
  // P2+ royal crimson velvet valance drape & gold tassels on the balcony front
  if (hasPrestigePerk(2)) {
    pxRect(bossIntroKingCtx, balX + 3, balY + 3, balW - 6, 3, '#991b1b');
    pxRect(bossIntroKingCtx, balX + 4, balY + 3, balW - 8, 1, '#dc2626');
    pxRect(bossIntroKingCtx, balX + 3, balY + 6, balW - 6, 1, PAL.goldMid);
  }

  var kingScale = Math.max(1, Math.min(8, Math.floor(Math.min(spriteZoneH / kingBufH, leftSpriteMaxW / kingBufW))));
  var kingDrawW = kingBufW * kingScale;
  var kingDrawH = kingBufH * kingScale;
  var kingDrawY = Math.max(spriteTop, Math.min(spriteBottom - kingDrawH, Math.round(spriteCY - kingDrawH * 0.5)));
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(
    bossIntroKingCanvas,
    Math.round(leftSpriteCX - kingDrawW * 0.5),
    kingDrawY,
    kingDrawW,
    kingDrawH
  );

  // Left nameplate: kingName (auto-fitted inside left trapezoid at nameY)
  var kingLabel = String(state.kingName || 'THE KING').toUpperCase();
  fitBossIntroFontSize(ctx, kingLabel, baseNameSize, 10, leftNameMaxW, '900');
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 5;
  ctx.strokeStyle = PAL.ink;
  ctx.strokeText(kingLabel, leftNameCX, nameY, leftNameMaxW);
  ctx.fillStyle = '#f5c94c';
  ctx.fillText(kingLabel, leftNameCX, nameY, leftNameMaxW);
  ctx.restore();

  // Right panel (Boss or Multi-Boss Horde — dynamic palette by bossType)
  var bType = bossIntro.bossType && CONFIG.enemies[bossIntro.bossType] ? bossIntro.bossType : 'boss';
  var bSpec = CONFIG.enemies[bType] || CONFIG.enemies.boss;
  var bTheme = (CONFIG.bossIntros && CONFIG.bossIntros[bType]) || CONFIG.bossIntros.boss;
  var bossCount = Math.max(1, Math.floor(bossIntro.bossCount || 1));
  ctx.save();
  ctx.translate(slideOffset, 0);
  ctx.beginPath();
  ctx.moveTo(halfX + slant, 0);
  ctx.lineTo(cw + 40, 0);
  ctx.lineTo(cw + 40, ch);
  ctx.lineTo(halfX - slant, ch);
  ctx.closePath();
  var rightGrad = ctx.createLinearGradient(halfX - slant, 0, cw, ch);
  rightGrad.addColorStop(0, bTheme.grad[0]);
  rightGrad.addColorStop(0.55, bTheme.grad[1]);
  rightGrad.addColorStop(1, bTheme.grad[2]);
  ctx.fillStyle = rightGrad;
  ctx.fill();

  // Subtle diagonal boss stripes (clipped to the right trapezoid path before stroking divider)
  ctx.save();
  ctx.clip();
  ctx.fillStyle = bTheme.stripe;
  for (var rs = 0; rs < cw + ch; rs += 34) {
    ctx.beginPath();
    ctx.moveTo(halfX + rs * 0.6, 0);
    ctx.lineTo(halfX + rs * 0.6 + 14, 0);
    ctx.lineTo(halfX + rs * 0.6 + 14 - slant * 2, ch);
    ctx.lineTo(halfX + rs * 0.6 - slant * 2, ch);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  ctx.strokeStyle = bTheme.accent;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(halfX + slant, 0);
  ctx.lineTo(halfX - slant, ch);
  ctx.stroke();

  // Prepare left-facing boss frame-0 idle PNG (procedural fallback only if unloaded)
  var bossEntry = getLoadedSpriteEntry('enemyIdle', bType);
  var bossRows = ENEMY_SPRITES[bType] || ENEMY_SPRITES.boss;
  var padExtra = bType === 'biblically-accurate-squirrel' ? 10 : 2;
  var bossSpW = bossEntry ? bossEntry.img.naturalWidth : (bossRows[0].length + padExtra * 2);
  var bossSpH = bossEntry ? bossEntry.img.naturalHeight : (bossRows.length + padExtra * 2);
  var bossSourceImg = bossEntry ? bossEntry.img : bossIntroEnemyCanvas;
  if (!bossEntry) {
    if (bossIntroEnemyCanvas.width !== bossSpW || bossIntroEnemyCanvas.height !== bossSpH) {
      bossIntroEnemyCanvas.width = bossSpW;
      bossIntroEnemyCanvas.height = bossSpH;
    }
    bossIntroEnemyCtx.clearRect(0, 0, bossSpW, bossSpH);
    bossIntroEnemyCtx.imageSmoothingEnabled = false;
    drawSprite(
      bossIntroEnemyCtx,
      bossRows,
      getEnemyPalette(bType, null, false),
      padExtra,
      padExtra,
      false
    );
    drawEnemyExtras(bossIntroEnemyCtx, bType, padExtra, padExtra, bossRows[0].length, bossRows.length, null, anim.time);
  }

  ctx.imageSmoothingEnabled = false;
  if (bossCount >= 2) {
    // Multi-boss horde formation (back flankers first, front leader last)
    var formation = bossCount >= 3
      ? [
          { fx: -0.44, fy: -0.22 },
          { fx: 0.44,  fy: -0.14 },
          { fx: 0.0,   fy: 0.14 }
        ]
      : [
          { fx: 0.28,  fy: -0.14 },
          { fx: -0.26, fy: 0.12 }
        ];
    var formWUnits = bossCount >= 3 ? (bossSpW * 1.88) : (bossSpW * 1.54);
    var formHUnits = bossCount >= 3 ? (bossSpH * 1.36) : (bossSpH * 1.26);
    var hordeScale = Math.max(1, Math.min(7, Math.floor(Math.min(spriteZoneH / formHUnits, rightSpriteMaxW / formWUnits))));
    var hDrawW = bossSpW * hordeScale;
    var hDrawH = bossSpH * hordeScale;
    var formCenterY = Math.round(spriteCY);
    for (var fi = 0; fi < formation.length; fi++) {
      var off = formation[fi];
      var bx = Math.round(rightSpriteCX + off.fx * hDrawW - hDrawW * 0.5);
      var by = Math.round(formCenterY + off.fy * hDrawH - hDrawH * 0.5);
      ctx.drawImage(bossSourceImg, bx, by, hDrawW, hDrawH);
    }
    // Crisp horde count badge (e.g. x3) tucked cleanly above the squad
    var badgeText = '\u00d7' + bossCount;
    var badgeSize = Math.round(clamp(cw * 0.028, 12, 22, 16));
    ctx.font = '900 ' + badgeSize + 'px ' + theme.fontUi;
    var badgeX = Math.min(cw - edgePad - 18, Math.round(rightSpriteCX + formWUnits * hordeScale * 0.42));
    var badgeY = Math.max(spriteTop + 12, Math.round(formCenterY - formHUnits * hordeScale * 0.42));
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 4;
    ctx.strokeStyle = PAL.ink;
    ctx.strokeText(badgeText, badgeX, badgeY);
    ctx.fillStyle = '#fde047';
    ctx.fillText(badgeText, badgeX, badgeY);
  } else {
    var bossScale = Math.max(1, Math.min(9, Math.floor(Math.min(spriteZoneH / bossSpH, rightSpriteMaxW / bossSpW))));
    var bossDrawW = bossSpW * bossScale;
    var bossDrawH = bossSpH * bossScale;
    var bossDrawX = Math.round(rightSpriteCX - bossDrawW * 0.5);
    var bossDrawY = Math.max(spriteTop, Math.min(spriteBottom - bossDrawH, Math.round(spriteCY - bossDrawH * 0.5)));
    ctx.drawImage(bossSourceImg, bossDrawX, bossDrawY, bossDrawW, bossDrawH);
  }

  // Right nameplate: boss title (auto-fitted inside right trapezoid at nameY)
  var bossTitleText = String(bossIntro.title || '');
  fitBossIntroFontSize(ctx, bossTitleText, baseNameSize, 10, rightNameMaxW, '900');
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 5;
  ctx.strokeStyle = PAL.ink;
  ctx.strokeText(bossTitleText, rightNameCX, nameY, rightNameMaxW);
  ctx.fillStyle = (bossIntro.archId === 'boss' || bossIntro.archId === 'horde') ? bTheme.nameColor : '#f5c94c';
  ctx.fillText(bossTitleText, rightNameCX, nameY, rightNameMaxW);
  ctx.restore();

  // Center "VS" slam emblem (0.40s - 0.55s)
  if (elapsed >= 0.40) {
    // P10+: Gold & cyan lightning trim crackling around the Boss VS. screen and divider
    if (hasPrestigePerk(10)) {
      ctx.save();
      var boltSeed = Math.floor(anim.time * 14);
      // Crackle along the diagonal VS divider
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (var ly = 0; ly <= ch; ly += 18) {
        var frac = ly / Math.max(1, ch);
        var baseX = halfX + slant * (1 - 2 * frac);
        var jig = (((ly * 7 + boltSeed * 13) % 11) - 5) * 2.2;
        if (ly === 0) ctx.moveTo(baseX + jig, ly);
        else ctx.lineTo(baseX + jig, ly);
      }
      ctx.stroke();
      // Outer gold/cyan lightning frame trim
      ctx.strokeStyle = '#f5c94c';
      ctx.lineWidth = 4;
      ctx.strokeRect(4, 4, cw - 8, ch - 8);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(8, 8, cw - 16, ch - 16);
      ctx.restore();
    }

    var slamT = clamp((elapsed - 0.40) / 0.15, 0, 1, 1);
    var vsScale = slamT < 1
      ? (2.4 - 1.4 * slamT)
      : (1 + Math.sin(clamp((elapsed - 0.55) / 0.16, 0, 1, 1) * Math.PI) * 0.14);
    var vsSize = Math.round(clamp(Math.min(cw * 0.105, ch * 0.20), 30, 82, 58));

    ctx.save();
    ctx.translate(halfX, spriteCY);
    ctx.rotate(-0.14);
    ctx.scale(vsScale, vsScale);
    ctx.font = '900 italic ' + vsSize + 'px ' + theme.fontUi;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.lineWidth = Math.max(6, Math.round(vsSize * 0.14));
    ctx.strokeStyle = PAL.ink;
    // Hard outer pixel drop-shadow behind the angled "VS." seal
    ctx.fillStyle = PAL.ink;
    ctx.strokeText('VS.', 4, 5);
    ctx.fillText('VS.', 4, 5);
    ctx.strokeText('VS.', 0, 0);
    ctx.fillStyle = '#f5c94c';
    ctx.fillText('VS.', 0, 0);
    ctx.restore();
  }

  // Quick white flash right at the VS slam
  if (elapsed >= 0.40 && elapsed <= 0.58) {
    var flashA = (1 - (elapsed - 0.40) / 0.18) * 0.55;
    ctx.fillStyle = 'rgba(255, 255, 255, ' + flashA.toFixed(3) + ')';
    ctx.fillRect(0, 0, cw, ch);
  }

  // Footer wave pill + skip hint
  ctx.fillStyle = 'rgba(11, 17, 34, 0.92)';
  ctx.strokeStyle = '#f5c94c';
  ctx.lineWidth = 2;
  roundRectPath(ctx, pillX, pillY, pillW, pillH, 999);
  ctx.fill();
  ctx.stroke();

  ctx.font = '800 ' + subSize + 'px ' + theme.fontUi;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#f5c94c';
  ctx.fillText(subText, halfX, pillY + pillH * 0.5, pillW - 18);

  ctx.font = '600 ' + Math.round(clamp(cw * 0.016, 10, 12, 11)) + 'px ' + theme.fontUi;
  ctx.fillStyle = 'rgba(230, 237, 243, 0.72)';
  ctx.fillText('Click or Space to skip', halfX, ch - 10);

  ctx.restore();
}
function makeVictoryKingCanvas() {
  var pLvl = getPrestigeLevel();
  var crownH = getPrestigeCrownPixelHeight(pLvl);
  var hatOverhang = getHeadwearTopOverhang(state.equipped.head);
  var hasSecond = isTreasuryActive('second-crown');
  var bufW = pLvl >= 6 ? 56 : 44;
  var topMargin = Math.max(8, crownH + hatOverhang + (hasSecond ? 10 : 0) + 4);
  var bufH = Math.max(40, topMargin + 30);
  var buf = document.createElement('canvas');
  buf.width = bufW;
  buf.height = bufH;
  var bc = buf.getContext('2d');
  bc.imageSmoothingEnabled = false;
  var drawX = Math.floor((bufW - 24) / 2);
  drawKingPixel(
    bc,
    getEquippedItem('outfit'),
    state.equipped.face,
    state.equipped.head,
    state.equipped.prop,
    drawX,
    topMargin,
    {
      time: anim.time || 0,
      blinkOpen: 1,
      mood: 'royal',
      happy: true,
      paused: false,
      prestigeLevel: pLvl,
      secondCrown: hasSecond,
      equippedWeapon: state.equippedKingWeapon
    }
  );
  var scale = bufH > 54 ? 2 : 3;
  var cv = document.createElement('canvas');
  cv.width = bufW * scale;
  cv.height = bufH * scale;
  cv.className = 'ptk-victory-king-canvas';
  var tc = cv.getContext('2d');
  tc.imageSmoothingEnabled = false;
  tc.drawImage(buf, 0, 0, bufW, bufH, 0, 0, cv.width, cv.height);
  return cv;
}

function spawnVictoryBurst(cw, ch, cx, cy) {
  var cols = ['#f5c94c', '#fef08a', '#38bdf8', '#f472b6', '#4ade80', '#ffffff'];
  for (var i = 0; i < 14; i++) {
    var ang = (Math.PI * 2 * i) / 14 + (Math.random() - 0.5) * 0.28;
    var spd = 48 + Math.random() * 88;
    victoryCelebration.particles.push({
      x: cx,
      y: cy,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd - 24,
      size: i % 3 === 0 ? 4 : 3,
      color: cols[i % cols.length],
      kind: 'firework',
      life: 0.9 + Math.random() * 0.6,
      maxLife: 1.5
    });
  }
  if (victoryCelebration.particles.length > 72) {
    victoryCelebration.particles.splice(0, victoryCelebration.particles.length - 72);
  }
}

function stepVictoryCelebrationFx(rawDt) {
  var cv = el.victoryFxCanvas;
  if (!cv || !victoryCelebration.active) return;
  var cw = Math.max(1, Math.round(cv.clientWidth || cam.cw || 640));
  var ch = Math.max(1, Math.round(cv.clientHeight || cam.ch || 360));
  victoryCelebration.timer += rawDt;
  victoryCelebration.fireworkTimer -= rawDt;
  if (victoryCelebration.fireworkTimer <= 0) {
    victoryCelebration.fireworkTimer = 0.72 + Math.random() * 0.55;
    var fx = cw * (0.14 + Math.random() * 0.72);
    var fy = ch * (0.12 + Math.random() * 0.34);
    spawnVictoryBurst(cw, ch, fx, fy);
  }
  // Gentle falling golden breadcrumbs & confetti
  if (victoryCelebration.particles.length < 72 && Math.random() < rawDt * 18) {
    var crumbCols = ['#f5c94c', '#fef08a', '#fbbf24', '#f472b6', '#38bdf8'];
    victoryCelebration.particles.push({
      x: Math.random() * cw,
      y: -6,
      vx: (Math.random() - 0.5) * 26,
      vy: 34 + Math.random() * 44,
      size: Math.random() < 0.5 ? 3 : 4,
      color: crumbCols[Math.floor(Math.random() * crumbCols.length)],
      kind: 'crumb',
      life: 3.4,
      maxLife: 3.4
    });
  }
  for (var i = victoryCelebration.particles.length - 1; i >= 0; i--) {
    var p = victoryCelebration.particles[i];
    p.life -= rawDt;
    if (p.kind === 'firework') {
      p.vy += 95 * rawDt;
      p.vx *= Math.pow(0.92, rawDt * 60);
    } else {
      p.vx += Math.sin(victoryCelebration.timer * 3 + i) * 14 * rawDt;
    }
    p.x += p.vx * rawDt;
    p.y += p.vy * rawDt;
    if (p.life <= 0 || p.y > ch + 12) {
      victoryCelebration.particles.splice(i, 1);
    }
  }
}

function drawVictoryCelebrationFx() {
  var cv = el.victoryFxCanvas;
  if (!cv || !victoryCelebration.active) return;
  var cw = Math.max(1, Math.round(cv.clientWidth || cam.cw || 640));
  var ch = Math.max(1, Math.round(cv.clientHeight || cam.ch || 360));
  if (cv.width !== cw || cv.height !== ch) {
    cv.width = cw;
    cv.height = ch;
  }
  if (!victoryCelebration.ctx) {
    victoryCelebration.ctx = cv.getContext('2d');
  }
  var vctx = victoryCelebration.ctx;
  if (!vctx) return;
  vctx.clearRect(0, 0, cw, ch);
  vctx.imageSmoothingEnabled = false;
  for (var i = 0; i < victoryCelebration.particles.length; i++) {
    var p = victoryCelebration.particles[i];
    var alpha = clamp(p.life / Math.max(0.2, p.maxLife * 0.45), 0, 1, 1);
    var px = Math.round(p.x);
    var py = Math.round(p.y);
    var sz = Math.max(2, Math.round(p.size));
    vctx.globalAlpha = alpha;
    vctx.fillStyle = PAL.ink;
    vctx.fillRect(px - 1, py - 1, sz + 2, sz + 2);
    vctx.fillStyle = p.color;
    vctx.fillRect(px, py, sz, sz);
  }
  vctx.globalAlpha = 1;
}

function openVictoryCelebration(opts) {
  if (devBenchmarkActive) return;
  var o = opts || {};
  if (!el.victoryBackdrop) return;
  var curP = getPrestigeLevel();
  var atMaxP = curP >= CONFIG.prestige.maxPrestige;
  var nextP = atMaxP ? curP : (curP + 1);
  var nextCrown = getPrestigeCrownInfo(nextP);
  var nextPerk = null;
  if (!atMaxP && CONFIG.prestigeRewards && CONFIG.prestigeRewards.ladder) {
    for (var li = 0; li < CONFIG.prestigeRewards.ladder.length; li++) {
      if (CONFIG.prestigeRewards.ladder[li].minP === nextP) {
        nextPerk = CONFIG.prestigeRewards.ladder[li];
        break;
      }
    }
  }

  if (!el.optionsBackdrop.hidden) setOptionsOpen(false);
  if (!el.shopBackdrop.hidden) setShopOpen(false);
  if (el.bestiaryBackdrop && !el.bestiaryBackdrop.hidden) setBestiaryOpen(false);

  victoryCelebration.active = true;
  victoryCelebration.preview = Boolean(o.preview);
  victoryCelebration.pendingNextWave = Boolean(o.pendingNextWave);
  victoryCelebration.timer = 0;
  victoryCelebration.fireworkTimer = 0.08;
  victoryCelebration.particles = [];
  victoryCelebration.bonusGold = o.bonusGold || 0;

  if (el.victoryEyebrow) {
    el.victoryEyebrow.textContent = curP > 0
      ? ('Prestige ' + curP + ' Campaign Complete')
      : 'Campaign Complete';
  }
  if (el.victoryTitle) {
    el.victoryTitle.textContent = 'WAVE 100 CLEARED!';
  }
  if (el.victorySub) {
    el.victorySub.textContent = curP > 0
      ? ('Prestige ' + curP + ' conquered! The Biblically Accurate Squirrel has been honked into orbit \u2014 again.')
      : 'The Biblically Accurate Squirrel has been honked into orbit.';
  }
  if (el.victoryStage) {
    el.victoryStage.textContent = '';
    el.victoryStage.appendChild(makeVictoryKingCanvas());
  }
  if (el.victoryPayoffTitle && el.victoryPayoffDetail) {
    if (!atMaxP && (isPrestigeReady() || victoryCelebration.preview)) {
      el.victoryPayoffTitle.textContent = 'Royal Abdication Ready! (P' + nextP + ')';
      var perkBit = nextPerk ? (' \u00b7 Unlocks: ' + nextPerk.name) : '';
      el.victoryPayoffDetail.textContent = 'Next Crown: ' + nextCrown.title + perkBit + ' \u00b7 Permanent DMG & Gold multipliers await in the Crown tab.';
    } else {
      el.victoryPayoffTitle.textContent = 'Endless Mode Unlocked (W101+)';
      el.victoryPayoffDetail.textContent = 'Your sovereign stack is at peak Prestige! Push into Endless Mode for infinite chaos and bragging rights.';
    }
  }
  if (el.victoryCrownBtn) {
    el.victoryCrownBtn.hidden = atMaxP;
  }

  el.victoryBackdrop.hidden = false;
  var cw = Math.max(320, Math.round(el.victoryFxCanvas ? (el.victoryFxCanvas.clientWidth || cam.cw || 640) : 640));
  var ch = Math.max(240, Math.round(el.victoryFxCanvas ? (el.victoryFxCanvas.clientHeight || cam.ch || 360) : 360));
  spawnVictoryBurst(cw, ch, cw * 0.25, ch * 0.22);
  spawnVictoryBurst(cw, ch, cw * 0.75, ch * 0.24);
  drawVictoryCelebrationFx();
  sfxPrestigeFanfare();
  syncUI();
  syncLoop();
}

function closeVictoryCelebration(openCrownTab) {
  if (!victoryCelebration.active) return;
  var wasPreview = victoryCelebration.preview;
  var shouldBeginNext = !wasPreview && victoryCelebration.pendingNextWave && !state.waveInProgress && !state.userPaused && state.autoNextWave;
  victoryCelebration.active = false;
  victoryCelebration.preview = false;
  victoryCelebration.pendingNextWave = false;
  victoryCelebration.particles = [];
  if (el.victoryBackdrop) el.victoryBackdrop.hidden = true;
  sfxClick();
  if (shouldBeginNext) {
    beginWave();
  }
  if (openCrownTab) {
    activeShopTab = 'crown';
    setShopOpen(true);
  }
  syncUI();
  syncLoop();
  render(true);
}

function shouldRunLoop() {
  if (devBenchmarkActive) return false;
  if (shellSleeping || document.hidden || state.gameOver) return false;
  if (welcomeScreenOpen) return true;
  if (victoryCelebration.active) return true;
  return !isSimPaused();
}
function stepWelcomeAmbiance(dt) {
  anim.time += dt;
  if (anim.bounce > 0) anim.bounce = Math.max(0, anim.bounce - dt * 2.8);
  if (anim.kingAnimTimer > 0) anim.kingAnimTimer = Math.max(0, anim.kingAnimTimer - dt);
  if (anim.bubblePop > 0) anim.bubblePop = Math.max(0, anim.bubblePop - dt * 5.0);
  anim.blinkTimer -= dt;
  if (anim.blinkTimer <= 0) {
    anim.blinkOpen = 0;
    if (anim.blinkTimer <= -0.14) {
      anim.blinkOpen = 1;
      anim.blinkTimer = 2.6 + Math.random() * 2.8;
    }
  }
  var visRightPx = typeof getVisibleRightPx === 'function' ? getVisibleRightPx() : BUF_W;
  for (var ci = 0; ci < CLOUDS.length; ci++) {
    var cl = CLOUDS[ci];
    cl.x += cl.speed * dt;
    if (cl.x > visRightPx + 24) cl.x = -cl.w - 20;
  }
  if (welcomeBubble) {
    welcomeBubble.remaining -= dt;
    if (welcomeBubble.remaining <= 0) welcomeBubble = null;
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
}
function stopLoop() {
  if (rafId !== null) { window.cancelAnimationFrame(rafId); rafId = null; }
  lastFrameMs = null;
}
function tick(nowMs) {
  if (!shouldRunLoop()) { stopLoop(); render(true); return; }
  if (lastFrameMs === null) lastFrameMs = nowMs;
  var rawDt = Math.min(CONFIG.maxDtSec, Math.max(0, (nowMs - lastFrameMs) / 1000));
  lastFrameMs = nowMs;
  if (welcomeScreenOpen) {
    stepWelcomeAmbiance(rawDt);
    render(false);
    if (shouldRunLoop()) rafId = window.requestAnimationFrame(tick);
    else stopLoop();
    return;
  }
  if (anim.bossFlashTimer > 0) {
    anim.bossFlashTimer = Math.max(0, anim.bossFlashTimer - rawDt);
  }
  if (victoryCelebration.active) {
    anim.time += rawDt;
    stepVictoryCelebrationFx(rawDt);
    drawVictoryCelebrationFx();
    if (shouldRunLoop()) rafId = window.requestAnimationFrame(tick);
    else stopLoop();
    return;
  } else if (bossIntro.active) {
    anim.time += rawDt;
    bossIntro.timer = Math.max(0, bossIntro.timer - rawDt);
    var elapsed = bossIntro.duration - bossIntro.timer;
    if (!bossIntro.slammed && elapsed >= 0.40) {
      bossIntro.slammed = true;
      addShake(5.5);
    }
    if (anim.shakeMag > 0.05) {
      anim.shakeX = (Math.random() - 0.5) * anim.shakeMag * 2;
      anim.shakeY = (Math.random() - 0.5) * anim.shakeMag * 1.4;
      anim.shakeMag = Math.max(0, anim.shakeMag - rawDt * 18);
    } else {
      anim.shakeMag = 0; anim.shakeX = 0; anim.shakeY = 0;
    }
    if (bossIntro.timer <= 0) {
      bossIntro.active = false;
      bossIntro.timer = 0;
      bossIntro.slammed = false;
    }
  } else if (anim.bossHitStopTimer > 0) {
    anim.bossHitStopTimer = Math.max(0, anim.bossHitStopTimer - rawDt);
    var hsScale = (CONFIG.bossDefeatFanfare && CONFIG.bossDefeatFanfare.hitStopTimeScale) || 0.14;
    stepSim(rawDt * state.speed * hsScale);
  } else {
    stepSim(rawDt * state.speed);
  }
  uiSyncTimer += rawDt;
  if (uiSyncTimer >= 0.10) {
    syncUI();
  }
  render(false);
  if (shouldRunLoop()) rafId = window.requestAnimationFrame(tick);
  else stopLoop();
}
function syncLoop() {
  if (!shouldRunLoop()) { stopLoop(); render(true); }
  else if (rafId === null) { lastFrameMs = null; rafId = window.requestAnimationFrame(tick); }
}

