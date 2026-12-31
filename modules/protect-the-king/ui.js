'use strict';
// Honk & Hold — Shop UI, Icons, HUD, Player Actions, Persistence & Bootstrap
if (!window.PTK_CONFIG || !window.PTK_STATIC) {
  throw new Error('[protect-the-king] Missing ./config.js');
}

var trophyFilter = 'all';

function getCanvasAlphaBounds(canvas) {
  var w = canvas.width;
  var h = canvas.height;
  var c = canvas.getContext('2d');
  var data = c.getImageData(0, 0, w, h).data;
  var minX = w, minY = h, maxX = -1, maxY = -1;
  for (var y = 0; y < h; y++) {
    var rowOff = y * w * 4;
    for (var x = 0; x < w; x++) {
      if (data[rowOff + x * 4 + 3] > 0) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < minX || maxY < minY) return null;
  return { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 };
}

function makeWardrobeThumb(slot, item) {
  var thumbSize = 60;
  var cv = document.createElement('canvas');
  cv.width = thumbSize;
  cv.height = thumbSize;
  cv.className = slot === 'prop' ? 'ptk-thumb ptk-thumb-prop' : 'ptk-thumb ptk-thumb-wardrobe';
  var tc = cv.getContext('2d');
  tc.imageSmoothingEnabled = false;

  if (slot === 'prop') {
    var propSp = KING_PROP_SPRITES[item.id];
    if (propSp) {
      var rows = propSp.rows;
      var ph = rows.length;
      var pw = rows[0].length;
      var minX = pw, minY = ph, maxX = -1, maxY = -1;
      for (var by = 0; by < ph; by++) {
        var bRow = rows[by];
        for (var bx = 0; bx < bRow.length; bx++) {
          var bCh = bRow[bx];
          if (bCh === '.' || bCh === ' ') continue;
          if (!propSp.pal[bCh]) continue;
          if (bx < minX) minX = bx;
          if (bx > maxX) maxX = bx;
          if (by < minY) minY = by;
          if (by > maxY) maxY = by;
        }
      }
      if (maxX >= minX && maxY >= minY) {
        var trimW = maxX - minX + 1;
        var trimH = maxY - minY + 1;
        // Fill ~65-80% of the 60x60 frame at exact integer pixel scale with clean outer padding
        var scale = Math.max(1, Math.min(4, Math.floor(48 / Math.max(trimW, trimH))));
        var drawW = trimW * scale;
        var drawH = trimH * scale;
        var ox = Math.floor((thumbSize - drawW) / 2);
        var oy = Math.floor((thumbSize - drawH) / 2);
        for (var ry = minY; ry <= maxY; ry++) {
          var row = rows[ry];
          for (var rx = minX; rx <= maxX; rx++) {
            var ch = row[rx];
            if (ch === '.' || ch === ' ') continue;
            var col = propSp.pal[ch];
            if (col) pxRect(tc, ox + (rx - minX) * scale, oy + (ry - minY) * scale, scale, scale, col);
          }
        }
      }
      return cv;
    }
  }

  // Generous integer-snapped scratch buffer (48x48) so tall hats, billowing capes & face gags never clip
  var buf = document.createElement('canvas');
  buf.width = 48;
  buf.height = 48;
  var bc = buf.getContext('2d');
  bc.imageSmoothingEnabled = false;
  var baseX = 12;
  var baseY = 15;
  var baseOutfit = CONFIG.WARDROBE_CATALOG.outfit[0];
  if (slot === 'outfit') {
    drawKingPixel(bc, item, 'none', 'none', 'none', baseX, baseY, { time: 0, blinkOpen: 1, mood: 'smug', paused: true });
  } else if (slot === 'head') {
    drawKingPixel(bc, baseOutfit, 'none', item.id, 'none', baseX, baseY, { time: 0, blinkOpen: 1, mood: 'smug', paused: true });
  } else if (slot === 'face') {
    drawKingPixel(bc, baseOutfit, item.id, 'none', 'none', baseX, baseY, { time: 0, blinkOpen: 1, mood: 'smug', paused: true });
  } else {
    drawKingPixel(bc, baseOutfit, 'none', 'none', 'none', baseX, baseY, { time: 0, blinkOpen: 1, mood: 'smug', paused: true });
  }

  var bounds = getCanvasAlphaBounds(buf);
  if (!bounds) return cv;

  var viewScale = 2;
  var maxLog = Math.floor(thumbSize / viewScale); // 30 logical pixels at crisp 2x scale
  if (bounds.w <= maxLog && bounds.h <= maxLog) {
    // Entire goose + cosmetic fits cleanly inside 60x60 at exact 2x integer scale
    var dstW = bounds.w * viewScale;
    var dstH = bounds.h * viewScale;
    var dstX = Math.floor((thumbSize - dstW) / 2);
    var dstY = Math.floor((thumbSize - dstH) / 2);
    tc.drawImage(buf, bounds.x, bounds.y, bounds.w, bounds.h, dstX, dstY, dstW, dstH);
  } else if (slot === 'head' || slot === 'face') {
    // Tall hats / bread-collar: frame crisp 2x upper portrait anchored 1px above the tallest pixel (zero top clipping)
    var srcW = Math.min(buf.width, maxLog);
    var srcH = Math.min(buf.height, maxLog);
    var centerX = bounds.x + bounds.w * 0.5;
    var srcX = Math.max(0, Math.min(buf.width - srcW, Math.round(centerX - srcW * 0.5)));
    var srcY = Math.max(0, Math.min(buf.height - srcH, bounds.y - 1));
    tc.drawImage(buf, srcX, srcY, srcW, srcH, 0, 0, srcW * viewScale, srcH * viewScale);
  } else {
    // Safety fallback for unusually wide items: exact integer scale without clipping
    var fitScale = Math.max(1, Math.floor(thumbSize / Math.max(bounds.w, bounds.h)));
    var fW = bounds.w * fitScale;
    var fH = bounds.h * fitScale;
    tc.drawImage(buf, bounds.x, bounds.y, bounds.w, bounds.h, Math.floor((thumbSize - fW) / 2), Math.floor((thumbSize - fH) / 2), fW, fH);
  }
  return cv;
}

function makeGoosePreviewCanvas(prestigeOverride) {
  var pLvl = typeof prestigeOverride === 'number' ? prestigeOverride : getPrestigeLevel();
  var crownH = getPrestigeCrownPixelHeight(pLvl);
  var hatOverhang = getHeadwearTopOverhang(state.equipped.head);
  var hasSecond = isTreasuryActive('second-crown');
  var leftPad = pLvl >= 6 ? 18 : 10;
  var rightPad = pLvl >= 6 ? 18 : 14;
  var topMargin = Math.max(10, crownH + hatOverhang + (hasSecond ? 10 : 0) + 5);
  var botPad = 3;
  var bufW = leftPad + 24 + rightPad;
  var bufH = Math.max(42, topMargin + 28 + botPad);
  var buf = document.createElement('canvas');
  buf.width = bufW;
  buf.height = bufH;
  var bc = buf.getContext('2d');
  bc.imageSmoothingEnabled = false;
  var outfit = getEquippedItem('outfit');
  drawKingPixel(bc, outfit, state.equipped.face, state.equipped.head, state.equipped.prop, leftPad, topMargin, {
    time: anim.time || 0,
    blinkOpen: 1,
    mood: getAutoPersonality(),
    paused: false,
    prestigeLevel: pLvl,
    secondCrown: hasSecond
  });

  // Trim to actual non-empty pixel bounds (+1px breathing pad) and render at strict integer scale
  var bounds = getCanvasAlphaBounds(buf);
  var sx = bounds ? Math.max(0, bounds.x - 1) : 0;
  var sy = bounds ? Math.max(0, bounds.y - 1) : 0;
  var sw = bounds ? Math.min(bufW - sx, bounds.w + 2) : bufW;
  var sh = bounds ? Math.min(bufH - sy, bounds.h + 2) : bufH;
  var scale = (sw * 2 <= 96 && sh * 2 <= 104) ? 2 : 1;

  var cv = document.createElement('canvas');
  cv.width = sw * scale;
  cv.height = sh * scale;
  cv.style.width = cv.width + 'px';
  cv.style.height = cv.height + 'px';
  cv.className = 'ptk-goose-preview-canvas';
  var tc = cv.getContext('2d');
  tc.imageSmoothingEnabled = false;
  tc.drawImage(buf, sx, sy, sw, sh, 0, 0, cv.width, cv.height);
  return cv;
}

function makeTreasuryThumb(itemId) {
  var cv = document.createElement('canvas');
  cv.width = 24;
  cv.height = 24;
  cv.className = 'ptk-thumb';
  var tc = cv.getContext('2d');
  tc.imageSmoothingEnabled = false;
  if (itemId === 'velvet-carpet') {
    pxRect(tc, 2, 6, 20, 12, PAL.ink);
    pxRect(tc, 3, 7, 18, 1, '#d9a838');
    pxRect(tc, 3, 8, 18, 8, '#b82236');
    pxRect(tc, 3, 14, 18, 2, '#8f1829');
    pxRect(tc, 3, 11, 18, 2, '#cf3345');
    // Subtle woven diamond + gold stitches + bottom tassels
    pxRect(tc, 7, 10, 2, 4, '#9e1b2d');
    pxRect(tc, 15, 10, 2, 4, '#9e1b2d');
    pxRect(tc, 7, 11, 2, 2, '#d9a838');
    pxRect(tc, 15, 11, 2, 2, '#d9a838');
    pxRect(tc, 3, 16, 18, 1, '#f5c94c');
    pxRect(tc, 5, 18, 2, 2, '#f5c94c');
    pxRect(tc, 11, 18, 2, 2, '#f5c94c');
    pxRect(tc, 17, 18, 2, 2, '#f5c94c');
  } else if (itemId === 'gold-moat') {
    pxRect(tc, 2, 12, 20, 8, PAL.ink);
    pxRect(tc, 3, 13, 18, 1, '#606d7d');
    pxRect(tc, 3, 14, 18, 1, '#7a4f0a');
    pxRect(tc, 3, 15, 18, 4, '#c98f1d');
    pxRect(tc, 4, 15, 16, 2, '#f5c94c');
    pxRect(tc, 6, 16, 6, 1, '#fff2b2');
    pxRect(tc, 14, 15, 4, 1, '#fff2b2');
    pxRect(tc, 8, 9, 1, 1, '#ffffff');
    pxRect(tc, 15, 7, 2, 2, '#fff2b2');
  } else if (itemId === 'tiny-pigeons') {
    pxRect(tc, 4, 11, 10, 6, PAL.ink);
    pxRect(tc, 5, 12, 8, 4, '#94a3b8');
    pxRect(tc, 6, 13, 4, 2, '#334155');
    pxRect(tc, 10, 12, 3, 2, '#2dd4bf');
    pxRect(tc, 9, 7, 5, 5, PAL.ink);
    pxRect(tc, 10, 8, 3, 3, '#cbd5e1');
    pxRect(tc, 12, 9, 1, 1, '#ffffff');
    pxRect(tc, 10, 6, 4, 2, '#334155');
    pxRect(tc, 11, 6, 2, 1, '#ffffff');
    pxRect(tc, 7, 17, 1, 3, '#ea580c');
    pxRect(tc, 11, 17, 1, 3, '#ea580c');
    pxRect(tc, 14, 10, 4, 3, PAL.ink);
    pxRect(tc, 16, 11, 1, 1, '#7dd3fc');
    pxRect(tc, 18, 7, 3, 3, '#ffffff');
    pxRect(tc, 19, 5, 1, 7, '#fff6d6');
    pxRect(tc, 16, 8, 7, 1, '#fff6d6');
  } else if (itemId === 'hired-hypeman') {
    pxRect(tc, 5, 4, 7, 3, PAL.ink);
    pxRect(tc, 6, 5, 5, 1, '#b82236');
    pxRect(tc, 4, 3, 2, 2, '#fff2b2');
    pxRect(tc, 5, 7, 6, 5, PAL.ink);
    pxRect(tc, 6, 8, 4, 3, PAL.skin);
    pxRect(tc, 5, 12, 7, 7, PAL.ink);
    pxRect(tc, 6, 13, 5, 5, '#b82236');
    pxRect(tc, 8, 13, 2, 5, '#f5c94c');
    pxRect(tc, 12, 9, 4, 2, '#f5c94c');
    pxRect(tc, 15, 7, 3, 4, '#fff2b2');
    pxRect(tc, 19, 3, 2, 2, '#f5c94c');
    pxRect(tc, 20, 1, 1, 3, '#fff2b2');
  } else if (itemId === 'diamond-pebbles') {
    pxRect(tc, 10, 3, 4, 18, PAL.ink);
    pxRect(tc, 5, 8, 14, 8, PAL.ink);
    pxRect(tc, 10, 4, 4, 2, '#ffffff');
    pxRect(tc, 8, 6, 8, 4, '#a5f3fc');
    pxRect(tc, 6, 10, 12, 4, '#5eead4');
    pxRect(tc, 8, 14, 8, 4, '#a5f3fc');
    pxRect(tc, 10, 18, 4, 2, '#f5c94c');
  } else if (itemId === 'disco-moon') {
    pxRect(tc, 11, 0, 2, 5, '#94a3b8');
    pxRect(tc, 7, 5, 10, 14, PAL.ink);
    pxRect(tc, 5, 7, 14, 10, PAL.ink);
    pxRect(tc, 7, 7, 10, 10, '#cbd5e1');
    pxRect(tc, 7, 7, 3, 3, '#ffffff');
    pxRect(tc, 14, 7, 3, 3, '#f5c94c');
    pxRect(tc, 10, 10, 4, 4, '#7dd3fc');
    pxRect(tc, 7, 14, 3, 3, '#c4b5fd');
    pxRect(tc, 14, 14, 3, 3, '#64748b');
    pxRect(tc, 2, 4, 2, 2, '#fff2b2');
    pxRect(tc, 20, 18, 2, 2, '#7dd3fc');
  } else if (itemId === 'second-crown') {
    pxRect(tc, 4, 7, 16, 12, PAL.ink);
    pxRect(tc, 5, 6, 2, 2, '#ffffff');
    pxRect(tc, 11, 5, 2, 2, '#ffffff');
    pxRect(tc, 17, 6, 2, 2, '#ffffff');
    pxRect(tc, 5, 8, 14, 8, '#f5c94c');
    pxRect(tc, 5, 8, 14, 2, '#fff2b2');
    pxRect(tc, 5, 15, 14, 2, '#c48a1a');
    pxRect(tc, 6, 12, 2, 2, '#e11d48');
    pxRect(tc, 11, 12, 2, 2, '#38bdf8');
    pxRect(tc, 16, 12, 2, 2, '#34d399');
  } else if (itemId === 'golden-rain') {
    pxRect(tc, 3, 4, 3, 1, '#f5c94c');
    pxRect(tc, 14, 3, 2, 2, '#f4a3b5');
    pxRect(tc, 9, 9, 3, 1, '#7dd3fc');
    pxRect(tc, 18, 10, 2, 2, '#fff2b2');
    pxRect(tc, 5, 15, 2, 2, '#c4b5fd');
    pxRect(tc, 12, 16, 3, 1, '#f5c94c');
    pxRect(tc, 18, 18, 2, 2, '#f4a3b5');
  } else if (itemId === 'laser-lawn') {
    pxRect(tc, 2, 9, 20, 6, PAL.ink);
    pxRect(tc, 3, 11, 5, 2, '#5b9ef0');
    pxRect(tc, 8, 11, 5, 2, '#b68df5');
    pxRect(tc, 13, 11, 5, 2, '#5de4c7');
    pxRect(tc, 18, 11, 3, 2, '#f5c94c');
    pxRect(tc, 5, 11, 2, 1, '#ffffff');
    pxRect(tc, 14, 11, 2, 1, '#ffffff');
  } else if (itemId === 'floating-yacht') {
    pxRect(tc, 11, 3, 1, 3, '#d9a838');
    pxRect(tc, 8, 3, 3, 2, '#b82236');
    pxRect(tc, 3, 6, 18, 8, PAL.ink);
    pxRect(tc, 4, 7, 16, 6, '#f5c94c');
    pxRect(tc, 6, 7, 12, 2, '#fff2b2');
    pxRect(tc, 4, 10, 16, 1, '#b82236');
    pxRect(tc, 4, 11, 16, 2, '#b87f16');
    pxRect(tc, 1, 7, 3, 6, '#b82236');
    pxRect(tc, 7, 15, 10, 5, PAL.ink);
    pxRect(tc, 8, 16, 8, 3, '#2a2238');
    pxRect(tc, 9, 17, 2, 1, '#ffe89a');
    pxRect(tc, 13, 17, 2, 1, '#ffe89a');
  } else if (itemId === 'solid-gold-sky') {
    pxRect(tc, 4, 12, 11, 1, '#d9a838');
    pxRect(tc, 14, 6, 1, 7, '#d9a838');
    pxRect(tc, 14, 6, 5, 1, '#d9a838');
    pxRect(tc, 4, 11, 2, 2, '#fff2b2');
    pxRect(tc, 9, 9, 2, 2, '#ffffff');
    pxRect(tc, 14, 12, 2, 2, '#f5c94c');
    pxRect(tc, 14, 5, 2, 2, '#ffffff');
    pxRect(tc, 19, 6, 2, 2, '#fff2b2');
    pxRect(tc, 14, 2, 3, 1, '#f5c94c');
  } else {
    pxRect(tc, 5, 5, 14, 14, PAL.ink);
    pxRect(tc, 6, 6, 12, 12, '#f5c94c');
    pxRect(tc, 8, 8, 8, 8, '#8f1829');
    pxRect(tc, 9, 10, 6, 3, '#f5c94c');
    pxRect(tc, 9, 9, 1, 1, '#fff2b2');
    pxRect(tc, 11, 8, 2, 2, '#fff2b2');
    pxRect(tc, 14, 9, 1, 1, '#fff2b2');
  }
  return cv;
}

function makeTowerThumb(type, level) {
  var cv = document.createElement('canvas');
  cv.width = 24;
  cv.height = 24;
  cv.className = 'ptk-thumb';
  var tc = cv.getContext('2d');
  tc.imageSmoothingEnabled = false;
  var lvl = level || 1;
  var spriteEntry = getLoadedTowerSpriteEntry(type, lvl);
  if (spriteEntry) {
    if (type === 'alchemist' && typeof drawBadgerOutlinedFitted === 'function') {
      drawBadgerOutlinedFitted(tc, spriteEntry, lvl, 0, 0, cv.width, cv.height);
    } else if (type === 'ballista' && typeof drawPorcupineOutlinedFitted === 'function') {
      drawPorcupineOutlinedFitted(tc, spriteEntry, lvl, 0, 0, cv.width, cv.height);
    } else if (type === 'archer' && typeof drawSongbirdSheetFitted === 'function') {
      drawSongbirdSheetFitted(tc, spriteEntry, lvl, 0, 0, cv.width, cv.height);
    } else {
      drawSpriteFitted(tc, spriteEntry, 0, 0, cv.width, cv.height);
    }
    return cv;
  }
  if (type === 'archer') {
    pxRect(tc, 6, 9, 12, 12, PAL.ink);
    pxRect(tc, 7, 10, 10, 10, lvl >= 3 ? PAL.stoneMid : PAL.woodMid);
    pxRect(tc, 7, 10, 2, 10, lvl >= 3 ? PAL.stoneLit : PAL.woodLit);
    var rc = lvl >= 3 ? PAL.blue : PAL.stoneLit;
    pxRect(tc, 4, 6, 16, 3, PAL.ink);
    pxRect(tc, 5, 7, 14, 1, rc);
    pxRect(tc, 7, 4, 10, 2, PAL.ink);
    pxRect(tc, 8, 5, 8, 1, lvl >= 4 ? PAL.goldMid : rc);
    pxRect(tc, 13, 12, 2, 2, PAL.white);
    pxRect(tc, 15, 11, 2, 5, PAL.woodLit);
  } else if (type === 'tar') {
    var gm = isTreasuryActive('gold-moat');
    pxRect(tc, 7, 15, 3, 6, PAL.ink);
    pxRect(tc, 14, 15, 3, 6, PAL.ink);
    pxRect(tc, 9, 15, 6, 5, PAL.stoneDark);
    pxRect(tc, 5, 10, 14, 6, PAL.ink);
    pxRect(tc, 6, 11, 12, 4, gm ? PAL.goldDark : PAL.ironDark);
    pxRect(tc, 6, 11, 12, 1, gm ? PAL.goldLit : PAL.amber);
    pxRect(tc, 10, 5, 4, 5, PAL.flame);
    pxRect(tc, 11, 6, 2, 3, PAL.goldLit);
  } else if (type === 'mortar') {
    pxRect(tc, 5, 13, 14, 8, PAL.ink);
    pxRect(tc, 6, 14, 12, 6, lvl >= 3 ? PAL.ironMid : PAL.stoneMid);
    pxRect(tc, 6, 14, 12, 1, lvl >= 3 ? PAL.ironLit : PAL.stoneLit);
    pxRect(tc, 9, 8, 7, 6, PAL.ink);
    pxRect(tc, 12, 5, 7, 6, PAL.ink);
    pxRect(tc, 10, 9, 6, 3, PAL.ironDark);
    pxRect(tc, 13, 6, 5, 3, PAL.ironLit);
    if (lvl >= 3) pxRect(tc, 11, 9, 3, 2, PAL.goldMid);
  } else if (type === 'frost') {
    pxRect(tc, 6, 17, 12, 4, PAL.ink);
    pxRect(tc, 7, 18, 10, 2, PAL.stoneMid);
    pxRect(tc, 8, 6, 8, 12, PAL.ink);
    pxRect(tc, 9, 7, 6, 10, '#0284c7');
    pxRect(tc, 9, 7, 2, 10, '#bae6fd');
    pxRect(tc, 10, 3, 4, 4, PAL.ink);
    pxRect(tc, 11, 4, 2, 3, '#e0f2fe');
  } else if (type === 'alchemist') {
    pxRect(tc, 5, 14, 14, 7, PAL.ink);
    pxRect(tc, 6, 15, 12, 5, PAL.woodMid);
    pxRect(tc, 8, 7, 8, 8, PAL.ink);
    pxRect(tc, 9, 8, 6, 6, '#4ade80');
    pxRect(tc, 10, 4, 4, 4, PAL.stoneHi);
    pxRect(tc, 11, 2, 2, 2, '#bbf7d0');
  } else {
    // ballista
    pxRect(tc, 5, 13, 14, 8, PAL.ink);
    pxRect(tc, 6, 14, 12, 6, lvl >= 3 ? PAL.ironMid : PAL.woodMid);
    pxRect(tc, 9, 5, 3, 9, PAL.ink);
    pxRect(tc, 10, 6, 1, 7, PAL.woodLit);
    pxRect(tc, 6, 9, 13, 3, PAL.ink);
    pxRect(tc, 7, 10, 11, 1, PAL.stoneHi);
    pxRect(tc, 16, 9, 2, 3, PAL.white);
  }
  return cv;
}

function getShopRenderKey() {
  var slots = state.towerSlots || [];
  var hasEmptySlot = false;
  var slotSnap = [];
  var towerUpgBits = '';
  var towerTalAffBits = '';
  for (var tsi = 0; tsi < CONFIG.towerSlots.length; tsi++) {
    var tw = slots[tsi];
    if (!tw) {
      hasEmptySlot = true;
      slotSnap.push('-');
      towerUpgBits += '0';
      towerTalAffBits += '0';
    } else {
      var twRank = Math.max(1, Math.floor(tw.rank || 1));
      var twTalSnap = tw.talents ? Object.keys(tw.talents).sort().join('.') : '';
      slotSnap.push(tw.type[0] + twRank + (tw.branch || '') + (tw.targetMode ? tw.targetMode[0] : 'f') + (tw.autoBuy ? 'A' : '') + '[' + twTalSnap + ']');
      var tPlan = getBuyPlan(state.gold, getTowerRankFirstCost(tw.type, twRank), CONFIG.ranking.costGrowth, buyQty);
      if (buyQty === 'max' && tsi === selectedTowerSlot) {
        towerUpgBits += '(' + tPlan.qty + ')';
      } else {
        towerUpgBits += tPlan.affordable ? '1' : '0';
      }
      towerTalAffBits += canAffordAnyTalentForTower(tw) ? '1' : '0';
    }
  }
  var towerBuildBits = '';
  for (var tti = 0; tti < TOWER_TYPE_ORDER.length; tti++) {
    towerBuildBits += (hasEmptySlot && state.gold >= getTowerBuildCost(TOWER_TYPE_ORDER[tti])) ? '1' : '0';
  }
  var wallPlan = getBuyPlan(state.gold, getWallRankFirstCost(state.wallRank), CONFIG.ranking.wallCostGrowth, buyQty);
  var wallBit = buyQty === 'max' && activeShopTab === 'defenses' ? ('(' + wallPlan.qty + ')') : (wallPlan.affordable ? '1' : '0');
  var upgBits = wallBit;
  var selTowerForKey = slots[selectedTowerSlot] || null;
  var selSlotTalBits = '';
  if (selTowerForKey) {
    for (var ti = 0; ti < CONFIG.talents.length; ti++) {
      var tal = CONFIG.talents[ti];
      if (tal.tree !== selTowerForKey.type) continue;
      if (hasTowerTalent(selTowerForKey, tal.id)) {
        selSlotTalBits += 'M';
      } else if (isTowerTalentExcluded(selTowerForKey, tal)) {
        selSlotTalBits += 'X';
      } else if (!isTowerTalentUnlocked(selTowerForKey, tal)) {
        selSlotTalBits += 'L';
      } else {
        selSlotTalBits += state.gold >= tal.cost ? 'A' : 'U';
      }
    }
  }
  var selWid = KING_WEAPON_BY_ID[selectedKingWeapon] ? selectedKingWeapon : (state.equippedKingWeapon || 'butter-knife');
  var selWTals = getWeaponTalentsList(selWid);
  var kingTalBits = '';
  for (var kti = 0; kti < selWTals.length; kti++) {
    var ktal = selWTals[kti];
    if (hasKingTalent(ktal.id)) {
      kingTalBits += 'M';
    } else if (isTalentExcludedByTier(ktal)) {
      kingTalBits += 'X';
    } else if (!isTalentUnlocked(ktal)) {
      kingTalBits += 'L';
    } else {
      kingTalBits += state.gold >= ktal.cost ? 'A' : 'U';
    }
  }
  var anyOwnedKingTalAff = '0';
  var ownedKingTalAffBits = '';
  for (var okwi = 0; okwi < CONFIG.kingArsenal.length; okwi++) {
    var okw = CONFIG.kingArsenal[okwi];
    var okwHasAff = '0';
    if (isKingWeaponPrestigeUnlocked(okw) && getKingWeaponRank(okw.id) >= 1) {
      var okwTals = getWeaponTalentsList(okw.id);
      for (var okti = 0; okti < okwTals.length; okti++) {
        var okt = okwTals[okti];
        if (!hasKingTalent(okt.id) && isTalentUnlocked(okt) && state.gold >= okt.cost) {
          okwHasAff = '1';
          anyOwnedKingTalAff = '1';
          break;
        }
      }
    }
    ownedKingTalAffBits += okwHasAff;
  }
  var curKingRank = Math.max(1, Math.floor(state.kingRank || 1));
  var krPlan = getKingRankBuyPlan(buyQty, state.gold);
  var kingRankBit = krPlan.capped
    ? 'M'
    : ((buyQty === 'max' && activeShopTab === 'arsenal')
      ? ('(' + krPlan.qty + ')')
      : (krPlan.affordable ? 'A' : 'U'));
  var trBits = '';
  var trDisBits = '';
  for (var tri = 0; tri < CONFIG.treasury.length; tri++) {
    var tr = CONFIG.treasury[tri];
    trBits += (!hasTreasury(tr.id) && state.gold >= tr.cost) ? '1' : '0';
    trDisBits += (hasTreasury(tr.id) && !isTreasuryActive(tr.id)) ? '1' : '0';
  }
  var wardBits = '';
  for (var si = 0; si < SLOT_ORDER.length; si++) {
    var slot = SLOT_ORDER[si];
    var list = CONFIG.WARDROBE_CATALOG[slot];
    for (var wi = 0; wi < list.length; wi++) {
      wardBits += (state.ownedItems[slot].indexOf(list[wi].id) === -1 && state.gold >= list[wi].cost) ? '1' : '0';
    }
  }
  var kingWeaponSnap = [];
  var kingWeaponBits = '';
  for (var kwi = 0; kwi < CONFIG.kingArsenal.length; kwi++) {
    var kw = CONFIG.kingArsenal[kwi];
    var kwTier = getKingWeaponRank(kw.id);
    kingWeaponSnap.push(kwTier);
    if (!isKingWeaponPrestigeUnlocked(kw)) {
      kingWeaponBits += 'P';
    } else if (kwTier <= 0) {
      kingWeaponBits += state.gold >= kw.unlockCost ? '1' : '0';
    } else if (kwTier === 1 && kw.augment) {
      kingWeaponBits += state.gold >= kw.augment.cost ? 'A' : 'a';
    } else {
      kingWeaponBits += 'M';
    }
  }
  var kingTalentKey = Object.keys(state.kingTalents || {}).sort().map(function (k) { return k + ':' + state.kingTalents[k]; }).join(',');
  var treasuryKey = Object.keys(state.treasury || {}).sort().join(',');
  var trophyBits = '';
  var trophyProgKey = '';
  for (var tf = 0; tf < CONFIG.trophies.length; tf++) {
    var trObj = CONFIG.trophies[tf];
    var isTrUnlocked = Boolean(state.trophies && state.trophies[trObj.id]);
    trophyBits += isTrUnlocked ? '1' : '0';
    if (activeShopTab === 'trophies' && !isTrUnlocked && !trObj.secret) {
      var trVal = getTrophyProgress(trObj);
      var trBucket = trObj.target > 20 ? Math.min(20, Math.floor((trVal / trObj.target) * 20)) : Math.min(trObj.target, trVal);
      trophyProgKey += trBucket + ',';
    }
  }
  var nameTagAffBit = (!state.nameUnlocked && state.gold >= CONFIG.nameTagCost) ? '1' : '0';
  return [
    activeShopTab, arsenalSubTab, buyQty, selectedTowerSlot, selectedKingWeapon,
    selectedTalentId,
    state.autoBuyEnabled ? 1 : 0, state.autoBuyKing ? 1 : 0, state.autoBuyWall ? 1 : 0,
    state.equippedKingWeapon, kingWeaponSnap.join(','), kingWeaponBits,
    state.wallLevel, state.wallRank,
    slotSnap.join(','), towerBuildBits, towerUpgBits, towerTalAffBits,
    activeShopTab === 'defenses' ? Math.round((state.wallHp / Math.max(1, getWallSpec().maxHp)) * 20) : 0,
    state.nameUnlocked ? 1 : 0, state.kingName || '', nameTagAffBit, state.gameOver ? 1 : 0,
    state.ownedItems.head.length, state.ownedItems.outfit.length,
    state.ownedItems.face.length, state.ownedItems.prop.length,
    state.equipped.head, state.equipped.outfit, state.equipped.face, state.equipped.prop,
    getPrestigeLevel(), getMaxPicksForTier(1) + ',' + getMaxPicksForTier(2) + ',' + getMaxPicksForTier(3), state.prestigeBestWave || 1, state.totalAbdications || 0,
    isPrestigeReady() ? 1 : 0, activeShopTab === 'crown' ? Math.max(0, (state.bestWave || 1) - 1) : 0, crownConfirmOpen ? 1 : 0,
    trophyBits, trophyProgKey, activeShopTab === 'trophies' ? state.wave : 0, activeShopTab === 'trophies' ? trophyFilter : '',
    kingTalentKey, kingTalBits, anyOwnedKingTalAff, ownedKingTalAffBits, curKingRank, kingRankBit,
    treasuryKey, trDisBits, upgBits, selSlotTalBits, trBits, wardBits
  ].join('|');
}

function makeShopCard(title, sub, actionLabel, disabled, isEquipped, tagText, tagClass, thumbEl, onClick) {
  var isBuyAction = actionLabel.indexOf('Buy') === 0;
  var card = document.createElement('div');
  card.className = 'ptk-shop-card' + (isEquipped ? ' is-equipped' : (!disabled && isBuyAction ? ' is-affordable' : ''));
  if (thumbEl) card.appendChild(thumbEl);

  var info = document.createElement('div');
  info.className = 'ptk-shop-info';
  var trow = document.createElement('div');
  trow.className = 'ptk-shop-title-row';
  var n = document.createElement('span');
  n.className = 'ptk-shop-name';
  n.textContent = title;
  trow.appendChild(n);
  if (tagText) {
    var tg = document.createElement('span');
    tg.className = 'ptk-tag ' + (tagClass || '');
    tg.textContent = tagText;
    trow.appendChild(tg);
  }
  var s = document.createElement('span');
  s.className = 'ptk-shop-sub';
  s.textContent = sub;
  info.appendChild(trow);
  info.appendChild(s);

  var btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'ptk-btn' + (!disabled && !isEquipped ? ' ptk-btn-buy' : '');
  btn.textContent = actionLabel;
  btn.disabled = disabled;
  if (onClick && !disabled) btn.addEventListener('click', onClick);

  card.appendChild(info);
  card.appendChild(btn);
  return card;
}

function setShopTabState(btn, isActive, hasAction) {
  btn.classList.toggle('is-active', isActive);
  btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
  var dot = btn.querySelector('.ptk-tab-dot');
  if (hasAction) {
    if (!dot) {
      dot = document.createElement('span');
      dot.className = 'ptk-tab-dot';
      dot.setAttribute('aria-hidden', 'true');
      btn.appendChild(dot);
    }
  } else if (dot) {
    dot.remove();
  }
}

function getShopTabActionable() {
  var canArsenal = false;
  var canTowers = false;
  var canDefenses = false;
  var canCrown = isPrestigeReady();

  if (!state.gameOver) {
    for (var kwi = 0; kwi < CONFIG.kingArsenal.length; kwi++) {
      var kw = CONFIG.kingArsenal[kwi];
      if (!isKingWeaponPrestigeUnlocked(kw)) continue;
      var kwTier = getKingWeaponRank(kw.id);
      if (kwTier <= 0) {
        if (state.gold >= kw.unlockCost) { canArsenal = true; break; }
      } else if (kwTier === 1 && kw.augment) {
        if (state.gold >= kw.augment.cost) { canArsenal = true; break; }
      }
    }
    if (!canArsenal) {
      var krActPlan = getKingRankBuyPlan(buyQty, state.gold);
      if (!krActPlan.capped && krActPlan.affordable && krActPlan.qty >= 1) {
        canArsenal = true;
      }
    }
    if (!canArsenal) {
      for (var kwi2 = 0; kwi2 < CONFIG.kingArsenal.length; kwi2++) {
        var kwOwned = CONFIG.kingArsenal[kwi2];
        if (!isKingWeaponPrestigeUnlocked(kwOwned) || getKingWeaponRank(kwOwned.id) < 1) continue;
        var ownedWTals = getWeaponTalentsList(kwOwned.id);
        for (var wti = 0; wti < ownedWTals.length; wti++) {
          var wtal = ownedWTals[wti];
          if (!hasKingTalent(wtal.id) && isTalentUnlocked(wtal) && state.gold >= wtal.cost) {
            canArsenal = true;
            break;
          }
        }
        if (canArsenal) break;
      }
    }

    var minBuildCost = Infinity;
    for (var mbi = 0; mbi < TOWER_TYPE_ORDER.length; mbi++) {
      var bc = getTowerBuildCost(TOWER_TYPE_ORDER[mbi]);
      if (bc < minBuildCost) minBuildCost = bc;
    }
    var slots = state.towerSlots || [];
    for (var tsi = 0; tsi < CONFIG.towerSlots.length; tsi++) {
      var tw = slots[tsi];
      if (!tw) {
        if (state.gold >= minBuildCost) { canTowers = true; break; }
      } else {
        var twPlan = getBuyPlan(state.gold, getTowerRankFirstCost(tw.type, tw.rank || 1), CONFIG.ranking.costGrowth, buyQty);
        if (twPlan.affordable && twPlan.qty >= 1) { canTowers = true; break; }
      }
    }
    if (!canTowers) {
      for (var tsi2 = 0; tsi2 < CONFIG.towerSlots.length; tsi2++) {
        if (slots[tsi2] && canAffordAnyTalentForTower(slots[tsi2])) {
          canTowers = true;
          break;
        }
      }
    }

    var wallPlan = getBuyPlan(state.gold, getWallRankFirstCost(state.wallRank), CONFIG.ranking.wallCostGrowth, buyQty);
    canDefenses = Boolean(wallPlan.affordable && wallPlan.qty >= 1);
  }

  return {
    arsenal: canArsenal,
    towers: canTowers,
    defenses: canDefenses,
    crown: canCrown
  };
}

function makeTalentIcon(talentId) {
  var cached = _talentIconCache[talentId];
  if (cached) return cloneIconCanvas(cached);
  var cv = document.createElement('canvas');
  cv.width = 24;
  cv.height = 24;
  var tc = cv.getContext('2d');
  tc.imageSmoothingEnabled = false;
  var p = function (x, y, w, h, col) { pxRect(tc, x, y, w, h, col); };

  switch (talentId) {
    // Butter Knife (8 custom 24x24 pixel icons)
    case 'bk-double-spread':
      // Twin V-fan butter knives + yellow butter smear
      p(3, 14, 7, 4, PAL.ink); p(4, 15, 5, 2, PAL.woodMid);
      p(8, 6, 11, 5, PAL.ink); p(9, 7, 9, 3, '#e2e8f0'); p(10, 7, 7, 1, PAL.white);
      p(9, 13, 11, 5, PAL.ink); p(10, 14, 9, 3, '#cbd5e1'); p(11, 14, 6, 1, '#fde047');
      break;
    case 'bk-cold-butter':
      // Chilled blue-rimmed slab of butter + frost glint
      p(4, 9, 16, 10, PAL.ink); p(5, 10, 14, 8, '#fde047'); p(6, 11, 12, 3, '#fef9c3');
      p(4, 7, 16, 3, PAL.ink); p(5, 8, 14, 1, '#7dd3fc');
      p(6, 4, 3, 3, '#bae6fd'); p(15, 3, 3, 4, '#38bdf8');
      break;
    case 'bk-butter-skim':
      // Flat skimming knife gliding over cobblestone dust & burrowed mound
      p(2, 16, 20, 5, PAL.ink); p(3, 17, 18, 3, '#78563c'); p(5, 16, 6, 2, '#b08968');
      p(4, 9, 17, 5, PAL.ink); p(5, 10, 4, 3, PAL.woodMid); p(9, 10, 11, 3, '#e2e8f0'); p(10, 10, 8, 1, PAL.white);
      p(2, 12, 5, 2, '#fde047'); p(14, 6, 4, 2, '#bae6fd');
      break;
    case 'bk-boomerang':
      // Curved spinning boomerang knife + gold swish arc
      p(4, 4, 14, 3, '#fde047'); p(16, 6, 3, 10, '#f5c94c');
      p(5, 8, 12, 5, PAL.ink); p(6, 9, 10, 3, '#e2e8f0'); p(7, 9, 7, 1, PAL.white);
      p(5, 13, 5, 7, PAL.ink); p(6, 14, 3, 5, PAL.woodMid);
      p(11, 16, 7, 3, '#fde047');
      break;
    case 'bk-ricochet':
      // Zig-zag bounce trail + yellow butter pats
      p(2, 16, 6, 3, '#fde047'); p(7, 12, 4, 4, '#f5c94c');
      p(10, 8, 4, 4, '#fde047'); p(14, 5, 7, 5, PAL.ink); p(15, 6, 5, 3, '#e2e8f0');
      p(4, 6, 5, 4, PAL.ink); p(5, 7, 3, 2, '#fde047');
      p(14, 15, 6, 5, PAL.ink); p(15, 16, 4, 3, '#fde047');
      break;
    case 'bk-hot-skillet':
      // Cast-iron sizzling skillet with melting butter & lime-orange flare
      p(3, 13, 14, 7, PAL.ink); p(4, 14, 12, 5, '#334155'); p(16, 15, 6, 3, PAL.ink); p(17, 16, 4, 1, '#475569');
      p(6, 11, 6, 4, PAL.ink); p(7, 12, 4, 2, '#fde047');
      p(6, 5, 4, 6, PAL.ink); p(7, 6, 2, 4, '#f97316');
      p(11, 3, 4, 8, PAL.ink); p(12, 4, 2, 6, '#bef264');
      break;
    case 'bk-breakfast-barrage':
      // 5-knife fan + toasted bread crumb burst
      p(3, 5, 8, 3, PAL.ink); p(4, 6, 6, 1, '#e2e8f0');
      p(13, 5, 8, 3, PAL.ink); p(14, 6, 6, 1, '#e2e8f0');
      p(9, 2, 6, 8, PAL.ink); p(10, 3, 4, 6, PAL.white);
      p(5, 11, 14, 10, PAL.ink); p(6, 12, 12, 8, '#d99b52'); p(7, 13, 10, 5, '#fde68a');
      p(10, 14, 4, 3, '#fde047');
      break;
    case 'bk-royal-carving':
      // Oversized gleaming royal carving blade + golden crown hilt
      p(2, 11, 6, 5, PAL.ink); p(3, 12, 4, 3, PAL.goldMid);
      p(7, 8, 3, 11, PAL.ink); p(8, 9, 1, 9, PAL.goldLit);
      p(9, 9, 13, 7, PAL.ink); p(10, 10, 11, 5, '#e2e8f0'); p(10, 10, 10, 2, PAL.white);
      p(13, 3, 5, 4, PAL.ink); p(14, 4, 3, 2, '#38bdf8');
      break;
    // Honk Megaphone (8 custom 24x24 pixel icons)
    case 'hm-wide-feedback':
      // Tall megaphone cone + towering sound bars
      p(2, 9, 6, 6, PAL.ink); p(3, 10, 4, 4, PAL.goldMid);
      p(7, 6, 6, 12, PAL.ink); p(8, 7, 4, 10, PAL.goldLit);
      p(14, 3, 3, 18, PAL.ink); p(15, 4, 1, 16, '#fef08a');
      p(18, 2, 3, 20, PAL.ink); p(19, 3, 1, 18, '#f5c94c');
      break;
    case 'hm-subwoofer':
      // Heavy bass speaker box + knockback shockwave
      p(3, 4, 13, 16, PAL.ink); p(4, 5, 11, 14, '#334155');
      p(6, 7, 7, 10, PAL.ink); p(7, 8, 5, 8, '#64748b'); p(8, 10, 3, 4, PAL.goldMid);
      p(17, 7, 4, 10, PAL.ink); p(18, 8, 2, 8, '#f97316');
      break;
    case 'hm-heckle-psa':
      // Focused megaphone spotlight reticle + red target bullseye
      p(2, 9, 7, 6, PAL.ink); p(3, 10, 5, 4, PAL.goldMid);
      p(9, 10, 4, 4, '#fde047');
      p(12, 5, 10, 14, PAL.ink); p(13, 6, 8, 12, '#fef08a');
      p(15, 8, 4, 8, PAL.ink); p(16, 9, 2, 6, '#ef4444');
      break;
    case 'hm-echo-chamber':
      // Double ghost-echo sound rings
      p(3, 7, 5, 10, PAL.ink); p(4, 8, 3, 8, PAL.goldLit);
      p(9, 5, 5, 14, PAL.ink); p(10, 6, 3, 12, '#fef08a');
      p(15, 7, 5, 10, PAL.ink); p(16, 8, 3, 8, '#7dd3fc');
      break;
    case 'hm-ear-ringing':
      // Dizzy panic spiral + exclamation mark
      p(4, 5, 11, 14, PAL.ink); p(5, 6, 9, 12, '#fde047');
      p(7, 8, 5, 8, PAL.ink); p(8, 9, 3, 6, '#f97316'); p(9, 11, 1, 2, PAL.white);
      p(16, 4, 4, 10, PAL.ink); p(17, 5, 2, 8, PAL.red);
      p(16, 16, 4, 4, PAL.ink); p(17, 17, 2, 2, PAL.red);
      break;
    case 'hm-rally-honk':
      // Courtyard tower + golden megaphone hype chevrons
      p(3, 10, 8, 11, PAL.ink); p(4, 11, 6, 9, PAL.stoneMid); p(4, 11, 6, 2, PAL.stoneHi);
      p(13, 4, 8, 6, PAL.ink); p(14, 5, 6, 4, '#4ade80');
      p(12, 11, 9, 6, PAL.ink); p(13, 12, 7, 4, '#fde047');
      break;
    case 'hm-feedback-loop':
      // Twin opposing megaphones + huge golden starburst
      p(2, 8, 6, 8, PAL.ink); p(3, 9, 4, 6, PAL.goldMid);
      p(16, 8, 6, 8, PAL.ink); p(17, 9, 4, 6, PAL.goldMid);
      p(8, 3, 8, 18, PAL.ink); p(9, 4, 6, 16, '#fef08a'); p(10, 6, 4, 12, '#f97316');
      p(11, 9, 2, 6, PAL.white);
      break;
    case 'hm-acoustic-shatter':
      // Shattering crystal glass + cyan/violet High C music note
      p(3, 4, 7, 16, PAL.ink); p(4, 5, 5, 14, '#67e8f9'); p(5, 7, 2, 10, PAL.white);
      p(11, 13, 6, 6, PAL.ink); p(12, 14, 4, 4, '#c084fc');
      p(15, 4, 3, 11, PAL.ink); p(16, 5, 1, 9, '#e879f9');
      p(17, 4, 5, 4, PAL.ink); p(18, 5, 3, 2, '#38bdf8');
      break;
    // Bread Slingshot (8 custom 24x24 pixel icons)
    case 'bs-stale-sourdough':
      // Rock-hard cracked sourdough brick smashing armor
      p(3, 7, 18, 11, PAL.ink); p(4, 8, 16, 9, '#92400e');
      p(5, 9, 14, 4, '#b45309'); p(7, 10, 3, 5, PAL.ink); p(13, 9, 3, 6, PAL.ink);
      p(8, 4, 8, 3, '#cbd5e1');
      break;
    case 'bs-sesame-scatter':
      // Bursting crumb pellets in 4 directions
      p(8, 8, 8, 8, PAL.ink); p(9, 9, 6, 6, '#d99b52'); p(10, 10, 4, 4, '#fde68a');
      p(3, 3, 4, 4, PAL.ink); p(4, 4, 2, 2, '#fef08a');
      p(17, 3, 4, 4, PAL.ink); p(18, 4, 2, 2, '#fef08a');
      p(3, 17, 4, 4, PAL.ink); p(4, 18, 2, 2, '#fef08a');
      p(17, 17, 4, 4, PAL.ink); p(18, 18, 2, 2, '#fef08a');
      break;
    case 'bs-pretzel-knot':
      // Salted twisted pretzel knot with crisp salt crystals
      p(3, 5, 18, 14, PAL.ink); p(4, 6, 16, 12, '#b45309');
      p(6, 8, 4, 4, PAL.ink); p(14, 8, 4, 4, PAL.ink);
      p(10, 13, 4, 4, PAL.ink);
      p(5, 6, 2, 2, PAL.white); p(17, 6, 2, 2, PAL.white); p(11, 10, 2, 2, PAL.white);
      break;
    case 'bs-double-yeast':
      // Bouncing loaf arcs along road
      p(3, 13, 7, 6, PAL.ink); p(4, 14, 5, 4, '#d99b52');
      p(9, 6, 7, 6, PAL.ink); p(10, 7, 5, 4, '#fde68a');
      p(15, 12, 7, 6, PAL.ink); p(16, 13, 5, 4, '#d99b52');
      p(2, 19, 20, 2, '#f5c94c');
      break;
    case 'bs-oven-fresh':
      // Flaming hot toast loaf
      p(5, 11, 14, 10, PAL.ink); p(6, 12, 12, 8, '#d97706'); p(7, 13, 10, 3, '#fde68a');
      p(6, 4, 5, 8, PAL.ink); p(7, 5, 3, 6, PAL.flame);
      p(12, 2, 6, 10, PAL.ink); p(13, 3, 4, 8, '#fde047');
      break;
    case 'bs-birdseed-loaf':
      // Golden seeded loaf + diving blue songbird + coin glint
      p(3, 13, 14, 8, PAL.ink); p(4, 14, 12, 6, '#d99b52');
      p(6, 15, 2, 2, '#fde047'); p(10, 16, 2, 2, '#fde047'); p(13, 15, 2, 2, '#fef08a');
      p(11, 3, 10, 7, PAL.ink); p(12, 4, 8, 5, '#38bdf8'); p(19, 6, 3, 2, '#f5c94c');
      break;
    case 'bs-carb-coma':
      // Giant braided Challah loaf + sleepy Z
      p(3, 9, 18, 11, PAL.ink); p(4, 10, 16, 9, '#d99b52');
      p(5, 11, 4, 3, '#fde68a'); p(10, 11, 4, 3, '#fde68a'); p(15, 11, 4, 3, '#fde68a');
      p(7, 15, 4, 3, '#92400e'); p(13, 15, 4, 3, '#92400e');
      p(15, 3, 6, 5, PAL.ink); p(16, 4, 4, 3, '#7dd3fc');
      break;
    case 'bs-bakery-avalanche':
      // Tipping wooden bakery cart spilling loaves & rolls
      p(3, 11, 15, 8, PAL.ink); p(4, 12, 13, 6, PAL.woodMid);
      p(5, 18, 4, 4, PAL.ink); p(13, 18, 4, 4, PAL.ink);
      p(4, 5, 7, 6, PAL.ink); p(5, 6, 5, 4, '#d99b52');
      p(12, 4, 8, 6, PAL.ink); p(13, 5, 6, 4, '#fde68a');
      p(16, 11, 6, 5, PAL.ink); p(17, 12, 4, 3, '#b45309');
      break;
    // Chaos Bell (8 custom 24x24 pixel icons)
    case 'cb-discordant':
      // 3 staggered golden music notes
      p(3, 12, 5, 5, PAL.ink); p(4, 13, 3, 3, '#fde047'); p(6, 6, 2, 7, PAL.goldMid);
      p(10, 9, 5, 5, PAL.ink); p(11, 10, 3, 3, '#f472b6'); p(13, 3, 2, 7, '#f472b6');
      p(16, 13, 5, 5, PAL.ink); p(17, 14, 3, 3, '#38bdf8'); p(19, 7, 2, 7, '#38bdf8');
      break;
    case 'cb-liberty-bell':
      // Huge brass bell with dark lightning crack
      p(5, 4, 14, 14, PAL.ink); p(6, 5, 12, 12, PAL.goldMid); p(7, 6, 4, 10, PAL.goldLit);
      p(3, 16, 18, 4, PAL.ink); p(4, 17, 16, 2, PAL.goldLit);
      p(12, 7, 2, 4, PAL.ink); p(11, 11, 2, 4, PAL.ink);
      break;
    case 'cb-dinner-bell':
      // Triangle iron dinner bell + inward pull arrows
      p(8, 3, 8, 12, PAL.ink); p(9, 4, 6, 10, PAL.goldLit); p(11, 14, 2, 3, PAL.ink);
      p(2, 10, 5, 4, PAL.ink); p(3, 11, 3, 2, '#84cc16');
      p(17, 10, 5, 4, PAL.ink); p(18, 11, 3, 2, '#84cc16');
      p(5, 18, 14, 3, '#a855f7');
      break;
    case 'cb-ring-service':
      // Service desk bell + green haste arrow
      p(3, 13, 14, 6, PAL.ink); p(4, 14, 12, 4, PAL.goldMid); p(5, 14, 8, 2, PAL.goldLit);
      p(8, 10, 4, 3, PAL.ink); p(9, 11, 2, 2, PAL.white);
      p(15, 4, 6, 10, PAL.ink); p(16, 5, 4, 8, '#4ade80');
      break;
    case 'cb-migraine':
      // Throbbing red/gold headache waves
      p(7, 7, 10, 10, PAL.ink); p(8, 8, 8, 8, PAL.red); p(10, 10, 4, 4, '#fde047');
      p(3, 4, 4, 16, '#fbbf24'); p(17, 4, 4, 16, '#fbbf24');
      break;
    case 'cb-espresso-chime':
      // Cafe counter bell beside a steaming espresso mug + crit spark
      p(2, 14, 10, 6, PAL.ink); p(3, 15, 8, 4, PAL.goldMid); p(6, 12, 2, 2, PAL.white);
      p(12, 9, 9, 11, PAL.ink); p(13, 10, 7, 9, '#f1f5f9'); p(13, 11, 7, 3, '#5c341e');
      p(15, 3, 4, 5, '#fde047'); p(14, 4, 6, 3, '#bef264');
      break;
    case 'cb-carillon':
      // Falling sky bell + impact shock lines
      p(6, 2, 12, 12, PAL.ink); p(7, 3, 10, 10, '#fef08a'); p(8, 4, 4, 8, PAL.white);
      p(4, 12, 16, 4, PAL.ink); p(5, 13, 14, 2, PAL.goldMid);
      p(3, 18, 18, 3, '#f97316');
      break;
    case 'cb-cathedral-resonance':
      // Triple expanding golden belfry shockwaves radiating from central bell
      p(7, 6, 10, 12, PAL.ink); p(8, 7, 8, 10, PAL.goldLit); p(10, 9, 4, 6, PAL.white);
      p(3, 4, 3, 16, PAL.ink); p(4, 5, 1, 14, '#fde047');
      p(18, 4, 3, 16, PAL.ink); p(19, 5, 1, 14, '#fde047');
      p(1, 7, 2, 10, '#38bdf8'); p(21, 7, 2, 10, '#38bdf8');
      break;
    // Baguette Launcher (8 custom 24x24 pixel icons)
    case 'bl-extra-long':
      // Diagonal jousting baguette lance piercing forward
      p(2, 10, 20, 5, PAL.ink); p(3, 11, 18, 3, '#d99b52');
      p(5, 11, 3, 1, '#fde68a'); p(10, 11, 3, 1, '#fde68a'); p(15, 11, 3, 1, '#fde68a');
      p(18, 8, 4, 9, PAL.ink); p(19, 9, 2, 7, PAL.white);
      break;
    case 'bl-crust-frag':
      // Exploding crust shards radiating outward
      p(7, 7, 10, 10, PAL.ink); p(8, 8, 8, 8, '#d97706'); p(10, 10, 4, 4, '#fef08a');
      p(2, 4, 5, 4, PAL.ink); p(3, 5, 3, 2, '#fde68a');
      p(17, 4, 5, 4, PAL.ink); p(18, 5, 3, 2, '#fde68a');
      p(3, 16, 5, 4, PAL.ink); p(4, 17, 3, 2, '#f97316');
      p(16, 16, 5, 4, PAL.ink); p(17, 17, 3, 2, '#f97316');
      break;
    case 'bl-croissant-curve':
      // Curving golden crescent croissant + swoosh arc
      p(5, 5, 14, 7, PAL.ink); p(6, 6, 12, 5, '#f59e0b'); p(8, 7, 8, 2, '#fef08a');
      p(3, 10, 6, 7, PAL.ink); p(4, 11, 4, 5, '#d97706');
      p(15, 10, 6, 7, PAL.ink); p(16, 11, 4, 5, '#d97706');
      p(7, 18, 10, 2, '#fde047');
      break;
    case 'bl-garlic-butter':
      // Sizzling yellow butter puddle + green herb flecks
      p(2, 13, 20, 7, PAL.ink); p(3, 14, 18, 5, '#eab308'); p(4, 14, 16, 2, '#fef08a');
      p(6, 16, 2, 2, '#4ade80'); p(12, 15, 2, 2, '#22c55e'); p(16, 16, 2, 2, '#4ade80');
      p(8, 5, 8, 7, PAL.ink); p(9, 6, 6, 5, '#fef9c3');
      break;
    case 'bl-heavy-shell':
      // Iron-banded artillery baguette shell
      p(3, 7, 18, 10, PAL.ink); p(4, 8, 16, 8, '#b45309');
      p(6, 8, 3, 8, '#475569'); p(14, 8, 3, 8, '#475569');
      p(10, 9, 3, 4, '#fde68a');
      break;
    case 'bl-toadstool-stuffing':
      // Crusty loaf bursting with purple toadstool spores
      p(3, 10, 18, 9, PAL.ink); p(4, 11, 16, 7, '#d99b52'); p(6, 12, 12, 2, '#fde68a');
      p(8, 3, 8, 8, PAL.ink); p(9, 4, 6, 6, '#a855f7'); p(10, 5, 2, 2, '#f0abfc');
      p(4, 5, 3, 3, '#c084fc'); p(17, 5, 3, 3, '#a3e635');
      break;
    case 'bl-french-salvo':
      // 3 arcing baguettes in carpet-bomb formation
      p(3, 4, 11, 4, PAL.ink); p(4, 5, 9, 2, '#d99b52');
      p(7, 10, 11, 4, PAL.ink); p(8, 11, 9, 2, '#fde68a');
      p(11, 16, 11, 4, PAL.ink); p(12, 17, 9, 2, '#d99b52');
      break;
    case 'bl-boulangerie-tower':
      // Tall standing baguette barricade tower + blast sparks
      p(8, 2, 8, 20, PAL.ink); p(9, 3, 6, 18, '#d99b52'); p(10, 4, 2, 16, '#fde68a');
      p(10, 7, 4, 1, '#92400e'); p(10, 12, 4, 1, '#92400e'); p(10, 17, 4, 1, '#92400e');
      p(3, 15, 4, 4, '#f97316'); p(17, 15, 4, 4, '#fde047');
      break;
    // Plunger Crossbow (8 custom 24x24 pixel icons)
    case 'pc-double-plumber':
      // Twin red plungers firing side-by-side
      p(3, 5, 10, 3, PAL.ink); p(4, 6, 8, 1, PAL.woodLit);
      p(13, 3, 6, 7, PAL.ink); p(14, 4, 4, 5, '#e05a4f');
      p(3, 15, 10, 3, PAL.ink); p(4, 16, 8, 1, PAL.woodLit);
      p(13, 13, 6, 7, PAL.ink); p(14, 14, 4, 5, '#e05a4f');
      break;
    case 'pc-drain-clearer':
      // Heavy industrial steel-tipped plunger + crit spark
      p(3, 10, 10, 4, PAL.ink); p(4, 11, 8, 2, '#94a3b8');
      p(12, 6, 8, 12, PAL.ink); p(13, 7, 6, 10, '#dc2626'); p(14, 8, 2, 4, '#fca5a5');
      p(16, 2, 5, 5, '#fde047');
      break;
    case 'pc-harpoon-plunger':
      // Plunger trailed by stretchy red rubber rope yanking back
      p(2, 11, 9, 2, '#e05a4f'); p(4, 13, 5, 2, '#fca5a5');
      p(10, 9, 5, 6, PAL.ink); p(11, 10, 3, 4, PAL.woodLit);
      p(14, 6, 7, 12, PAL.ink); p(15, 7, 5, 10, '#dc2626'); p(16, 8, 2, 3, '#fca5a5');
      break;
    case 'pc-blindfolded':
      // Plunger stuck over eyes + panic marks
      p(5, 6, 14, 13, PAL.ink); p(6, 7, 12, 11, '#8a5a3c');
      p(4, 9, 10, 7, PAL.ink); p(5, 10, 8, 5, '#e05a4f');
      p(14, 11, 7, 3, PAL.ink); p(15, 12, 5, 1, PAL.woodLit);
      p(15, 3, 3, 4, '#fde047');
      break;
    case 'pc-suction-pop':
      // Exploding suction cup + red/gold blast ring
      p(6, 6, 12, 12, PAL.ink); p(7, 7, 10, 10, '#f97316'); p(9, 9, 6, 6, '#e05a4f');
      p(11, 2, 2, 4, '#fde047'); p(11, 18, 2, 4, '#fde047');
      p(2, 11, 4, 2, '#fde047'); p(18, 11, 4, 2, '#fde047');
      break;
    case 'pc-quill-magnet':
      // Red rubber bullseye target + gleaming golden arrow/quill
      p(4, 4, 16, 16, PAL.ink); p(5, 5, 14, 14, '#dc2626');
      p(7, 7, 10, 10, PAL.white); p(9, 9, 6, 6, '#e05a4f'); p(11, 11, 2, 2, '#fde047');
      p(14, 2, 8, 4, PAL.ink); p(15, 3, 6, 2, '#fde047');
      break;
    case 'pc-toilet-siege':
      // Giant 24-karat Golden Plunger + royal glint
      p(2, 9, 10, 6, PAL.ink); p(3, 10, 8, 4, PAL.goldMid);
      p(11, 4, 10, 16, PAL.ink); p(12, 5, 8, 14, PAL.goldLit);
      p(13, 6, 3, 8, '#fef9c3'); p(17, 7, 2, 10, PAL.goldMid);
      p(4, 3, 3, 3, PAL.white); p(4, 18, 3, 3, '#fde047');
      break;
    case 'pc-plumbing-geyser':
      // Erupting blue-white pixel water geyser + icy droplets
      p(7, 6, 10, 16, PAL.ink); p(8, 7, 8, 14, '#0284c7'); p(10, 7, 4, 14, '#38bdf8');
      p(4, 3, 16, 5, PAL.ink); p(5, 4, 14, 3, '#e0f2fe');
      p(2, 9, 3, 3, '#7dd3fc'); p(19, 9, 3, 3, '#7dd3fc');
      break;
    // Explosive Rubber Duck Trebuchet (8 custom 24x24 pixel icons)
    case 'rd-bubble-bath':
      // Foamy blue-white soap puddle + floating bubbles
      p(2, 14, 20, 7, PAL.ink); p(3, 15, 18, 5, '#38bdf8'); p(4, 15, 16, 2, '#e0f2fe');
      p(5, 8, 6, 6, PAL.ink); p(6, 9, 4, 4, '#bae6fd'); p(7, 10, 1, 1, PAL.white);
      p(12, 4, 7, 7, PAL.ink); p(13, 5, 5, 5, '#e0f2fe'); p(14, 6, 2, 2, PAL.white);
      p(3, 4, 4, 4, PAL.ink); p(4, 5, 2, 2, '#7dd3fc');
      break;
    case 'rd-duckling-cluster':
      // 3 tiny bouncing yellow ducklings
      p(2, 13, 7, 6, PAL.ink); p(3, 14, 5, 4, '#fde047'); p(8, 15, 2, 2, '#f97316');
      p(9, 4, 7, 6, PAL.ink); p(10, 5, 5, 4, '#fde047'); p(15, 6, 2, 2, '#f97316');
      p(14, 13, 7, 6, PAL.ink); p(15, 14, 5, 4, '#fde047'); p(20, 15, 2, 2, '#f97316');
      break;
    case 'rd-pond-skipper':
      // Flat speeding duck skipping across blue water ripples
      p(5, 6, 12, 7, PAL.ink); p(6, 7, 10, 5, '#fde047'); p(16, 8, 4, 3, '#f97316');
      p(2, 15, 20, 3, PAL.ink); p(3, 16, 18, 1, '#38bdf8');
      p(4, 19, 6, 2, '#bae6fd'); p(13, 19, 7, 2, '#bae6fd');
      break;
    case 'rd-squeaker-wave':
      // Rubber duck + expanding pink/cyan squeak shockwaves
      p(3, 9, 10, 9, PAL.ink); p(4, 10, 8, 7, '#fde047'); p(12, 12, 3, 3, '#f97316');
      p(15, 6, 3, 12, PAL.ink); p(16, 7, 1, 10, '#f472b6');
      p(19, 3, 3, 18, PAL.ink); p(20, 4, 1, 16, '#38bdf8');
      break;
    case 'rd-bath-salts':
      // Fizzy purple-cyan bath bomb bursting sparkles
      p(6, 6, 12, 12, PAL.ink); p(7, 7, 10, 10, '#c084fc'); p(8, 8, 5, 5, '#67e8f9');
      p(10, 10, 4, 4, PAL.white);
      p(3, 3, 4, 4, '#e879f9'); p(17, 3, 4, 4, '#67e8f9');
      p(3, 17, 4, 4, '#67e8f9'); p(17, 17, 4, 4, '#fde047');
      break;
    case 'rd-toad-jacuzzi':
      // Steaming golden hot-tub puddle with toad-green rim & steam wisps
      p(2, 13, 20, 8, PAL.ink); p(3, 14, 18, 6, '#f59e0b'); p(4, 14, 16, 2, '#fef08a');
      p(3, 18, 18, 2, '#65a30d');
      p(6, 5, 3, 6, '#e0f2fe'); p(11, 3, 3, 8, PAL.white); p(16, 6, 3, 5, '#fde047');
      break;
    case 'rd-mega-duck':
      // Giant crowned Bathzilla Duck + rainbow sparks
      p(4, 10, 15, 11, PAL.ink); p(5, 11, 13, 9, '#fde047'); p(6, 12, 7, 3, '#fef9c3');
      p(6, 3, 10, 7, PAL.ink); p(7, 4, 8, 5, PAL.goldMid); p(8, 5, 6, 2, PAL.goldLit);
      p(17, 13, 5, 4, PAL.ink); p(18, 14, 3, 2, '#f97316');
      p(15, 12, 2, 2, PAL.ink);
      p(2, 4, 3, 3, '#f472b6'); p(19, 4, 3, 3, '#38bdf8');
      break;
    case 'rd-bubble-armada':
      // Cluster of giant pastel soap bubbles floating in formation
      p(3, 9, 9, 9, PAL.ink); p(4, 10, 7, 7, '#f472b6'); p(5, 11, 2, 2, PAL.white);
      p(11, 3, 10, 10, PAL.ink); p(12, 4, 8, 8, '#7dd3fc'); p(13, 5, 2, 2, PAL.white);
      p(12, 13, 8, 8, PAL.ink); p(13, 14, 6, 6, '#c084fc'); p(14, 15, 2, 2, PAL.white);
      break;
    // The Royal Rake (8 custom 24x24 pixel icons)
    case 'rr-slapstick':
      // Upright rake bonking stars!
      p(9, 11, 5, 11, PAL.ink); p(10, 12, 3, 9, PAL.woodLit);
      p(5, 6, 13, 6, PAL.ink); p(6, 7, 11, 4, PAL.stoneHi);
      p(3, 2, 4, 4, '#fde047'); p(17, 2, 4, 4, '#fde047'); p(10, 1, 4, 4, '#f97316');
      break;
    case 'rr-leaf-cyclone':
      // Spinning green grass-and-leaf tornado
      p(3, 4, 18, 4, PAL.ink); p(4, 5, 16, 2, '#4ade80');
      p(5, 9, 14, 4, PAL.ink); p(6, 10, 12, 2, '#bbf7d0');
      p(7, 14, 10, 4, PAL.ink); p(8, 15, 8, 2, '#22c55e');
      p(9, 19, 6, 3, PAL.ink); p(10, 20, 4, 1, '#4ade80');
      break;
    case 'rr-hedge-trimmer':
      // Wide low-arc gleaming shears/rake sweep trimming leaves
      p(2, 13, 20, 5, PAL.ink); p(3, 14, 18, 3, '#4ade80'); p(5, 15, 14, 1, '#fef08a');
      p(4, 5, 7, 7, PAL.ink); p(5, 6, 5, 5, '#f472b6');
      p(14, 4, 6, 6, PAL.ink); p(15, 5, 4, 4, '#94a3b8');
      break;
    case 'rr-into-lake':
      // Rake dragging target into blue lake waves
      p(2, 14, 20, 7, PAL.ink); p(3, 15, 18, 5, '#0284c7'); p(4, 15, 16, 2, '#7dd3fc');
      p(4, 6, 12, 4, PAL.ink); p(5, 7, 10, 2, PAL.woodLit);
      p(14, 3, 6, 10, PAL.ink); p(15, 4, 4, 8, PAL.stoneHi);
      break;
    case 'rr-garden-sabotage':
      // Stolen gold coin + shiny rake tines
      p(4, 6, 12, 12, PAL.ink); p(5, 7, 10, 10, PAL.goldMid); p(7, 9, 6, 6, PAL.goldLit);
      p(14, 4, 7, 15, PAL.ink); p(15, 5, 5, 13, '#4ade80'); p(16, 7, 3, 9, PAL.white);
      break;
    case 'rr-compost-pile':
      // Glowing forest mulch mound sprouting mini purple toadstool
      p(2, 14, 20, 7, PAL.ink); p(3, 15, 18, 5, '#65a30d'); p(5, 15, 14, 2, '#a3e635');
      p(8, 5, 8, 9, PAL.ink); p(9, 6, 6, 4, '#c084fc'); p(10, 10, 4, 4, '#fef3c7');
      p(4, 8, 3, 3, '#fde047'); p(17, 8, 3, 3, '#e879f9');
      break;
    case 'rr-task-list':
      // Checked-off goose clipboard + crossed rakes
      p(4, 3, 16, 18, PAL.ink); p(5, 4, 14, 16, '#f8fafc');
      p(8, 2, 8, 3, PAL.ink); p(9, 3, 6, 1, PAL.woodMid);
      p(7, 8, 10, 2, '#22c55e'); p(7, 12, 10, 2, '#22c55e'); p(7, 16, 10, 2, '#ef4444');
      break;
    case 'rr-lawnmower-stampede':
      // Spinning green-and-gold garden tornado with lawn blades
      p(2, 3, 20, 5, PAL.ink); p(3, 4, 18, 3, '#fde047');
      p(4, 9, 16, 5, PAL.ink); p(5, 10, 14, 3, '#4ade80');
      p(7, 15, 10, 4, PAL.ink); p(8, 16, 8, 2, '#22c55e');
      p(9, 19, 6, 3, PAL.ink); p(10, 20, 4, 1, '#fef08a');
      break;
    // Yeet-a-Goose Cannon (8 custom 24x24 pixel icons)
    case 'yg-v-formation':
      // 3 small angry geese in a tight flying V
      p(13, 9, 8, 5, PAL.ink); p(14, 10, 6, 3, PAL.white); p(19, 11, 3, 2, PAL.flame);
      p(4, 3, 8, 5, PAL.ink); p(5, 4, 6, 3, PAL.white); p(10, 5, 3, 2, PAL.flame);
      p(4, 15, 8, 5, PAL.ink); p(5, 16, 6, 3, PAL.white); p(10, 17, 3, 2, PAL.flame);
      break;
    case 'yg-heavy-gander':
      // Giant bulky fearless gander head + angry brow
      p(3, 6, 15, 13, PAL.ink); p(4, 7, 13, 11, PAL.white); p(5, 8, 11, 4, '#e2e8f0');
      p(16, 10, 6, 5, PAL.ink); p(17, 11, 4, 3, PAL.flame);
      p(11, 9, 4, 2, PAL.ink); p(12, 11, 2, 2, PAL.red);
      break;
    case 'yg-hissing-glide':
      // Low-skimming outstretched goose neck + angry orange hiss sparks
      p(2, 13, 12, 6, PAL.ink); p(3, 14, 10, 4, PAL.white);
      p(11, 10, 6, 6, PAL.ink); p(12, 11, 4, 4, PAL.white); p(14, 12, 1, 1, PAL.red);
      p(16, 11, 5, 4, PAL.ink); p(17, 12, 3, 2, PAL.flame);
      p(19, 6, 3, 3, '#fb923c'); p(20, 15, 3, 3, '#fde047'); p(14, 6, 3, 2, '#fde047');
      break;
    case 'yg-feather-molt':
      // Blinding white feather storm swirl
      p(3, 5, 8, 5, PAL.ink); p(4, 6, 6, 3, PAL.white);
      p(12, 3, 9, 5, PAL.ink); p(13, 4, 7, 3, '#e2e8f0');
      p(8, 11, 10, 5, PAL.ink); p(9, 12, 8, 3, PAL.white);
      p(4, 16, 9, 5, PAL.ink); p(5, 17, 7, 3, '#cbd5e1');
      break;
    case 'yg-dive-bomb':
      // Snapping orange beak CHOMP!
      p(3, 5, 10, 14, PAL.ink); p(4, 6, 8, 12, PAL.white); p(8, 8, 2, 2, PAL.ink);
      p(12, 5, 9, 6, PAL.ink); p(13, 6, 7, 4, PAL.flame);
      p(12, 13, 9, 6, PAL.ink); p(13, 14, 7, 4, '#f59e0b');
      p(16, 10, 4, 4, '#fde047');
      break;
    case 'yg-songbird-escort':
      // White goose flanked by 2 blue/gold swooping songbirds
      p(8, 9, 10, 6, PAL.ink); p(9, 10, 8, 4, PAL.white); p(17, 11, 4, 2, PAL.flame);
      p(3, 3, 8, 5, PAL.ink); p(4, 4, 6, 3, '#38bdf8'); p(9, 5, 3, 2, '#fde047');
      p(3, 16, 8, 5, PAL.ink); p(4, 17, 6, 3, '#38bdf8'); p(9, 18, 3, 2, '#fde047');
      break;
    case 'yg-unleashed-flock':
      // Chaotic 5-goose stampede wave
      p(2, 3, 7, 4, PAL.ink); p(3, 4, 5, 2, PAL.white);
      p(11, 2, 7, 4, PAL.ink); p(12, 3, 5, 2, PAL.white);
      p(6, 9, 9, 5, PAL.ink); p(7, 10, 7, 3, PAL.white); p(14, 11, 3, 2, PAL.flame);
      p(2, 16, 7, 4, PAL.ink); p(3, 17, 5, 2, PAL.white);
      p(13, 16, 8, 4, PAL.ink); p(14, 17, 6, 2, PAL.white);
      break;
    case 'yg-goose-nado':
      // Category-5 spinning feather tornado funnel with orange beak
      p(3, 3, 18, 5, PAL.ink); p(4, 4, 16, 3, PAL.white);
      p(5, 8, 14, 5, PAL.ink); p(6, 9, 12, 3, '#e2e8f0');
      p(7, 13, 10, 4, PAL.ink); p(8, 14, 8, 2, PAL.white);
      p(9, 17, 6, 4, PAL.ink); p(10, 18, 4, 2, '#cbd5e1');
      p(17, 5, 4, 3, PAL.flame); p(3, 11, 4, 2, '#fde047');
      break;
    // Orbital Toast Satellite (8 custom 24x24 pixel icons)
    case 'ot-twin-slot':
      // Dual parallel golden sky toaster beams
      p(4, 2, 6, 19, PAL.ink); p(5, 3, 4, 17, '#fde047'); p(6, 3, 2, 17, PAL.white);
      p(14, 2, 6, 19, PAL.ink); p(15, 3, 4, 17, '#fde047'); p(16, 3, 2, 17, PAL.white);
      p(2, 18, 20, 4, PAL.ink); p(3, 19, 18, 2, '#f97316');
      break;
    case 'ot-setting-ten':
      // Charred blazing slice of toast on fire
      p(5, 9, 14, 12, PAL.ink); p(6, 10, 12, 10, '#291a10'); p(7, 11, 10, 8, '#451a03');
      p(6, 3, 5, 8, PAL.ink); p(7, 4, 3, 6, '#f97316');
      p(12, 2, 6, 9, PAL.ink); p(13, 3, 4, 7, '#fde047');
      break;
    case 'ot-butter-prism':
      // Golden butter prism refracting 3 horizontal laser beams
      p(3, 6, 9, 12, PAL.ink); p(4, 7, 7, 10, '#fde047'); p(5, 8, 3, 8, '#fef9c3');
      p(12, 5, 10, 3, '#f59e0b'); p(12, 6, 10, 1, '#fef9c3');
      p(12, 11, 10, 3, '#f59e0b'); p(12, 12, 10, 1, '#fef9c3');
      p(12, 17, 10, 3, '#f59e0b'); p(12, 18, 10, 1, '#fef9c3');
      break;
    case 'ot-jam-drip':
      // Dripping purple berry jam + orange marmalade on toast
      p(4, 4, 16, 16, PAL.ink); p(5, 5, 14, 14, '#d99b52');
      p(6, 6, 12, 7, '#a855f7'); p(8, 12, 3, 5, '#c084fc'); p(13, 11, 3, 6, '#fb923c');
      break;
    case 'ot-solar-crumb':
      // Focused solar crosshair beam magnifying toast
      p(9, 2, 6, 20, '#f59e0b'); p(11, 2, 2, 20, '#fef9c3');
      p(3, 9, 18, 6, PAL.ink); p(4, 10, 16, 4, '#ef4444'); p(9, 9, 6, 6, '#fde047');
      break;
    case 'ot-thermal-melt':
      // Icy blue crystal meeting blazing toast steam shockwave
      p(3, 5, 9, 14, PAL.ink); p(4, 6, 7, 12, '#38bdf8'); p(6, 8, 3, 8, '#e0f2fe');
      p(12, 5, 9, 14, PAL.ink); p(13, 6, 7, 12, '#f97316'); p(14, 8, 5, 8, '#fde047');
      p(9, 2, 6, 4, '#e0f2fe'); p(9, 18, 6, 4, '#fb923c');
      break;
    case 'ot-brunch-laser':
      // Sweeping golden orbital brunch laser scorching road
      p(2, 17, 20, 5, PAL.ink); p(3, 18, 18, 3, '#f97316');
      p(7, 2, 10, 16, PAL.ink); p(8, 3, 8, 14, '#f59e0b');
      p(10, 3, 4, 14, '#fde047'); p(11, 3, 2, 14, PAL.white);
      p(17, 11, 4, 4, '#fde047');
      break;
    case 'ot-sourdough-supernova':
      // Glowing chrome toaster pod erupting in a golden supernova starburst
      p(5, 9, 14, 12, PAL.ink); p(6, 10, 12, 10, '#cbd5e1'); p(7, 11, 10, 3, '#f8fafc');
      p(8, 5, 8, 5, PAL.ink); p(9, 6, 6, 3, '#fde047');
      p(11, 1, 2, 5, '#fef08a'); p(2, 7, 4, 2, '#f97316'); p(18, 7, 4, 2, '#f97316');
      p(7, 15, 10, 3, '#f97316');
      break;
    // Shopping Cart of Destiny (8 custom 24x24 pixel icons)
    case 'dc-squeaky-drift':
      // Zig-zagging golden cart with drift lightning sparks
      p(3, 16, 6, 3, '#fde047'); p(8, 12, 5, 3, '#f97316');
      p(9, 5, 12, 9, PAL.ink); p(10, 6, 10, 7, PAL.goldMid); p(12, 7, 6, 4, '#fef08a');
      p(11, 14, 3, 3, PAL.ink); p(17, 14, 3, 3, PAL.ink);
      break;
    case 'dc-bulk-payload':
      // Overflowing cart piled high with sourdough & red cans
      p(5, 3, 8, 6, PAL.ink); p(6, 4, 6, 4, '#d99b52');
      p(13, 4, 6, 5, PAL.ink); p(14, 5, 4, 3, '#ef4444');
      p(4, 9, 16, 9, PAL.ink); p(5, 10, 14, 7, PAL.goldMid); p(7, 11, 10, 4, '#fef08a');
      p(6, 18, 4, 4, PAL.ink); p(14, 18, 4, 4, PAL.ink);
      break;
    case 'dc-express-lane':
      // Sleek chrome speed-cart with cyan speed lines & bounce arrow
      p(2, 8, 5, 2, '#38bdf8'); p(2, 12, 4, 2, '#e2e8f0');
      p(7, 6, 13, 10, PAL.ink); p(8, 7, 11, 8, '#cbd5e1'); p(10, 8, 7, 4, '#f8fafc');
      p(9, 16, 3, 3, PAL.ink); p(16, 16, 3, 3, PAL.ink);
      p(16, 2, 5, 3, '#38bdf8');
      break;
    case 'dc-aisle-spill':
      // Spilled milk puddle + tumbling colorful cans
      p(2, 13, 20, 7, PAL.ink); p(3, 14, 18, 5, '#e0f2fe'); p(4, 14, 16, 2, PAL.white);
      p(5, 7, 5, 7, PAL.ink); p(6, 8, 3, 5, '#ef4444');
      p(12, 9, 6, 5, PAL.ink); p(13, 10, 4, 3, '#4ade80');
      break;
    case 'dc-checkout-tax':
      // Golden shopping cart spraying bonus coins
      p(3, 10, 13, 8, PAL.ink); p(4, 11, 11, 6, PAL.goldMid);
      p(5, 18, 3, 3, PAL.ink); p(11, 18, 3, 3, PAL.ink);
      p(14, 3, 6, 6, PAL.ink); p(15, 4, 4, 4, '#fde047');
      p(17, 10, 5, 5, PAL.ink); p(18, 11, 3, 3, PAL.goldLit);
      break;
    case 'dc-clearance-sale':
      // Glowing golden clearance coupon tag with red discount mark
      p(3, 5, 18, 14, PAL.ink); p(4, 6, 16, 12, '#fde047'); p(5, 7, 14, 10, '#fef08a');
      p(6, 10, 3, 3, PAL.ink); p(7, 11, 1, 1, PAL.white);
      p(11, 8, 6, 8, '#ef4444'); p(12, 9, 4, 2, '#fef08a'); p(12, 13, 4, 2, '#fef08a');
      break;
    case 'dc-parking-corral':
      // Linked train of 3 golden shopping carts
      p(2, 9, 7, 7, PAL.ink); p(3, 10, 5, 5, PAL.goldMid);
      p(8, 9, 7, 7, PAL.ink); p(9, 10, 5, 5, PAL.goldLit);
      p(14, 9, 8, 7, PAL.ink); p(15, 10, 6, 5, '#fef08a');
      p(3, 16, 3, 3, PAL.ink); p(9, 16, 3, 3, PAL.ink); p(16, 16, 3, 3, PAL.ink);
      break;
    case 'dc-black-friday':
      // Glowing pixel store doorway + mini-carts & confetti
      p(5, 4, 14, 17, PAL.ink); p(6, 5, 12, 15, '#fef08a'); p(8, 8, 8, 12, '#38bdf8');
      p(6, 2, 12, 4, PAL.ink); p(7, 3, 10, 2, '#ef4444');
      p(2, 14, 7, 6, PAL.ink); p(3, 15, 5, 4, '#f472b6');
      p(15, 14, 7, 6, PAL.ink); p(16, 15, 5, 4, '#f472b6');
      break;
    case 'caffeinated-archers':
      // Espresso mug with steam + sunflower seed
      p(6, 3, 2, 3, '#e2e8f0'); p(10, 2, 2, 4, '#e2e8f0');
      p(3, 8, 11, 11, PAL.ink); p(4, 9, 9, 9, '#f1f5f9');
      p(4, 10, 9, 3, '#5c341e');
      p(13, 10, 3, 6, PAL.ink); p(14, 11, 1, 4, '#f1f5f9');
      // Striped sunflower seed
      p(16, 13, 6, 7, PAL.ink); p(17, 14, 4, 5, '#475569');
      p(18, 14, 1, 5, '#e2e8f0'); p(20, 15, 1, 3, '#fde047');
      break;
    case 'ricochet-feathers':
      // Bouncing golden hazelnut + springy arc
      p(2, 16, 3, 2, PAL.goldLit); p(5, 13, 3, 2, PAL.goldLit);
      p(8, 10, 2, 3, PAL.goldMid); p(10, 8, 3, 2, PAL.goldLit);
      p(7, 17, 9, 3, PAL.ink); p(8, 18, 7, 1, PAL.stoneLit);
      p(13, 5, 8, 9, PAL.ink); p(14, 6, 6, 3, '#92400e');
      p(14, 9, 6, 4, '#f5c94c'); p(15, 9, 3, 2, '#fef08a');
      break;
    case 'plunger-arrows':
      // Winged mini-plunger air-drop
      p(2, 6, 6, 5, PAL.ink); p(3, 7, 4, 3, PAL.white); p(3, 9, 3, 1, '#cbd5e1');
      p(16, 6, 6, 5, PAL.ink); p(17, 7, 4, 3, PAL.white); p(18, 9, 3, 1, '#cbd5e1');
      p(10, 3, 4, 11, PAL.ink); p(11, 4, 2, 9, PAL.woodLit);
      p(7, 12, 10, 8, PAL.ink); p(8, 13, 8, 5, PAL.red);
      p(9, 14, 2, 3, '#fca5a5'); p(7, 18, 10, 2, PAL.ink); p(8, 18, 8, 1, '#991b1b');
      break;
    case 'tax-collection':
      // Shiny gold coin gripped in a magpie beak
      p(9, 10, 11, 11, PAL.ink); p(10, 11, 9, 9, PAL.goldMid);
      p(11, 12, 7, 7, PAL.goldLit); p(13, 13, 3, 5, '#fef9c3');
      p(14, 14, 1, 3, '#b45309');
      // Magpie head & beak swooping from top-left
      p(2, 3, 8, 8, PAL.ink); p(3, 4, 6, 5, '#1e293b');
      p(4, 7, 4, 3, PAL.white); p(6, 5, 2, 2, '#fef08a');
      p(8, 7, 5, 4, PAL.ink); p(9, 8, 3, 2, '#64748b');
      break;
    case 'panic-volley':
      // Frantic flock of 3 tiny songbird silhouettes + gold swoop streaks
      p(2, 5, 4, 1, PAL.goldLit); p(2, 12, 5, 1, PAL.goldLit); p(3, 18, 4, 1, PAL.goldLit);
      // Top bird
      p(8, 3, 7, 5, PAL.ink); p(9, 4, 5, 3, '#38bdf8'); p(14, 4, 2, 2, '#f5c94c');
      // Center lead bird
      p(12, 10, 9, 6, PAL.ink); p(13, 11, 7, 4, '#ef4444'); p(14, 12, 3, 2, '#fca5a5'); p(20, 12, 3, 2, '#f5c94c');
      // Bottom bird
      p(7, 16, 7, 5, PAL.ink); p(8, 17, 5, 3, '#fde047'); p(13, 17, 2, 2, '#f97316');
      break;
    case 'chunky-gravy':
      // Chunky lime acid glob with bubbles and 1px #14161f outline
      p(4, 13, 16, 7, PAL.ink); p(5, 14, 14, 5, '#65a30d');
      p(6, 14, 12, 2, '#84cc16'); p(7, 15, 4, 2, '#bef264');
      p(13, 16, 3, 2, '#3f6212');
      p(7, 6, 4, 8, PAL.ink); p(8, 7, 2, 6, '#84cc16'); p(8, 7, 1, 2, '#bef264');
      p(13, 4, 4, 10, PAL.ink); p(14, 5, 2, 8, '#a3e635'); p(14, 5, 1, 2, '#ecfccb');
      break;
    case 'spite-spikes':
      // Spiky mossy swamp bramble vine with sharp thorns
      p(2, 13, 20, 5, PAL.ink); p(3, 14, 18, 3, '#3f6212');
      p(4, 14, 16, 1, '#65a30d');
      p(5, 6, 3, 8, PAL.ink); p(6, 7, 1, 6, '#84cc16');
      p(10, 4, 4, 10, PAL.ink); p(11, 5, 2, 8, '#bef264');
      p(16, 6, 3, 8, PAL.ink); p(17, 7, 1, 6, '#84cc16');
      p(8, 17, 3, 4, PAL.ink); p(9, 18, 1, 2, '#d9f99d');
      p(14, 17, 3, 4, PAL.ink); p(15, 18, 1, 2, '#d9f99d');
      break;
    case 'flaming-croutons':
      // Flaming spicy acid drop with fiery tip
      p(7, 9, 10, 11, PAL.ink); p(8, 10, 8, 9, '#65a30d');
      p(9, 11, 6, 6, '#a3e635'); p(10, 12, 3, 3, '#ecfccb');
      p(8, 4, 4, 6, PAL.ink); p(9, 5, 2, 4, PAL.flame);
      p(12, 2, 4, 7, PAL.ink); p(13, 3, 2, 5, PAL.goldLit);
      p(5, 12, 3, 4, PAL.ink); p(6, 13, 1, 2, '#f97316');
      break;
    case 'duct-tape-masonry':
      // Mossy stone brick patched with glowing toad mortar / duct tape
      p(3, 6, 18, 12, PAL.ink); p(4, 7, 16, 10, PAL.stoneMid);
      p(4, 7, 16, 2, PAL.stoneHi); p(4, 15, 16, 2, PAL.stoneDark);
      p(9, 5, 6, 14, PAL.ink); p(10, 6, 4, 12, '#cbd5e1');
      p(10, 6, 2, 12, PAL.white);
      p(5, 12, 5, 4, PAL.ink); p(6, 13, 3, 2, '#84cc16');
      p(15, 8, 4, 4, PAL.ink); p(16, 9, 2, 2, '#bef264');
      break;
    case 'boiling-oil-surplus':
      // Bubbling tidal green acid wave with foam droplets
      p(2, 13, 20, 8, PAL.ink); p(3, 14, 18, 6, '#4d7c0f');
      p(3, 12, 12, 4, PAL.ink); p(4, 13, 10, 3, '#65a30d');
      p(5, 8, 9, 6, PAL.ink); p(6, 9, 7, 4, '#84cc16');
      p(7, 8, 6, 2, '#bef264'); p(14, 14, 5, 2, '#d9f99d');
      p(15, 5, 4, 4, PAL.ink); p(16, 6, 2, 2, '#bef264');
      p(10, 3, 3, 3, PAL.ink); p(11, 4, 1, 1, '#ecfccb');
      break;
    case 'extra-gunpowder':
      // Bursting puffball mushroom with spore puffs
      p(7, 8, 10, 10, PAL.ink); p(8, 9, 8, 8, '#fde68a');
      p(9, 10, 4, 4, '#fffbeb'); p(8, 15, 8, 2, '#d97706');
      p(4, 6, 3, 3, PAL.ink); p(5, 7, 1, 1, '#fef08a');
      p(17, 5, 3, 3, PAL.ink); p(18, 6, 1, 1, '#fb923c');
      p(11, 3, 3, 3, PAL.ink); p(12, 4, 1, 1, '#fef3c7');
      p(4, 15, 3, 3, PAL.ink); p(5, 16, 1, 1, '#f59e0b');
      break;
    case 'dive-bomber-flock':
      // Diving robin + golden target reticle
      p(3, 3, 9, 6, PAL.ink); p(4, 4, 7, 4, '#38bdf8'); p(6, 6, 4, 2, '#ef4444'); p(11, 5, 3, 2, '#fde047');
      p(11, 11, 10, 10, PAL.ink); p(12, 12, 8, 8, '#fde047'); p(13, 13, 6, 6, PAL.ink);
      p(15, 11, 2, 10, '#fde047'); p(11, 15, 10, 2, '#fde047'); p(15, 15, 2, 2, '#ef4444');
      break;
    case 'synergy-songbird-chill':
      // Twin icy-blue & lime dive-birds swooping in tandem
      p(3, 4, 9, 6, PAL.ink); p(4, 5, 7, 4, '#38bdf8'); p(11, 6, 3, 2, '#fde047');
      p(10, 12, 10, 6, PAL.ink); p(11, 13, 8, 4, '#4ade80'); p(19, 14, 3, 2, '#fde047');
      p(4, 14, 4, 4, PAL.ink); p(5, 15, 2, 2, '#e0f2fe');
      p(15, 3, 4, 4, PAL.ink); p(16, 4, 2, 2, '#bef264');
      break;
    case 'symphony-of-feathers':
      // Golden musical note + rising sunrise sound bars
      p(3, 13, 7, 7, PAL.ink); p(4, 14, 5, 5, '#fde047'); p(5, 15, 2, 2, PAL.white);
      p(8, 4, 4, 13, PAL.ink); p(9, 5, 2, 11, '#f59e0b');
      p(11, 4, 8, 5, PAL.ink); p(12, 5, 6, 3, '#fde047');
      p(15, 11, 3, 9, PAL.ink); p(16, 12, 1, 7, '#fef08a');
      p(19, 9, 3, 11, PAL.ink); p(20, 10, 1, 9, '#f59e0b');
      break;
    case 'tongue-snatch':
      // Elastic pink frog tongue curling out to grab a squirrel
      p(2, 9, 14, 6, PAL.ink); p(3, 10, 12, 4, '#f472b6'); p(4, 10, 10, 1, '#fbcfe8');
      p(14, 6, 8, 12, PAL.ink); p(15, 7, 6, 10, '#ec4899'); p(16, 8, 4, 4, '#fbcfe8');
      p(4, 5, 3, 3, '#bef264'); p(9, 16, 3, 3, '#84cc16');
      break;
    case 'synergy-toad-barista':
      // Steaming espresso mug bubbling with lime swamp foam
      p(4, 9, 12, 11, PAL.ink); p(5, 10, 10, 9, '#f1f5f9');
      p(5, 10, 10, 4, '#65a30d'); p(6, 11, 8, 2, '#bef264');
      p(15, 11, 4, 6, PAL.ink); p(16, 12, 2, 4, '#f1f5f9');
      p(6, 3, 4, 5, PAL.ink); p(7, 4, 2, 3, '#a3e635');
      p(11, 2, 4, 6, PAL.ink); p(12, 3, 2, 4, '#84cc16');
      break;
    case 'ribbit-monsoon':
      // 3 raining acid globs splashing into sticky muck roots
      p(4, 3, 4, 6, PAL.ink); p(5, 4, 2, 4, '#bef264');
      p(10, 2, 4, 7, PAL.ink); p(11, 3, 2, 5, '#84cc16');
      p(16, 4, 4, 6, PAL.ink); p(17, 5, 2, 4, '#bef264');
      p(2, 15, 20, 6, PAL.ink); p(3, 16, 18, 4, '#4d7c0f');
      p(5, 12, 3, 5, PAL.ink); p(6, 13, 1, 3, '#a3e635');
      p(15, 12, 3, 5, PAL.ink); p(16, 13, 1, 3, '#a3e635');
      break;
    case 'mortar-arc-barrage':
      // 3 red-spotted toadstools in a horizontal carpet spread
      p(2, 11, 7, 8, PAL.ink); p(3, 12, 5, 3, '#dc2626'); p(4, 15, 3, 3, '#fef3c7');
      p(8, 5, 8, 9, PAL.ink); p(9, 6, 6, 4, '#ef4444'); p(10, 10, 4, 3, '#fef3c7'); p(11, 7, 2, 2, '#fef3c7');
      p(15, 11, 7, 8, PAL.ink); p(16, 12, 5, 3, '#dc2626'); p(17, 15, 3, 3, '#fef3c7');
      break;
    case 'synergy-mortar-frost':
      // Frost-cracked mushroom exploding in icy cyan steam
      p(7, 8, 10, 11, PAL.ink); p(8, 9, 8, 5, '#38bdf8'); p(9, 10, 2, 2, PAL.white); p(13, 10, 2, 2, '#e0f2fe');
      p(9, 14, 6, 4, '#bae6fd');
      p(3, 4, 4, 4, PAL.ink); p(4, 5, 2, 2, '#67e8f9');
      p(17, 4, 4, 4, PAL.ink); p(18, 5, 2, 2, '#fde047');
      p(10, 2, 4, 4, PAL.ink); p(11, 3, 2, 2, PAL.white);
      break;
    case 'fairy-ring-artillery':
      // Glowing violet-gold circle of tiny mushrooms
      p(3, 12, 18, 8, PAL.ink); p(4, 13, 16, 6, '#7e22ce'); p(5, 14, 14, 4, '#e879f9'); p(7, 15, 10, 2, '#4c1d95');
      p(3, 8, 5, 5, PAL.ink); p(4, 9, 3, 2, '#fde047'); p(5, 11, 1, 1, '#fef3c7');
      p(10, 5, 5, 6, PAL.ink); p(11, 6, 3, 2, '#f0abfc'); p(12, 8, 1, 2, '#fef3c7');
      p(16, 8, 5, 5, PAL.ink); p(17, 9, 3, 2, '#fde047'); p(18, 11, 1, 1, '#fef3c7');
      break;
    case 'shrapnel-shells':
      // Bouncing oak-hard truffle ball + impact hop arc
      p(2, 17, 5, 3, '#fde68a'); p(7, 13, 4, 3, '#f59e0b');
      p(10, 5, 11, 11, PAL.ink); p(11, 6, 9, 9, '#92400e');
      p(12, 7, 4, 4, '#d97706'); p(15, 10, 2, 4, PAL.ink);
      p(3, 5, 4, 4, PAL.ink); p(4, 6, 2, 2, '#cbd5e1');
      break;
    case 'concussive-blast':
      // Swirling dizzy spore cloud
      p(4, 10, 16, 8, PAL.ink); p(5, 11, 14, 6, '#c084fc');
      p(6, 6, 12, 7, PAL.ink); p(7, 7, 10, 5, '#e879f9');
      p(8, 8, 6, 3, '#fae8ff'); p(12, 12, 4, 2, '#fde047');
      p(3, 6, 3, 3, PAL.ink); p(4, 7, 1, 1, '#fde047');
      p(18, 8, 3, 3, PAL.ink); p(19, 9, 1, 1, '#f59e0b');
      break;
    case 'rapid-loader':
      // Glowing purple mycelium chain-fuse detonating spores
      p(3, 14, 6, 6, PAL.ink); p(4, 15, 4, 4, '#a855f7'); p(5, 16, 2, 2, '#fae8ff');
      p(9, 10, 6, 4, PAL.ink); p(10, 11, 4, 2, '#4ade80');
      p(13, 3, 8, 8, PAL.ink); p(14, 4, 6, 6, '#e879f9'); p(16, 6, 2, 2, '#fde047');
      p(16, 13, 5, 5, PAL.ink); p(17, 14, 3, 3, '#f97316');
      break;
    case 'cluster-bombard':
      // 3-shroom cluster burst (fallback)
      p(3, 12, 7, 7, PAL.ink); p(4, 13, 5, 3, '#ef4444'); p(5, 16, 3, 2, '#fef3c7');
      p(14, 12, 7, 7, PAL.ink); p(15, 13, 5, 3, '#f97316'); p(16, 16, 3, 2, '#fef3c7');
      p(8, 5, 8, 9, PAL.ink); p(9, 6, 6, 4, '#dc2626'); p(10, 7, 2, 2, '#fef3c7');
      p(10, 10, 4, 3, '#fef3c7'); p(11, 2, 2, 3, PAL.goldLit);
      break;
    case 'cryo-brittle':
      // Cracked ice block with 1px #14161f outline
      p(5, 5, 14, 14, PAL.ink); p(6, 6, 12, 12, '#38bdf8');
      p(7, 7, 10, 3, '#e0f2fe'); p(7, 10, 3, 7, '#bae6fd');
      p(11, 7, 2, 3, PAL.ink); p(10, 10, 2, 3, PAL.ink); p(12, 13, 2, 4, PAL.ink);
      p(14, 11, 2, 2, '#0284c7');
      break;
    case 'deep-chill':
      // Rolling giant snowboulder with motion swirl & 1px #14161f outline
      p(6, 5, 14, 14, PAL.ink); p(7, 6, 12, 12, '#e0f2fe');
      p(8, 7, 8, 4, PAL.white); p(14, 12, 4, 4, '#7dd3fc');
      p(10, 11, 3, 2, '#38bdf8'); p(2, 10, 4, 2, '#7dd3fc'); p(3, 14, 3, 2, '#bae6fd');
      p(4, 18, 17, 2, PAL.ink); p(5, 19, 15, 1, '#94a3b8');
      break;
    case 'icicle-hail':
      // 3 sharp falling cyan icicles with 1px #14161f outlines
      p(3, 3, 5, 11, PAL.ink); p(4, 4, 3, 6, '#7dd3fc'); p(5, 10, 1, 3, '#e0f2fe');
      p(10, 5, 5, 13, PAL.ink); p(11, 6, 3, 8, '#38bdf8'); p(12, 14, 1, 3, PAL.white);
      p(16, 2, 5, 11, PAL.ink); p(17, 3, 3, 6, '#bae6fd'); p(18, 9, 1, 3, PAL.white);
      break;
    case 'frostbite-bite':
      // Permafrost crystal snowflake with drool-green frostbite glow
      p(9, 2, 6, 20, PAL.ink); p(2, 9, 20, 6, PAL.ink);
      p(10, 3, 4, 18, '#67e8f9'); p(3, 10, 18, 4, '#67e8f9');
      p(6, 6, 3, 3, '#bef264'); p(15, 6, 3, 3, '#e0f2fe');
      p(6, 15, 3, 3, '#e0f2fe'); p(15, 15, 3, 3, '#bef264');
      p(8, 8, 8, 8, PAL.ink); p(9, 9, 6, 6, '#0284c7'); p(10, 10, 3, 2, '#bae6fd');
      break;
    case 'flash-freeze':
      // Frozen ice cube with frosty glint & 1px #14161f outline
      p(4, 4, 16, 16, PAL.ink); p(5, 5, 14, 14, '#7dd3fc');
      p(6, 6, 12, 3, '#f0f9ff'); p(6, 9, 3, 9, '#bae6fd');
      p(9, 9, 6, 6, '#38bdf8'); p(11, 11, 2, 2, PAL.white);
      p(15, 15, 3, 3, '#0284c7');
      break;
    case 'synergy-seal-songbird':
      // Arctic wind swirl + frosty feather gust
      p(2, 6, 15, 4, PAL.ink); p(3, 7, 13, 2, '#7dd3fc'); p(14, 5, 4, 4, PAL.ink); p(15, 6, 2, 2, PAL.white);
      p(4, 12, 16, 4, PAL.ink); p(5, 13, 14, 2, '#e0f2fe'); p(17, 11, 4, 4, PAL.ink); p(18, 12, 2, 2, '#38bdf8');
      p(7, 17, 10, 4, PAL.ink); p(8, 18, 8, 2, '#bae6fd');
      break;
    case 'shatter-storm':
      // Bursting ice shard ring with 1px #14161f outlines
      p(3, 3, 6, 6, PAL.ink); p(4, 4, 4, 4, '#e0f2fe');
      p(15, 4, 6, 6, PAL.ink); p(16, 5, 4, 4, '#67e8f9');
      p(4, 15, 6, 6, PAL.ink); p(5, 16, 4, 4, '#38bdf8');
      p(15, 15, 6, 6, PAL.ink); p(16, 16, 4, 4, '#bae6fd');
      p(8, 8, 8, 8, PAL.ink); p(9, 9, 6, 6, '#a5f3fc'); p(10, 10, 4, 4, PAL.white);
      break;
    case 'glacier-barricade':
      // Crisp pixel Igloo dome with doorway & 1px #14161f outline
      p(2, 11, 20, 10, PAL.ink); p(4, 7, 16, 5, PAL.ink); p(7, 4, 10, 4, PAL.ink);
      p(3, 12, 18, 8, '#bae6fd'); p(5, 8, 14, 5, '#e0f2fe'); p(8, 5, 8, 3, PAL.white);
      p(4, 14, 16, 1, '#38bdf8'); p(6, 10, 12, 1, '#7dd3fc');
      p(9, 14, 6, 6, PAL.ink); p(10, 15, 4, 5, '#0c4a6e');
      break;
    case 'double-corked':
      // Tall insulated thermos with gold band & steam wisp
      p(7, 2, 10, 4, PAL.ink); p(8, 3, 8, 2, '#92400e');
      p(6, 5, 12, 16, PAL.ink); p(7, 6, 10, 14, '#cbd5e1');
      p(8, 7, 3, 12, '#f8fafc');
      p(7, 11, 10, 3, PAL.goldMid); p(8, 12, 8, 1, PAL.goldLit);
      p(18, 3, 2, 2, '#fef3c7'); p(19, 6, 2, 2, '#86efac');
      break;
    case 'corrosive-mix':
      // Foaming latte-art acid mug with green/cream swirl
      p(4, 8, 12, 12, PAL.ink); p(5, 9, 10, 10, '#f8fafc');
      p(15, 10, 5, 7, PAL.ink); p(16, 11, 3, 5, '#cbd5e1'); p(16, 12, 2, 3, PAL.ink);
      p(5, 9, 10, 3, '#451a03'); p(6, 9, 8, 2, '#84cc16');
      p(7, 5, 3, 3, PAL.ink); p(8, 6, 1, 1, '#bef264');
      p(11, 3, 4, 4, PAL.ink); p(12, 4, 2, 2, '#fef3c7');
      break;
    case 'iced-coffee-tonic':
      // Clear iced espresso cup with straw & ice cubes
      p(13, 2, 3, 6, PAL.ink); p(14, 3, 1, 5, '#86efac');
      p(6, 6, 12, 15, PAL.ink); p(7, 7, 10, 13, '#78350f');
      p(7, 7, 10, 4, '#d97706');
      p(8, 8, 4, 4, '#bae6fd'); p(12, 10, 4, 4, '#e0f2fe'); p(9, 13, 3, 3, '#7dd3fc');
      break;
    case 'liquid-courage':
      // Sparkling espresso cup + golden crit glints
      p(4, 17, 16, 3, PAL.ink); p(5, 18, 14, 1, '#e2e8f0');
      p(6, 9, 11, 9, PAL.ink); p(7, 10, 9, 7, '#f8fafc');
      p(16, 11, 4, 5, PAL.ink); p(17, 12, 2, 3, '#cbd5e1');
      p(7, 10, 9, 2, '#78350f'); p(8, 10, 6, 1, '#d97706');
      p(5, 4, 3, 3, '#fde047'); p(14, 3, 4, 4, '#fef08a'); p(10, 6, 2, 2, PAL.white);
      break;
    case 'splash-brew':
      // Wooden tray of 3 mini espresso cups
      p(2, 15, 20, 4, PAL.ink); p(3, 16, 18, 2, PAL.woodMid);
      p(4, 10, 5, 6, PAL.ink); p(5, 11, 3, 4, '#f8fafc'); p(5, 11, 3, 1, '#78350f');
      p(10, 9, 5, 7, PAL.ink); p(11, 10, 3, 5, '#f8fafc'); p(11, 10, 3, 1, '#78350f');
      p(16, 10, 5, 6, PAL.ink); p(17, 11, 3, 4, '#f8fafc'); p(17, 11, 3, 1, '#78350f');
      p(6, 6, 2, 2, '#fef3c7'); p(12, 5, 2, 2, '#fde047'); p(18, 6, 2, 2, '#86efac');
      break;
    case 'synergy-barista-king':
      // Golden royal crown perched atop a steaming espresso cup
      p(6, 3, 12, 6, PAL.ink); p(7, 4, 2, 4, PAL.goldLit); p(11, 4, 2, 4, PAL.goldLit); p(15, 4, 2, 4, PAL.goldLit);
      p(7, 6, 10, 2, PAL.goldMid);
      p(5, 10, 12, 10, PAL.ink); p(6, 11, 10, 8, '#f8fafc');
      p(16, 12, 4, 5, PAL.ink); p(17, 13, 2, 3, '#cbd5e1');
      p(6, 11, 10, 3, '#78350f'); p(8, 11, 6, 1, '#fde68a');
      break;
    case 'philosophers-keg':
      // Copper cold-brew keg with dual taps
      p(5, 5, 14, 14, PAL.ink); p(6, 6, 12, 12, '#b45309');
      p(7, 7, 4, 10, '#d97706');
      p(6, 9, 12, 2, PAL.goldMid); p(6, 14, 12, 2, PAL.goldMid);
      p(2, 11, 4, 3, PAL.ink); p(3, 12, 2, 1, '#84cc16');
      p(18, 11, 4, 3, PAL.ink); p(19, 12, 2, 1, '#fde047');
      p(10, 2, 4, 3, '#fef3c7');
      break;
    case 'espresso-overdrive':
      // Golden cafe service bell ringing with sparkles
      p(9, 4, 6, 3, PAL.ink); p(10, 5, 4, 1, PAL.goldLit);
      p(5, 7, 14, 10, PAL.ink); p(6, 8, 12, 8, PAL.goldMid); p(7, 9, 4, 5, '#fef08a');
      p(3, 16, 18, 4, PAL.ink); p(4, 17, 16, 2, PAL.woodDark);
      p(2, 6, 3, 2, '#fde047'); p(19, 6, 3, 2, '#fde047'); p(11, 1, 2, 2, PAL.white);
      break;
    case 'barbed-tips':
      // Barbed quill with crimson bleed drops
      p(3, 10, 14, 4, PAL.ink); p(4, 11, 12, 2, '#f8fafc');
      p(6, 11, 3, 2, '#5b9ef0'); p(11, 11, 3, 2, '#ef4444');
      p(15, 7, 6, 10, PAL.ink); p(16, 8, 4, 8, '#cbd5e1'); p(17, 9, 3, 6, '#f8fafc');
      p(13, 8, 2, 2, '#ef4444'); p(13, 14, 2, 2, '#ef4444');
      p(18, 17, 3, 4, PAL.ink); p(19, 18, 1, 2, '#ef4444');
      break;
    case 'quick-crank':
      // 3-quill horizontal fan volley with 1px #14161f outlines
      p(3, 4, 16, 4, PAL.ink); p(4, 5, 12, 2, '#f8fafc'); p(15, 5, 3, 2, '#5b9ef0');
      p(5, 10, 16, 4, PAL.ink); p(6, 11, 12, 2, '#f8fafc'); p(17, 11, 3, 2, '#fde047');
      p(3, 16, 16, 4, PAL.ink); p(4, 17, 12, 2, '#f8fafc'); p(15, 17, 3, 2, '#5b9ef0');
      break;
    case 'harpooning-tether':
      // Barbed quill trailing a forest vine tether
      p(10, 4, 11, 6, PAL.ink); p(11, 5, 8, 4, '#f8fafc'); p(17, 6, 3, 2, '#5b9ef0');
      p(3, 12, 10, 3, PAL.ink); p(4, 13, 8, 1, '#4ade80');
      p(8, 9, 4, 4, PAL.ink); p(9, 10, 2, 2, '#22c55e');
      p(3, 15, 6, 5, PAL.ink); p(4, 16, 4, 3, '#16a34a');
      break;
    case 'piercing-momentum':
      // Triple-skewered acorn kebab on a quill
      p(2, 10, 20, 4, PAL.ink); p(3, 11, 18, 2, '#e2e8f0');
      p(5, 7, 4, 10, PAL.ink); p(6, 8, 2, 8, '#c9975b'); p(6, 8, 2, 3, '#6b4226');
      p(10, 7, 4, 10, PAL.ink); p(11, 8, 2, 8, '#c9975b'); p(11, 8, 2, 3, '#6b4226');
      p(15, 7, 4, 10, PAL.ink); p(16, 8, 2, 8, '#c9975b'); p(16, 8, 2, 3, '#6b4226');
      p(19, 9, 3, 6, PAL.goldLit);
      break;
    case 'heavy-bolts':
      // Ricochet quill rebounding off a stone wall arrow
      p(17, 3, 5, 18, PAL.ink); p(18, 4, 3, 16, PAL.stoneMid); p(18, 4, 1, 16, PAL.stoneLit);
      p(3, 6, 13, 4, PAL.ink); p(4, 7, 11, 2, '#cbd5e1'); p(12, 7, 3, 2, '#5b9ef0');
      p(3, 14, 13, 4, PAL.ink); p(4, 15, 11, 2, '#7dd3fc'); p(4, 15, 3, 2, '#fde047');
      break;
    case 'synergy-marksman-debuff':
      // Golden spotter's scope crosshair reticle
      p(5, 5, 14, 14, PAL.ink); p(6, 6, 12, 12, '#0f172a');
      p(7, 7, 10, 10, '#1e293b'); p(8, 8, 8, 8, '#38bdf8'); p(9, 9, 6, 6, '#0f172a');
      p(11, 3, 2, 18, '#fde047'); p(3, 11, 18, 2, '#fde047');
      p(11, 11, 2, 2, '#ef4444');
      break;
    case 'siege-skewer':
      // Gleaming golden rail-quill
      p(2, 8, 19, 8, PAL.ink); p(3, 9, 17, 6, PAL.goldMid);
      p(3, 9, 17, 2, '#fef08a'); p(5, 11, 2, 2, PAL.white); p(10, 11, 2, 2, '#ffe89a');
      p(17, 6, 5, 12, PAL.ink); p(18, 7, 3, 10, '#ffe89a');
      p(20, 10, 2, 4, PAL.white);
      p(5, 4, 2, 3, '#fef08a'); p(12, 17, 2, 3, '#f5c94c');
      break;
    case 'quill-storm-execute':
      // Crowned execution radial burst of 6 mini-quills
      p(8, 3, 8, 5, PAL.ink); p(9, 4, 2, 3, PAL.goldLit); p(11, 4, 2, 3, PAL.goldMid); p(13, 4, 2, 3, PAL.goldLit);
      p(8, 9, 8, 8, PAL.ink); p(9, 10, 6, 6, '#ef4444'); p(11, 12, 2, 2, '#fde047');
      p(2, 11, 5, 3, PAL.ink); p(3, 12, 3, 1, '#f8fafc');
      p(17, 11, 5, 3, PAL.ink); p(18, 12, 3, 1, '#f8fafc');
      p(4, 17, 4, 4, PAL.ink); p(5, 18, 2, 2, '#fde047');
      p(16, 17, 4, 4, PAL.ink); p(17, 18, 2, 2, '#fde047');
      break;
    default:
      p(6, 6, 12, 12, PAL.goldMid);
      break;
  }
  _talentIconCache[talentId] = cv;
  return cloneIconCanvas(cv);
}

function makeKingWeaponIcon(weaponId, sizePx) {
  var isSpriteTarget = weaponId && weaponId !== 'secret-locked' && typeof drawWeaponIconFitted === 'function';
  var sz = isSpriteTarget ? Math.max(24, Math.round(sizePx || 36)) : 24;
  var cacheKey = weaponId + ':' + sz;
  var cached = _weaponIconCache[cacheKey];
  if (cached) return cloneIconCanvas(cached);
  if (isSpriteTarget) {
    var scv = document.createElement('canvas');
    scv.width = sz;
    scv.height = sz;
    var stc = scv.getContext('2d');
    stc.imageSmoothingEnabled = false;
    var pad = sz >= 48 ? 2 : 1;
    if (drawWeaponIconFitted(stc, weaponId, pad, pad, sz - pad * 2, sz - pad * 2, false)) {
      _weaponIconCache[cacheKey] = scv;
      return cloneIconCanvas(scv);
    }
  }
  var cv = document.createElement('canvas');
  cv.width = 24;
  cv.height = 24;
  var tc = cv.getContext('2d');
  tc.imageSmoothingEnabled = false;
  var p = function (x, y, w, h, col) { pxRect(tc, x, y, w, h, col); };

  switch (weaponId) {
    case 'butter-knife':
      p(3, 14, 7, 5, PAL.ink); p(4, 15, 5, 3, PAL.woodMid); p(5, 15, 3, 1, PAL.woodLit);
      p(9, 9, 12, 7, PAL.ink); p(10, 10, 10, 5, '#cbd5e1'); p(11, 10, 8, 2, PAL.white);
      p(14, 4, 5, 4, PAL.ink); p(15, 5, 3, 2, '#fde047');
      break;
    case 'honk-megaphone':
      p(3, 10, 5, 5, PAL.ink); p(4, 11, 3, 3, PAL.goldDark);
      p(7, 7, 9, 11, PAL.ink); p(8, 8, 7, 9, PAL.goldMid); p(9, 9, 5, 3, PAL.goldLit);
      p(7, 17, 3, 4, PAL.ink); p(8, 17, 1, 3, PAL.woodMid);
      p(17, 6, 2, 12, PAL.goldLit); p(20, 4, 2, 16, PAL.amber);
      break;
    case 'bread-slingshot':
      p(9, 12, 5, 10, PAL.ink); p(10, 13, 3, 8, PAL.woodMid);
      p(5, 5, 4, 9, PAL.ink); p(6, 6, 2, 7, PAL.woodLit);
      p(14, 5, 4, 9, PAL.ink); p(15, 6, 2, 7, PAL.woodLit);
      p(8, 4, 7, 5, PAL.ink); p(9, 5, 5, 3, '#d99b52'); p(10, 5, 3, 1, '#fde68a');
      break;
    case 'chaos-bell':
      p(9, 3, 6, 4, PAL.ink); p(10, 4, 4, 2, PAL.woodMid);
      p(6, 6, 12, 11, PAL.ink); p(7, 7, 10, 9, PAL.goldMid); p(8, 8, 4, 6, PAL.goldLit);
      p(4, 15, 16, 4, PAL.ink); p(5, 16, 14, 2, PAL.goldLit);
      p(10, 18, 4, 3, PAL.ink); p(11, 18, 2, 2, PAL.goldDark);
      break;
    case 'baguette-launcher':
      p(2, 10, 18, 8, PAL.ink); p(3, 11, 16, 6, '#d99b52'); p(4, 11, 14, 2, '#fde68a');
      p(6, 12, 2, 3, '#92400e'); p(11, 12, 2, 3, '#92400e'); p(16, 12, 2, 3, '#92400e');
      p(19, 8, 4, 10, PAL.flame); p(20, 10, 2, 6, PAL.goldLit);
      break;
    case 'plunger-crossbow':
      p(3, 10, 12, 4, PAL.ink); p(4, 11, 10, 2, PAL.woodLit);
      p(9, 4, 3, 16, PAL.ink); p(10, 5, 1, 14, PAL.woodMid);
      p(14, 6, 7, 12, PAL.ink); p(15, 7, 5, 10, '#e05a4f'); p(16, 8, 2, 4, '#fca5a5');
      break;
    case 'rubber-duck-trebuchet':
      p(5, 10, 13, 10, PAL.ink); p(6, 11, 11, 8, '#fde047'); p(7, 12, 6, 3, '#fef08a');
      p(10, 4, 9, 8, PAL.ink); p(11, 5, 7, 6, '#fde047');
      p(17, 7, 5, 4, PAL.ink); p(18, 8, 3, 2, '#f97316');
      p(15, 6, 2, 2, PAL.ink);
      break;
    case 'royal-rake':
      p(2, 11, 14, 4, PAL.ink); p(3, 12, 12, 2, PAL.woodLit);
      p(14, 4, 4, 16, PAL.ink); p(15, 5, 2, 14, PAL.stoneHi);
      p(17, 4, 4, 3, PAL.ink); p(18, 5, 2, 1, '#6ee787');
      p(17, 10, 4, 4, PAL.ink); p(18, 11, 2, 2, '#6ee787');
      p(17, 17, 4, 3, PAL.ink); p(18, 18, 2, 1, '#6ee787');
      break;
    case 'yeet-a-goose':
      p(2, 11, 10, 7, PAL.ink); p(3, 12, 8, 5, PAL.goldDark); p(4, 12, 6, 2, PAL.goldMid);
      p(11, 8, 8, 9, PAL.ink); p(12, 9, 6, 7, PAL.white); p(13, 6, 5, 4, PAL.ink); p(14, 7, 3, 2, PAL.white);
      p(18, 8, 4, 3, PAL.ink); p(18, 9, 3, 1, PAL.flame);
      p(15, 7, 1, 1, PAL.ink);
      p(8, 5, 5, 4, '#cbd5e1');
      break;
    case 'orbital-toast':
      p(8, 2, 8, 20, '#f59e0b'); p(10, 2, 4, 20, '#fef08a');
      p(4, 4, 16, 6, PAL.ink); p(5, 5, 14, 4, PAL.stoneLit); p(7, 5, 10, 2, '#fde047');
      p(6, 15, 12, 7, PAL.ink); p(7, 16, 10, 5, '#d99b52'); p(8, 17, 8, 3, '#fde68a');
      break;
    case 'destiny-cart':
      p(2, 6, 4, 3, PAL.ink); p(3, 7, 2, 1, PAL.flame);
      p(5, 7, 15, 10, PAL.ink); p(6, 8, 13, 8, PAL.goldMid);
      p(8, 9, 3, 6, '#fef08a'); p(13, 9, 3, 6, '#fef08a');
      p(6, 11, 13, 2, PAL.goldDark);
      p(6, 17, 4, 4, PAL.ink); p(7, 18, 2, 2, PAL.stoneHi);
      p(15, 17, 4, 4, PAL.ink); p(16, 18, 2, 2, PAL.stoneHi);
      break;
    case 'secret-locked':
      p(8, 4, 8, 3, '#a78bfa'); p(13, 7, 3, 4, '#a78bfa');
      p(10, 10, 4, 3, '#a78bfa'); p(10, 13, 3, 2, '#7c3aed');
      p(10, 17, 3, 3, '#ddd6fe');
      break;
    default:
      p(6, 6, 12, 12, PAL.goldMid);
      break;
  }
  _weaponIconCache[cacheKey] = cv;
  return cloneIconCanvas(cv);
}

var SHOPKEEPER_QUIPS = {
  arsenal: 'Choose your kitchen utensil of mass destruction.',
  towers: 'Outsource the bonking.',
  defenses: 'More nails. Fewer squirrels.',
  wardrobe: 'Finally, the real endgame.',
  treasury: 'Why fight them when we can buy them?',
  crown: 'Abdicating gets me a taller hat.',
  trophies: 'Proof of my immaculate audacity.'
};

var SECRET_WEAPON_TEASERS = {
  'yeet-a-goose': 'Angrier waterfowl artillery',
  'orbital-toast': 'Sky-beam breakfast',
  'destiny-cart': 'One squeaky wheel'
};

function makeShopkeeperAvatarCanvas() {
  var scratch = document.createElement('canvas');
  scratch.width = 48;
  scratch.height = 48;
  var sc = scratch.getContext('2d');
  sc.imageSmoothingEnabled = false;
  var outfit = getEquippedItem('outfit');
  drawKingPixel(sc, outfit, state.equipped.face, state.equipped.head, state.equipped.prop, 12, 14, {
    time: 0,
    blinkOpen: 1,
    mood: getAutoPersonality(),
    paused: true,
    prestigeLevel: 0,
    secondCrown: false
  });
  var buf = document.createElement('canvas');
  buf.width = 32;
  buf.height = 32;
  var bc = buf.getContext('2d');
  bc.imageSmoothingEnabled = false;
  var b = getCanvasAlphaBounds(scratch);
  if (b) {
    var srcX = Math.max(0, Math.min(48 - 32, Math.round(b.x + b.w * 0.5 - 16)));
    var srcY = Math.max(0, Math.min(48 - 32, b.h <= 32 ? Math.round(b.y + b.h * 0.5 - 16) : (b.y - 1)));
    bc.drawImage(scratch, srcX, srcY, 32, 32, 0, 0, 32, 32);
  }
  return buf;
}

function weaponHasAffordableTalent(weaponId) {
  if (state.gameOver) return false;
  var wSpec = KING_WEAPON_BY_ID[weaponId];
  if (!wSpec || !isKingWeaponPrestigeUnlocked(wSpec) || getKingWeaponRank(wSpec.id) < 1) return false;
  var wTals = getWeaponTalentsList(wSpec.id);
  for (var i = 0; i < wTals.length; i++) {
    var t = wTals[i];
    if (!hasKingTalent(t.id) && isTalentUnlocked(t) && state.gold >= t.cost) {
      return true;
    }
  }
  return false;
}

function renderArsenalTab() {
  if (!KING_WEAPON_BY_ID[selectedKingWeapon]) {
    selectedKingWeapon = state.equippedKingWeapon || 'butter-knife';
  }
  if (arsenalSubTab !== 'weapons' && arsenalSubTab !== 'talents') {
    arsenalSubTab = 'weapons';
  }

  var shell = document.createElement('div');
  shell.className = 'ptk-arsenal-shell';

  var unlockedCount = 0;
  var anyOwnedTalAff = false;
  CONFIG.kingArsenal.forEach(function (w) {
    if (getKingWeaponLevel(w.id) >= 1) {
      unlockedCount++;
      if (!anyOwnedTalAff && weaponHasAffordableTalent(w.id)) {
        anyOwnedTalAff = true;
      }
    }
  });

  var selWeapon = KING_WEAPON_BY_ID[selectedKingWeapon] || CONFIG.kingArsenal[0];
  var selPrestigeUnlocked = isKingWeaponPrestigeUnlocked(selWeapon);
  var selTier = selPrestigeUnlocked ? getKingWeaponRank(selWeapon.id) : 0;
  var selUnlocked = selPrestigeUnlocked && selTier >= 1;
  var selAugmented = selPrestigeUnlocked && selTier >= 2;
  var selEquipped = selPrestigeUnlocked && state.equippedKingWeapon === selWeapon.id;
  var curP = getPrestigeLevel();
  var selTalOwned = selPrestigeUnlocked ? countOwnedKingTalents(selWeapon.id) : 0;
  var selTalMax = selPrestigeUnlocked ? getTreeMaxPossiblePicks('arsenal', selWeapon.id, curP) : 0;
  var selHasAffTalent = selUnlocked && weaponHasAffordableTalent(selWeapon.id);

  var krActPlan = getKingRankBuyPlan(buyQty, state.gold);
  var canAffordRoyalRank = !state.gameOver && !krActPlan.capped && krActPlan.affordable && krActPlan.qty >= 1;
  var talentsTabHasDot = !state.gameOver && (canAffordRoyalRank || anyOwnedTalAff);

  // Top Compact Sub-View Toggle Bar (Weapons vs Talents & Rank)
  var subBar = document.createElement('div');
  subBar.className = 'ptk-arsenal-subbar';
  subBar.setAttribute('role', 'tablist');
  subBar.setAttribute('aria-label', 'Arsenal View');

  var weaponsSubBtn = document.createElement('button');
  weaponsSubBtn.type = 'button';
  weaponsSubBtn.className = 'ptk-arsenal-subtab' + (arsenalSubTab === 'weapons' ? ' is-active' : '');
  weaponsSubBtn.setAttribute('role', 'tab');
  weaponsSubBtn.setAttribute('aria-selected', arsenalSubTab === 'weapons' ? 'true' : 'false');
  weaponsSubBtn.textContent = 'Weapons (' + unlockedCount + '/' + CONFIG.kingArsenal.length + ')';
  weaponsSubBtn.addEventListener('click', function () {
    if (arsenalSubTab !== 'weapons') {
      arsenalSubTab = 'weapons';
      renderShop(true);
    }
  });
  subBar.appendChild(weaponsSubBtn);

  var talentsSubBtn = document.createElement('button');
  talentsSubBtn.type = 'button';
  talentsSubBtn.className = 'ptk-arsenal-subtab' + (arsenalSubTab === 'talents' ? ' is-active' : '');
  talentsSubBtn.setAttribute('role', 'tab');
  talentsSubBtn.setAttribute('aria-selected', arsenalSubTab === 'talents' ? 'true' : 'false');
  var talentsSubLabel = document.createElement('span');
  talentsSubLabel.className = 'ptk-arsenal-subtab-label';
  talentsSubLabel.textContent = selPrestigeUnlocked
    ? ('Talents & Rank \u00b7 ' + getKingWeaponShortName(selWeapon.id) + ' (' + selTalOwned + '/' + selTalMax + ')')
    : ('Talents & Rank \u00b7 ??? (P' + selWeapon.requiresPrestige + ')');
  talentsSubBtn.appendChild(talentsSubLabel);
  if (talentsTabHasDot) {
    var tDot = document.createElement('span');
    tDot.className = 'ptk-tab-dot';
    tDot.setAttribute('aria-hidden', 'true');
    talentsSubBtn.appendChild(tDot);
  }
  talentsSubBtn.addEventListener('click', function () {
    if (arsenalSubTab !== 'talents') {
      arsenalSubTab = 'talents';
      renderShop(true);
    }
  });
  subBar.appendChild(talentsSubBtn);
  shell.appendChild(subBar);

  if (arsenalSubTab === 'weapons') {
    var split = document.createElement('div');
    split.className = 'ptk-arsenal-split';

    // Left Panel (~60%) — Spacious 2-column Weapons Grid (all 11 weapons)
    var leftPanel = document.createElement('div');
    leftPanel.className = 'ptk-arsenal-panel';

    var leftHead = document.createElement('div');
    leftHead.className = 'ptk-arsenal-panel-head';
    var leftTitle = document.createElement('span');
    leftTitle.className = 'ptk-arsenal-panel-title';
    leftTitle.textContent = 'Weapons Arsenal';
    var leftSub = document.createElement('span');
    leftSub.className = 'ptk-arsenal-panel-sub';
    leftSub.textContent = unlockedCount + '/' + CONFIG.kingArsenal.length + ' Unlocked';
    leftHead.appendChild(leftTitle);
    leftHead.appendChild(leftSub);
    leftPanel.appendChild(leftHead);

    var grid = document.createElement('div');
    grid.className = 'ptk-arsenal-grid';

    CONFIG.kingArsenal.forEach(function (weapon) {
      var prestigeUnlocked = isKingWeaponPrestigeUnlocked(weapon);
      var wTier = prestigeUnlocked ? getKingWeaponRank(weapon.id) : 0;
      var isUnlocked = prestigeUnlocked && wTier >= 1;
      var isAugmented = prestigeUnlocked && wTier >= 2;
      var isEquipped = prestigeUnlocked && state.equippedKingWeapon === weapon.id;
      var isSelected = selectedKingWeapon === weapon.id;
      var canAffordUnlock = prestigeUnlocked && !isUnlocked && state.gold >= weapon.unlockCost;
      var canAffordAug = isUnlocked && !isAugmented && weapon.augment && state.gold >= weapon.augment.cost;

      var card = document.createElement('button');
      card.type = 'button';
      card.className = 'ptk-weapon-card'
        + (!prestigeUnlocked ? ' is-secret-locked' : (!isUnlocked ? (canAffordUnlock ? ' is-affordable-lock' : ' is-locked') : ''))
        + (isEquipped ? ' is-equipped' : '')
        + (isSelected ? ' is-selected' : '');

      var iconWrap = document.createElement('div');
      iconWrap.className = 'ptk-weapon-icon';
      if (!prestigeUnlocked) {
        var qGlyph = document.createElement('span');
        qGlyph.className = 'ptk-secret-glyph';
        qGlyph.textContent = '?';
        iconWrap.appendChild(qGlyph);
      } else {
        iconWrap.appendChild(makeKingWeaponIcon(weapon.id, 36));
      }
      card.appendChild(iconWrap);

      var meta = document.createElement('div');
      meta.className = 'ptk-weapon-meta';

      var nameEl = document.createElement('span');
      nameEl.className = 'ptk-weapon-name';
      nameEl.textContent = prestigeUnlocked ? (isAugmented && weapon.augment ? weapon.augment.name : weapon.name) : '???';
      meta.appendChild(nameEl);

      var tagEl = document.createElement('span');
      tagEl.className = 'ptk-weapon-tag';
      tagEl.textContent = prestigeUnlocked ? weapon.animTag : (SECRET_WEAPON_TEASERS[weapon.id] || 'Secret Prestige Weapon');
      meta.appendChild(tagEl);

      var badges = document.createElement('div');
      badges.className = 'ptk-weapon-badges';
      if (!prestigeUnlocked) {
        var pLockB = document.createElement('span');
        pLockB.className = 'ptk-weapon-badge is-prestige';
        pLockB.textContent = '\uD83D\uDD12 Prestige P' + weapon.requiresPrestige;
        badges.appendChild(pLockB);
      } else if (!isUnlocked) {
        var lockB = document.createElement('span');
        lockB.className = 'ptk-weapon-badge is-cost';
        lockB.textContent = '\uD83D\uDD12 ' + formatGold(weapon.unlockCost);
        badges.appendChild(lockB);
      } else {
        if (isAugmented) {
          var augB = document.createElement('span');
          augB.className = 'ptk-weapon-badge is-aug';
          augB.textContent = 'AUGMENTED \u2605';
          badges.appendChild(augB);
        } else if (canAffordAug) {
          var augReadyB = document.createElement('span');
          augReadyB.className = 'ptk-weapon-badge is-cost';
          augReadyB.textContent = '\u2605 Augment Ready';
          badges.appendChild(augReadyB);
        } else {
          var ownB = document.createElement('span');
          ownB.className = 'ptk-weapon-badge is-lvl';
          ownB.textContent = 'Owned';
          badges.appendChild(ownB);
        }
        if (isEquipped) {
          var eqB = document.createElement('span');
          eqB.className = 'ptk-weapon-badge is-eq';
          eqB.textContent = 'Equipped';
          badges.appendChild(eqB);
        }
      }
      meta.appendChild(badges);
      card.appendChild(meta);

      card.addEventListener('click', function () {
        if (selectedKingWeapon !== weapon.id) {
          selectedKingWeapon = weapon.id;
          selectedTalentId = '';
        }
        renderShop(true);
      });
      grid.appendChild(card);
    });

    leftPanel.appendChild(grid);
    split.appendChild(leftPanel);

    // Right Panel (~40%) — Dedicated Selected Weapon Showcase
    var effStats = getKingCombatStats(selWeapon.id, selUnlocked ? selTier : 1);

    var showcase = document.createElement('div');
    showcase.className = 'ptk-arsenal-showcase';

    var scHead = document.createElement('div');
    scHead.className = 'ptk-showcase-head';

    var scTitle = document.createElement('div');
    scTitle.className = 'ptk-showcase-title';
    scTitle.textContent = selPrestigeUnlocked ? (selAugmented && selWeapon.augment ? selWeapon.augment.name : selWeapon.name) : 'Secret Weapon';

    var scPill = document.createElement('span');
    scPill.className = 'ptk-showcase-pill';
    if (!selPrestigeUnlocked) {
      scPill.textContent = 'P' + selWeapon.requiresPrestige + ' Lock';
    } else if (!selUnlocked) {
      scPill.textContent = 'Locked';
    } else if (selAugmented) {
      scPill.textContent = 'AUGMENTED \u2605';
    } else {
      scPill.textContent = 'Base Weapon';
    }
    scHead.appendChild(scTitle);
    scHead.appendChild(scPill);
    showcase.appendChild(scHead);

    var scPedestal = document.createElement('div');
    scPedestal.className = 'ptk-showcase-pedestal';
    scPedestal.appendChild(makeKingWeaponIcon(selPrestigeUnlocked ? selWeapon.id : 'secret-locked', 48));
    showcase.appendChild(scPedestal);

    if (selPrestigeUnlocked && selWeapon.flavor) {
      var scFlavor = document.createElement('div');
      scFlavor.className = 'ptk-showcase-flavor';
      scFlavor.textContent = '"' + (selAugmented && selWeapon.augment ? selWeapon.augment.flavor : selWeapon.flavor) + '"';
      showcase.appendChild(scFlavor);
    }

    var scDesc = document.createElement('div');
    scDesc.className = 'ptk-showcase-desc';
    scDesc.textContent = !selPrestigeUnlocked
      ? 'Reach Prestige P' + selWeapon.requiresPrestige + ' via the Crown tab to reveal and unlock this absurd royal superweapon.'
      : selWeapon.desc;
    showcase.appendChild(scDesc);

    var scStats = document.createElement('div');
    scStats.className = 'ptk-showcase-stats';
    var addStatPill = function (label, isMilestone) {
      var pill = document.createElement('span');
      pill.className = 'ptk-showcase-stat-pill' + (isMilestone ? ' is-milestone' : '');
      pill.textContent = label;
      scStats.appendChild(pill);
    };
    if (!selPrestigeUnlocked) {
      addStatPill('Prestige P' + curP + ' / P' + selWeapon.requiresPrestige, true);
      if (SECRET_WEAPON_TEASERS[selWeapon.id]) {
        addStatPill(SECRET_WEAPON_TEASERS[selWeapon.id], false);
      }
    } else {
      var atkPerSec = (1 / Math.max(0.05, effStats.cooldown)).toFixed(2);
      addStatPill('DMG ' + formatNum(effStats.damage), false);
      addStatPill(atkPerSec + '/s', false);
      addStatPill('Spd ' + effStats.projectileSpeed, false);
      if (effStats.splashRadius > 0) addStatPill('Splash ' + effStats.splashRadius, false);
      if (effStats.pierce > 0) addStatPill('Pierce ' + effStats.pierce, false);
      if (effStats.bounceCount > 0) addStatPill('Bounce ' + effStats.bounceCount, false);
      if (effStats.critChance > 0) addStatPill('Crit ' + (effStats.critChance * 100).toFixed(1).replace(/\.0$/, '') + '%', false);
    }
    showcase.appendChild(scStats);

    if (selPrestigeUnlocked && selWeapon.augment) {
      var augBox = document.createElement('div');
      augBox.className = 'ptk-augment-box' + (selAugmented ? ' is-done' : '');

      var augKicker = document.createElement('div');
      augKicker.className = 'ptk-augment-kicker';
      augKicker.textContent = selAugmented ? '\u2605 Royal Augment Active' : '\u2605 Royal Augment (One-Time Evolution)';
      augBox.appendChild(augKicker);

      if (!selAugmented) {
        var augName = document.createElement('div');
        augName.className = 'ptk-augment-name';
        augName.textContent = selWeapon.augment.name;
        augBox.appendChild(augName);
      }

      var augDesc = document.createElement('div');
      augDesc.className = 'ptk-augment-desc';
      augDesc.textContent = selWeapon.augment.desc;
      augBox.appendChild(augDesc);

      showcase.appendChild(augBox);
    }

    var scActions = document.createElement('div');
    scActions.className = 'ptk-showcase-actions';

    // Direct View Talents button inside Showcase card
    var talentsShortcutBtn = document.createElement('button');
    talentsShortcutBtn.type = 'button';
    talentsShortcutBtn.className = 'ptk-arsenal-btn-talents'
      + (!selPrestigeUnlocked ? ' is-locked-btn' : (selHasAffTalent ? ' is-aff' : ''));
    if (!selPrestigeUnlocked) {
      talentsShortcutBtn.textContent = '\uD83D\uDD12 PRESTIGE P' + selWeapon.requiresPrestige;
      talentsShortcutBtn.disabled = true;
    } else {
      var tsLabel = document.createElement('span');
      tsLabel.textContent = selUnlocked
        ? ('TALENTS (' + selTalOwned + '/' + selTalMax + ') \u2192')
        : 'PREVIEW TALENTS \u2192';
      talentsShortcutBtn.appendChild(tsLabel);
      if (selHasAffTalent) {
        var tsDot = document.createElement('span');
        tsDot.className = 'ptk-tab-dot';
        tsDot.setAttribute('aria-hidden', 'true');
        talentsShortcutBtn.appendChild(tsDot);
      }
      talentsShortcutBtn.addEventListener('click', function () {
        arsenalSubTab = 'talents';
        renderShop(true);
      });
    }
    scActions.appendChild(talentsShortcutBtn);

    var buyBtn = document.createElement('button');
    buyBtn.type = 'button';
    buyBtn.className = 'ptk-arsenal-btn-gold';
    if (!selPrestigeUnlocked) {
      buyBtn.textContent = 'PRESTIGE P' + selWeapon.requiresPrestige;
      buyBtn.disabled = true;
    } else if (!selUnlocked) {
      buyBtn.textContent = 'UNLOCK: ' + formatGold(selWeapon.unlockCost);
      buyBtn.disabled = state.gold < selWeapon.unlockCost || state.gameOver;
    } else if (!selAugmented && selWeapon.augment) {
      buyBtn.textContent = 'AUGMENT: ' + formatGold(selWeapon.augment.cost);
      buyBtn.disabled = state.gold < selWeapon.augment.cost || state.gameOver;
    } else {
      buyBtn.textContent = 'AUGMENTED \u2605';
      buyBtn.disabled = true;
    }
    if (!buyBtn.disabled) {
      buyBtn.addEventListener('click', function () { unlockOrUpgradeKingWeapon(selWeapon.id); });
    }
    scActions.appendChild(buyBtn);

    var equipBtn = document.createElement('button');
    equipBtn.type = 'button';
    equipBtn.className = 'ptk-arsenal-btn-equip' + (!selUnlocked ? ' is-locked-btn' : '');
    if (!selUnlocked) {
      equipBtn.textContent = 'LOCKED';
      equipBtn.disabled = true;
    } else if (selEquipped) {
      equipBtn.textContent = 'EQUIPPED';
      equipBtn.disabled = true;
    } else {
      equipBtn.textContent = 'EQUIP WEAPON';
      equipBtn.disabled = state.gameOver;
      equipBtn.addEventListener('click', function () { equipKingWeapon(selWeapon.id); });
    }
    scActions.appendChild(equipBtn);

    showcase.appendChild(scActions);
    split.appendChild(showcase);
    shell.appendChild(split);
  } else {
    // Talents & Rank Sub-View — Compact Weapon Switcher + Royal Rank + 3x3x2 Talent Tree
    var switchableWeapons = [];
    CONFIG.kingArsenal.forEach(function (w) {
      if (isKingWeaponPrestigeUnlocked(w) && getKingWeaponRank(w.id) >= 1) {
        switchableWeapons.push(w);
      }
    });
    if (selPrestigeUnlocked && !selUnlocked) {
      switchableWeapons.push(selWeapon);
    }

    var switcher = document.createElement('div');
    switcher.className = 'ptk-arsenal-switcher';

    var backBtn = document.createElement('button');
    backBtn.type = 'button';
    backBtn.className = 'ptk-arsenal-back-btn';
    backBtn.textContent = '\u2190 Weapons';
    backBtn.addEventListener('click', function () {
      arsenalSubTab = 'weapons';
      renderShop(true);
    });
    switcher.appendChild(backBtn);

    var curSwIdx = -1;
    for (var swi = 0; swi < switchableWeapons.length; swi++) {
      if (switchableWeapons[swi].id === selWeapon.id) {
        curSwIdx = swi;
        break;
      }
    }

    var prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.className = 'ptk-arsenal-step-btn';
    prevBtn.textContent = '\u2039';
    prevBtn.title = 'Previous weapon';
    prevBtn.disabled = switchableWeapons.length <= 1;
    prevBtn.addEventListener('click', function () {
      if (switchableWeapons.length <= 1) return;
      var nextIdx = curSwIdx <= 0 ? (switchableWeapons.length - 1) : (curSwIdx - 1);
      selectedKingWeapon = switchableWeapons[nextIdx].id;
      selectedTalentId = '';
      renderShop(true);
    });
    switcher.appendChild(prevBtn);

    var pillsWrap = document.createElement('div');
    pillsWrap.className = 'ptk-arsenal-wpills';
    switchableWeapons.forEach(function (w) {
      var wTier = getKingWeaponRank(w.id);
      var wOwned = wTier >= 1;
      var wAug = wTier >= 2 && Boolean(w.augment);
      var wActive = w.id === selWeapon.id;
      var wAff = wOwned && weaponHasAffordableTalent(w.id);
      var pill = document.createElement('button');
      pill.type = 'button';
      pill.className = 'ptk-arsenal-wpill'
        + (wActive ? ' is-active' : '')
        + (!wOwned ? ' is-preview' : '');
      pill.title = wAug ? (w.augment.name + ' (' + w.name + ')') : w.name;
      var pText = document.createElement('span');
      pText.textContent = (!wOwned ? '\uD83D\uDD12 ' : (wAug ? '\u2605 ' : '')) + getKingWeaponShortName(w.id);
      pill.appendChild(pText);
      if (wAff) {
        var pDot = document.createElement('span');
        pDot.className = 'ptk-tab-dot';
        pDot.setAttribute('aria-hidden', 'true');
        pill.appendChild(pDot);
      }
      pill.addEventListener('click', function () {
        if (selectedKingWeapon !== w.id) {
          selectedKingWeapon = w.id;
          selectedTalentId = '';
        }
        renderShop(true);
      });
      pillsWrap.appendChild(pill);
    });
    switcher.appendChild(pillsWrap);

    var nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'ptk-arsenal-step-btn';
    nextBtn.textContent = '\u203a';
    nextBtn.title = 'Next weapon';
    nextBtn.disabled = switchableWeapons.length <= 1;
    nextBtn.addEventListener('click', function () {
      if (switchableWeapons.length <= 1) return;
      var nextIdx = (curSwIdx < 0 || curSwIdx >= switchableWeapons.length - 1) ? 0 : (curSwIdx + 1);
      selectedKingWeapon = switchableWeapons[nextIdx].id;
      selectedTalentId = '';
      renderShop(true);
    });
    switcher.appendChild(nextBtn);

    shell.appendChild(switcher);

    // Unified Royal Rank Strip
    shell.appendChild(buildRoyalRankBarElement());

    // Selected Weapon's 3x3x2 Talent Tree (or secret Prestige lock panel)
    if (!selPrestigeUnlocked) {
      var secretPanel = document.createElement('div');
      secretPanel.className = 'ptk-weapon-talent-secret';

      var secretBadge = document.createElement('span');
      secretBadge.className = 'ptk-weapon-talent-secret-badge';
      secretBadge.textContent = '\uD83D\uDD12 PRESTIGE P' + selWeapon.requiresPrestige;

      var secretTitle = document.createElement('div');
      secretTitle.className = 'ptk-weapon-talent-secret-title';
      secretTitle.textContent = 'Secret Weapon Talents';

      var secretDesc = document.createElement('div');
      secretDesc.className = 'ptk-weapon-talent-secret-desc';
      secretDesc.textContent = 'Reach Prestige P' + selWeapon.requiresPrestige + ' to uncover this weapon\'s secret talents.';

      secretPanel.appendChild(secretBadge);
      secretPanel.appendChild(secretTitle);
      secretPanel.appendChild(secretDesc);
      shell.appendChild(secretPanel);
    } else {
      var weaponTalentsWrap = document.createElement('div');
      weaponTalentsWrap.className = 'ptk-tower-talents-wrap';
      var weaponTreePanel = renderTowerTreePanel('arsenal', {
        compact: true,
        weaponId: selWeapon.id
      });
      weaponTalentsWrap.appendChild(weaponTreePanel.stage);
      if (weaponTreePanel.detail) {
        weaponTalentsWrap.appendChild(weaponTreePanel.detail);
      }
      shell.appendChild(weaponTalentsWrap);
    }
  }

  el.shopBody.appendChild(shell);
}

function buildRoyalRankBarElement() {
  var r = Math.max(1, Math.floor(state.kingRank || 1));
  var rankSteps = r - 1;
  var badgeTier = getRankBadgeTier(r);
  var dmgMult = getKingRankPowerMult(r);
  var spdPct = Math.round(rankSteps * CONFIG.kingRanking.atkSpdPerRank * 100);
  var rawCritPct = rankSteps * CONFIG.kingRanking.critPerRank * 100;
  var critStr = rawCritPct > 100
    ? ('+100% Crit (+' + Math.min(100, Math.round(rawCritPct - 100)) + '% SC)')
    : ('+' + rawCritPct.toFixed(1).replace(/\.0$/, '') + '% Crit');
  var goldPct = Math.round((getKingRankGoldMult(r) - 1) * 100);
  var nextMilestone = Math.floor(r / CONFIG.kingRanking.milestoneEvery) * CONFIG.kingRanking.milestoneEvery + CONFIG.kingRanking.milestoneEvery;
  var plan = getKingRankBuyPlan(buyQty, state.gold);
  var canBuy = !plan.capped && plan.affordable && plan.qty >= 1 && !state.gameOver;

  var bar = document.createElement('div');
  bar.className = 'ptk-royal-rank-bar';

  var left = document.createElement('div');
  left.className = 'ptk-royal-rank-left';

  var badge = document.createElement('span');
  badge.className = 'ptk-royal-rank-badge';
  badge.textContent = 'ROYAL RANK ' + r;
  badge.style.backgroundColor = badgeTier.bg;
  badge.style.borderColor = badgeTier.border;
  badge.style.color = badgeTier.text;
  badge.title = badgeTier.name + ' Tier \u00b7 Next ' + CONFIG.kingRanking.milestoneMult.toFixed(2) + 'x DMG & +' + Math.round(CONFIG.kingRanking.goldPerMilestone * 100) + '% Gold milestone at R' + nextMilestone;
  left.appendChild(badge);

  var stats = document.createElement('span');
  stats.className = 'ptk-royal-rank-stats';
  stats.textContent = 'DMG x' + formatMultShort(dmgMult).replace(/x$/, '') + ' \u00b7 +' + spdPct + '% Spd \u00b7 ' + critStr + ' \u00b7 +' + goldPct + '% Gold';
  stats.title = 'Applies to every King weapon. Next milestone at Royal Rank ' + nextMilestone + '.';
  left.appendChild(stats);

  var actions = document.createElement('div');
  actions.className = 'ptk-royal-rank-actions';

  var buyBtn = document.createElement('button');
  buyBtn.type = 'button';
  buyBtn.className = 'ptk-royal-rank-buy-btn';
  buyBtn.textContent = plan.capped ? 'MAX RANK' : formatRankBuyLabel(plan);
  buyBtn.disabled = !canBuy;
  if (canBuy) {
    buyBtn.addEventListener('click', function () {
      buyKingRank(buyQty);
    });
  }
  actions.appendChild(buyBtn);

  var autoBtn = document.createElement('button');
  autoBtn.type = 'button';
  autoBtn.className = 'ptk-royal-rank-auto-btn' + (state.autoBuyKing ? ' is-on' : '');
  autoBtn.textContent = state.autoBuyKing ? '\u2605 Auto: ON' : '\u2606 Auto';
  autoBtn.title = 'When AFK Auto-Buy is enabled, automatically buys +1 Royal Rank in the upgrade rotation.';
  autoBtn.addEventListener('click', function () {
    toggleKingAutoBuy();
  });
  actions.appendChild(autoBtn);

  bar.appendChild(left);
  bar.appendChild(actions);
  return bar;
}

function syncSelectedTalentForTree(treeId, eqWeaponId, towerObj) {
  var isKing = treeId === 'arsenal';
  var selTal = TALENT_BY_ID[selectedTalentId];
  var wid = isKing ? (eqWeaponId || state.equippedKingWeapon || 'butter-knife') : null;
  if (isKing) {
    if (selTal && selTal.tree === 'arsenal' && selTal.weaponId === wid) {
      return selTal;
    }
  } else if (selTal && selTal.tree === treeId) {
    return selTal;
  }

  var treeNodes = isKing
    ? getWeaponTalentsList(wid)
    : CONFIG.talents.filter(function (t) { return t.tree === treeId; });

  var firstTier1 = null;
  var firstAvail = null;
  var firstAff = null;
  var highestLearned = null;

  for (var i = 0; i < treeNodes.length; i++) {
    var node = treeNodes[i];
    if (!firstTier1 && node.tier === 1) firstTier1 = node;
    var owned = isKing ? hasKingTalent(node.id) : (towerObj ? hasTowerTalent(towerObj, node.id) : false);
    if (owned) {
      if (!highestLearned || node.tier >= highestLearned.tier) {
        highestLearned = node;
      }
      continue;
    }
    var excluded = isKing ? isTalentExcludedByTier(node) : (towerObj ? isTowerTalentExcluded(towerObj, node) : false);
    var unlocked = isKing ? isTalentUnlocked(node) : (towerObj ? isTowerTalentUnlocked(towerObj, node) : false);
    if (unlocked && !excluded) {
      if (!firstAvail) firstAvail = node;
      if (!firstAff && state.gold >= node.cost) {
        firstAff = node;
      }
    }
  }

  selTal = firstAff || firstAvail || highestLearned || firstTier1 || (treeNodes.length > 0 ? treeNodes[0] : null);
  selectedTalentId = selTal ? selTal.id : '';
  return selTal;
}

function makeTalentHConn(leftCount, rightCount, unlocked) {
  var conn = document.createElement('div');
  var variant = 'ptk-hconn-2to2';
  if (leftCount >= 3 && rightCount >= 3) variant = 'ptk-hconn-3to3';
  else if (leftCount >= 3 && rightCount === 2) variant = 'ptk-hconn-3to2';
  else if (leftCount >= 3 && rightCount <= 1) variant = 'ptk-hconn-3to1';
  else if (leftCount <= 2 && rightCount <= 1) variant = 'ptk-hconn-2to1';
  conn.className = 'ptk-hconn ' + variant + (unlocked ? ' is-unlocked' : '');
  if (leftCount >= 3) {
    var mid = document.createElement('span');
    mid.className = 'ptk-hconn-mid' + (rightCount < 3 ? ' is-left-half' : '');
    mid.setAttribute('aria-hidden', 'true');
    conn.appendChild(mid);
  }
  return conn;
}

function renderTowerTreePanel(treeId, opts) {
  var options = opts || {};
  var compact = Boolean(options.compact);
  var tree = TALENT_TREE_BY_ID[treeId] || CONFIG.talentTrees[0];
  var isKingTree = tree.id === 'arsenal';
  var slotIdx = typeof options.slotIdx === 'number' ? options.slotIdx : selectedTowerSlot;
  var slotMeta = (!isKingTree && CONFIG.towerSlots[slotIdx]) ? CONFIG.towerSlots[slotIdx] : null;
  var targetTower = !isKingTree
    ? (options.tower || (state.towerSlots && state.towerSlots[slotIdx]) || null)
    : null;
  if (targetTower && targetTower.type !== tree.id) targetTower = null;
  var eqWeaponId = options.weaponId || options.eqWeaponId || state.equippedKingWeapon || 'butter-knife';
  var eqWeaponSpec = KING_WEAPON_BY_ID[eqWeaponId] || CONFIG.kingArsenal[0];
  var eqWeaponTals = isKingTree ? getWeaponTalentsList(eqWeaponId) : [];
  var selTal = syncSelectedTalentForTree(tree.id, eqWeaponId, targetTower);
  var curP = getPrestigeLevel();

  var weaponOwned = isKingTree ? (isKingWeaponPrestigeUnlocked(eqWeaponId) && getKingWeaponRank(eqWeaponId) >= 1) : true;
  var ownedInActive = isKingTree ? countOwnedKingTalents(eqWeaponId) : getTowerTalentCount(targetTower);
  var refundActive = isKingTree ? getKingTalentRefundTotal(eqWeaponId) : getTowerTalentSpend(targetTower);
  var allTowersRefund = !isKingTree ? getTalentRefundTotal() : 0;
  var treeUnlocked = isKingTree ? weaponOwned : Boolean(targetTower);
  var treeOwnedCount = ownedInActive;
  var treeMaxPicks = getTreeMaxPossiblePicks(tree.id, eqWeaponId, curP);
  var towerRankNum = targetTower ? Math.max(1, Math.floor(targetTower.rank || 1)) : 1;

  // 1. Horizontal Talent Tree Stage
  var stage = document.createElement('div');
  stage.className = 'ptk-talent-tree-stage' + (compact ? ' is-compact' : '');

  var stageHead = document.createElement('div');
  stageHead.className = 'ptk-talent-stage-head';
  var stageTitle = document.createElement('div');
  stageTitle.className = 'ptk-talent-stage-title';
  var stName = document.createElement('span');
  var isEqWeaponAug = isKingTree && getKingWeaponRank(eqWeaponId) >= 2 && Boolean(eqWeaponSpec.augment);
  stName.textContent = isKingTree
    ? (isEqWeaponAug
      ? (eqWeaponSpec.augment.name + ' (' + getKingWeaponShortName(eqWeaponId) + ') Talents')
      : (eqWeaponSpec.name + ' Talents'))
    : (slotMeta && targetTower
      ? (tree.title + ' \u2014 ' + slotMeta.label + ' \u00b7 R' + towerRankNum)
      : (tree.title + ' Talents'));
  var stSub = document.createElement('span');
  stSub.className = 'ptk-talent-stage-sub';
  stSub.textContent = '(' + treeOwnedCount + '/' + treeMaxPicks + ' Learned)';
  stageTitle.appendChild(stName);
  stageTitle.appendChild(stSub);

  var rulePill = document.createElement('span');
  rulePill.className = 'ptk-talent-rule-pill';
  rulePill.textContent = curP >= 1
    ? ('Picks per Tier: T1: ' + getMaxPicksForTier(1, curP) + ' \u00b7 T2: ' + getMaxPicksForTier(2, curP) + ' \u00b7 T3: ' + getMaxPicksForTier(3, curP))
    : '1 Pick per Tier (Prestige unlocks more)';
  stageHead.appendChild(stageTitle);
  stageHead.appendChild(rulePill);
  stage.appendChild(stageHead);

  if (!treeUnlocked) {
    var lockBanner = document.createElement('div');
    lockBanner.className = 'ptk-talent-lock-banner';
    lockBanner.textContent = isKingTree
      ? ('Unlock ' + eqWeaponSpec.name + ' in Weapons to learn its talents.')
      : ('Build a ' + tree.label + ' in this slot to specialize its talents.');
    stage.appendChild(lockBanner);
  }

  var treeNodesSource = isKingTree
    ? eqWeaponTals
    : CONFIG.talents.filter(function (t) { return t.tree === tree.id; });

  var byTier = { 1: [], 2: [], 3: [] };
  treeNodesSource.forEach(function (t) {
    if (byTier[t.tier]) byTier[t.tier].push(t);
  });
  var t1OwnedCount = isKingTree ? getOwnedCountInTier('arsenal', 1, eqWeaponId) : getTowerOwnedCountInTier(targetTower, 1);
  var t2OwnedCount = isKingTree ? getOwnedCountInTier('arsenal', 2, eqWeaponId) : getTowerOwnedCountInTier(targetTower, 2);
  var t3OwnedCount = isKingTree ? getOwnedCountInTier('arsenal', 3, eqWeaponId) : getTowerOwnedCountInTier(targetTower, 3);
  var t1CapDisp = isKingTree ? getTierPickCap('arsenal', 1, eqWeaponId, curP) : getMaxPicksForTier(1, curP);
  var t2CapDisp = isKingTree ? getTierPickCap('arsenal', 2, eqWeaponId, curP) : getMaxPicksForTier(2, curP);
  var t3CapDisp = isKingTree ? getTierPickCap('arsenal', 3, eqWeaponId, curP) : getMaxPicksForTier(3, curP);

  var tierHeaders = document.createElement('div');
  tierHeaders.className = 'ptk-talent-tier-headers';
  [
    'TIER 1 (' + t1OwnedCount + '/' + t1CapDisp + ')',
    '',
    'TIER 2 (' + t2OwnedCount + '/' + t2CapDisp + ')',
    '',
    'TIER 3 (' + t3OwnedCount + '/' + t3CapDisp + ')'
  ].forEach(function (label) {
    var h = document.createElement('div');
    h.className = 'ptk-talent-tier-head';
    h.textContent = label;
    tierHeaders.appendChild(h);
  });
  stage.appendChild(tierHeaders);

  var flow = document.createElement('div');
  flow.className = 'ptk-talent-tree-flow';

  [1, 2, 3].forEach(function (tierNum) {
    if (tierNum === 2) {
      flow.appendChild(makeTalentHConn(byTier[1].length, byTier[2].length, t1OwnedCount > 0));
    } else if (tierNum === 3) {
      flow.appendChild(makeTalentHConn(byTier[2].length, byTier[3].length, t2OwnedCount > 0));
    }

    var tierList = byTier[tierNum];
    var col = document.createElement('div');
    col.className = 'ptk-talent-tier-col has-' + tierList.length + (tierNum === 3 ? ' is-capstone' : '');

    tierList.forEach(function (tal) {
      var owned = isKingTree ? hasKingTalent(tal.id) : hasTowerTalent(targetTower, tal.id);
      var excluded = !owned && (isKingTree ? isTalentExcludedByTier(tal) : isTowerTalentExcluded(targetTower, tal));
      var unlocked = isKingTree ? isTalentUnlocked(tal) : isTowerTalentUnlocked(targetTower, tal);
      var canBuy = !owned && unlocked && state.gold >= tal.cost && !state.gameOver;
      var unaffordable = !owned && unlocked && state.gold < tal.cost;
      var selected = selectedTalentId === tal.id;

      var node = document.createElement('button');
      node.type = 'button';
      node.className = 'ptk-talent-node'
        + (owned ? ' is-maxed' : (excluded ? ' is-excluded' : (!unlocked ? ' is-locked' : (unaffordable ? ' is-unaffordable' : (canBuy ? ' is-affordable' : '')))))
        + (selected ? ' is-selected' : '');

      var iconBox = document.createElement('div');
      iconBox.className = 'ptk-talent-node-icon';
      iconBox.appendChild(makeTalentIcon(tal.id));

      var body = document.createElement('div');
      body.className = 'ptk-talent-node-body';
      var nameEl = document.createElement('span');
      nameEl.className = 'ptk-talent-node-name';
      nameEl.textContent = tal.name;
      var costEl = document.createElement('span');
      costEl.className = 'ptk-talent-node-cost';
      costEl.textContent = owned ? 'LEARNED' : formatGold(tal.cost);
      body.appendChild(nameEl);
      body.appendChild(costEl);

      node.appendChild(iconBox);
      node.appendChild(body);

      if (owned || excluded || !unlocked) {
        var badge = document.createElement('span');
        badge.className = 'ptk-talent-node-badge';
        badge.textContent = owned ? '\u2713' : (excluded ? '\u00d7' : '\uD83D\uDD12');
        node.appendChild(badge);
      }

      node.addEventListener('click', function () {
        selectedTalentId = tal.id;
        if (typeof options.onSelectTalent === 'function') {
          options.onSelectTalent(tal);
        }
        renderShop(true);
      });
      col.appendChild(node);
    });

    flow.appendChild(col);
  });

  stage.appendChild(flow);

  // 2. Bottom Description & Action Box
  var detail = null;
  if (selTal) {
    var selTree = TALENT_TREE_BY_ID[selTal.tree] || tree;
    var selIsKing = Boolean(KING_TALENT_BY_ID[selTal.id]);
    var selOwned = selIsKing ? hasKingTalent(selTal.id) : hasTowerTalent(targetTower, selTal.id);
    var selTreeUnlocked = selIsKing ? weaponOwned : Boolean(targetTower);
    var selExcluded = !selOwned && (selIsKing ? isTalentExcludedByTier(selTal) : isTowerTalentExcluded(targetTower, selTal));
    var selUnlocked = selIsKing ? isTalentUnlocked(selTal) : isTowerTalentUnlocked(targetTower, selTal);
    var selAffordable = state.gold >= selTal.cost;
    var selCanBuy = !selOwned && selUnlocked && selAffordable && !state.gameOver;

    detail = document.createElement('div');
    detail.className = 'ptk-talent-detail' + (compact ? ' is-compact' : '');

    var detailLeft = document.createElement('div');
    detailLeft.className = 'ptk-talent-detail-left';

    var statusDisp = selOwned ? 'LEARNED' : 'ONE-TIME';
    var titleEl = document.createElement('div');
    titleEl.className = 'ptk-talent-detail-title';
    titleEl.textContent = 'SELECTED: ' + selTal.name + ' \u2014 Tier ' + selTal.tier + ' \u2014 ' + statusDisp;
    detailLeft.appendChild(titleEl);

    var flavorEl = document.createElement('div');
    flavorEl.className = 'ptk-talent-flavor';
    flavorEl.textContent = '"' + selTal.flavor + '"';
    detailLeft.appendChild(flavorEl);

    var effectEl = document.createElement('div');
    effectEl.className = 'ptk-talent-effect';
    effectEl.textContent = selTal.effect;
    detailLeft.appendChild(effectEl);

    if (!selIsKing) {
      var hasTowerBuilt = Boolean(targetTower);
      var liveRank = targetTower
        ? Math.max(1, Math.floor(targetTower.rank || 1))
        : ((typeof options.towerRank === 'number' && options.towerRank > 0) ? Math.floor(options.towerRank) : 1);
      var bonusRow = document.createElement('div');
      bonusRow.className = 'ptk-talent-bonus-row';
      var curSpan = document.createElement('span');
      curSpan.className = 'ptk-talent-bonus-cur';
      var instTag = slotMeta ? (slotMeta.label + ' R' + liveRank) : (selTree.label + ' R' + liveRank);
      curSpan.textContent = (hasTowerBuilt ? ('Live (' + instTag + '): ') : 'Base (R1): ')
        + getTalentStatSummary(selTal, liveRank);
      bonusRow.appendChild(curSpan);
      var scaleNote = document.createElement('span');
      scaleNote.className = 'ptk-talent-bonus-next';
      scaleNote.textContent = 'Scales w/ this tower\u2019s Rank';
      bonusRow.appendChild(scaleNote);
      detailLeft.appendChild(bonusRow);
    } else {
      var kRankLive = Math.max(1, Math.floor(state.kingRank || 1));
      var kBonusRow = document.createElement('div');
      kBonusRow.className = 'ptk-talent-bonus-row';
      var kScaleSpan = document.createElement('span');
      kScaleSpan.className = 'ptk-talent-bonus-cur';
      kScaleSpan.textContent = 'Scales with Royal Rank (currently R' + kRankLive + ')';
      kBonusRow.appendChild(kScaleSpan);
      detailLeft.appendChild(kBonusRow);
    }

    if (!selOwned) {
      if (!selTreeUnlocked) {
        var towerWarn = document.createElement('div');
        towerWarn.className = 'ptk-talent-req is-warn';
        towerWarn.textContent = selIsKing
          ? ('Unlock ' + eqWeaponSpec.name + ' in Weapons to learn its talents.')
          : ('Build a ' + selTree.label + ' in this slot first.');
        detailLeft.appendChild(towerWarn);
      } else if (selExcluded) {
        var sibWarn = document.createElement('div');
        sibWarn.className = 'ptk-talent-req is-warn';
        sibWarn.textContent = getTierFullUnlockHint(selTal.tier, curP, (byTier[selTal.tier] || []).length);
        detailLeft.appendChild(sibWarn);
      } else if (!selUnlocked) {
        var tierWarn = document.createElement('div');
        tierWarn.className = 'ptk-talent-req';
        tierWarn.textContent = 'Locked: Learn a Tier ' + (selTal.tier - 1) + ' ' + (selIsKing ? getKingWeaponShortName(eqWeaponId) : selTree.label) + ' upgrade on this ' + (selIsKing ? 'weapon' : 'tower') + ' first.';
        detailLeft.appendChild(tierWarn);
      } else if (!selAffordable) {
        var goldWarn = document.createElement('div');
        goldWarn.className = 'ptk-talent-req is-warn';
        goldWarn.textContent = 'Need ' + formatGold(Math.max(1, selTal.cost - Math.floor(state.gold))) + ' more gold.';
        detailLeft.appendChild(goldWarn);
      }
    }

    var actions = document.createElement('div');
    actions.className = 'ptk-talent-detail-actions';

    var learnBtn = document.createElement('button');
    learnBtn.type = 'button';
    learnBtn.className = 'ptk-talent-learn-btn' + (selOwned ? ' is-owned-btn' : '');
    if (selOwned) {
      learnBtn.textContent = 'LEARNED';
    } else if (!selUnlocked) {
      learnBtn.textContent = 'LOCKED';
    } else {
      learnBtn.textContent = 'LEARN (' + formatGold(selTal.cost) + ')';
    }
    learnBtn.disabled = !selCanBuy;
    if (selCanBuy) {
      if (selIsKing) {
        learnBtn.addEventListener('click', function () { buyTalent(selTal.id); });
      } else {
        learnBtn.addEventListener('click', function () { buyTowerTalent(slotIdx, selTal.id); });
      }
    }
    actions.appendChild(learnBtn);

    var pardonBtn = document.createElement('button');
    pardonBtn.type = 'button';
    pardonBtn.className = 'ptk-btn ptk-talent-respec-btn';
    if (isKingTree) {
      pardonBtn.textContent = refundActive > 0
        ? ('Royal Pardon (+' + formatGold(refundActive) + ')')
        : 'Royal Pardon';
      pardonBtn.title = 'Refund 100% of gold spent on ' + eqWeaponSpec.name + ' talents (keeps Royal Rank)';
      pardonBtn.disabled = ownedInActive === 0 || state.gameOver;
      if (ownedInActive > 0 && !state.gameOver) {
        pardonBtn.addEventListener('click', function () { respecKingTalents(eqWeaponId); });
      }
    } else {
      pardonBtn.textContent = refundActive > 0 ? 'Respec Tower (+' + formatGold(refundActive) + ')' : 'Respec Tower';
      pardonBtn.title = 'Royal Pardon: Refund 100% of gold spent on ' + (slotMeta ? slotMeta.label : 'this tower') + '\u2019s talents (other towers stay intact)';
      pardonBtn.disabled = ownedInActive === 0 || state.gameOver;
      if (ownedInActive > 0 && !state.gameOver) {
        pardonBtn.addEventListener('click', function () { respecTowerTalents(slotIdx); });
      }
    }
    actions.appendChild(pardonBtn);

    if (!isKingTree && allTowersRefund > refundActive && !state.gameOver) {
      var respecAllBtn = document.createElement('button');
      respecAllBtn.type = 'button';
      respecAllBtn.className = 'ptk-btn ptk-talent-respec-btn ptk-talent-respec-all-btn';
      respecAllBtn.textContent = 'Respec All (+' + formatGold(allTowersRefund) + ')';
      respecAllBtn.title = 'Refund 100% of gold spent on talents across all placed towers';
      respecAllBtn.addEventListener('click', respecAllTowerTalents);
      actions.appendChild(respecAllBtn);
    }

    if (ownedInActive === 0 && !compact) {
      var respecNote = document.createElement('span');
      respecNote.className = 'ptk-talent-respec-note';
      respecNote.textContent = 'Respec anytime.';
      actions.appendChild(respecNote);
    }

    detail.appendChild(detailLeft);
    detail.appendChild(actions);
  }

  return { stage: stage, detail: detail };
}

function renderTreasuryTab() {
  var ownedCount = 0;
  var activeCount = 0;
  for (var ci = 0; ci < CONFIG.treasury.length; ci++) {
    if (hasTreasury(CONFIG.treasury[ci].id)) {
      ownedCount++;
      if (isTreasuryActive(CONFIG.treasury[ci].id)) activeCount++;
    }
  }

  var note = document.createElement('div');
  note.className = 'ptk-treasury-note';
  var noteLeft = document.createElement('div');
  noteLeft.className = 'ptk-treasury-note-text';
  var vBadge = document.createElement('span');
  vBadge.className = 'ptk-tag ptk-tag-vanity';
  vBadge.textContent = 'Visual Only';
  var nText = document.createElement('span');
  nText.textContent = ' Pure vanity royal flexes — zero stat bonuses, 100% drama. Kept forever across Run Resets & Prestige.';
  noteLeft.appendChild(vBadge);
  noteLeft.appendChild(nText);
  note.appendChild(noteLeft);

  if (ownedCount >= 2) {
    var bulk = document.createElement('div');
    bulk.className = 'ptk-treasury-bulk-actions';

    var btnAllOn = document.createElement('button');
    btnAllOn.type = 'button';
    btnAllOn.className = 'ptk-btn ptk-btn-treasury-bulk';
    btnAllOn.textContent = 'All ON';
    btnAllOn.disabled = (activeCount === ownedCount);
    btnAllOn.title = 'Show all owned visual flexes';
    btnAllOn.addEventListener('click', function () { setAllTreasuryActive(true); });

    var btnAllOff = document.createElement('button');
    btnAllOff.type = 'button';
    btnAllOff.className = 'ptk-btn ptk-btn-treasury-bulk';
    btnAllOff.textContent = 'All OFF';
    btnAllOff.disabled = (activeCount === 0);
    btnAllOff.title = 'Hide all owned visual flexes';
    btnAllOff.addEventListener('click', function () { setAllTreasuryActive(false); });

    bulk.appendChild(btnAllOn);
    bulk.appendChild(btnAllOff);
    note.appendChild(bulk);
  }
  el.shopBody.appendChild(note);

  var grid = document.createElement('div');
  grid.className = 'ptk-treasury-grid';

  CONFIG.treasury.forEach(function (item) {
    var owned = hasTreasury(item.id);
    var active = owned && isTreasuryActive(item.id);
    var canBuy = !owned && state.gold >= item.cost && !state.gameOver;
    var isMonument = Boolean(item.monument) && !owned;

    var card = document.createElement('div');
    card.className = 'ptk-shop-card ptk-shop-card-wrap'
      + (owned ? (active ? ' is-equipped' : ' is-treasury-off') : (canBuy ? ' is-affordable' : ''))
      + (isMonument ? ' is-monument' : '');

    var top = document.createElement('div');
    top.className = 'ptk-treasury-card-top';
    top.appendChild(makeTreasuryThumb(item.id));

    var info = document.createElement('div');
    info.className = 'ptk-shop-info';

    var trow = document.createElement('div');
    trow.className = 'ptk-shop-title-row';
    var n = document.createElement('span');
    n.className = 'ptk-shop-name';
    n.textContent = item.name;
    var tg = document.createElement('span');
    tg.className = 'ptk-tag ' + (owned ? (active ? 'ptk-tag-equipped' : 'ptk-tag-owned-off') : (isMonument ? 'ptk-tag-vanity' : 'ptk-tag-gold'));
    tg.textContent = owned ? 'Owned' : (isMonument ? 'Monument' : 'Permanent');
    trow.appendChild(n);
    trow.appendChild(tg);

    var flv = document.createElement('span');
    flv.className = 'ptk-shop-flavor';
    flv.textContent = '"' + item.flavor + '"';

    var sub = document.createElement('span');
    sub.className = 'ptk-shop-sub ptk-shop-sub-wrap';
    sub.textContent = item.effect;

    info.appendChild(trow);
    info.appendChild(flv);
    info.appendChild(sub);
    top.appendChild(info);

    var btn = document.createElement('button');
    btn.type = 'button';
    if (owned) {
      btn.className = 'ptk-btn ' + (active ? 'ptk-btn-treasury-on' : 'ptk-btn-treasury-off');
      btn.textContent = active ? 'ON' : 'OFF';
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      btn.title = active ? 'Click to hide this visual flex' : 'Click to show this visual flex';
      btn.addEventListener('click', function () { toggleTreasuryItem(item.id); });
    } else {
      btn.className = 'ptk-btn' + (canBuy ? ' ptk-btn-buy' : '');
      btn.textContent = 'Buy ' + formatGold(item.cost);
      btn.disabled = !canBuy;
      if (canBuy) btn.addEventListener('click', function () { buyTreasuryItem(item.id); });
    }

    card.appendChild(top);
    card.appendChild(btn);
    grid.appendChild(card);
  });

  el.shopBody.appendChild(grid);
}

function makeRankPillEl(rank) {
  var tier = getRankBadgeTier(rank);
  var pill = document.createElement('span');
  pill.className = 'ptk-rank-pill';
  pill.textContent = 'R' + rank;
  pill.style.backgroundColor = tier.bg;
  pill.style.borderColor = tier.border;
  pill.style.color = tier.text;
  pill.title = tier.name + ' Tier (Rank ' + rank + ')';
  return pill;
}

function formatTowerStats(slotIdx, tower) {
  var lvl = getTowerLevelSpec(tower);
  var range = getTowerRange(slotIdx, tower);
  if (!lvl) return 'Range ' + range;
  if (tower.type === 'archer') {
    var rate = (1 / lvl.cooldown).toFixed(2);
    return lvl.volleys + 'x' + formatNum(lvl.damage) + ' DMG \u00b7 ' + rate + '/s \u00b7 Range ' + range;
  }
  if (tower.type === 'tar') {
    return Math.round(lvl.slow * 100) + '% Slow \u00b7 ' + formatNum(lvl.dps) + ' DPS \u00b7 ' + lvl.radius + 'px Rad \u00b7 ' + lvl.duration.toFixed(1) + 's \u00b7 Range ' + range;
  }
  if (tower.type === 'frost') {
    var parts = [formatNum(lvl.damage) + ' DMG', Math.round(lvl.slow * 100) + '% Chill'];
    if (lvl.freezeDur) parts.push('Freeze ' + lvl.freezeDur.toFixed(1) + 's');
    if (lvl.chillVuln) parts.push('+' + Math.round(lvl.chillVuln * 100) + '% Vuln');
    parts.push('Range ' + range);
    return parts.join(' \u00b7 ');
  }
  if (tower.type === 'alchemist') {
    var ap = [formatNum(lvl.damage) + ' DMG'];
    if (lvl.acidShred) ap.push('-' + Math.round(lvl.acidShred * lvl.acidMaxStacks * 100) + '% Max ARM');
    if (lvl.hasteBonus) ap.push('+' + Math.round(lvl.hasteBonus * 100) + '% Haste ' + lvl.hasteDur.toFixed(1) + 's');
    ap.push('Range ' + range);
    return ap.join(' \u00b7 ');
  }
  if (tower.type === 'ballista') {
    var bp = [formatNum(lvl.damage) + ' DMG', 'Pierce ' + lvl.pierce];
    if (lvl.knockback) bp.push('KB');
    if (lvl.critChance) bp.push(Math.round(lvl.critChance * 100) + '% Crit');
    if (lvl.heavyBonus && lvl.heavyBonus > 1) bp.push('+' + Math.round((lvl.heavyBonus - 1) * 100) + '% Heavy');
    bp.push('Range ' + range);
    return bp.join(' \u00b7 ');
  }
  var mRate = (1 / lvl.cooldown).toFixed(2);
  var mp = [formatNum(lvl.damage) + ' DMG', mRate + '/s', lvl.splashRadius + 'px Splash'];
  if (lvl.extraBomblets > 0) mp.push('+' + lvl.extraBomblets + ' Mini-Shrooms');
  mp.push('50% AP \u00b7 Range ' + range);
  return mp.join(' \u00b7 ');
}

function formatTowerUpgradeDelta(tower, curLvl, previewLvl, addQty) {
  var nextMilestone = Math.floor((tower.rank || 1) / 10) * 10 + 10;
  var parts = ['R' + (tower.rank || 1) + '\u2192R' + ((tower.rank || 1) + addQty)];
  if (tower.type === 'tar') {
    parts.push(formatNum(curLvl.dps) + '\u2192' + formatNum(previewLvl.dps) + ' DPS');
  } else {
    parts.push(formatNum(curLvl.damage) + '\u2192' + formatNum(previewLvl.damage) + ' DMG');
  }
  if (tower.type === 'archer' && previewLvl.volleys !== curLvl.volleys) {
    parts.push(curLvl.volleys + '\u2192' + previewLvl.volleys + ' Drops');
  }
  if (tower.type === 'ballista' && previewLvl.pierce !== curLvl.pierce) {
    parts.push('Pierce ' + curLvl.pierce + '\u2192' + previewLvl.pierce);
  }
  if (tower.type === 'mortar' && previewLvl.extraBomblets !== curLvl.extraBomblets) {
    parts.push('+' + previewLvl.extraBomblets + ' Mini-Shrooms');
  }
  parts.push('2x Spike @ R' + nextMilestone);
  return parts.join(' \u00b7 ');
}

function renderTowersTab() {
  var slots = state.towerSlots || [];
  var minBuildCost = Infinity;
  for (var mbi = 0; mbi < TOWER_TYPE_ORDER.length; mbi++) {
    var c = getTowerBuildCost(TOWER_TYPE_ORDER[mbi]);
    if (c < minBuildCost) minBuildCost = c;
  }

  // 1) 11-Slot Spatial Map (Row 1: 5 Top Bank left-to-right, Row 2: 6 Bottom Bank left-to-right)
  var slotMap = document.createElement('div');
  slotMap.className = 'ptk-slot-map';

  var topRowIdxs = [];
  var botRowIdxs = [];
  for (var si = 0; si < CONFIG.towerSlots.length; si++) {
    if (CONFIG.towerSlots[si].row === 'top') topRowIdxs.push(si);
    else botRowIdxs.push(si);
  }
  topRowIdxs.sort(function (a, b) { return CONFIG.towerSlots[a].x - CONFIG.towerSlots[b].x; });
  botRowIdxs.sort(function (a, b) { return CONFIG.towerSlots[a].x - CONFIG.towerSlots[b].x; });

  function buildSlotRow(rowTitle, rowClass, idxs) {
    var rowWrap = document.createElement('div');
    rowWrap.className = 'ptk-slot-row-wrap';

    var tag = document.createElement('span');
    tag.className = 'ptk-slot-row-tag';
    tag.textContent = rowTitle;
    rowWrap.appendChild(tag);

    var grid = document.createElement('div');
    grid.className = 'ptk-slot-grid ' + rowClass;

    idxs.forEach(function (idx, posIdx) {
      var slot = CONFIG.towerSlots[idx];
      var placed = slots[idx];
      var isSel = selectedTowerSlot === idx;
      var canAct = false;
      var slotTalCount = placed ? getTowerTalentCount(placed) : 0;
      var slotTalMax = placed ? getTreeMaxPossiblePicks(placed.type) : 0;
      if (!placed) {
        canAct = !state.gameOver && state.gold >= minBuildCost;
      } else {
        var sPlan = getBuyPlan(state.gold, getTowerRankFirstCost(placed.type, placed.rank || 1), CONFIG.ranking.costGrowth, buyQty);
        var sCanTal = canAffordAnyTalentForTower(placed);
        canAct = Boolean(!state.gameOver && ((sPlan.affordable && sPlan.qty >= 1) || sCanTal));
      }

      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ptk-slot-btn'
        + (placed ? ' is-occupied' : '')
        + (canAct ? ' is-affordable' : '')
        + (isSel ? ' is-selected' : '');
      if (placed) {
        btn.title = slot.label + ' \u2014 ' + CONFIG.towerTypes[placed.type].name + ' R' + (placed.rank || 1) + ' (' + slotTalCount + '/' + slotTalMax + ' Talents)' + (slot.flavor ? (' \u00b7 ' + slot.flavor) : '');
      } else if (slot.flavor) {
        btn.title = slot.label + ' \u2014 ' + slot.flavor;
      }

      if (canAct) {
        var sDot = document.createElement('span');
        sDot.className = 'ptk-slot-dot';
        sDot.setAttribute('aria-hidden', 'true');
        btn.appendChild(sDot);
      }

      var lbl = document.createElement('span');
      lbl.className = 'ptk-slot-btn-label';
      lbl.textContent = 'Slot ' + (posIdx + 1) + (placed && placed.autoBuy ? ' \u2605' : '');

      var st = document.createElement('span');
      st.className = 'ptk-slot-btn-status';
      st.textContent = placed
        ? (CONFIG.towerTypes[placed.type].shortName + ' R' + (placed.rank || 1) + (slotTalCount > 0 ? (' \u00b7 ' + slotTalCount + '/' + slotTalMax) : ''))
        : '+ Empty';

      btn.appendChild(lbl);
      btn.appendChild(st);
      btn.addEventListener('click', function () {
        selectedTowerSlot = idx;
        var nextTw = state.towerSlots ? state.towerSlots[idx] : null;
        if (nextTw) {
          selectedTalentId = '';
          syncSelectedTalentForTree(nextTw.type, null, nextTw);
        }
        sfxClick();
        renderShop(true);
        render(true);
      });
      grid.appendChild(btn);
    });

    rowWrap.appendChild(grid);
    return rowWrap;
  }

  slotMap.appendChild(buildSlotRow('Top', 'is-top-bank', topRowIdxs));
  slotMap.appendChild(buildSlotRow('Bot', 'is-bot-bank', botRowIdxs));
  el.shopBody.appendChild(slotMap);

  // 2) Selected Slot Inspector Panel
  var slotIdx = Math.max(0, Math.min(CONFIG.towerSlots.length - 1, selectedTowerSlot));
  var slot = CONFIG.towerSlots[slotIdx];
  var tower = slots[slotIdx];

  if (!tower) {
    var head = document.createElement('div');
    head.className = 'ptk-section-head';
    var hLeft = document.createElement('span');
    hLeft.textContent = slot.label + ' \u00b7 Empty' + (slot.flavor ? ' \u2014 ' + slot.flavor : '');
    var hRight = document.createElement('span');
    hRight.textContent = slot.zone === 'wall' ? 'Wall Front (+Range)' : 'Roadside Bank';
    head.appendChild(hLeft);
    head.appendChild(hRight);
    el.shopBody.appendChild(head);

    var buildGrid = document.createElement('div');
    buildGrid.className = 'ptk-tower-build-grid';

    TOWER_TYPE_ORDER.forEach(function (typeId) {
      var spec = CONFIG.towerTypes[typeId];
      var lv1 = spec.levels[1];
      var cost = getTowerBuildCost(typeId);
      var range = getTowerRange(slotIdx, typeId);
      var canBuy = !state.gameOver && state.gold >= cost;

      var card = document.createElement('div');
      card.className = 'ptk-shop-card ptk-tower-build-card' + (canBuy ? ' is-affordable' : '');

      var topRow = document.createElement('div');
      topRow.className = 'ptk-tower-build-top';
      topRow.appendChild(makeTowerThumb(typeId, 1));

      var info = document.createElement('div');
      info.className = 'ptk-shop-info';
      var trow = document.createElement('div');
      trow.className = 'ptk-shop-title-row';
      var nameEl = document.createElement('span');
      nameEl.className = 'ptk-shop-name';
      nameEl.textContent = spec.name;
      var cnt = countTowersOfType(typeId);
      var tagEl = document.createElement('span');
      tagEl.className = 'ptk-tag ' + (cnt > 0 ? 'ptk-tag-owned' : 'ptk-tag-starter');
      tagEl.textContent = cnt > 0 ? (cnt + ' Built') : 'R1';
      trow.appendChild(nameEl);
      trow.appendChild(tagEl);

      var roleEl = document.createElement('span');
      roleEl.className = 'ptk-shop-flavor';
      roleEl.textContent = spec.role;

      var statEl = document.createElement('span');
      statEl.className = 'ptk-shop-sub ptk-shop-sub-wrap';
      if (typeId === 'archer') {
        statEl.textContent = formatNum(lv1.damage) + ' DMG \u00b7 ' + (1 / lv1.cooldown).toFixed(2) + '/s \u00b7 Range ' + range;
      } else if (typeId === 'tar') {
        statEl.textContent = Math.round(lv1.slow * 100) + '% Slow \u00b7 ' + formatNum(lv1.dps) + ' DPS \u00b7 ' + lv1.radius + 'px Rad \u00b7 Range ' + range;
      } else if (typeId === 'frost') {
        statEl.textContent = formatNum(lv1.damage) + ' DMG \u00b7 ' + Math.round(lv1.slow * 100) + '% Chill ' + lv1.slowDur.toFixed(1) + 's \u00b7 Range ' + range;
      } else if (typeId === 'alchemist') {
        statEl.textContent = '-' + Math.round(lv1.acidShred * 100) + '% Armor \u00b7 +' + Math.round(lv1.hasteBonus * 100) + '% Haste \u00b7 Range ' + range;
      } else if (typeId === 'ballista') {
        statEl.textContent = formatNum(lv1.damage) + ' DMG \u00b7 Pierce ' + lv1.pierce + ' \u00b7 ' + (1 / lv1.cooldown).toFixed(2) + '/s \u00b7 Range ' + range;
      } else {
        statEl.textContent = formatNum(lv1.damage) + ' DMG \u00b7 ' + lv1.splashRadius + 'px Splash \u00b7 50% AP \u00b7 +25% Heavy \u00b7 Range ' + range;
      }

      info.appendChild(trow);
      info.appendChild(roleEl);
      info.appendChild(statEl);
      topRow.appendChild(info);

      var bBtn = document.createElement('button');
      bBtn.type = 'button';
      bBtn.className = 'ptk-btn' + (canBuy ? ' ptk-btn-buy' : '');
      bBtn.textContent = 'Build ' + formatGold(cost);
      bBtn.disabled = !canBuy;
      if (canBuy) {
        bBtn.addEventListener('click', function () { buildTower(slotIdx, typeId); });
      }

      card.appendChild(topRow);
      card.appendChild(bBtn);
      buildGrid.appendChild(card);
    });
    el.shopBody.appendChild(buildGrid);
    return;
  }

  // Occupied slot inspector
  var typeSpec = CONFIG.towerTypes[tower.type];
  var curRank = Math.max(1, Math.floor(tower.rank || 1));
  var curLvl = getTowerLevelSpec(tower);
  var plan = getBuyPlan(state.gold, getTowerRankFirstCost(tower.type, curRank), CONFIG.ranking.costGrowth, buyQty);
  var previewQty = plan.qty > 0 ? plan.qty : 1;
  var previewLvl = getTowerLevelSpec(tower, curRank + previewQty);
  var refund = getTowerSellRefund(tower);
  var canUpgrade = Boolean(!state.gameOver && plan.affordable && plan.qty >= 1);

  var insp = document.createElement('div');
  insp.className = 'ptk-inspector is-with-talents';

  var inspLeft = document.createElement('div');
  inspLeft.className = 'ptk-inspector-left';

  var iHead = document.createElement('div');
  iHead.className = 'ptk-inspector-head';
  iHead.appendChild(makeTowerThumb(tower.type, tower.level));

  var iMeta = document.createElement('div');
  iMeta.className = 'ptk-inspector-meta';
  var iTitleRow = document.createElement('div');
  iTitleRow.className = 'ptk-shop-title-row';
  var iName = document.createElement('span');
  iName.className = 'ptk-shop-name';
  iName.textContent = slot.label + ' \u00b7 ' + typeSpec.name;
  var iRankPill = makeRankPillEl(curRank);
  var iTierTag = document.createElement('span');
  iTierTag.className = 'ptk-tag ptk-tag-owned';
  iTierTag.textContent = 'T' + tower.level + '/4' + (tower.branch && typeSpec.branches && typeSpec.branches[tower.branch] ? (' ' + typeSpec.branches[tower.branch].shortTag) : '');
  iTitleRow.appendChild(iName);
  iTitleRow.appendChild(iRankPill);
  iTitleRow.appendChild(iTierTag);

  var iTierName = document.createElement('span');
  iTierName.className = 'ptk-shop-flavor';
  iTierName.textContent = (curLvl ? curLvl.name : typeSpec.name) + ' \u00b7 Evolves R10/25/50';

  var iStats = document.createElement('div');
  iStats.className = 'ptk-inspector-stats';
  iStats.textContent = formatTowerStats(slotIdx, tower);

  iMeta.appendChild(iTitleRow);
  iMeta.appendChild(iTierName);
  iMeta.appendChild(iStats);
  iHead.appendChild(iMeta);
  inspLeft.appendChild(iHead);

  var nextBox = document.createElement('div');
  nextBox.className = 'ptk-inspector-next';
  nextBox.textContent = formatTowerUpgradeDelta(tower, curLvl, previewLvl, previewQty);
  inspLeft.appendChild(nextBox);

  var inspRight = document.createElement('div');
  inspRight.className = 'ptk-inspector-right';

  // Targeting Priority Selector
  var targetWrap = document.createElement('div');
  targetWrap.className = 'ptk-target-wrap';
  var targetLbl = document.createElement('span');
  targetLbl.className = 'ptk-target-label';
  targetLbl.textContent = 'Target';
  var targetRow = document.createElement('div');
  targetRow.className = 'ptk-target-row';
  TARGET_MODES.forEach(function (mode) {
    var pill = document.createElement('button');
    pill.type = 'button';
    pill.className = 'ptk-target-pill' + (tower.targetMode === mode ? ' is-active' : '');
    pill.textContent = TARGET_MODE_LABELS[mode];
    pill.addEventListener('click', function () { setTowerTargetMode(slotIdx, mode); });
    targetRow.appendChild(pill);
  });
  targetWrap.appendChild(targetLbl);
  targetWrap.appendChild(targetRow);
  inspRight.appendChild(targetWrap);

  // Compact Path A | Path B toggle once rank >= 25 (or migrated level >= 3) on branching towers
  if (typeSpec.branches && (curRank >= 25 || tower.level >= 3)) {
    var activeBranch = tower.branch === 'b' ? 'b' : 'a';
    var bWrap = document.createElement('div');
    bWrap.className = 'ptk-branch-toggle-wrap';
    var bLbl = document.createElement('span');
    bLbl.className = 'ptk-target-label';
    bLbl.textContent = 'Path';
    var bRow = document.createElement('div');
    bRow.className = 'ptk-branch-toggle-row';
    ['a', 'b'].forEach(function (bid) {
      var bDef = typeSpec.branches[bid];
      if (!bDef) return;
      var bp = document.createElement('button');
      bp.type = 'button';
      bp.className = 'ptk-branch-toggle-pill' + (activeBranch === bid ? ' is-active' : '');
      bp.textContent = bDef.label + ': ' + bDef.shortTag;
      bp.title = bDef.name + ' \u2014 ' + bDef.summary;
      bp.addEventListener('click', function () { setTowerBranch(slotIdx, bid); });
      bRow.appendChild(bp);
    });
    bWrap.appendChild(bLbl);
    bWrap.appendChild(bRow);
    inspRight.appendChild(bWrap);
  }

  var actions = document.createElement('div');
  actions.className = 'ptk-inspector-actions';

  var upgBtn = document.createElement('button');
  upgBtn.type = 'button';
  upgBtn.className = 'ptk-btn' + (canUpgrade ? ' ptk-btn-buy' : '');
  upgBtn.textContent = formatRankBuyLabel(plan);
  upgBtn.disabled = !canUpgrade;
  if (canUpgrade) {
    upgBtn.addEventListener('click', function () { upgradeTower(slotIdx); });
  }

  var pinBtn = document.createElement('button');
  pinBtn.type = 'button';
  pinBtn.className = 'ptk-pin-btn' + (tower.autoBuy ? ' is-pinned' : '');
  pinBtn.textContent = '\u2605 Auto';
  pinBtn.title = 'Pin this tower for AFK Auto-Buy';
  pinBtn.setAttribute('aria-pressed', tower.autoBuy ? 'true' : 'false');
  pinBtn.addEventListener('click', function () { toggleTowerAutoBuy(slotIdx); });

  var sellBtn = document.createElement('button');
  sellBtn.type = 'button';
  sellBtn.className = 'ptk-btn ptk-btn-danger-muted';
  var rankRefund = getTowerRankSellRefund(tower);
  var talRefund = getTowerTalentSpend(tower);
  sellBtn.textContent = 'Sell +' + formatGold(refund);
  sellBtn.title = talRefund > 0
    ? ('Refunds ' + formatGold(rankRefund) + ' (75% build/rank) + ' + formatGold(talRefund) + ' (100% talents)')
    : ('Refunds ' + formatGold(rankRefund) + ' (75% of build/rank gold)');
  sellBtn.disabled = state.gameOver;
  if (!state.gameOver) {
    sellBtn.addEventListener('click', function () { sellTower(slotIdx); });
  }

  actions.appendChild(upgBtn);
  actions.appendChild(pinBtn);
  actions.appendChild(sellBtn);
  inspRight.appendChild(actions);

  insp.appendChild(inspLeft);
  insp.appendChild(inspRight);

  el.shopBody.appendChild(insp);

  // 3) Embedded horizontal Talent Tree for the selected occupied tower instance
  var towerTalentsWrap = document.createElement('div');
  towerTalentsWrap.className = 'ptk-tower-talents-wrap';
  var towerTreePanel = renderTowerTreePanel(tower.type, { compact: true, slotIdx: slotIdx, tower: tower, towerRank: curRank });
  towerTalentsWrap.appendChild(towerTreePanel.stage);
  if (towerTreePanel.detail) {
    towerTalentsWrap.appendChild(towerTreePanel.detail);
  }
  el.shopBody.appendChild(towerTalentsWrap);
}

function makeKeepPreviewCanvas(wallLvl, sizePx) {
  var sz = Math.max(24, Math.floor(sizePx || 88));
  var lvl = clamp(wallLvl, 0, CONFIG.walls.length - 1, 0);
  var col = getKeepColumnForWallLevel(lvl);
  var cv = document.createElement('canvas');
  cv.width = sz;
  cv.height = sz;
  cv.className = 'ptk-keep-preview-canvas';
  var c = cv.getContext('2d');
  c.imageSmoothingEnabled = false;

  var keepEntry = WORLD_SPRITES && WORLD_SPRITES.keep && WORLD_SPRITES.keep.sheet;
  var usingSprite = Boolean(keepEntry && keepEntry.loaded && !keepEntry.failed && keepEntry.img && keepEntry.img.naturalWidth > 0);
  if (usingSprite) {
    var img = keepEntry.img;
    var fw = Math.max(1, Math.floor(img.naturalWidth / 4));
    var bounds = (keepEntry.gridBounds && keepEntry.gridBounds[0] && keepEntry.gridBounds[0][col])
      || (KEEP_SPRITE_META && KEEP_SPRITE_META.fallbackBounds && KEEP_SPRITE_META.fallbackBounds[col])
      || { x: 0, y: 0, w: fw, h: img.naturalHeight };
    var sx = Math.round(col * fw + bounds.x);
    var sy = Math.round(bounds.y);
    var sw = Math.max(1, Math.round(bounds.w));
    var sh = Math.max(1, Math.round(bounds.h));
    var pad = Math.max(2, Math.floor(sz * 0.06));
    var avail = sz - pad * 2;
    var scale = Math.min(avail / sw, avail / sh);
    var dw = Math.max(1, Math.round(sw * scale));
    var dh = Math.max(1, Math.round(sh * scale));
    var dx = Math.round((sz - dw) / 2);
    var dy = Math.round(sz - pad - dh);
    c.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
    return cv;
  }

  // Crisp pixel-art Keep fallback when sprite sheet is still loading
  var spec = CONFIG.walls[lvl] || CONFIG.walls[0];
  var baseCol = spec.wallColor || '#606d7d';
  var trimCol = lvl >= 4 ? '#f5c94c' : (lvl >= 2 ? '#93a2b3' : '#a67f5a');
  var u = Math.max(1, Math.floor(sz / 24));
  var ox = Math.floor((sz - 24 * u) / 2);
  var oy = Math.floor((sz - 24 * u) / 2);
  function r(x, y, w, h, fill) {
    c.fillStyle = fill;
    c.fillRect(ox + x * u, oy + y * u, w * u, h * u);
  }
  r(3, 7, 18, 15, '#14161f');
  r(4, 8, 16, 13, baseCol);
  r(4, 8, 3, 13, trimCol);
  r(3, 4, 4, 4, '#14161f'); r(4, 5, 2, 2, trimCol);
  r(10, 4, 4, 4, '#14161f'); r(11, 5, 2, 2, trimCol);
  r(17, 4, 4, 4, '#14161f'); r(18, 5, 2, 2, trimCol);
  r(9, 13, 6, 8, '#14161f');
  r(10, 14, 4, 7, '#0b1122');
  if (lvl >= 3) {
    r(11, 1, 2, 3, '#f5c94c');
  }
  return cv;
}

function renderDefensesTab() {
  var wallSpec = getWallSpec();
  var curRank = Math.max(1, Math.floor(state.wallRank || 1));
  var curLevel = clamp(state.wallLevel || 0, 0, CONFIG.walls.length - 1, 0);
  var plan = getBuyPlan(state.gold, getWallRankFirstCost(curRank), CONFIG.ranking.wallCostGrowth, buyQty);
  var previewQty = plan.qty > 0 ? plan.qty : 1;
  var previewHp = getWallMaxHpForRank(curRank + previewQty);
  var hpGainPreview = Math.max(0, previewHp - wallSpec.maxHp);
  var canUpgrade = Boolean(!state.gameOver && plan.affordable && plan.qty >= 1);
  var nextSpikeRank = Math.floor(curRank / 10) * 10 + 10;
  var curHp = Math.max(0, Math.min(wallSpec.maxHp, Math.ceil(state.wallHp || 0)));
  var hpPct = wallSpec.maxHp > 0 ? Math.max(0, Math.min(100, Math.round((curHp / wallSpec.maxHp) * 100))) : 0;
  var isDamaged = curHp < wallSpec.maxHp;

  // 1) Keep & Citadel Hero Showcase Card
  var hero = document.createElement('div');
  hero.className = 'ptk-keep-hero' + (canUpgrade ? ' is-affordable' : '');

  var pedestal = document.createElement('div');
  pedestal.className = 'ptk-keep-pedestal';
  pedestal.appendChild(makeKeepPreviewCanvas(curLevel, 92));
  hero.appendChild(pedestal);

  var meta = document.createElement('div');
  meta.className = 'ptk-keep-meta';

  var titleRow = document.createElement('div');
  titleRow.className = 'ptk-keep-title-row';
  var wName = document.createElement('span');
  wName.className = 'ptk-keep-title';
  wName.textContent = wallSpec.name;
  var wTierTag = document.createElement('span');
  wTierTag.className = 'ptk-tag ptk-tag-owned';
  wTierTag.textContent = 'T' + curLevel + '/4';
  titleRow.appendChild(wName);
  titleRow.appendChild(makeRankPillEl(curRank));
  titleRow.appendChild(wTierTag);
  meta.appendChild(titleRow);

  var pills = document.createElement('div');
  pills.className = 'ptk-keep-pills';

  var pHp = document.createElement('span');
  pHp.className = 'ptk-keep-pill';
  pHp.textContent = 'Max HP ' + formatNum(wallSpec.maxHp) + ' \u2192 ' + formatNum(previewHp);
  pills.appendChild(pHp);

  var pArm = document.createElement('span');
  pArm.className = 'ptk-keep-pill';
  pArm.textContent = 'Armor ' + Math.round(wallSpec.armor * 100) + '%';
  pills.appendChild(pArm);

  var pSpike = document.createElement('span');
  pSpike.className = 'ptk-keep-pill is-gold';
  pSpike.textContent = 'Next 1.6x Spike @ R' + nextSpikeRank;
  pills.appendChild(pSpike);

  meta.appendChild(pills);

  // Live Wall HP Bar
  var hpWrap = document.createElement('div');
  hpWrap.className = 'ptk-keep-hp-wrap';
  var hpHead = document.createElement('div');
  hpHead.className = 'ptk-keep-hp-head';
  var hpLbl = document.createElement('span');
  hpLbl.textContent = 'Wall Integrity: ' + formatNum(curHp) + ' / ' + formatNum(wallSpec.maxHp) + ' (' + hpPct + '%)';
  var hpNote = document.createElement('span');
  hpNote.className = 'ptk-keep-hp-note' + (isDamaged ? ' is-damaged' : '');
  hpNote.textContent = isDamaged ? 'Restores on wave clear; rank-up +' + formatNum(hpGainPreview) + ' HP' : 'Full HP';
  hpHead.appendChild(hpLbl);
  hpHead.appendChild(hpNote);
  hpWrap.appendChild(hpHead);

  var hpTrack = document.createElement('div');
  hpTrack.className = 'ptk-keep-hp-track';
  var hpFill = document.createElement('div');
  hpFill.className = 'ptk-keep-hp-fill' + (hpPct <= 30 ? ' is-low' : (hpPct <= 65 ? ' is-mid' : ''));
  hpFill.style.width = hpPct + '%';
  hpTrack.appendChild(hpFill);
  hpWrap.appendChild(hpTrack);
  meta.appendChild(hpWrap);

  // Actions Row
  var wActions = document.createElement('div');
  wActions.className = 'ptk-keep-actions';

  var wPin = document.createElement('button');
  wPin.type = 'button';
  wPin.className = 'ptk-pin-btn' + (state.autoBuyWall ? ' is-pinned' : '');
  wPin.textContent = '\u2605 Auto';
  wPin.title = 'Pin Keep Wall for AFK Auto-Buy';
  wPin.setAttribute('aria-pressed', state.autoBuyWall ? 'true' : 'false');
  wPin.addEventListener('click', toggleWallAutoBuy);

  var wBtn = document.createElement('button');
  wBtn.type = 'button';
  wBtn.className = 'ptk-btn ptk-keep-rank-btn' + (canUpgrade ? ' ptk-btn-buy' : '');
  wBtn.textContent = formatRankBuyLabel(plan);
  wBtn.title = 'Adds +' + formatNum(hpGainPreview) + ' Max & Current HP';
  wBtn.disabled = !canUpgrade;
  if (canUpgrade) wBtn.addEventListener('click', function () { upgradeWall(); });

  wActions.appendChild(wPin);
  wActions.appendChild(wBtn);
  meta.appendChild(wActions);

  hero.appendChild(meta);
  el.shopBody.appendChild(hero);

  // 2) Keep Evolution Strip (T0 -> T4)
  var evoHead = document.createElement('div');
  evoHead.className = 'ptk-section-head';
  var evoTitle = document.createElement('span');
  evoTitle.textContent = 'Keep Evolution';
  var evoSub = document.createElement('span');
  evoSub.textContent = 'Visual & Armor Tiers (T0 \u2192 T4)';
  evoHead.appendChild(evoTitle);
  evoHead.appendChild(evoSub);
  el.shopBody.appendChild(evoHead);

  var evoStrip = document.createElement('div');
  evoStrip.className = 'ptk-keep-evo-strip';

  var visRanks = CONFIG.ranking.wallVisualRanks || [1, 10, 20, 35, 50];
  for (var ti = 0; ti < CONFIG.walls.length; ti++) {
    var tierDef = CONFIG.walls[ti];
    var reqRank = visRanks[ti] || 1;
    var isCurrent = ti === curLevel;
    var isDone = ti < curLevel;

    var tCard = document.createElement('div');
    tCard.className = 'ptk-keep-evo-card'
      + (isCurrent ? ' is-current' : (isDone ? ' is-done' : ' is-upcoming'));

    var tTop = document.createElement('div');
    tTop.className = 'ptk-keep-evo-top';
    var tCode = document.createElement('span');
    tCode.className = 'ptk-keep-evo-code';
    tCode.textContent = 'T' + ti;
    var tState = document.createElement('span');
    tState.className = 'ptk-keep-evo-state';
    tState.textContent = isCurrent ? 'Current' : (isDone ? '\u2713' : ('R' + reqRank));
    tTop.appendChild(tCode);
    tTop.appendChild(tState);
    tCard.appendChild(tTop);

    var tArt = document.createElement('div');
    tArt.className = 'ptk-keep-evo-art';
    tArt.appendChild(makeKeepPreviewCanvas(ti, 44));
    tCard.appendChild(tArt);

    var tName = document.createElement('div');
    tName.className = 'ptk-keep-evo-name';
    tName.textContent = tierDef.name;
    tCard.appendChild(tName);

    var tMeta = document.createElement('div');
    tMeta.className = 'ptk-keep-evo-meta';
    tMeta.textContent = Math.round(tierDef.armor * 100) + '% ARM \u00b7 R' + reqRank + (ti === CONFIG.walls.length - 1 ? '+' : '');
    tCard.appendChild(tMeta);

    evoStrip.appendChild(tCard);
  }

  el.shopBody.appendChild(evoStrip);
}

var lastHudQtyBarHidden = null;
var lastHudQtyActive = '';

function isBattlefieldHudHidden() {
  return Boolean(
    !state ||
    welcomeScreenOpen ||
    state.gameOver ||
    defeatModalOpen ||
    autofarmTipOpen ||
    offlineModalOpen ||
    (victoryCelebration && victoryCelebration.active) ||
    (bossIntro && bossIntro.active) ||
    (el.shopBackdrop && !el.shopBackdrop.hidden) ||
    (el.optionsBackdrop && !el.optionsBackdrop.hidden) ||
    (el.bestiaryBackdrop && !el.bestiaryBackdrop.hidden)
  );
}

function syncHudQtyBar() {
  if (!el.hudQtyBar) return;
  var hideBar = isBattlefieldHudHidden();
  if (lastHudQtyBarHidden !== hideBar) {
    lastHudQtyBarHidden = hideBar;
    el.hudQtyBar.hidden = hideBar;
  }
  var activeVal = String(buyQty);
  if (lastHudQtyActive !== activeVal) {
    lastHudQtyActive = activeVal;
    el.hudQtyBar.querySelectorAll('[data-buy-qty]').forEach(function (btn) {
      var isAct = btn.getAttribute('data-buy-qty') === activeVal;
      btn.classList.toggle('is-active', isAct);
      btn.setAttribute('aria-pressed', isAct ? 'true' : 'false');
    });
  }
}

function syncShopControls() {
  syncHudQtyBar();
  if (!el.shopBackdrop || el.shopBackdrop.hidden) return;
  if (el.shopQtyBar) {
    el.shopQtyBar.querySelectorAll('[data-buy-qty]').forEach(function (btn) {
      var val = btn.getAttribute('data-buy-qty');
      var isAct = String(buyQty) === val;
      btn.classList.toggle('is-active', isAct);
      btn.setAttribute('aria-pressed', isAct ? 'true' : 'false');
    });
  }
  if (el.shopAutoBuyBtn) {
    el.shopAutoBuyBtn.textContent = state.autoBuyEnabled ? 'Auto-Buy: ON' : 'Auto-Buy: OFF';
    el.shopAutoBuyBtn.classList.toggle('is-on', state.autoBuyEnabled);
    el.shopAutoBuyBtn.setAttribute('aria-pressed', state.autoBuyEnabled ? 'true' : 'false');
  }
}

function formatPrestigeMult(m) {
  if (!Number.isFinite(m)) return 'MAX';
  if (m >= 1000) return formatNum(m) + 'x';
  if (m >= 100) return Math.round(m) + 'x';
  if (m >= 10) return m.toFixed(1) + 'x';
  return m.toFixed(2) + 'x';
}

function abdicate() {
  var curP = getPrestigeLevel();
  if (!isPrestigeReady()) return;
  if (curP >= CONFIG.prestige.maxPrestige) return;
  var nextP = curP + 1;
  var nextAbd = Math.min(CONFIG.prestige.maxAbdications, (state.totalAbdications || 0) + 1);
  var allTimeBest = Math.max(state.prestigeBestWave || 1, state.bestWave || 1);
  var nextCrown = getPrestigeCrownInfo(nextP);

  defeatModalOpen = false;
  autofarmTipOpen = false;
  crownConfirmOpen = false;
  if (victoryCelebration.active) {
    victoryCelebration.active = false;
    victoryCelebration.preview = false;
    victoryCelebration.pendingNextWave = false;
    victoryCelebration.particles = [];
    if (el.victoryBackdrop) el.victoryBackdrop.hidden = true;
  }
  el.confirmBar.hidden = true;
  if (el.defeatRestartConfirm) el.defeatRestartConfirm.hidden = true;
  setOptionsOpen(false);
  setShopOpen(false);
  if (typeof closeUiTour === 'function') closeUiTour(false);

  if (typeof devTelemetry !== 'undefined' && devTelemetry) {
    devTelemetry.onPrestige();
  }

  state = createDefaultState({
    bestWave: 1,
    prestigeLevel: nextP,
    prestigeBestWave: allTimeBest,
    totalAbdications: nextAbd,
    seenFarmTutorial: state.seenFarmTutorial,
    seenAutoFarmTip: state.seenAutoFarmTip,
    uiTourSeen: state.uiTourSeen,
    campaignCleared: state.campaignCleared,
    ownedItems: state.ownedItems,
    equipped: state.equipped,
    nameUnlocked: state.nameUnlocked,
    kingName: state.kingName,
    treasury: state.treasury,
    treasuryDisabled: state.treasuryDisabled,
    bestiary: state.bestiary,
    trophies: state.trophies,
    stats: state.stats
  });

  combat = createCombatCounters();
  resetPrestigeFx();
  if (typeof devTelemetry !== 'undefined' && devTelemetry) {
    devTelemetry.resetActiveRun();
  }
  particles = [];
  floatTexts = [];
  enemyProjectiles = [];
  songbirds = [];
  lastLowHpWarned = false;
  anim.bounce = 1;
  anim.waveClearTimer = 2.6;
  anim.bannerText = 'ROYAL ABDICATION! \u00b7 P' + nextP;
  anim.bannerSub = nextCrown.title + ' \u00b7 Start Gold ' + formatGold(state.gold);
  anim.bannerTimer = 3.6;

  addShake(6.5);
  sfxPrestigeFanfare();

  var fwCols = ['#f5c94c', '#fef08a', '#38bdf8', '#c49dff', '#3fb950', '#fb923c'];
  for (var fw = 0; fw < 7; fw++) {
    spawnParticles(60 + fw * 76, 54 + (fw % 3) * 20, fwCols[fw % fwCols.length], 16, 'firework', 1.15);
  }
  spawnParticles(CONFIG.world.kingX, CONFIG.world.kingY - 40, '#f5c94c', 22, 'firework', 0.9);

  sayTrigger('prestige', { sticky: true });
  checkTrophies();
  saveState();
  syncUI();
  syncLoop();
  render(true);
}

function renderCrownTab() {
  var curP = getPrestigeLevel();
  var atMaxP = curP >= CONFIG.prestige.maxPrestige;
  var nextP = atMaxP ? curP : (curP + 1);
  var curCrown = getPrestigeCrownInfo(curP);
  var nextCrown = getPrestigeCrownInfo(nextP);
  var canAbdicate = !atMaxP && isPrestigeReady();

  // 1. Header + Live Crown Preview Pedestal
  var hero = document.createElement('div');
  hero.className = 'ptk-crown-hero';

  var pedestal = document.createElement('div');
  pedestal.className = 'ptk-crown-pedestal';
  pedestal.appendChild(makeGoosePreviewCanvas(curP));
  hero.appendChild(pedestal);

  var meta = document.createElement('div');
  meta.className = 'ptk-crown-meta';

  var titleRow = document.createElement('div');
  titleRow.className = 'ptk-crown-title-row';
  var titleEl = document.createElement('span');
  titleEl.className = 'ptk-crown-title';
  titleEl.textContent = curCrown.title;
  var pill = document.createElement('span');
  pill.className = 'ptk-crown-pill';
  pill.textContent = 'Prestige P' + curP;
  titleRow.appendChild(titleEl);
  titleRow.appendChild(pill);
  meta.appendChild(titleRow);

  var flavorEl = document.createElement('div');
  flavorEl.className = 'ptk-crown-flavor';
  flavorEl.textContent = curCrown.flavor;
  meta.appendChild(flavorEl);

  var subMeta = document.createElement('div');
  subMeta.className = 'ptk-crown-submeta';
  subMeta.textContent = 'Run Best: W' + state.bestWave + ' \u00b7 All-Time Best: W' + Math.max(state.prestigeBestWave || 1, state.bestWave) + ' \u00b7 Abdications: ' + (state.totalAbdications || 0);
  meta.appendChild(subMeta);

  hero.appendChild(meta);
  el.shopBody.appendChild(hero);

  // Progress Bar before completing Wave 100
  if (!atMaxP && !canAbdicate) {
    var curClearedWave = Math.min(CONFIG.prestige.minBestWave, Math.max(0, (state.bestWave || 1) - 1));
    var progPct = Math.max(1, Math.min(100, Math.round((curClearedWave / CONFIG.prestige.minBestWave) * 100)));
    var progWrap = document.createElement('div');
    progWrap.className = 'ptk-crown-progress-wrap';

    var progHead = document.createElement('div');
    progHead.className = 'ptk-crown-progress-head';
    var progLbl = document.createElement('span');
    progLbl.textContent = 'Cleared: ' + curClearedWave + ' / ' + CONFIG.prestige.minBestWave;
    var progPctEl = document.createElement('span');
    progPctEl.textContent = progPct + '%';
    progHead.appendChild(progLbl);
    progHead.appendChild(progPctEl);
    progWrap.appendChild(progHead);

    var progBar = document.createElement('div');
    progBar.className = 'ptk-crown-progress-bar';
    var progFill = document.createElement('div');
    progFill.className = 'ptk-crown-progress-fill';
    progFill.style.width = progPct + '%';
    progBar.appendChild(progFill);
    progWrap.appendChild(progBar);

    var progSub = document.createElement('div');
    progSub.className = 'ptk-crown-progress-sub';
    progSub.textContent = 'Defeat the Wave ' + CONFIG.prestige.minBestWave + ' Boss to unlock Royal Abdication!';
    progWrap.appendChild(progSub);

    el.shopBody.appendChild(progWrap);
  }

  // 2. Stats Comparison Grid: Current vs Next Prestige (P[N+1])
  var grid = document.createElement('div');
  grid.className = 'ptk-crown-grid';

  function addGridRow(label, curVal, nextVal, isHead) {
    var c1 = document.createElement('div');
    c1.className = 'ptk-crown-cell' + (isHead ? ' is-head' : '');
    c1.textContent = label;
    var c2 = document.createElement('div');
    c2.className = 'ptk-crown-cell ' + (isHead ? 'is-head' : 'is-cur');
    c2.textContent = curVal;
    var c3 = document.createElement('div');
    c3.className = 'ptk-crown-cell ' + (isHead ? 'is-head' : 'is-next');
    c3.textContent = nextVal;
    grid.appendChild(c1);
    grid.appendChild(c2);
    grid.appendChild(c3);
  }

  var curDiscPct = Math.round((1 - getPrestigeRankCostDiscount(curP)) * 100);
  var nextDiscPct = Math.round((1 - getPrestigeRankCostDiscount(nextP)) * 100);

  addGridRow('Permanent Bonus', 'Current (P' + curP + ')', atMaxP ? 'MAX' : ('Next (P' + nextP + ')'), true);
  addGridRow('Global Damage (All)', formatPrestigeMult(getPrestigeDamageMult(curP)), formatPrestigeMult(getPrestigeDamageMult(nextP)), false);
  addGridRow('Global Gold', formatPrestigeMult(getPrestigeGoldMult(curP)), formatPrestigeMult(getPrestigeGoldMult(nextP)), false);
  addGridRow('Rank Cost Discount', curDiscPct + '% off', nextDiscPct + '% off', false);
  addGridRow('Starting Gold', formatGold(getPrestigeStartGold(curP)), formatGold(getPrestigeStartGold(nextP)), false);
  addGridRow(
    'Talent Picks (T1/T2/T3)',
    getMaxPicksForTier(1, curP) + ' / ' + getMaxPicksForTier(2, curP) + ' / ' + getMaxPicksForTier(3, curP),
    getMaxPicksForTier(1, nextP) + ' / ' + getMaxPicksForTier(2, nextP) + ' / ' + getMaxPicksForTier(3, nextP),
    false
  );
  el.shopBody.appendChild(grid);

  // 3. Scrollable Prestige Unlocks Checklist (unlocked + next 2 ??? mystery clues + collapsed remainder)
  var ladderWrap = document.createElement('div');
  ladderWrap.className = 'ptk-crown-ladder';

  var ladderListData = CONFIG.prestigeRewards.ladder || [];
  var unlockedPerks = [];
  var lockedPerks = [];
  for (var li = 0; li < ladderListData.length; li++) {
    if (curP >= ladderListData[li].minP) unlockedPerks.push(ladderListData[li]);
    else lockedPerks.push(ladderListData[li]);
  }

  var ladderHead = document.createElement('div');
  ladderHead.className = 'ptk-crown-ladder-head';
  var ladderTitle = document.createElement('span');
  ladderTitle.textContent = 'Prestige Unlocks';
  var ladderCount = document.createElement('span');
  ladderCount.className = 'ptk-crown-ladder-count';
  ladderCount.textContent = unlockedPerks.length + ' / ' + ladderListData.length + ' unlocked';
  ladderHead.appendChild(ladderTitle);
  ladderHead.appendChild(ladderCount);
  ladderWrap.appendChild(ladderHead);

  var ladderListEl = document.createElement('div');
  ladderListEl.className = 'ptk-crown-ladder-list';

  for (var ui = 0; ui < unlockedPerks.length; ui++) {
    var up = unlockedPerks[ui];
    var uRow = document.createElement('div');
    uRow.className = 'ptk-crown-perk is-unlocked';
    var uBadge = document.createElement('span');
    uBadge.className = 'ptk-crown-perk-badge';
    uBadge.textContent = '\u2713 P' + up.minP + (up.minP === 15 ? '+' : '');
    var uBody = document.createElement('div');
    uBody.className = 'ptk-crown-perk-body';
    var uName = document.createElement('div');
    uName.className = 'ptk-crown-perk-name';
    uName.textContent = up.name;
    var uDesc = document.createElement('div');
    uDesc.className = 'ptk-crown-perk-desc';
    uDesc.textContent = up.caption;
    uBody.appendChild(uName);
    uBody.appendChild(uDesc);
    uRow.appendChild(uBadge);
    uRow.appendChild(uBody);
    ladderListEl.appendChild(uRow);
  }

  var nextMysteries = lockedPerks.slice(0, 2);
  for (var mi = 0; mi < nextMysteries.length; mi++) {
    var mp = nextMysteries[mi];
    var mRow = document.createElement('div');
    mRow.className = 'ptk-crown-perk is-mystery';
    var mBadge = document.createElement('span');
    mBadge.className = 'ptk-crown-perk-badge';
    mBadge.textContent = 'P' + mp.minP + (mp.minP === 15 ? '+' : '');
    var mBody = document.createElement('div');
    mBody.className = 'ptk-crown-perk-body';
    var mName = document.createElement('div');
    mName.className = 'ptk-crown-perk-name';
    mName.textContent = 'P' + mp.minP + (mp.minP === 15 ? '+' : '') + ': ??? \u2014 "' + mp.clue + '"';
    var mDesc = document.createElement('div');
    mDesc.className = 'ptk-crown-perk-desc';
    mDesc.textContent = 'Reach Prestige P' + mp.minP + ' to reveal this royal spectacle.';
    mBody.appendChild(mName);
    mBody.appendChild(mDesc);
    mRow.appendChild(mBadge);
    mRow.appendChild(mBody);
    ladderListEl.appendChild(mRow);
  }

  var hiddenRemaining = lockedPerks.length - nextMysteries.length;
  if (hiddenRemaining > 0) {
    var moreEl = document.createElement('div');
    moreEl.className = 'ptk-crown-ladder-more';
    moreEl.textContent = '...and ' + hiddenRemaining + ' more unhinged reward' + (hiddenRemaining === 1 ? '' : 's') + '!';
    ladderListEl.appendChild(moreEl);
  }

  ladderWrap.appendChild(ladderListEl);
  el.shopBody.appendChild(ladderWrap);

  // 4. Next Crown Teaser
  if (!atMaxP) {
    var teaser = document.createElement('div');
    teaser.className = 'ptk-crown-teaser';
    var tKick = document.createElement('div');
    tKick.className = 'ptk-crown-teaser-kicker';
    tKick.textContent = 'Next Crown Teaser (P' + nextP + ')';
    var tName = document.createElement('div');
    tName.className = 'ptk-crown-teaser-name';
    tName.textContent = nextCrown.title;
    var tFlav = document.createElement('div');
    tFlav.className = 'ptk-crown-teaser-flavor';
    tFlav.textContent = '"' + nextCrown.flavor + '"';
    teaser.appendChild(tKick);
    teaser.appendChild(tName);
    teaser.appendChild(tFlav);
    el.shopBody.appendChild(teaser);
  }

  // 4. What Resets / What Stays Mini-List
  var lists = document.createElement('div');
  lists.className = 'ptk-crown-lists';

  var resetBox = document.createElement('div');
  resetBox.className = 'ptk-crown-box is-resets';
  var rTitle = document.createElement('div');
  rTitle.className = 'ptk-crown-box-title';
  rTitle.textContent = 'Resets on Abdication';
  var rText = document.createElement('div');
  rText.className = 'ptk-crown-box-text';
  rText.textContent = 'Wave (\u2192 W1), Gold (\u2192 ' + formatGold(getPrestigeStartGold(nextP)) + ' start gold), Towers, Ranks, Talents.';
  resetBox.appendChild(rTitle);
  resetBox.appendChild(rText);

  var stayBox = document.createElement('div');
  stayBox.className = 'ptk-crown-box is-stays';
  var sTitle = document.createElement('div');
  sTitle.className = 'ptk-crown-box-title';
  sTitle.textContent = 'Stays Forever';
  var sText = document.createElement('div');
  sText.className = 'ptk-crown-box-text';
  sText.textContent = 'Crown Stack (P' + nextP + '), Permanent Multipliers, Prestige Talent Pick Unlocks, Wardrobe, Treasury, Trophies, Best Wave (W' + Math.max(state.prestigeBestWave || 1, state.bestWave) + ').';
  stayBox.appendChild(sTitle);
  stayBox.appendChild(sText);

  lists.appendChild(resetBox);
  lists.appendChild(stayBox);
  el.shopBody.appendChild(lists);

  // 5. Two-Step Confirmation Action Bar
  var actBar = document.createElement('div');
  actBar.className = 'ptk-crown-actions';

  var reqEl = document.createElement('div');
  reqEl.className = 'ptk-crown-req' + (canAbdicate ? ' is-ready' : '');
  if (atMaxP) {
    reqEl.textContent = 'Maximum Prestige (P' + curP + ') achieved! The Goose reigns supreme.';
  } else if (canAbdicate) {
    reqEl.textContent = crownConfirmOpen
      ? 'Confirm Royal Abdication? Your run resets to W1 with permanent P' + nextP + ' power.'
      : 'Optional: Keep climbing endlessly, or abdicate now for Crown P' + nextP + '!';
  } else {
    reqEl.textContent = 'Defeat Wave ' + CONFIG.prestige.minBestWave + ' to unlock Royal Abdication (Cleared: ' + Math.max(0, (state.bestWave || 1) - 1) + '/' + CONFIG.prestige.minBestWave + ').';
  }
  actBar.appendChild(reqEl);

  var btnRow = document.createElement('div');
  btnRow.className = 'ptk-crown-btn-row';

  if (!canAbdicate) {
    var lockBtn = document.createElement('button');
    lockBtn.type = 'button';
    lockBtn.className = 'ptk-btn';
    lockBtn.disabled = true;
    lockBtn.textContent = atMaxP ? 'Max Crown Reached' : ('Abdicate (Clear W' + CONFIG.prestige.minBestWave + ')');
    btnRow.appendChild(lockBtn);
  } else if (!crownConfirmOpen) {
    var abdBtn = document.createElement('button');
    abdBtn.type = 'button';
    abdBtn.className = 'ptk-btn ptk-btn-buy';
    abdBtn.textContent = 'Abdicate for Crown P' + nextP;
    abdBtn.addEventListener('click', function () {
      crownConfirmOpen = true;
      sfxClick();
      renderShop(true);
    });
    btnRow.appendChild(abdBtn);
  } else {
    var cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.className = 'ptk-btn';
    cancelBtn.textContent = 'Cancel';
    cancelBtn.addEventListener('click', function () {
      crownConfirmOpen = false;
      sfxClick();
      renderShop(true);
    });
    var confirmBtn = document.createElement('button');
    confirmBtn.type = 'button';
    confirmBtn.className = 'ptk-btn ptk-btn-buy';
    confirmBtn.textContent = 'Confirm Abdication';
    confirmBtn.addEventListener('click', abdicate);
    btnRow.appendChild(cancelBtn);
    btnRow.appendChild(confirmBtn);
  }

  actBar.appendChild(btnRow);
  el.shopBody.appendChild(actBar);
}

function getSecretKingNameInfo(rawName) {
  var key = String(rawName || '').trim().toUpperCase();
  return (CONFIG.secretKingNames && CONFIG.secretKingNames[key]) || null;
}

function buyNameTag() {
  if (state.nameUnlocked || state.gold < CONFIG.nameTagCost) return;
  state.gold = Math.max(0, state.gold - CONFIG.nameTagCost);
  state.nameUnlocked = true;
  sfxBuyWardrobe();
  say('A Royal Nameplate! Choose my legend wisely.', { sticky: isSimPaused() });
  saveState(); syncUI(); render(true);
}

function submitKingName(rawValue) {
  if (!state.nameUnlocked) return;
  var nextName = sanitizeName(rawValue);
  state.kingName = nextName;
  var secretInfo = getSecretKingNameInfo(nextName);
  if (secretInfo) {
    incStat('secretNames', 1);
    say(secretInfo.line, { sticky: isSimPaused() });
    spawnParticles(CONFIG.world.kingX, CONFIG.world.kingY - 26, secretInfo.color || '#f5c94c', 14, 'firework', 0.9);
    spawnParticles(CONFIG.world.kingX, CONFIG.world.kingY - 20, '#fde68a', 8, 'spark', 0.8);
    sfxPinataChime();
    unlockTrophy('say-my-name');
  } else {
    say('Henceforth I shall be known as ' + nextName + '!', { sticky: isSimPaused() });
    sfxClick();
  }
  saveState(); syncUI(); render(true);
}

function makeTrophyIconCanvas(iconCode, unlocked, isSecretLocked) {
  var cacheKey = (iconCode || '') + '|' + (unlocked ? '1' : '0') + '|' + (isSecretLocked ? '1' : '0');
  var cached = _trophyIconCache[cacheKey];
  if (cached) return cloneIconCanvas(cached, 'ptk-trophy-icon');
  var cv = document.createElement('canvas');
  cv.width = 24;
  cv.height = 24;
  var tc = cv.getContext('2d');
  tc.imageSmoothingEnabled = false;
  var fill = unlocked ? '#f5c94c' : (isSecretLocked ? '#475569' : '#64748b');
  var hi = unlocked ? '#fef08a' : (isSecretLocked ? '#64748b' : '#94a3b8');
  if (isSecretLocked) {
    // Crisp pixel question mark
    pxRect(tc, 8, 5, 8, 2, hi);
    pxRect(tc, 6, 7, 2, 3, hi);
    pxRect(tc, 14, 7, 2, 4, hi);
    pxRect(tc, 11, 11, 3, 2, hi);
    pxRect(tc, 11, 13, 2, 2, hi);
    pxRect(tc, 11, 17, 2, 2, hi);
    _trophyIconCache[cacheKey] = cv;
    return cloneIconCanvas(cv, 'ptk-trophy-icon');
  }
  // Base pixel cup / medal silhouette with themed accent pixel
  pxRect(tc, 6, 5, 12, 8, PAL.ink);
  pxRect(tc, 7, 6, 10, 6, fill);
  pxRect(tc, 8, 6, 4, 2, hi);
  pxRect(tc, 4, 6, 2, 4, fill);
  pxRect(tc, 18, 6, 2, 4, fill);
  pxRect(tc, 10, 13, 4, 4, PAL.ink);
  pxRect(tc, 11, 13, 2, 4, fill);
  pxRect(tc, 7, 17, 10, 3, PAL.ink);
  pxRect(tc, 8, 18, 8, 1, hi);
  if (unlocked) {
    var accentMap = {
      knife: '#e2e8f0', goose: '#f8fafc', ice: '#67e8f9', toast: '#fb923c',
      bolt: '#fde047', shield: '#38bdf8', crown: '#fef08a', book: '#c084fc',
      coin: '#4ade80', banner: '#f87171', hat: '#f472b6', chest: '#f59e0b',
      tea: '#cbd5e1', roomba: '#38bdf8', bomb: '#f97316', moon: '#fff6d6',
      torch: '#fb923c', rage: '#ef4444', ufo: '#4cc9a0', spacegoose: '#67d8e8',
      tag: '#fef08a', honk: '#f472b6', raccoon: '#a8a29e', zzz: '#818cf8'
    };
    pxRect(tc, 10, 8, 4, 3, accentMap[iconCode] || '#fef08a');
  }
  _trophyIconCache[cacheKey] = cv;
  return cloneIconCanvas(cv, 'ptk-trophy-icon');
}

function renderTrophiesTab() {
  var total = CONFIG.trophies.length;
  var unlockedCount = getUnlockedTrophyCount();
  var inProgressCount = Math.max(0, total - unlockedCount);
  var eachPct = Math.round(CONFIG.trophyGoldBonusEach * 100);
  var bonusPct = Math.round(unlockedCount * CONFIG.trophyGoldBonusEach * 100);

  var summary = document.createElement('div');
  summary.className = 'ptk-trophy-summary';
  var sLeft = document.createElement('div');
  sLeft.className = 'ptk-trophy-summary-left';
  var sTitle = document.createElement('div');
  sTitle.className = 'ptk-trophy-summary-title';
  sTitle.textContent = 'Royal Trophies (' + unlockedCount + ' / ' + total + ')';
  var sSub = document.createElement('div');
  sSub.className = 'ptk-trophy-summary-sub';
  sSub.textContent = 'Kept across Prestige & run resets. Each trophy awards an instant Gold bounty + +' + eachPct + '% permanent Gold.';
  sLeft.appendChild(sTitle);
  sLeft.appendChild(sSub);

  var sRight = document.createElement('div');
  sRight.className = 'ptk-trophy-summary-right';

  var filterBar = document.createElement('div');
  filterBar.className = 'ptk-trophy-filters';
  filterBar.setAttribute('role', 'group');
  filterBar.setAttribute('aria-label', 'Filter trophies');
  [
    { id: 'all', label: 'All (' + total + ')' },
    { id: 'in_progress', label: 'In Progress (' + inProgressCount + ')' },
    { id: 'earned', label: 'Earned (' + unlockedCount + ')' }
  ].forEach(function (f) {
    var fBtn = document.createElement('button');
    fBtn.type = 'button';
    fBtn.className = 'ptk-trophy-filter-pill' + (trophyFilter === f.id ? ' is-active' : '');
    fBtn.setAttribute('aria-pressed', trophyFilter === f.id ? 'true' : 'false');
    fBtn.textContent = f.label;
    fBtn.addEventListener('click', function () {
      if (trophyFilter !== f.id) {
        trophyFilter = f.id;
        renderShop(true);
      }
    });
    filterBar.appendChild(fBtn);
  });

  var sBonus = document.createElement('div');
  sBonus.className = 'ptk-trophy-bonus-pill';
  sBonus.textContent = '+' + bonusPct + '% Gold';

  sRight.appendChild(sBonus);
  sRight.appendChild(filterBar);
  summary.appendChild(sLeft);
  summary.appendChild(sRight);
  el.shopBody.appendChild(summary);

  var filtered = [];
  for (var fi = 0; fi < CONFIG.trophies.length; fi++) {
    var ftr = CONFIG.trophies[fi];
    var fUnlocked = Boolean(state.trophies && state.trophies[ftr.id]);
    if (trophyFilter === 'earned' && !fUnlocked) continue;
    if (trophyFilter === 'in_progress' && fUnlocked) continue;
    filtered.push(ftr);
  }

  if (trophyFilter === 'in_progress') {
    filtered.sort(function (a, b) {
      var aSec = a.secret ? 1 : 0;
      var bSec = b.secret ? 1 : 0;
      if (aSec !== bSec) return aSec - bSec;
      var aPct = a.target > 0 ? Math.min(1, getTrophyProgress(a) / a.target) : 0;
      var bPct = b.target > 0 ? Math.min(1, getTrophyProgress(b) / b.target) : 0;
      return bPct - aPct;
    });
  }

  if (filtered.length === 0) {
    var emptyEl = document.createElement('div');
    emptyEl.className = 'ptk-trophy-empty';
    emptyEl.textContent = trophyFilter === 'earned'
      ? 'No trophies earned yet — defend the Keep to start your collection!'
      : 'Every single Royal Trophy has been earned!';
    el.shopBody.appendChild(emptyEl);
    return;
  }

  var grid = document.createElement('div');
  grid.className = 'ptk-trophy-grid';
  for (var i = 0; i < filtered.length; i++) {
    var tr = filtered[i];
    var isUnlocked = Boolean(state.trophies && state.trophies[tr.id]);
    var isSecretLocked = Boolean(tr.secret && !isUnlocked);

    var card = document.createElement('div');
    card.className = 'ptk-trophy-card' + (isUnlocked ? ' is-unlocked' : (isSecretLocked ? ' is-secret' : ''));
    card.appendChild(makeTrophyIconCanvas(tr.iconCode, isUnlocked, isSecretLocked));

    var body = document.createElement('div');
    body.className = 'ptk-trophy-body';

    var head = document.createElement('div');
    head.className = 'ptk-trophy-head';
    var nameEl = document.createElement('span');
    nameEl.className = 'ptk-trophy-name';
    nameEl.textContent = isSecretLocked ? '???' : tr.name;
    head.appendChild(nameEl);

    var tag = document.createElement('span');
    tag.className = 'ptk-tag ' + (isUnlocked ? 'ptk-tag-gold' : (isSecretLocked ? '' : 'ptk-tag-starter'));
    tag.textContent = isUnlocked ? ('Earned · +' + eachPct + '%') : (isSecretLocked ? 'Secret' : ('+' + eachPct + '%'));
    head.appendChild(tag);

    var desc = document.createElement('div');
    desc.className = 'ptk-trophy-desc';
    desc.textContent = isSecretLocked ? ('Clue: ' + tr.clue) : tr.desc;

    body.appendChild(head);
    body.appendChild(desc);

    if (!isSecretLocked && !isUnlocked) {
      var rewardEl = document.createElement('div');
      rewardEl.className = 'ptk-trophy-reward';
      rewardEl.textContent = 'Bounty: +' + formatGold(getTrophyBountyGold(tr)) + ' Gold';
      body.appendChild(rewardEl);
    }

    if (!isSecretLocked && tr.target > 1) {
      var curVal = isUnlocked ? tr.target : Math.min(tr.target, getTrophyProgress(tr));
      var pct = Math.max(0, Math.min(100, Math.round((curVal / tr.target) * 100)));
      var pWrap = document.createElement('div');
      pWrap.className = 'ptk-trophy-prog-wrap';
      var pTrack = document.createElement('div');
      pTrack.className = 'ptk-trophy-prog-track';
      var pFill = document.createElement('div');
      pFill.className = 'ptk-trophy-prog-fill';
      pFill.style.width = pct + '%';
      pTrack.appendChild(pFill);
      var pText = document.createElement('span');
      pText.className = 'ptk-trophy-prog-text';
      pText.textContent = formatNum(curVal) + '/' + formatNum(tr.target);
      pWrap.appendChild(pTrack);
      pWrap.appendChild(pText);
      body.appendChild(pWrap);
    }

    card.appendChild(body);
    grid.appendChild(card);
  }
  el.shopBody.appendChild(grid);
}

function renderShop(force) {
  if (devBenchmarkActive) return;
  if (el.shopBackdrop.hidden) return;
  if (activeShopTab === 'talents') activeShopTab = 'arsenal';
  el.shopGold.textContent = formatGold(state.gold);
  syncShopControls();
  var key = getShopRenderKey();
  if (!force && key === lastShopRenderKey) {
    return;
  }
  if (!force && shopPointerDown) {
    shopRebuildDeferred = true;
    return;
  }
  if (!force && el.shopBody.contains(document.activeElement) && document.activeElement.tagName === 'INPUT') return;
  shopRebuildDeferred = false;
  lastShopRenderKey = key;

  el.shopDrawer.classList.toggle('is-arsenal', activeShopTab === 'arsenal');
  if (el.shopkeeperQuip) {
    el.shopkeeperQuip.textContent = SHOPKEEPER_QUIPS[activeShopTab] || 'Welcome to the royal armory.';
  }
  if (el.shopkeeperAvatar) {
    el.shopkeeperAvatar.textContent = '';
    el.shopkeeperAvatar.appendChild(makeShopkeeperAvatarCanvas());
  }
  if (el.shopQtyBar) {
    el.shopQtyBar.hidden = (
      activeShopTab === 'wardrobe' ||
      activeShopTab === 'treasury' ||
      activeShopTab === 'crown' ||
      activeShopTab === 'trophies'
    );
  }
  var tabAct = getShopTabActionable();
  setShopTabState(el.tabArsenal, activeShopTab === 'arsenal', tabAct.arsenal);
  setShopTabState(el.tabTowers, activeShopTab === 'towers', tabAct.towers);
  setShopTabState(el.tabDefenses, activeShopTab === 'defenses', tabAct.defenses);
  setShopTabState(el.tabWardrobe, activeShopTab === 'wardrobe', false);
  setShopTabState(el.tabTreasury, activeShopTab === 'treasury', false);
  if (el.tabCrown) setShopTabState(el.tabCrown, activeShopTab === 'crown', tabAct.crown);
  if (el.tabTrophies) setShopTabState(el.tabTrophies, activeShopTab === 'trophies', false);
  el.shopBody.textContent = '';

  if (activeShopTab === 'arsenal') {
    renderArsenalTab();
  } else if (activeShopTab === 'defenses') {
    renderDefensesTab();
  } else if (activeShopTab === 'towers') {
    renderTowersTab();
  } else if (activeShopTab === 'treasury') {
    renderTreasuryTab();
  } else if (activeShopTab === 'crown') {
    renderCrownTab();
  } else if (activeShopTab === 'trophies') {
    renderTrophiesTab();
  } else {
    // Live Goose King Preview card on a pedestal
    var previewCard = document.createElement('div');
    previewCard.className = 'ptk-goose-preview';
    var pedestal = document.createElement('div');
    pedestal.className = 'ptk-goose-pedestal';
    pedestal.appendChild(makeGoosePreviewCanvas());
    var pMeta = document.createElement('div');
    pMeta.className = 'ptk-goose-preview-meta';
    var pTitle = document.createElement('div');
    pTitle.className = 'ptk-goose-preview-title';
    pTitle.textContent = state.nameUnlocked ? state.kingName : 'Goose King';
    var pSub = document.createElement('div');
    pSub.className = 'ptk-goose-preview-sub';
    var wVanity = document.createElement('span');
    wVanity.className = 'ptk-tag ptk-tag-vanity';
    wVanity.textContent = 'Visual Only';
    var wSubTxt = document.createElement('span');
    wSubTxt.textContent = ' Pure royal drip — zero stat bonuses, kept across Resets & Prestige.';
    pSub.appendChild(wVanity);
    pSub.appendChild(wSubTxt);
    pMeta.appendChild(pTitle);
    pMeta.appendChild(pSub);
    var secretAlias = state.nameUnlocked ? getSecretKingNameInfo(state.kingName) : null;
    if (secretAlias) {
      var flairEl = document.createElement('span');
      flairEl.className = 'ptk-secret-flair';
      flairEl.textContent = '\u2605 ' + secretAlias.flair;
      pMeta.appendChild(flairEl);
    }
    previewCard.appendChild(pedestal);
    previewCard.appendChild(pMeta);
    el.shopBody.appendChild(previewCard);

    // Royal Nameplate unlock / rename box (supports secret King aliases)
    var nameBox = document.createElement('div');
    nameBox.className = 'ptk-name-box';
    if (!state.nameUnlocked) {
      var nRow = document.createElement('div');
      nRow.className = 'ptk-name-row';
      var nInfo = document.createElement('span');
      nInfo.className = 'ptk-shop-sub';
      nInfo.textContent = 'Royal Nameplate: Unlock custom naming for the Goose King.';
      nInfo.style.flex = '1';
      var nBuyBtn = document.createElement('button');
      nBuyBtn.type = 'button';
      var canBuyName = state.gold >= CONFIG.nameTagCost;
      nBuyBtn.className = 'ptk-btn' + (canBuyName ? ' ptk-btn-buy' : '');
      nBuyBtn.disabled = !canBuyName;
      nBuyBtn.textContent = 'Unlock ' + formatGold(CONFIG.nameTagCost);
      nBuyBtn.addEventListener('click', buyNameTag);
      nRow.appendChild(nInfo);
      nRow.appendChild(nBuyBtn);
      nameBox.appendChild(nRow);
    } else {
      var nLbl = document.createElement('span');
      nLbl.className = 'ptk-shop-sub';
      nLbl.textContent = 'Royal Nameplate (max ' + CONFIG.maxNameLength + ' chars)';
      var nForm = document.createElement('form');
      nForm.className = 'ptk-name-row';
      var nInp = document.createElement('input');
      nInp.type = 'text';
      nInp.className = 'ptk-input';
      nInp.maxLength = CONFIG.maxNameLength;
      nInp.value = state.kingName || CONFIG.defaultName;
      nInp.placeholder = 'Enter Royal Name...';
      nInp.setAttribute('aria-label', 'Goose King Name');
      var nSave = document.createElement('button');
      nSave.type = 'submit';
      nSave.className = 'ptk-btn ptk-btn-buy';
      nSave.textContent = 'Rename';
      nForm.addEventListener('submit', function (ev) {
        ev.preventDefault();
        submitKingName(nInp.value);
      });
      nForm.appendChild(nInp);
      nForm.appendChild(nSave);
      nameBox.appendChild(nLbl);
      nameBox.appendChild(nForm);
    }
    el.shopBody.appendChild(nameBox);

    if (countExtraOwnedItems() >= 2) {
      var shufHead = document.createElement('div');
      shufHead.className = 'ptk-section-head';
      var shufLbl = document.createElement('span'); shufLbl.textContent = 'Quick Style';
      var shufBtn = document.createElement('button');
      shufBtn.type = 'button'; shufBtn.className = 'ptk-btn'; shufBtn.textContent = 'Shuffle Owned';
      shufBtn.addEventListener('click', shuffleOwnedWardrobe);
      shufHead.appendChild(shufLbl); shufHead.appendChild(shufBtn);
      el.shopBody.appendChild(shufHead);
    }

    SLOT_ORDER.forEach(function (slot) {
      var head = document.createElement('div');
      head.className = 'ptk-section-head';
      head.textContent = SLOT_LABELS[slot];
      el.shopBody.appendChild(head);

      var wGrid = document.createElement('div');
      wGrid.className = 'ptk-wardrobe-grid';

      CONFIG.WARDROBE_CATALOG[slot].forEach(function (item) {
        var isOwned = state.ownedItems[slot].indexOf(item.id) !== -1;
        var isEq = state.equipped[slot] === item.id;
        var tagText = isEq ? 'Equipped' : (item.cost === 0 ? 'Starter' : (isOwned ? 'Owned' : 'T' + item.tier));
        var tagCls = isEq ? 'ptk-tag-equipped' : (item.cost === 0 ? 'ptk-tag-starter' : (isOwned ? 'ptk-tag-owned' : 'ptk-tag-gold'));
        var label = isEq ? 'Equipped' : (isOwned ? 'Equip' : 'Buy ' + formatGold(item.cost));
        var disabled = isEq || (!isOwned && state.gold < item.cost);
        var sub = item.flavor || (item.cost === 0 ? 'Free starter' : (isOwned ? 'Swap anytime (0g)' : formatGold(item.cost) + ' \u00b7 Cosmetic'));
        var card = makeShopCard(
          item.name, sub, label, disabled, isEq, tagText, tagCls,
          makeWardrobeThumb(slot, item),
          function () { if (isOwned) equipWardrobeItem(slot, item.id); else buyWardrobeItem(slot, item.id); }
        );
        if (isEq) {
          var dupEqBtn = card.querySelector('.ptk-btn');
          if (dupEqBtn) dupEqBtn.remove();
        }
        var topWrap = document.createElement('div');
        topWrap.className = 'ptk-wardrobe-card-top';
        var thumbNode = card.querySelector('.ptk-thumb');
        var infoNode = card.querySelector('.ptk-shop-info');
        if (thumbNode) topWrap.appendChild(thumbNode);
        if (infoNode) topWrap.appendChild(infoNode);
        card.insertBefore(topWrap, card.firstChild);
        wGrid.appendChild(card);
      });

      el.shopBody.appendChild(wGrid);
    });
  }
}

function makeBestiarySpriteCanvas(enemyKey, seen) {
  var rows = ENEMY_SPRITES[enemyKey] || ENEMY_SPRITES.footman;
  var idleEntry = getLoadedSpriteEntry('enemyIdle', enemyKey);
  var pad = enemyKey === 'biblically-accurate-squirrel' ? 6 : 2;
  var srcW = idleEntry ? idleEntry.img.naturalWidth : (rows[0].length + pad * 2);
  var srcH = idleEntry ? idleEntry.img.naturalHeight : (rows.length + pad * 2);
  var scratch = document.createElement('canvas');
  scratch.width = srcW;
  scratch.height = srcH;
  var sctx = scratch.getContext('2d');
  sctx.imageSmoothingEnabled = false;
  if (idleEntry) {
    sctx.drawImage(idleEntry.img, 0, 0);
    if (!seen) {
      sctx.globalCompositeOperation = 'source-atop';
      sctx.fillStyle = '#141c30';
      sctx.fillRect(0, 0, srcW, srcH);
      sctx.globalCompositeOperation = 'source-over';
    }
  } else {
    drawSprite(sctx, rows, getEnemyPalette(enemyKey, null, !seen), pad, pad, false);
    if (seen) drawEnemyExtras(sctx, enemyKey, pad, pad, rows[0].length, rows.length, null, 0.4);
  }
  var scale = Math.max(1, Math.min(4, Math.floor(Math.min(58 / srcH, 128 / srcW))));
  var out = document.createElement('canvas');
  out.className = 'ptk-wanted-canvas';
  out.width = srcW * scale;
  out.height = srcH * scale;
  var octx = out.getContext('2d');
  octx.imageSmoothingEnabled = false;
  octx.drawImage(scratch, 0, 0, out.width, out.height);
  return out;
}

function renderBestiary() {
  if (!el.bestiaryBody || !el.bestiaryCount) return;
  var order = CONFIG.bestiaryOrder || Object.keys(CONFIG.enemies);
  var map = (state.bestiary && typeof state.bestiary === 'object') ? state.bestiary : {};
  var seenCount = 0;
  for (var c = 0; c < order.length; c++) {
    if (map[order[c]] && map[order[c]].seen) seenCount += 1;
  }
  el.bestiaryCount.textContent = seenCount + ' / ' + order.length + ' Sighted';
  el.bestiaryBody.textContent = '';

  var grid = document.createElement('div');
  grid.className = 'ptk-bestiary-grid';
  for (var i = 0; i < order.length; i++) {
    var key = order[i];
    var spec = CONFIG.enemies[key];
    if (!spec) continue;
    var entry = map[key];
    var isSeen = Boolean(entry && entry.seen);
    var kills = entry && typeof entry.kills === 'number' ? entry.kills : 0;

    var card = document.createElement('div');
    card.className = 'ptk-wanted-card' + (spec.boss ? ' is-boss' : '') + (isSeen ? '' : ' is-unseen');

    var banner = document.createElement('div');
    banner.className = 'ptk-wanted-banner';
    var bannerLeft = document.createElement('span');
    bannerLeft.textContent = spec.boss ? 'MOST WANTED' : 'WANTED';
    var bannerRight = document.createElement('span');
    bannerRight.textContent = 'W' + (spec.unlockWave || 1) + '+';
    banner.appendChild(bannerLeft);
    banner.appendChild(bannerRight);
    card.appendChild(banner);

    var stage = document.createElement('div');
    stage.className = 'ptk-wanted-stage';
    stage.appendChild(makeBestiarySpriteCanvas(key, isSeen));
    if (!isSeen) {
      var q = document.createElement('span');
      q.className = 'ptk-wanted-unknown';
      q.textContent = '???';
      stage.appendChild(q);
    }
    card.appendChild(stage);

    var nameEl = document.createElement('div');
    nameEl.className = 'ptk-wanted-name';
    nameEl.textContent = isSeen ? spec.name : '???';
    card.appendChild(nameEl);

    var crimeEl = document.createElement('div');
    crimeEl.className = 'ptk-wanted-crime';
    crimeEl.textContent = isSeen
      ? (spec.crime || 'General mischief against the royal fence.')
      : ('First sighted near W' + (spec.unlockWave || 1));
    card.appendChild(crimeEl);

    var meta = document.createElement('div');
    meta.className = 'ptk-wanted-meta';
    var roleEl = document.createElement('span');
    roleEl.textContent = spec.boss ? 'Boss' : (spec.flying ? 'Air' : (spec.ranged ? 'Ranged' : 'Ground'));
    var killEl = document.createElement('span');
    killEl.className = 'ptk-wanted-kills';
    killEl.textContent = isSeen ? ('Defeated: ' + formatNum(kills)) : 'Unseen';
    meta.appendChild(roleEl);
    meta.appendChild(killEl);
    card.appendChild(meta);

    grid.appendChild(card);
  }
  el.bestiaryBody.appendChild(grid);
}

function syncFarmingOverlay() {
  if (el.farmingOverlay) {
    var modalOpen = Boolean(
      welcomeScreenOpen ||
      defeatModalOpen ||
      offlineModalOpen ||
      (el.shopBackdrop && !el.shopBackdrop.hidden) ||
      (el.optionsBackdrop && !el.optionsBackdrop.hidden) ||
      (el.bestiaryBackdrop && !el.bestiaryBackdrop.hidden)
    );
    el.farmingOverlay.hidden = !state.farmingMode || modalOpen;
  }
  syncTowerBadges(false);
}

var towerBadgeWidgets = [];
var lastBadgeCamKey = '';
var lastBadgeLayerHidden = null;
var lastBadgeMed = null;
var lastBadgeCompact = null;
var lastBadgeNarrow = null;
var lastBadgeUltraNarrow = null;
var lastBadgeBuyMode = '';
var lastBadgeMaxW = 0;

function formatCompactRankChip(rank) {
  var r = Math.max(1, Math.floor(rank || 1));
  return r >= 1000 ? ('R' + formatNum(r)) : ('R' + r);
}

function updateTowerBadgeRankChip(w) {
  var showPreview = Boolean(w.isHovered && w.isAffordable && !w.isCapped && w.buyDelta >= 1);
  var nextText;
  if (showPreview) {
    if (w.curRank >= 1000) {
      var deltaStr = w.buyDelta >= 1000 ? formatNum(w.buyDelta) : String(w.buyDelta);
      nextText = formatCompactRankChip(w.curRank) + ' (+' + deltaStr + ')';
    } else {
      nextText = 'R' + w.curRank + '\u2192' + (w.curRank + w.buyDelta);
    }
  } else {
    nextText = formatCompactRankChip(w.curRank);
  }
  if (w.rankChipText !== nextText) {
    w.rankChipText = nextText;
    w.rankChipEl.textContent = nextText;
  }
  if (w.rankChipPreview !== showPreview) {
    w.rankChipPreview = showPreview;
    w.rankChipEl.classList.toggle('is-preview', showPreview);
  }
}

function handleUnderTowerRankClick(slotIdx) {
  if (!state || state.gameOver) return;
  var slot = CONFIG.towerSlots[slotIdx];
  var tower = state.towerSlots ? state.towerSlots[slotIdx] : null;
  if (!slot || !tower) return;
  var curRank = Math.max(1, Math.floor(tower.rank || 1));
  if (curRank >= CONFIG.ranking.maxRank) return;
  var plan = getBuyPlan(state.gold, getTowerRankFirstCost(tower.type, curRank), CONFIG.ranking.costGrowth, buyQty);
  if (!plan.affordable || plan.qty < 1 || state.gold < plan.cost) return;
  upgradeTower(slotIdx);
  var newRank = Math.max(1, Math.floor(tower.rank || 1));
  var delta = newRank - curRank;
  if (delta > 0) {
    addFloatText(slot.x, slot.y - 26, delta > 1 ? ('+' + delta + '!') : ('+' + delta), '#4ade80', false);
    render(true);
  }
}

function handleUnderTowerTalentClick(slotIdx) {
  if (!state || state.gameOver) return;
  var tower = state.towerSlots ? state.towerSlots[slotIdx] : null;
  if (!tower) return;
  selectedTowerSlot = slotIdx;
  selectedTalentId = '';
  syncSelectedTalentForTree(tower.type, null, tower);
  activeShopTab = 'towers';
  sfxClick();
  setShopOpen(true);
  if (el.shopBody) {
    var wrap = el.shopBody.querySelector('.ptk-tower-talents-wrap');
    if (wrap) {
      el.shopBody.scrollTop = Math.max(0, wrap.offsetTop - 8);
    }
  }
}

function initTowerBadges() {
  if (!el.towerBadgesLayer || towerBadgeWidgets.length > 0) return;
  for (var i = 0; i < CONFIG.towerSlots.length; i++) {
    (function (slotIdx) {
      var group = document.createElement('div');
      group.className = 'ptk-tb-group';
      group.hidden = true;

      var rankBtn = document.createElement('button');
      rankBtn.type = 'button';
      rankBtn.className = 'ptk-tb-rank is-unaffordable';
      rankBtn.addEventListener('pointerdown', function (event) { event.stopPropagation(); });
      rankBtn.addEventListener('click', function (event) {
        event.stopPropagation();
        handleUnderTowerRankClick(slotIdx);
      });

      var rankChipEl = document.createElement('span');
      rankChipEl.className = 'ptk-tb-rank-chip';
      rankChipEl.setAttribute('aria-hidden', 'true');
      rankChipEl.textContent = 'R1';

      var qtyChipEl = document.createElement('span');
      qtyChipEl.className = 'ptk-tb-qty-chip is-unaffordable';
      qtyChipEl.setAttribute('aria-hidden', 'true');
      qtyChipEl.hidden = true;

      var nameEl = document.createElement('span');
      nameEl.className = 'ptk-tb-name';
      nameEl.textContent = 'Tower';

      var costEl = document.createElement('span');
      costEl.className = 'ptk-tb-cost';
      costEl.textContent = '0g';

      rankBtn.appendChild(rankChipEl);
      rankBtn.appendChild(qtyChipEl);
      rankBtn.appendChild(nameEl);
      rankBtn.appendChild(costEl);

      var talentBtn = document.createElement('button');
      talentBtn.type = 'button';
      talentBtn.className = 'ptk-tb-talent';
      talentBtn.textContent = 'Talent Available';
      talentBtn.title = 'Open this tower\u2019s Talent Tree in the Shop';
      talentBtn.hidden = true;
      talentBtn.addEventListener('pointerdown', function (event) { event.stopPropagation(); });
      talentBtn.addEventListener('click', function (event) {
        event.stopPropagation();
        handleUnderTowerTalentClick(slotIdx);
      });

      group.appendChild(rankBtn);
      group.appendChild(talentBtn);
      el.towerBadgesLayer.appendChild(group);

      var widget = {
        slotIdx: slotIdx,
        group: group,
        rankBtn: rankBtn,
        rankChipEl: rankChipEl,
        qtyChipEl: qtyChipEl,
        nameEl: nameEl,
        costEl: costEl,
        talentBtn: talentBtn,
        visible: false,
        x: null,
        y: null,
        nameText: '',
        costText: '',
        stateClass: '',
        showTalent: false,
        talentText: 'Talent Available',
        isTopRow: false,
        title: '',
        isHovered: false,
        curRank: 1,
        isAffordable: false,
        isCapped: false,
        buyDelta: 0,
        tierName: '',
        rankChipText: 'R1',
        rankChipPreview: false,
        qtyChipHidden: true,
        qtyChipText: '',
        qtyChipClass: ''
      };

      rankBtn.addEventListener('mouseenter', function () {
        widget.isHovered = true;
        updateTowerBadgeRankChip(widget);
      });
      rankBtn.addEventListener('mouseleave', function () {
        widget.isHovered = false;
        updateTowerBadgeRankChip(widget);
      });
      rankBtn.addEventListener('focusin', function () {
        widget.isHovered = true;
        updateTowerBadgeRankChip(widget);
      });
      rankBtn.addEventListener('focusout', function () {
        widget.isHovered = false;
        updateTowerBadgeRankChip(widget);
      });

      towerBadgeWidgets.push(widget);
    })(i);
  }
}

function syncTowerBadges(forceLayout) {
  syncHudQtyBar();
  if (!el.towerBadgesLayer || towerBadgeWidgets.length === 0) return;
  var hideLayer = isBattlefieldHudHidden() || !cam.cw || !cam.ch;
  if (lastBadgeLayerHidden !== hideLayer) {
    lastBadgeLayerHidden = hideLayer;
    el.towerBadgesLayer.hidden = hideLayer;
  }
  if (hideLayer) return;

  var buyModeStr = String(buyQty);
  if (lastBadgeBuyMode !== buyModeStr) {
    lastBadgeBuyMode = buyModeStr;
    el.towerBadgesLayer.setAttribute('data-buy-mode', buyModeStr);
  }

  // Keep adjacent same-row badges (70 world units apart) cleanly separated by >=6px at every viewport width
  var maxBadgeW = Math.max(38, Math.floor(70 * WORLD_TO_PX * cam.scale - 6));
  if (lastBadgeMaxW !== maxBadgeW) {
    lastBadgeMaxW = maxBadgeW;
    el.towerBadgesLayer.style.setProperty('--ptk-badge-max-w', maxBadgeW + 'px');
  }
  var isMedBadge = maxBadgeW < 96;
  if (lastBadgeMed !== isMedBadge) {
    lastBadgeMed = isMedBadge;
    el.towerBadgesLayer.classList.toggle('is-med-badge', isMedBadge);
  }
  var isCompact = cam.scale < 1.75 || maxBadgeW < 74;
  if (lastBadgeCompact !== isCompact) {
    lastBadgeCompact = isCompact;
    el.towerBadgesLayer.classList.toggle('is-compact', isCompact);
  }
  var isNarrow = maxBadgeW < 68;
  if (lastBadgeNarrow !== isNarrow) {
    lastBadgeNarrow = isNarrow;
    el.towerBadgesLayer.classList.toggle('is-narrow', isNarrow);
  }
  var isUltraNarrow = maxBadgeW < 52;
  if (lastBadgeUltraNarrow !== isUltraNarrow) {
    lastBadgeUltraNarrow = isUltraNarrow;
    el.towerBadgesLayer.classList.toggle('is-ultra-narrow', isUltraNarrow);
  }
  var talentPillLabel = maxBadgeW < 86 ? 'Talent!' : 'Talent Available';

  var badgeDropPx = Math.round(clamp(cam.scale * 3.5, 5, 11, 8));
  var topGapPx = Math.round(clamp(cam.scale * 2.5, 4, 8, 6));
  var bottomHudClearance = cam.cw <= 360 ? 40 : (cam.cw <= 720 ? 42 : 46);
  var slots = state.towerSlots || [];

  for (var i = 0; i < towerBadgeWidgets.length; i++) {
    var w = towerBadgeWidgets[i];
    var tower = slots[i];
    if (!tower) {
      if (w.visible) {
        w.visible = false;
        w.isHovered = false;
        w.group.hidden = true;
      }
      continue;
    }

    var slot = CONFIG.towerSlots[i];
    var isTopRow = slot && slot.row === 'top';
    var spec = CONFIG.towerTypes[tower.type];
    var fullName = spec ? spec.name : 'Tower';
    var curRank = Math.max(1, Math.floor(tower.rank || 1));
    var lvlSpec = getTowerLevelSpec(tower, curRank);
    var rankedName = (lvlSpec && lvlSpec.name) ? lvlSpec.name : fullName;
    var badgeLabel = rankedName;
    var isCapped = curRank >= CONFIG.ranking.maxRank;
    var plan = isCapped
      ? { qty: 0, cost: 0, affordable: false, isMax: false }
      : getBuyPlan(state.gold, getTowerRankFirstCost(tower.type, curRank), CONFIG.ranking.costGrowth, buyQty);
    var isAffordable = Boolean(!isCapped && plan.affordable && plan.qty >= 1 && state.gold >= plan.cost);
    var clampedDelta = isCapped ? 0 : Math.min(plan.qty || 0, CONFIG.ranking.maxRank - curRank);
    var showTalent = canAffordAnyTalentForTower(tower);

    var costText = isCapped ? 'MAX' : formatGold(plan.cost);
    var stateClass = isCapped ? 'is-capped' : (isAffordable ? 'is-affordable' : 'is-unaffordable');
    var nextTitle = isCapped
      ? (fullName + ' \u2014 ' + rankedName + ' \u00b7 Rank ' + curRank + ' (MAX)')
      : (fullName + ' \u2014 ' + rankedName + ' \u00b7 Rank ' + curRank + (clampedDelta > 1 ? ' (+' + clampedDelta + ')' : '') + ' (' + costText + (isAffordable ? '' : ', not enough gold') + ')');

    var estHalfW = Math.floor(maxBadgeW / 2);
    var estH = showTalent
      ? (isCompact ? 54 : (isMedBadge ? 62 : 68))
      : (isCompact ? 34 : (isMedBadge ? 39 : 44));

    var sx, sy;
    if (isTopRow) {
      // Tuck top-row badge cleanly above the tower's head in the open twilight sky (never blocking the road)
      var headOffsetWorld = tower.type === 'mortar' ? 60 : 56;
      var topAnchor = worldToScreen(slot.x, slot.y - headOffsetWorld);
      sx = Math.round(topAnchor.x);
      sy = Math.round(topAnchor.y - topGapPx);
      var minTopY = estH + 46;
      if (sy < minTopY) sy = minTopY;
    } else {
      // Seat bottom-row badge comfortably inside the deep earth skirt above the bottom HUD strip
      var botAnchor = worldToScreen(slot.x, slot.y + 1);
      sx = Math.round(botAnchor.x);
      sy = Math.round(botAnchor.y + badgeDropPx);
      if (sy + estH > cam.ch - bottomHudClearance) {
        sy = Math.max(4, cam.ch - estH - bottomHudClearance);
      }
    }

    if (sx < estHalfW + 4) sx = estHalfW + 4;
    if (sx > cam.cw - estHalfW - 4) sx = Math.max(estHalfW + 4, cam.cw - estHalfW - 4);

    if (!w.visible) {
      w.visible = true;
      w.group.hidden = false;
    }
    if (w.isTopRow !== isTopRow) {
      w.isTopRow = isTopRow;
      w.group.classList.toggle('is-top-row', isTopRow);
    }
    if (forceLayout || w.x !== sx) {
      w.x = sx;
      w.group.style.left = sx + 'px';
    }
    if (forceLayout || w.y !== sy) {
      w.y = sy;
      w.group.style.top = sy + 'px';
    }
    if (w.nameText !== badgeLabel) {
      w.nameText = badgeLabel;
      w.nameEl.textContent = badgeLabel;
    }
    if (w.costText !== costText) {
      w.costText = costText;
      w.costEl.textContent = costText;
    }
    if (w.stateClass !== stateClass) {
      w.stateClass = stateClass;
      w.rankBtn.className = 'ptk-tb-rank ' + stateClass;
      w.rankBtn.setAttribute('aria-disabled', isAffordable ? 'false' : 'true');
    }
    if (w.title !== nextTitle) {
      w.title = nextTitle;
      w.rankBtn.title = nextTitle;
    }

    // Update top-left [R#] tier-colored rank chip & hover preview in place
    var tier = getRankBadgeTier(curRank);
    if (w.tierName !== tier.name) {
      w.tierName = tier.name;
      w.rankChipEl.style.backgroundColor = tier.bg;
      w.rankChipEl.style.borderColor = tier.border;
      w.rankChipEl.style.color = tier.text;
    }
    w.curRank = curRank;
    w.isAffordable = isAffordable;
    w.isCapped = isCapped;
    w.buyDelta = isAffordable ? clampedDelta : 0;
    updateTowerBadgeRankChip(w);

    // Update top-right [+N] bundle chip (hidden on x1 or capped)
    var hideQtyChip = Boolean(isCapped || buyQty === 1);
    if (w.qtyChipHidden !== hideQtyChip) {
      w.qtyChipHidden = hideQtyChip;
      w.qtyChipEl.hidden = hideQtyChip;
    }
    if (!hideQtyChip) {
      var shownQty = buyQty === 'max'
        ? (clampedDelta >= 1 ? clampedDelta : 1)
        : Math.max(1, Math.min(plan.qty || Number(buyQty) || 1, CONFIG.ranking.maxRank - curRank));
      var qtyText = '+' + (shownQty >= 1000 ? formatNum(shownQty) : String(shownQty));
      var qtyClass = isAffordable ? 'ptk-tb-qty-chip is-affordable' : 'ptk-tb-qty-chip is-unaffordable';
      if (w.qtyChipText !== qtyText) {
        w.qtyChipText = qtyText;
        w.qtyChipEl.textContent = qtyText;
      }
      if (w.qtyChipClass !== qtyClass) {
        w.qtyChipClass = qtyClass;
        w.qtyChipEl.className = qtyClass;
      }
    }

    if (w.showTalent !== showTalent) {
      w.showTalent = showTalent;
      w.talentBtn.hidden = !showTalent;
    }
    if (showTalent && w.talentText !== talentPillLabel) {
      w.talentText = talentPillLabel;
      w.talentBtn.textContent = talentPillLabel;
    }
  }
}

function syncTowerBadgesLayout() {
  var camKey = cam.cw + '|' + cam.ch + '|' + cam.scale.toFixed(4) + '|' + cam.offsetX + '|' + cam.offsetY + '|' + (bossIntro && bossIntro.active ? 1 : 0);
  if (camKey !== lastBadgeCamKey) {
    lastBadgeCamKey = camKey;
    syncTowerBadges(true);
  }
}

function setBestiaryOpen(open) {
  if (!el.bestiaryBackdrop || !el.bestiaryBtn) return;
  if (open) {
    if (uiTourOpen) closeUiTour(true);
    if (!el.optionsBackdrop.hidden) setOptionsOpen(false);
    if (!el.shopBackdrop.hidden) setShopOpen(false);
    renderBestiary();
  }
  el.bestiaryBackdrop.hidden = !open;
  el.bestiaryBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  el.bestiaryBtn.classList.toggle('is-on', open);
  syncFarmingOverlay();
}

function setOptionsOpen(open) {
  if (open && uiTourOpen) closeUiTour(true);
  el.optionsBackdrop.hidden = !open;
  el.optionsBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  el.optionsBtn.classList.toggle('is-on', open);
  if (!open) el.confirmBar.hidden = true;
  else {
    if (!el.shopBackdrop.hidden) setShopOpen(false);
    if (el.bestiaryBackdrop && !el.bestiaryBackdrop.hidden) setBestiaryOpen(false);
  }
  syncFarmingOverlay();
}

function setShopOpen(open) {
  if (open) {
    if (uiTourOpen) closeUiTour(true);
    if (!el.optionsBackdrop.hidden) setOptionsOpen(false);
    if (el.bestiaryBackdrop && !el.bestiaryBackdrop.hidden) setBestiaryOpen(false);
    if (activeShopTab === 'talents') activeShopTab = 'arsenal';
    if (activeShopTab === 'arsenal') {
      selectedKingWeapon = state.equippedKingWeapon || 'butter-knife';
    }
  }
  if (!open) crownConfirmOpen = false;
  el.shopBackdrop.hidden = !open;
  el.shopBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  el.shopBtn.classList.toggle('is-on', open);
  if (open) renderShop(true);
  syncFarmingOverlay();
  render(true);
}

function syncUI() {
  if (devBenchmarkActive) return;
  uiSyncTimer = 0;
  el.playBtn.textContent = state.userPaused ? '\u25b6 Play' : '\u23f8 Pause';
  el.playBtn.classList.toggle('is-paused', state.userPaused);
  el.playBtn.disabled = defeatModalOpen;

  el.speedBtn.textContent = state.speed + 'x';
  el.speedBtn.classList.toggle('is-on', state.speed > 1);

  el.autoNextBtn.textContent = state.autoNextWave ? 'Auto-next: ON' : 'Auto-next: OFF';
  el.autoNextBtn.classList.toggle('is-on', state.autoNextWave);
  el.autoNextBtn.setAttribute('aria-pressed', state.autoNextWave ? 'true' : 'false');

  el.autoFarmBtn.textContent = state.autoFarmOnDefeat ? 'Auto-farm: ON' : 'Auto-farm: OFF';
  el.autoFarmBtn.classList.toggle('is-on', state.autoFarmOnDefeat);
  el.autoFarmBtn.setAttribute('aria-pressed', state.autoFarmOnDefeat ? 'true' : 'false');

  if (el.autoBuyBtn) {
    el.autoBuyBtn.textContent = state.autoBuyEnabled ? 'Auto-Buy: ON' : 'Auto-Buy: OFF';
    el.autoBuyBtn.classList.toggle('is-on', state.autoBuyEnabled);
    el.autoBuyBtn.setAttribute('aria-pressed', state.autoBuyEnabled ? 'true' : 'false');
  }
  syncShopControls();

  var arch = CONFIG.waveArchetypes[state.waveArchetype] || getWaveArchetype(state.wave);
  var activeHorde = typeof getBossHordeForWave === 'function' ? getBossHordeForWave(state.wave, arch.id) : null;
  var waveDisplayName = activeHorde ? (activeHorde.waveLabel || activeHorde.title) : arch.name;
  var waveLabel = 'Wave ' + state.wave + ' \u2014 ' + waveDisplayName + (state.wave > CONFIG.campaignWaves ? ' \u221e' : '');
  el.statWave.textContent = waveLabel;
  el.statWave.title = waveDisplayName + (state.farmingMode ? ' (Farming)' : '') + (state.wave > CONFIG.campaignWaves ? ' \u00b7 Endless Mode' : ' \u00b7 Campaign');
  syncFarmingOverlay();
  el.statGold.textContent = formatGold(state.gold);
  el.shopGold.textContent = formatGold(state.gold);

  // Prominent gold action button while Farming Mode is active
  if (state.farmingMode && !defeatModalOpen) {
    if (state.wave === 1 && state.bestWave === 1) {
      el.pushBtn.textContent = 'Exit Farming (Push W1)';
      el.pushBtn.title = 'Exit Farming Mode so clearing Wave 1 advances normally to Wave 2';
    } else {
      var nextTargetWave = Math.max(state.wave + 1, state.bestWave);
      el.pushBtn.textContent = 'Exit Farming & Advance to W' + nextTargetWave;
      el.pushBtn.title = 'Exit Farming Mode, restore full Wall HP, and start Wave ' + nextTargetWave + ' immediately';
    }
    el.pushBtn.hidden = false;
  } else {
    el.pushBtn.hidden = true;
  }

  // Compact golden HUD button when Prestige (Wave 100+) is ready
  if (el.prestigeHudBtn) {
    el.prestigeHudBtn.hidden = !(isPrestigeReady() && !defeatModalOpen);
  }

  // Defeat Modal
  if (defeatModalOpen) {
    var farmDropWave = state.farmingMode ? state.wave : Math.max(1, state.wave - 1);
    el.defeatTitle.textContent = 'Wall Breached on Wave ' + state.wave;
    el.defeatFarmBtn.textContent = 'Enter Farming Mode (Loop W' + farmDropWave + ')';
    if (el.defeatTutorial) el.defeatTutorial.hidden = Boolean(state.seenFarmTutorial);
    if (el.defeatBackdrop.hidden && el.defeatRestartConfirm) el.defeatRestartConfirm.hidden = true;
    el.defeatBackdrop.hidden = false;
  } else {
    if (el.defeatRestartConfirm) el.defeatRestartConfirm.hidden = true;
    el.defeatBackdrop.hidden = true;
  }
  if (el.autofarmTipBackdrop) {
    el.autofarmTipBackdrop.hidden = !autofarmTipOpen;
  }

  var buffParts = [];
  if (state.activeBuff && state.activeBuff.remaining > 0) {
    buffParts.push(state.activeBuff.label + ' ' + Math.ceil(state.activeBuff.remaining) + 's');
  }
  if (buffParts.length > 0) {
    el.statBuff.textContent = buffParts.join(' \u00b7 ');
    el.statBuff.hidden = false;
  } else el.statBuff.hidden = true;

  var shopCanAfford = canAffordAnythingNew();
  el.shopDot.hidden = !shopCanAfford;
  if (el.shopBtn) el.shopBtn.classList.toggle('has-afford', shopCanAfford);

  if (state.respawnTimer > 0) {
    var recoverWave = state.farmingMode ? state.wave : Math.max(1, state.wave - 1);
    el.respawnBarText.textContent = 'Wall breached! Recovering in ' + Math.ceil(state.respawnTimer) + 's \u2192 Farming W' + recoverWave + ' (gold & upgrades kept).';
    el.respawnBar.hidden = false;
  } else {
    el.respawnBar.hidden = true;
  }

  if (state.victoryBanner) {
    el.victoryBarText.textContent = 'Campaign Cleared! Wave ' + CONFIG.campaignWaves + ' defeated (+' + formatGold(CONFIG.campaignBonusGold) + ' bonus) \u2014 Endless Mode (W' + (CONFIG.campaignWaves + 1) + '+) is running!';
    el.victoryBar.hidden = false;
  } else {
    el.victoryBar.hidden = true;
  }
  if (typeof refreshDevTelemetryUI === 'function' && el.devConsole && !el.devConsole.hidden) {
    refreshDevTelemetryUI();
  }

  if (welcomeScreenOpen || state.respawnTimer > 0 || defeatModalOpen || offlineModalOpen) el.pauseBadge.hidden = true;
  else if (state.userPaused && !state.waveInProgress && state.wave === 1 && !state.towerSlots.some(Boolean)) {
    el.pauseBadge.textContent = 'Paused \u2014 ' + formatGold(state.gold) + ' ready! Open Shop to place your first tower, or press Play';
    el.pauseBadge.hidden = false;
  } else if (state.userPaused) {
    el.pauseBadge.textContent = 'Paused';
    el.pauseBadge.hidden = false;
  } else if (shellSleeping) {
    el.pauseBadge.textContent = 'Sleeping';
    el.pauseBadge.hidden = false;
  } else el.pauseBadge.hidden = true;

  renderShop(false);
  syncTowerBadges(false);
  updateBadge();
}

function togglePlayPause() {
  if (state.gameOver || defeatModalOpen || offlineModalOpen) return;
  state.userPaused = !state.userPaused;
  if (state.userPaused) {
    sayTrigger('paused', { sticky: true });
  } else {
    if (state.bubble && state.bubble.sticky) {
      state.bubble.sticky = false;
      state.bubble.remaining = Math.min(state.bubble.remaining, 2.0);
    }
    if (!state.waveInProgress) beginWave();
  }
  sfxClick(); saveState(); syncUI(); syncLoop();
}

function setBuyQty(nextQty) {
  buyQty = nextQty === 'max' ? 'max' : (nextQty === 25 ? 25 : (nextQty === 10 ? 10 : 1));
  sfxClick();
  syncShopControls();
  renderShop(true);
  syncTowerBadges(false);
  var shopCanAfford = canAffordAnythingNew();
  el.shopDot.hidden = !shopCanAfford;
  if (el.shopBtn) el.shopBtn.classList.toggle('has-afford', shopCanAfford);
}

function toggleGlobalAutoBuy() {
  state.autoBuyEnabled = !state.autoBuyEnabled;
  sfxClick();
  saveState();
  syncUI();
}

function toggleKingAutoBuy() {
  state.autoBuyKing = !state.autoBuyKing;
  sfxClick();
  saveState();
  syncUI();
}

function toggleWallAutoBuy() {
  state.autoBuyWall = !state.autoBuyWall;
  sfxClick();
  saveState();
  syncUI();
}

function toggleTowerAutoBuy(slotIdx) {
  var tower = state.towerSlots && state.towerSlots[slotIdx];
  if (!tower) return;
  tower.autoBuy = !tower.autoBuy;
  sfxClick();
  saveState();
  syncUI();
}

function setTowerBranch(slotIdx, branchId) {
  var tower = state.towerSlots && state.towerSlots[slotIdx];
  if (!tower || (branchId !== 'a' && branchId !== 'b')) return;
  var typeSpec = CONFIG.towerTypes[tower.type];
  if (!typeSpec || !typeSpec.branches) return;
  if ((tower.rank || 1) < 25 && tower.level < 3) return;
  tower.branch = branchId;
  if (typeof devTelemetry !== 'undefined' && devTelemetry) {
    devTelemetry.onTowerMetaChanged(slotIdx);
  }
  sfxClick();
  checkTrophies();
  saveState();
  syncUI();
  render(true);
}

function unlockOrUpgradeKingWeapon(weaponId, opts) {
  var o = opts || {};
  var spec = KING_WEAPON_BY_ID[weaponId];
  if (!spec || state.gameOver || !isKingWeaponPrestigeUnlocked(spec)) return;
  var tier = getKingWeaponRank(weaponId);
  if (!state.kingWeapons) state.kingWeapons = { 'butter-knife': 1 };
  if (tier <= 0) {
    var uCost = spec.unlockCost;
    if (state.gold < uCost) return;
    state.gold = Math.max(0, state.gold - uCost);
    state.kingWeapons[weaponId] = 1;
    state.equippedKingWeapon = weaponId;
    if (typeof devTelemetry !== 'undefined' && devTelemetry) {
      devTelemetry.onKingWeaponUnlockedOrAugmented(weaponId, uCost, false);
    }
    if (!o.silent) {
      sfxBuyWardrobe();
      spawnParticles(CONFIG.world.kingX, CONFIG.world.kingY - 18, '#f5c94c', 12, 'firework', 0.7);
      say('Unlocked ' + spec.name + '! ' + spec.flavor, { sticky: isSimPaused(), sound: false });
    }
  } else if (tier === 1 && spec.augment) {
    var aCost = spec.augment.cost;
    if (state.gold < aCost) return;
    state.gold = Math.max(0, state.gold - aCost);
    state.kingWeapons[weaponId] = 2;
    state.equippedKingWeapon = weaponId;
    if (typeof devTelemetry !== 'undefined' && devTelemetry) {
      devTelemetry.onKingWeaponUnlockedOrAugmented(weaponId, aCost, true);
    }
    if (!o.silent) {
      sfxBuyWardrobe();
      spawnParticles(CONFIG.world.kingX, CONFIG.world.kingY - 20, '#f5c94c', 16, 'firework', 0.9);
      spawnParticles(CONFIG.world.kingX, CONFIG.world.kingY - 16, '#fb923c', 10, 'spark', 0.8);
      say('ROYAL AUGMENT! ' + spec.augment.name + ' — ' + spec.augment.flavor, { sticky: isSimPaused(), sound: false });
    }
  } else {
    return;
  }
  checkTrophies();
  if (!o.silent) {
    anim.kingAnimTimer = 0.45;
    anim.kingAnimType = spec.animStyle;
    selectedKingWeapon = weaponId;
    saveState(); syncUI(); render(true);
  }
}
function equipKingWeapon(weaponId) {
  if (!KING_WEAPON_BY_ID[weaponId] || !isKingWeaponPrestigeUnlocked(weaponId) || getKingWeaponRank(weaponId) < 1 || state.gameOver) return;
  state.equippedKingWeapon = weaponId;
  selectedKingWeapon = weaponId;
  if (typeof devTelemetry !== 'undefined' && devTelemetry) {
    devTelemetry.onKingWeaponEquipped(weaponId);
  }
  syncSelectedTalentForTree('arsenal', weaponId);
  anim.kingAnimTimer = 0.45;
  anim.kingAnimType = KING_WEAPON_BY_ID[weaponId].animStyle;
  anim.bounce = 0.9;
  sfxClick();
  checkTrophies();
  saveState(); syncUI(); render(true);
}
function upgradeWall(opts) {
  var o = opts || {};
  if (state.gameOver) return;
  var curRank = Math.max(1, Math.floor(state.wallRank || 1));
  if (curRank >= CONFIG.ranking.maxRank) return;
  var mode = typeof o.qtyOverride === 'number' ? o.qtyOverride : buyQty;
  var plan = getBuyPlan(state.gold, getWallRankFirstCost(curRank), CONFIG.ranking.wallCostGrowth, mode);
  if (!plan.affordable || plan.qty < 1 || state.gold < plan.cost) return;
  var clampedQty = Math.min(plan.qty, CONFIG.ranking.maxRank - curRank);
  if (clampedQty < 1) return;
  var spendCost = clampedQty === plan.qty
    ? plan.cost
    : getRankCost(getWallRankFirstCost(curRank), CONFIG.ranking.wallCostGrowth, clampedQty);
  if (!Number.isFinite(spendCost) || state.gold < spendCost) return;
  var oldMaxHp = getWallSpec().maxHp;
  state.gold = Math.max(0, state.gold - spendCost);
  state.wallRank = curRank + clampedQty;
  state.wallLevel = Math.max(state.wallLevel, getWallVisualLevel(state.wallRank));
  if (typeof devTelemetry !== 'undefined' && devTelemetry) {
    devTelemetry.onWallUpgraded(spendCost);
  }
  incStat('wallUpgrades', clampedQty);
  var newMaxHp = getWallSpec().maxHp;
  var hpGain = Math.max(0, newMaxHp - oldMaxHp);
  state.wallHp = Math.min(newMaxHp, state.wallHp + hpGain);
  lastLowHpWarned = false;
  if (o.silent) {
    spawnParticles(CONFIG.world.wallX + 33, CONFIG.world.groundY - 28, '#ffe89a', 4, 'spark', 0.5);
    checkTrophies();
  } else {
    sfxClick();
    spawnParticles(CONFIG.world.wallX + 33, CONFIG.world.groundY - 28, '#f5c94c', plan.qty >= 10 ? 12 : 7, 'spark', 0.65);
    sayTrigger('upgrade', { sticky: isSimPaused() });
    checkTrophies();
    saveState(); syncUI(); render(true);
  }
}
function buildTower(slotIdx, type) {
  var slot = CONFIG.towerSlots[slotIdx];
  var typeSpec = CONFIG.towerTypes[type];
  if (!slot || !typeSpec || state.gameOver) return;
  if (state.towerSlots[slotIdx]) return;
  var cost = getTowerBuildCost(type);
  if (state.gold < cost) return;
  state.gold = Math.max(0, state.gold - cost);
  state.towerSlots[slotIdx] = {
    type: type,
    level: 1,
    rank: 1,
    branch: null,
    targetMode: 'first',
    autoBuy: false,
    investedGold: cost,
    talents: {},
    cooldown: 0.25,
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
  if (typeof devTelemetry !== 'undefined' && devTelemetry) {
    devTelemetry.onTowerBuilt(slotIdx, cost);
  }
  sfxClick();
  spawnParticles(slot.x, slot.y - 12, '#f5c94c', 8, 'spark', 0.65);
  sayTrigger('upgrade', { sticky: isSimPaused() });
  checkTrophies();
  saveState(); syncUI(); render(true);
}
function upgradeTower(slotIdx, opts) {
  var o = opts || {};
  var slot = CONFIG.towerSlots[slotIdx];
  var tower = state.towerSlots[slotIdx];
  if (!slot || !tower || state.gameOver) return;
  var typeSpec = CONFIG.towerTypes[tower.type];
  if (!typeSpec) return;
  var curRank = Math.max(1, Math.floor(tower.rank || 1));
  if (curRank >= CONFIG.ranking.maxRank) return;
  var mode = typeof o.qtyOverride === 'number' ? o.qtyOverride : buyQty;
  var plan = getBuyPlan(state.gold, getTowerRankFirstCost(tower.type, curRank), CONFIG.ranking.costGrowth, mode);
  if (!plan.affordable || plan.qty < 1 || state.gold < plan.cost) return;
  var clampedQty = Math.min(plan.qty, CONFIG.ranking.maxRank - curRank);
  if (clampedQty < 1) return;
  var spendCost = clampedQty === plan.qty
    ? plan.cost
    : getRankCost(getTowerRankFirstCost(tower.type, curRank), CONFIG.ranking.costGrowth, clampedQty);
  if (!Number.isFinite(spendCost) || state.gold < spendCost) return;
  state.gold = Math.max(0, state.gold - spendCost);
  tower.rank = curRank + clampedQty;
  tower.level = Math.max(tower.level || 1, getRankVisualLevel(tower.rank));
  if (tower.rank >= 25 && typeSpec.branches && !tower.branch) {
    tower.branch = 'a';
  }
  tower.investedGold = Math.min(CONFIG.ranking.maxStatClamp, (tower.investedGold || 0) + spendCost);
  if (typeof devTelemetry !== 'undefined' && devTelemetry) {
    devTelemetry.onTowerUpgraded(slotIdx, spendCost);
  }
  if (o.silent) {
    spawnParticles(slot.x, slot.y - 14, '#ffe89a', 4, 'spark', 0.5);
    checkTrophies();
  } else {
    sfxClick();
    spawnParticles(slot.x, slot.y - 14, '#f5c94c', plan.qty >= 10 ? 12 : 8, 'spark', 0.7);
    sayTrigger('upgrade', { sticky: isSimPaused() });
    checkTrophies();
    saveState(); syncUI(); render(true);
  }
}
function setTowerTargetMode(slotIdx, mode) {
  var tower = state.towerSlots[slotIdx];
  if (!tower || TARGET_MODES.indexOf(mode) === -1) return;
  tower.targetMode = mode;
  if (typeof devTelemetry !== 'undefined' && devTelemetry) {
    devTelemetry.onTowerMetaChanged(slotIdx);
  }
  sfxClick();
  saveState(); syncUI();
}
function sellTower(slotIdx) {
  var slot = CONFIG.towerSlots[slotIdx];
  var tower = state.towerSlots[slotIdx];
  if (!slot || !tower || state.gameOver) return;
  var refund = getTowerSellRefund(tower);
  state.gold = Math.min(CONFIG.ranking.maxStatClamp, state.gold + refund);
  state.towerSlots[slotIdx] = null;
  if (typeof devTelemetry !== 'undefined' && devTelemetry) {
    devTelemetry.onTowerSold(slotIdx, refund);
  }
  if (!findBestTowerWithTalent('boiling-oil-surplus')) combat.boilingOilFx = 0;
  spawnParticles(slot.x, slot.y - 10, '#8b7355', 8, 'dust', 0.6);
  addFloatText(slot.x, slot.y - 24, '+' + formatGold(refund), '#f5c94c', true);
  sfxCoin();
  saveState(); syncUI(); render(true);
}
function buyTowerTalent(slotIdx, talentId) {
  var slot = CONFIG.towerSlots[slotIdx];
  var tower = state.towerSlots ? state.towerSlots[slotIdx] : null;
  var tal = TALENT_BY_ID[talentId];
  if (!slot || !tower || !tal || tal.tree !== tower.type || state.gameOver) return;
  if (hasTowerTalent(tower, talentId) || !isTowerTalentUnlocked(tower, tal)) return;
  var cost = tal.cost;
  if (!Number.isFinite(cost) || state.gold < cost) return;
  state.gold = Math.max(0, state.gold - cost);
  if (!tower.talents || typeof tower.talents !== 'object') tower.talents = {};
  tower.talents[talentId] = 1;
  if (typeof devTelemetry !== 'undefined' && devTelemetry) {
    devTelemetry.onTowerTalentBought(slotIdx, cost);
  }
  sfxBuyWardrobe();
  spawnParticles(slot.x, slot.y - 16, '#f5c94c', 12, 'firework', 0.65);
  say('Learned ' + tal.name + ' on ' + slot.label + '! ' + tal.flavor, { sticky: isSimPaused(), sound: false });
  checkTrophies();
  saveState(); syncUI(); render(true);
}
function buyTalent(id, slotIdx) {
  var tal = TALENT_BY_ID[id];
  if (!tal || state.gameOver) return;
  var isKingTal = Boolean(KING_TALENT_BY_ID[id]);
  if (!isKingTal) {
    var targetIdx = typeof slotIdx === 'number' ? slotIdx : selectedTowerSlot;
    buyTowerTalent(targetIdx, id);
    return;
  }
  if (!isTalentUnlocked(tal) || hasKingTalent(id)) return;
  var cost = tal.cost;
  if (!Number.isFinite(cost) || state.gold < cost) return;
  state.gold = Math.max(0, state.gold - cost);
  if (!state.kingTalents) state.kingTalents = {};
  state.kingTalents[id] = 1;
  if (typeof devTelemetry !== 'undefined' && devTelemetry) {
    devTelemetry.onKingTalentBought(tal.weaponId || state.equippedKingWeapon, cost);
  }
  sfxBuyWardrobe();
  spawnParticles(CONFIG.world.kingX, CONFIG.world.kingY - 18, '#f5c94c', 12, 'firework', 0.65);
  say('Learned ' + tal.name + '! ' + tal.flavor, { sticky: isSimPaused(), sound: false });
  checkTrophies();
  saveState(); syncUI(); render(true);
}
function respecKingTalents(weaponId) {
  var wid = weaponId || state.equippedKingWeapon || 'butter-knife';
  var refund = getKingTalentRefundTotal(wid);
  if (refund <= 0 || state.gameOver) return;
  var list = CONFIG.kingWeaponTalents[wid] || [];
  if (state.kingTalents) {
    for (var i = 0; i < list.length; i++) {
      delete state.kingTalents[list[i].id];
    }
  }
  state.gold = Math.min(CONFIG.ranking.maxStatClamp, state.gold + refund);
  if (typeof devTelemetry !== 'undefined' && devTelemetry) {
    devTelemetry.onKingTalentsRespecced(wid, refund);
  }
  combat.mainShotCount = 0;
  incStat('royalPardons', 1);
  sfxCoin();
  say('Royal Pardon granted! Refunded ' + formatGold(refund) + ' from ' + getKingWeaponShortName(wid) + ' talents.', { sticky: isSimPaused() });
  checkTrophies();
  saveState(); syncUI(); render(true);
}
function respecTowerTalents(slotIdx) {
  var slot = CONFIG.towerSlots[slotIdx];
  var tower = state.towerSlots ? state.towerSlots[slotIdx] : null;
  if (!slot || !tower || state.gameOver) return;
  var refund = getTowerTalentSpend(tower);
  if (refund <= 0) return;
  tower.talents = {};
  tower.burstLeft = 0;
  tower.burstTimer = 0;
  state.gold = Math.min(CONFIG.ranking.maxStatClamp, state.gold + refund);
  if (typeof devTelemetry !== 'undefined' && devTelemetry) {
    devTelemetry.onTowerTalentsRespecced(slotIdx, refund);
  }
  if (!findBestTowerWithTalent('boiling-oil-surplus')) combat.boilingOilFx = 0;
  var typeSpec = CONFIG.towerTypes[tower.type];
  incStat('royalPardons', 1);
  sfxCoin();
  say('Royal Pardon granted! Refunded ' + formatGold(refund) + ' from ' + slot.label + ' ' + (typeSpec ? typeSpec.shortName : 'Tower') + ' talents.', { sticky: isSimPaused() });
  checkTrophies();
  saveState(); syncUI(); render(true);
}
function respecAllTowerTalents() {
  if (state.gameOver) return;
  var refund = getTalentRefundTotal();
  if (refund <= 0) return;
  var slots = state.towerSlots || [];
  for (var i = 0; i < CONFIG.towerSlots.length; i++) {
    if (slots[i] && getTowerTalentCount(slots[i]) > 0) {
      var perSlotRef = getTowerTalentSpend(slots[i]);
      slots[i].talents = {};
      slots[i].burstLeft = 0;
      slots[i].burstTimer = 0;
      if (typeof devTelemetry !== 'undefined' && devTelemetry) {
        devTelemetry.onTowerTalentsRespecced(i, perSlotRef);
      }
    }
  }
  state.gold = Math.min(CONFIG.ranking.maxStatClamp, state.gold + refund);
  combat.boilingOilFx = 0;
  incStat('royalPardons', 1);
  sfxCoin();
  say('Royal Pardon granted! Refunded ' + formatGold(refund) + ' from all Tower talents.', { sticky: isSimPaused() });
  checkTrophies();
  saveState(); syncUI(); render(true);
}
function respecTalents() {
  respecAllTowerTalents();
}
function clearTransientTreasuryFx(id) {
  if (id === 'tiny-pigeons') {
    combat.pigeonFlashTimer = 0;
    for (var fi = floatTexts.length - 1; fi >= 0; fi--) {
      if (floatTexts[fi] && floatTexts[fi].text === 'CLICK!') floatTexts.splice(fi, 1);
    }
  } else if (id === 'hired-hypeman') {
    combat.hypemanNoteTimer = 0;
    for (var hi = floatTexts.length - 1; hi >= 0; hi--) {
      if (floatTexts[hi] && floatTexts[hi].text === 'TOOT!') floatTexts.splice(hi, 1);
    }
  } else if (id === 'diamond-pebbles') {
    if (Array.isArray(state.projectiles)) {
      for (var pi = 0; pi < state.projectiles.length; pi++) {
        if (state.projectiles[pi]) state.projectiles[pi].isDiamond = false;
      }
    }
    for (var di = particles.length - 1; di >= 0; di--) {
      if (particles[di] && particles[di].kind === 'diamond') particles.splice(di, 1);
    }
  } else if (id === 'gold-moat') {
    if (Array.isArray(state.projectiles)) {
      for (var gi = 0; gi < state.projectiles.length; gi++) {
        if (state.projectiles[gi] && state.projectiles[gi].style === 'tar') {
          state.projectiles[gi].color = '#84cc16';
        }
      }
    }
  }
}
function toggleTreasuryItem(id) {
  if (!TREASURY_BY_ID[id] || !hasTreasury(id)) return;
  if (!Array.isArray(state.treasuryDisabled)) state.treasuryDisabled = [];
  var idx = state.treasuryDisabled.indexOf(id);
  if (idx === -1) {
    state.treasuryDisabled.push(id);
    clearTransientTreasuryFx(id);
  } else {
    state.treasuryDisabled.splice(idx, 1);
  }
  sfxClick();
  saveState(); syncUI(); render(true);
}
function setAllTreasuryActive(turnOn) {
  if (!Array.isArray(state.treasuryDisabled)) state.treasuryDisabled = [];
  if (turnOn) {
    state.treasuryDisabled = [];
  } else {
    var nextDisabled = [];
    for (var i = 0; i < CONFIG.treasury.length; i++) {
      var tid = CONFIG.treasury[i].id;
      if (hasTreasury(tid)) {
        nextDisabled.push(tid);
        clearTransientTreasuryFx(tid);
      }
    }
    state.treasuryDisabled = nextDisabled;
  }
  sfxClick();
  saveState(); syncUI(); render(true);
}
function buyTreasuryItem(id) {
  var item = TREASURY_BY_ID[id];
  if (!item || hasTreasury(id) || state.gold < item.cost || state.gameOver) return;
  state.gold -= item.cost;
  state.treasury[id] = true;
  if (Array.isArray(state.treasuryDisabled)) {
    var dIdx = state.treasuryDisabled.indexOf(id);
    if (dIdx !== -1) state.treasuryDisabled.splice(dIdx, 1);
  }
  sfxBuyWardrobe();
  spawnParticles(CONFIG.world.kingX, CONFIG.world.kingY - 18, '#f5c94c', 18, 'firework', 0.9);
  var popWord = id === 'buy-enemy-army' ? 'TAXED!' : (id === 'tiny-pigeons' ? 'CLICK!' : 'BLING!');
  addFloatText(CONFIG.world.kingX, CONFIG.world.kingY - 38, popWord, '#f5c94c', true);
  var line = id === 'buy-enemy-army'
    ? 'Remember, you are all on my payroll!'
    : ('Acquired ' + item.name + '! ' + item.flavor);
  say(line, { sticky: isSimPaused(), sound: false });
  checkTrophies();
  saveState(); syncUI(); render(true);
}
function buyWardrobeItem(slot, id) {
  var item = findCatalogItem(slot, id);
  if (!item || state.ownedItems[slot].indexOf(id) !== -1 || state.gold < item.cost) return;
  state.gold -= item.cost; state.ownedItems[slot].push(id); state.equipped[slot] = id;
  sfxBuyWardrobe();
  spawnParticles(CONFIG.world.kingX, CONFIG.world.kingY - 14, '#f5c94c', 12, 'firework', 0.65);
  addFloatText(CONFIG.world.kingX, CONFIG.world.kingY - 34, item.tier >= 7 ? 'STYLISH!' : 'HONK!', '#fde047', false);
  sayTrigger(item.tier >= 4 ? 'buyFancyItem' : 'buyCheapItem', { sticky: isSimPaused(), sound: false });
  checkTrophies();
  saveState(); syncUI(); render(true);
}
function equipWardrobeItem(slot, id) {
  if (state.ownedItems[slot].indexOf(id) === -1) return;
  state.equipped[slot] = id; sfxClick(); anim.bounce = 1;
  saveState(); syncUI(); render(true);
}
function shuffleOwnedWardrobe() {
  SLOT_ORDER.forEach(function (slot) {
    var pool = state.ownedItems[slot];
    state.equipped[slot] = pool[Math.floor(Math.random() * pool.length)];
  });
  sfxClick(); sayTrigger('poke', { sticky: isSimPaused() });
  saveState(); syncUI(); render(true);
}
function enterFarmingModeFromDefeat() {
  defeatModalOpen = false;
  if (el.defeatRestartConfirm) el.defeatRestartConfirm.hidden = true;
  state.seenFarmTutorial = true;
  var showAutoFarmTip = !state.seenAutoFarmTip;
  if (showAutoFarmTip) {
    state.seenAutoFarmTip = true;
    autofarmTipOpen = true;
  }
  var farmWave = state.farmingMode ? state.wave : Math.max(1, state.wave - 1);
  if (state.wave > state.bestWave) state.bestWave = state.wave;
  state.wave = farmWave;
  state.farmingMode = true;
  state.respawnTimer = 0;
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
  state.userPaused = false;
  say('Entering Farming Mode! Looping W' + farmWave + ' until you advance.', { sticky: false });
  beginWave();
  sfxClick();
  saveState(); syncUI(); syncLoop();
}
function closeAutofarmTip(enableAutoFarm) {
  if (enableAutoFarm) {
    state.autoFarmOnDefeat = true;
  }
  autofarmTipOpen = false;
  state.userPaused = false;
  sfxClick();
  saveState(); syncUI(); syncLoop();
}
function exitFarmingAndAdvance() {
  if (!state.farmingMode) return;
  var pushW1 = state.wave === 1 && state.bestWave === 1;
  var targetWave = pushW1 ? 1 : Math.max(state.wave + 1, state.bestWave);
  state.wave = targetWave;
  if (state.wave > state.bestWave) state.bestWave = state.wave;
  state.farmingMode = false;
  state.respawnTimer = 0;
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
  lastLowHpWarned = false;
  if (state.wave > CONFIG.campaignWaves) state.endlessMode = true;
  state.userPaused = false;
  say(pushW1 ? 'Exiting Farming Mode — pushing Wave 1!' : ('Exiting Farming Mode — advancing to Wave ' + state.wave + '!'), { sticky: false });
  beginWave();
  sfxClick();
  saveState(); syncUI(); syncLoop();
}
function resetRunKeepWardrobe() {
  if (defeatModalOpen) state.seenFarmTutorial = true;
  defeatModalOpen = false;
  autofarmTipOpen = false;
  if (el.defeatRestartConfirm) el.defeatRestartConfirm.hidden = true;
  el.confirmBar.hidden = true;
  setOptionsOpen(false);
  if (typeof closeUiTour === 'function') closeUiTour(false);
  syncPrestigeBestWave();
  if (typeof devTelemetry !== 'undefined' && devTelemetry) {
    devTelemetry.onRunReset();
  }
  state = createDefaultState({
    bestWave: state.bestWave,
    prestigeLevel: state.prestigeLevel,
    prestigeBestWave: Math.max(state.prestigeBestWave || 1, state.bestWave),
    totalAbdications: state.totalAbdications,
    seenFarmTutorial: state.seenFarmTutorial,
    seenAutoFarmTip: state.seenAutoFarmTip,
    uiTourSeen: state.uiTourSeen,
    campaignCleared: state.campaignCleared,
    ownedItems: state.ownedItems, equipped: state.equipped,
    nameUnlocked: state.nameUnlocked, kingName: state.kingName,
    treasury: state.treasury, treasuryDisabled: state.treasuryDisabled, bestiary: state.bestiary,
    trophies: state.trophies, stats: state.stats
  });
  combat = createCombatCounters();
  resetPrestigeFx();
  if (typeof devTelemetry !== 'undefined' && devTelemetry) {
    devTelemetry.resetActiveRun();
  }
  particles = []; floatTexts = []; enemyProjectiles = []; songbirds = []; lastLowHpWarned = false; anim.shakeMag = 0;
  sayTrigger('paused', { sticky: true });
  saveState(); syncUI(); syncLoop();
}
function wipeAll(opts) {
  var o = opts || {};
  defeatModalOpen = false;
  autofarmTipOpen = false;
  if (typeof closeUiTour === 'function') closeUiTour(false);
  if (el.defeatRestartConfirm) el.defeatRestartConfirm.hidden = true;
  el.confirmBar.hidden = true;
  setOptionsOpen(false);
  state = createDefaultState();
  combat = createCombatCounters();
  resetPrestigeFx();
  particles = []; floatTexts = []; enemyProjectiles = []; songbirds = []; lastLowHpWarned = false; anim.shakeMag = 0;
  sayTrigger('paused', { sticky: true, sound: false });
  saveState(); syncUI(); syncLoop();
  if (!o.silentNotice) {
    showNotice('Wiped all progress, wardrobe, and treasury.', true);
  } else {
    showNotice('', true);
  }
  if (!o.skipAutoTour) {
    window.requestAnimationFrame(maybeStartUiTour);
  }
}

function exportSave() {
  var payload = { moduleId: CONFIG.moduleId, schemaVersion: CONFIG.schemaVersion, exportedAt: new Date().toISOString(), data: state };
  try {
    var blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a'); a.href = url; a.download = CONFIG.exportFilename;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    window.setTimeout(function () { URL.revokeObjectURL(url); }, 0);
    showNotice('Exported save backup.', true);
  } catch (_err) { showNotice('Export failed.', false); }
}
function importSave(file) {
  if (!file) return;
  var reader = new FileReader();
  reader.onerror = function () { showNotice('Import failed: could not read file.', false); };
  reader.onload = function () {
    var parsed;
    try { parsed = JSON.parse(String(reader.result || '')); }
    catch (_err) { showNotice('Import rejected: invalid JSON file.', false); return; }
    if (!parsed || typeof parsed !== 'object' || parsed.moduleId !== CONFIG.moduleId || parsed.schemaVersion !== CONFIG.schemaVersion || !parsed.data) {
      showNotice('Import rejected: expected a Honk & Hold v1 backup.', false); return;
    }
    defeatModalOpen = false;
    autofarmTipOpen = false;
    offlineModalOpen = false;
    crownConfirmOpen = false;
    if (typeof closeUiTour === 'function') closeUiTour(false);
    if (el.defeatRestartConfirm) el.defeatRestartConfirm.hidden = true;
    if (el.confirmBar) el.confirmBar.hidden = true;
    if (el.offlineBackdrop) el.offlineBackdrop.hidden = true;
    if (victoryCelebration.active) {
      victoryCelebration.active = false;
      victoryCelebration.pendingNextWave = false;
      victoryCelebration.particles = [];
      if (el.victoryBackdrop) el.victoryBackdrop.hidden = true;
    }
    bossIntro.active = false;
    bossIntro.timer = 0;
    bossIntro.slammed = false;
    state = sanitizeState(parsed.data);
    combat = createCombatCounters();
    resetPrestigeFx();
    particles = []; floatTexts = []; enemyProjectiles = []; songbirds = []; lastLowHpWarned = false; anim.shakeMag = 0; anim.bannerTimer = 0; anim.bossFlashTimer = 0; anim.bossHitStopTimer = 0;
    saveState(); syncUI(); syncLoop();
    showNotice('Imported save at Wave ' + state.wave + '.', true);
    window.requestAnimationFrame(maybeStartUiTour);
  };
  reader.readAsText(file);
}

// Direct click/tap hit testing mapped to the static world transform (strict priority order)
el.canvas.addEventListener('click', function (event) {
  if (welcomeScreenOpen) {
    if (welcomeNewGameConfirmOpen || creditsModalOpen) return;
    var wPt = screenToWorld(event.clientX, event.clientY);
    if (isPointOnWelcomeKing(wPt.x, wPt.y)) {
      triggerWelcomeKingEasterEgg();
    }
    return;
  }
  if (bossIntro.active) {
    event.preventDefault();
    skipBossIntro();
    return;
  }
  var cRect = el.canvas.getBoundingClientRect();
  var clickSx = event.clientX - cRect.left;
  var clickSy = event.clientY - cRect.top;
  var pt = screenToWorld(event.clientX, event.clientY);
  var bufX = wxToPx(pt.x);
  var bufY = wyToPx(pt.y);

  // 1) Active clickable Sky Event Piñatas
  if (skyEvents.length > 0) {
    var skySy = Math.round(cam.offsetY);
    for (var sei = skyEvents.length - 1; sei >= 0; sei--) {
      var sev = skyEvents[sei];
      var spos = getSkyEventScreenPos(sev, skySy);
      if (Math.hypot(clickSx - spos.x, clickSy - spos.y) <= spos.hitR) {
        skyEvents.splice(sei, 1);
        incStat('skyClicks', 1);
        if (sev.type === 'ufo') incStat('ufoClicks', 1);
        if (sev.type === 'goose' || sev.type === 'rainbow-goose') {
          incStat('spaceGooseClicks', 1);
          unlockTrophy('space-goose-hunter');
        }
        var isRareSky = SKY_EVENT_RARE_TYPES.indexOf(sev.type) !== -1;
        var skyWaveMult = isRareSky
          ? (CONFIG.skyEvents.pinataRareWaveGoldMult || 3.0)
          : (CONFIG.skyEvents.pinataWaveGoldMult || 1.5);
        var pinataGold = getScaledWaveBonusGold(skyWaveMult);
        state.gold = Math.min(CONFIG.ranking.maxStatClamp, state.gold + pinataGold);
        combat.skyPinataHasteRemaining = Math.max(combat.skyPinataHasteRemaining, CONFIG.skyEvents.pinataHasteDurationSec);
        var burstX = clamp(pt.x, 30, getActiveLaneWidth() - 30, CONFIG.world.kingX + 120);
        var burstY = clamp(pt.y, 18, CONFIG.world.groundY - 40, 64);
        var burstCount = isRareSky ? 8 : 6;
        ['#fde047', '#f472b6', '#38bdf8', '#4ade80', '#fb923c', '#c084fc'].forEach(function (cc) {
          spawnParticles(burstX, burstY, cc, burstCount, 'firework', isRareSky ? 1.3 : 1.15);
        });
        var popLabel = (isRareSky ? 'JACKPOT! +' : '+') + formatGold(pinataGold) + ' & +30% HASTE!';
        addFloatText(burstX, burstY, popLabel, '#fde047', false);
        var quipsMap = CONFIG.skyEvents.pinataQuips || {};
        var pQuip = quipsMap[sev.type] || 'Sky piñata secured! Royal treasury approves!';
        say(pQuip, { sticky: false, sound: false });
        sfxPinataChime();
        addShake(isRareSky ? 3.2 : 2.2);
        checkTrophies();
        saveState(); syncUI(); render(true);
        return;
      }
    }
  }

  // 2) Active Courtyard Cameo Critter
  if (cameos.length > 0) {
    for (var ci = cameos.length - 1; ci >= 0; ci--) {
      var cm = cameos[ci];
      var cmPos = getCameoBufferPos(cm);
      if (Math.hypot(bufX - cmPos.x, bufY - (cmPos.y - 3)) <= 12) {
        var cmWx = cmPos.x / WORLD_TO_PX;
        var cmWy = cmPos.y / WORLD_TO_PX;
        if (cm.type === 'coin-raccoon') {
          cameos.splice(ci, 1);
          incStat('critterSaves', 1);
          var racGold = getScaledWaveBonusGold(CONFIG.cameos.raccoonWaveGoldMult);
          state.gold = Math.min(CONFIG.ranking.maxStatClamp, state.gold + racGold);
          spawnParticles(cmWx, cmWy - 4, '#f5c94c', 12, 'firework', 0.9);
          spawnParticles(cmWx, cmWy - 4, '#94a3b8', 6, 'dust', 0.7);
          addFloatText(cmWx, cmWy - 18, 'YOINK! +' + formatGold(racGold), '#fde047', false);
          say('Drop the royal coin, trash panda!', { sticky: false, sound: false });
          sfxPinataChime();
          unlockTrophy('coin-security');
          checkTrophies();
          saveState(); syncUI(); render(true);
          return;
        } else if (cm.type === 'baguette-snail') {
          spawnParticles(cmWx, cmWy - 3, '#fde68a', 8, 'dust', 0.65);
          spawnParticles(cmWx, cmWy - 3, '#d99b52', 5, 'splinter', 0.55);
          addFloatText(cmWx, cmWy - 14, 'CRUMB!', '#fde68a', false);
          say('Slowest bakery delivery in the realm. Still tipping 20%.', { sticky: false });
          sfxClick();
          saveState(); render(true);
          return;
        } else if (cm.type === 'crown-duck') {
          spawnParticles(cmWx, cmWy - 5, '#f5c94c', 8, 'spark', 0.75);
          addFloatText(cmWx, cmWy - 14, 'QUACK!', '#fde047', false);
          say('A rival hill-duck wearing a crown?! Adorable.', { sticky: false });
          sfxClick();
          saveState(); render(true);
          return;
        }
      }
    }
  }

  // 3) Crescent Moon / Disco Ball Moon (uses shared getMoonBufPos() so Disco Moon click hitbox tracks its off-center spot)
  var moonHit = (typeof getMoonBufPos === 'function')
    ? getMoonBufPos(typeof getVisibleRightPx === 'function' ? getVisibleRightPx() : BUF_W)
    : { x: 274, y: 30, cx: 287, cy: 44 };
  if (bufX >= moonHit.x - 2 && bufX <= moonHit.x + 28 && bufY >= moonHit.y - 2 && bufY <= moonHit.y + 30) {
    easterFx.moonWobbleTimer = 0.45;
    easterFx.moonClicksSession += 1;
    incStat('moonClicks', 1);
    var moonWx = moonHit.cx / WORLD_TO_PX;
    var moonWy = CONFIG.world.groundY + (moonHit.cy - BUF_GY) / WORLD_TO_PX;
    spawnParticles(moonWx, moonWy, '#fff6d6', 6, 'spark', 0.7);
    if (easterFx.moonClicksSession >= 5) {
      easterFx.moonClicksSession = 0;
      easterFx.moonWinkTimer = 2.6;
      ['#fde047', '#f5c94c', '#fef08a'].forEach(function (cc) {
        spawnParticles(moonWx, moonWy + 4, cc, 8, 'firework', 1.0);
      });
      if (easterFx.moonRewardCd <= 0) {
        easterFx.moonRewardCd = 30;
        var cheeseGold = getScaledWaveBonusGold(CONFIG.skyEvents.moonWaveGoldMult || 2.0);
        state.gold = Math.min(CONFIG.ranking.maxStatClamp, state.gold + cheeseGold);
        addFloatText(moonWx, moonWy + 10, 'CHEESE! +' + formatGold(cheeseGold), '#fde047', false);
      } else {
        addFloatText(moonWx, moonWy + 10, 'SOURDOUGH!', '#fde047', false);
      }
      say('The moon is sourdough. Confirmed.', { sticky: false, sound: false });
      sfxPinataChime();
      unlockTrophy('sourdough-moon');
      checkTrophies();
    } else {
      sfxClick();
    }
    saveState(); syncUI(); render(true);
    return;
  }

  // 4) Front Gate Torch (3 clicks within 2s blows it out for 4s)
  var activeKeep = (typeof getActiveKeepLayout === 'function') ? getActiveKeepLayout() : null;
  var baseTorchBx = wxToPx(CONFIG.world.wallX) + Math.round(CONFIG.world.wallW * WORLD_TO_PX) + 5;
  var torchBx = activeKeep ? Math.round(activeKeep.dx + activeKeep.dw + 3) : baseTorchBx;
  if (bufX >= torchBx - 10 && bufX <= torchBx + 10 && bufY >= BUF_GY - 24 && bufY <= BUF_GY + 4) {
    var nowMs = Date.now();
    easterFx.torchClickTimes.push(nowMs);
    easterFx.torchClickTimes = easterFx.torchClickTimes.filter(function (ts) { return nowMs - ts <= 2000; });
    var torchWx = torchBx / WORLD_TO_PX;
    var torchWy = (BUF_GY - 14) / WORLD_TO_PX;
    if (easterFx.torchClickTimes.length >= 3 && easterFx.frontTorchOutTimer <= 0) {
      easterFx.torchClickTimes = [];
      easterFx.frontTorchOutTimer = 4.0;
      incStat('torchClicks', 1);
      spawnParticles(torchWx, torchWy, '#94a3b8', 10, 'smoke', 0.85);
      addFloatText(torchWx + 6, torchWy - 12, 'PSSHT!', '#cbd5e1', false);
      say('Who turned off the nightlight?!', { sticky: false });
      playTone(220, 90, 0.14, 'triangle', 0.036);
      unlockTrophy('lights-out');
      saveState(); render(true);
      return;
    } else {
      spawnParticles(torchWx, torchWy, '#f97316', 4, 'spark', 0.45);
      sfxClick();
      render(true);
      return;
    }
  }

  // 5) Goose King hitbox on the elevated royal balcony (rapid-poke 10x in 3s triggers beak rage!)
  var kHitAnchor = (typeof getKingAnchorWorld === 'function') ? getKingAnchorWorld() : { x: CONFIG.world.kingX, y: CONFIG.world.kingY };
  if (pt.x >= kHitAnchor.x - 24 && pt.x <= kHitAnchor.x + 24 &&
      pt.y >= kHitAnchor.y - 48 && pt.y <= kHitAnchor.y + 12) {
    var pokeNow = Date.now();
    incStat('kingPokes', 1);
    easterFx.kingPokeTimes.push(pokeNow);
    easterFx.kingPokeTimes = easterFx.kingPokeTimes.filter(function (ts) { return pokeNow - ts <= 3000; });
    if (easterFx.kingPokeTimes.length >= 10) {
      easterFx.kingPokeTimes = [];
      easterFx.kingRageTimer = 4.0;
      anim.bounce = 1;
      addShake(3.2);
      spawnParticles(kHitAnchor.x + 8, kHitAnchor.y - 24, '#ef4444', 12, 'spark', 0.9);
      addFloatText(kHitAnchor.x + 12, kHitAnchor.y - 42, '2x BEAK RAGE!', '#ef4444', false);
      say('TOUCH THE BEAK AGAIN. I DARE YOU.', { sticky: false, sound: false });
      sfxHonkChord();
      unlockTrophy('dont-poke-goose');
    } else {
      sayTrigger('poke', { sticky: isSimPaused() });
    }
    saveState(); render(true); return;
  }

  // 6) Enemy focus-fire hit test
  var hit = null, best = Infinity;
  for (var i = 0; i < state.enemies.length; i++) {
    var mob = state.enemies[i];
    var d = Math.hypot(pt.x - mob.x, pt.y - (mob.y - mob.radius));
    if (d <= mob.radius + 14 && d < best) { best = d; hit = mob; }
  }
  if (hit) {
    state.focusEnemyId = state.focusEnemyId === hit.id ? null : hit.id;
    sfxClick(); saveState(); render(); return;
  }
  // 7) Tower slot hit test (11 full-scale Top & Bottom bank slots)
  var hitSlot = -1, bestSlotDist = Infinity;
  for (var si = 0; si < CONFIG.towerSlots.length; si++) {
    var sl = CONFIG.towerSlots[si];
    var halfW = 24;
    var topOff = 48;
    if (Math.abs(pt.x - sl.x) <= halfW && pt.y >= sl.y - topOff && pt.y <= sl.y + 14) {
      var sd = Math.hypot(pt.x - sl.x, pt.y - (sl.y - 18));
      if (sd < bestSlotDist) { bestSlotDist = sd; hitSlot = si; }
    }
  }
  if (hitSlot !== -1) {
    selectedTowerSlot = hitSlot;
    var hitTw = state.towerSlots ? state.towerSlots[hitSlot] : null;
    if (hitTw) {
      selectedTalentId = '';
      syncSelectedTalentForTree(hitTw.type, null, hitTw);
    }
    activeShopTab = 'towers';
    sfxClick();
    setShopOpen(true);
    render(true);
  }
});

function processOfflineProgress() {
  if (!state || !state.lastSeenAt || state.lastSeenAt <= 0) return;
  var now = Date.now();
  var rawElapsedSec = (now - state.lastSeenAt) / 1000;
  if (!Number.isFinite(rawElapsedSec) || rawElapsedSec < CONFIG.ranking.offlineMinSec) {
    state.lastSeenAt = now;
    return;
  }
  var cappedSec = Math.min(CONFIG.ranking.offlineMaxSec, rawElapsedSec);
  var farmWave = state.farmingMode ? state.wave : Math.max(1, state.bestWave - 1);
  var arch = getWaveArchetype(farmWave);
  var queue = buildWaveQueue(farmWave, arch.id);
  var enemyGold = computeWaveEnemyGold(queue, farmWave);
  var pGoldMult = getPrestigeGoldMult();
  var clearBonus = Math.max(1, cleanNum(enemyGold * CONFIG.economy.waveBonusRatio * pGoldMult));
  var goldMult = pGoldMult * getKingRankGoldMult();
  var goldPerWave = (enemyGold * goldMult * getTrophyGoldMult()) + (clearBonus * getTrophyGoldMult());
  var estWaves = cappedSec / CONFIG.ranking.offlineWaveSec;
  var earned = Math.min(
    CONFIG.ranking.maxStatClamp,
    Math.max(1, cleanNum(estWaves * goldPerWave * CONFIG.ranking.offlineEfficiency))
  );

  state.gold = Math.min(CONFIG.ranking.maxStatClamp, state.gold + earned);
  state.lastSeenAt = now;
  saveState();

  if (el.offlineBackdrop) {
    var durText = formatDuration(cappedSec) + (rawElapsedSec > CONFIG.ranking.offlineMaxSec ? ' (24h cap)' : '');
    var waveCountStr = estWaves < 1 ? '<1' : formatNum(Math.floor(estWaves));
    var quips = CONFIG.ranking.offlineQuips;
    var quip = quips[Math.floor(Math.random() * quips.length)];
    if (el.offlineDuration) el.offlineDuration.textContent = durText;
    if (el.offlineWaves) el.offlineWaves.textContent = '~' + waveCountStr + ' (W' + farmWave + ')';
    if (el.offlineQuip) el.offlineQuip.textContent = quip;
    if (el.offlineGold) el.offlineGold.textContent = '+' + formatGold(earned);
    offlineModalOpen = true;
    el.offlineBackdrop.hidden = false;
  }
}

function closeOfflineModal() {
  if (!offlineModalOpen) return;
  offlineModalOpen = false;
  if (el.offlineBackdrop) el.offlineBackdrop.hidden = true;
  sfxCoin();
  spawnParticles(CONFIG.world.kingX, CONFIG.world.kingY - 18, '#f5c94c', 12, 'firework', 0.75);
  syncUI();
  syncLoop();
  window.requestAnimationFrame(maybeStartUiTour);
}

el.playBtn.addEventListener('click', togglePlayPause);
// TODO (DEV ONLY): Remove 3x speed before final release
el.speedBtn.addEventListener('click', function () {
  state.speed = state.speed === 1 ? 2 : (state.speed === 2 ? 3 : 1);
  sfxClick(); saveState(); syncUI();
});
el.autoNextBtn.addEventListener('click', function () { state.autoNextWave = !state.autoNextWave; sfxClick(); saveState(); syncUI(); });
el.autoFarmBtn.addEventListener('click', function () { state.autoFarmOnDefeat = !state.autoFarmOnDefeat; sfxClick(); saveState(); syncUI(); });
if (el.autoBuyBtn) el.autoBuyBtn.addEventListener('click', toggleGlobalAutoBuy);
if (el.shopAutoBuyBtn) el.shopAutoBuyBtn.addEventListener('click', toggleGlobalAutoBuy);
if (el.shopQtyBar) {
  el.shopQtyBar.querySelectorAll('[data-buy-qty]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var v = btn.getAttribute('data-buy-qty');
      setBuyQty(v === 'max' ? 'max' : Number(v));
    });
  });
}
if (el.hudQtyBar) {
  el.hudQtyBar.addEventListener('pointerdown', function (event) { event.stopPropagation(); });
  el.hudQtyBar.querySelectorAll('[data-buy-qty]').forEach(function (btn) {
    btn.addEventListener('click', function (event) {
      event.stopPropagation();
      var v = btn.getAttribute('data-buy-qty');
      setBuyQty(v === 'max' ? 'max' : Number(v));
    });
  });
}
if (el.offlineCollectBtn) el.offlineCollectBtn.addEventListener('click', closeOfflineModal);
if (el.offlineBackdrop) {
  el.offlineBackdrop.addEventListener('click', function (event) {
    if (event.target === el.offlineBackdrop) closeOfflineModal();
  });
}
el.pushBtn.addEventListener('click', exitFarmingAndAdvance);
if (el.prestigeHudBtn) {
  el.prestigeHudBtn.addEventListener('click', function () {
    activeShopTab = 'crown';
    setShopOpen(true);
    sfxClick();
  });
}
el.defeatRestartBtn.addEventListener('click', function () {
  if (el.defeatRestartConfirm) {
    el.defeatRestartConfirm.hidden = !el.defeatRestartConfirm.hidden;
    sfxClick();
  }
});
if (el.defeatRestartCancelBtn) {
  el.defeatRestartCancelBtn.addEventListener('click', function () {
    el.defeatRestartConfirm.hidden = true;
    sfxClick();
  });
}
if (el.defeatRestartConfirmBtn) {
  el.defeatRestartConfirmBtn.addEventListener('click', resetRunKeepWardrobe);
}
el.defeatFarmBtn.addEventListener('click', enterFarmingModeFromDefeat);
if (el.autofarmTipOkBtn) {
  el.autofarmTipOkBtn.addEventListener('click', function () { closeAutofarmTip(false); });
}
if (el.autofarmTipEnableBtn) {
  el.autofarmTipEnableBtn.addEventListener('click', function () { closeAutofarmTip(true); });
}
el.victoryDismiss.addEventListener('click', function () { state.victoryBanner = false; saveState(); syncUI(); });
el.shopBtn.addEventListener('click', function () { setShopOpen(el.shopBackdrop.hidden); });
el.shopClose.addEventListener('click', function () { setShopOpen(false); });
el.shopBackdrop.addEventListener('click', function (event) { if (event.target === el.shopBackdrop) setShopOpen(false); });
el.optionsBtn.addEventListener('click', function () { setOptionsOpen(el.optionsBackdrop.hidden); });
el.optionsClose.addEventListener('click', function () { setOptionsOpen(false); });
el.optionsBackdrop.addEventListener('click', function (event) { if (event.target === el.optionsBackdrop) setOptionsOpen(false); });
el.tabArsenal.addEventListener('click', function () {
  activeShopTab = 'arsenal';
  selectedKingWeapon = state.equippedKingWeapon || 'butter-knife';
  crownConfirmOpen = false;
  renderShop(true);
  render(true);
});
el.tabDefenses.addEventListener('click', function () { activeShopTab = 'defenses'; crownConfirmOpen = false; renderShop(true); render(true); });
el.tabTowers.addEventListener('click', function () { activeShopTab = 'towers'; crownConfirmOpen = false; renderShop(true); render(true); });
el.tabWardrobe.addEventListener('click', function () { activeShopTab = 'wardrobe'; crownConfirmOpen = false; renderShop(true); render(true); });
el.tabTreasury.addEventListener('click', function () { activeShopTab = 'treasury'; crownConfirmOpen = false; renderShop(true); render(true); });
if (el.tabCrown) el.tabCrown.addEventListener('click', function () { activeShopTab = 'crown'; crownConfirmOpen = false; renderShop(true); render(true); });
if (el.tabTrophies) el.tabTrophies.addEventListener('click', function () { activeShopTab = 'trophies'; crownConfirmOpen = false; renderShop(true); render(true); });
el.exportBtn.addEventListener('click', exportSave);
el.importBtn.addEventListener('click', function () { el.fileImport.click(); });
el.fileImport.addEventListener('change', function () { var f = el.fileImport.files && el.fileImport.files[0]; el.fileImport.value = ''; importSave(f); });
el.resetBtn.addEventListener('click', function () { el.confirmBar.hidden = !el.confirmBar.hidden; });
el.confirmCancel.addEventListener('click', function () { el.confirmBar.hidden = true; });
el.confirmRun.addEventListener('click', resetRunKeepWardrobe);
el.confirmWipe.addEventListener('click', wipeAll);

// TODO (DEV ONLY): Remove Dev / Cheat Console before final release
function setDevStatus(msg) {
  if (el.devStatus) el.devStatus.textContent = String(msg || '');
}
function refreshDevWaveInput() {
  if (el.devWaveInput) el.devWaveInput.value = String(Math.min(CONFIG.ranking.maxWave, Math.max(1, state.wave + 1)));
}
function setDevConsoleOpen(open) {
  if (!el.devConsole) return;
  el.devConsole.hidden = !open;
  if (open) {
    refreshDevWaveInput();
    if (typeof refreshDevTelemetryUI === 'function') refreshDevTelemetryUI();
    setDevStatus('');
  } else {
    if (typeof resetDevTelClearConfirm === 'function') resetDevTelClearConfirm();
  }
}
function devAddGold(rawAmount) {
  var amount = Number(String(rawAmount || '').trim());
  if (!Number.isFinite(amount) || amount <= 0) {
    setDevStatus('Enter a valid gold amount (e.g. 1e15).');
    return;
  }
  amount = Math.min(CONFIG.ranking.maxStatClamp, cleanNum(amount));
  state.gold = Math.min(CONFIG.ranking.maxStatClamp, Math.max(0, state.gold + amount));
  sfxCoin();
  checkTrophies();
  saveState();
  syncUI();
  if (typeof renderShop === 'function' && el.shopBackdrop && !el.shopBackdrop.hidden) {
    renderShop(true);
  }
  setDevStatus('Added +' + formatGold(amount) + ' (Total: ' + formatGold(state.gold) + ')');
}
function devSkipToWave(rawWave) {
  var targetWave = Math.floor(Number(rawWave));
  if (!isFinite(targetWave) || targetWave < 1) {
    setDevStatus('Enter a wave between 1 and ' + CONFIG.ranking.maxWave + '.');
    return;
  }
  targetWave = Math.min(CONFIG.ranking.maxWave, targetWave);
  state.enemies = [];
  state.projectiles = [];
  state.tarZones = [];
  state.spawnQueue = [];
  if (typeof enemyProjectiles !== 'undefined' && Array.isArray(enemyProjectiles)) {
    enemyProjectiles = [];
  }
  songbirds = [];
  state.focusEnemyId = null;
  state.respawnTimer = 0;
  state.farmingMode = false;
  state.gameOver = false;
  defeatModalOpen = false;
  state.waveInProgress = false;
  state.wallHp = getWallSpec().maxHp;
  lastLowHpWarned = false;
  state.wave = targetWave;
  state.bestWave = Math.max(state.bestWave, targetWave);
  syncPrestigeBestWave();
  state.endlessMode = targetWave > CONFIG.campaignWaves;
  if (bossIntro.active) skipBossIntro();
  state.userPaused = false;
  beginWave();
  checkTrophies();
  saveState();
  syncUI();
  syncLoop();
  refreshDevWaveInput();
  setDevStatus('Jumped to Wave ' + targetWave + (state.endlessMode ? ' (Endless)' : ''));
}
function devHealWall() {
  var maxHp = getWallSpec().maxHp;
  state.wallHp = maxHp;
  lastLowHpWarned = false;
  saveState();
  syncUI();
  render(true);
  setDevStatus('Wall healed to ' + formatNum(maxHp) + ' HP.');
}
function devKillWave() {
  state.enemies = [];
  state.spawnQueue = [];
  state.focusEnemyId = null;
  if (typeof enemyProjectiles !== 'undefined' && Array.isArray(enemyProjectiles)) {
    enemyProjectiles = [];
  }
  songbirds = [];
  if (state.waveInProgress) {
    completeWave();
    refreshDevWaveInput();
    setDevStatus('Wave cleared.');
  } else {
    saveState();
    syncUI();
    render(true);
    setDevStatus('Cleared active enemies.');
  }
  syncLoop();
}
if (el.devConsoleBtn) {
  el.devConsoleBtn.addEventListener('click', function () {
    var nextOpen = el.devConsole ? el.devConsole.hidden : false;
    setOptionsOpen(false);
    setDevConsoleOpen(nextOpen);
  });
}
if (el.devCloseBtn) {
  el.devCloseBtn.addEventListener('click', function () { setDevConsoleOpen(false); });
}
if (el.devConsole) {
  el.devConsole.querySelectorAll('[data-dev-gold]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      devAddGold(btn.getAttribute('data-dev-gold'));
    });
  });
  el.devConsole.querySelectorAll('[data-dev-wave]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      devSkipToWave(btn.getAttribute('data-dev-wave'));
    });
  });
}
if (el.devGoldAddBtn) {
  el.devGoldAddBtn.addEventListener('click', function () {
    devAddGold(el.devGoldInput ? el.devGoldInput.value : 0);
  });
}
if (el.devGoldInput) {
  el.devGoldInput.addEventListener('keydown', function (event) {
    if (event.key === 'Enter') {
      event.preventDefault();
      devAddGold(el.devGoldInput.value);
    }
  });
}
if (el.devWaveGoBtn) {
  el.devWaveGoBtn.addEventListener('click', function () {
    devSkipToWave(el.devWaveInput ? el.devWaveInput.value : 0);
  });
}
if (el.devWaveInput) {
  el.devWaveInput.addEventListener('keydown', function (event) {
    if (event.key === 'Enter') {
      event.preventDefault();
      devSkipToWave(el.devWaveInput.value);
    }
  });
}
if (el.devWaveNextBtn) {
  el.devWaveNextBtn.addEventListener('click', function () {
    devSkipToWave(state.wave + 1);
  });
}
function devAddPrestige() {
  var nextP = Math.min(CONFIG.prestige.maxPrestige, getPrestigeLevel() + 1);
  state.prestigeLevel = nextP;
  state.totalAbdications = Math.min(CONFIG.prestige.maxAbdications, (state.totalAbdications || 0) + 1);
  syncPrestigeBestWave();
  crownConfirmOpen = false;
  var cInfo = getPrestigeCrownInfo(nextP);
  sfxPrestigeFanfare();
  addShake(3.5);
  sayTrigger('prestige', { sticky: isSimPaused() });
  checkTrophies();
  saveState();
  syncUI();
  render(true);
  setDevStatus('Prestige set to P' + nextP + ' (' + cInfo.title + ').');
}
function devResetPrestige() {
  state.prestigeLevel = 0;
  crownConfirmOpen = false;
  combat.honkChoirBuffRemaining = 0;
  combat.honkChoirFlapTimer = 0;
  resetPrestigeFx();
  saveState();
  syncUI();
  render(true);
  setDevStatus('Prestige reset to P0.');
}
if (el.bestiaryBtn) {
  el.bestiaryBtn.addEventListener('click', function () {
    setBestiaryOpen(el.bestiaryBackdrop ? el.bestiaryBackdrop.hidden : false);
  });
}
if (el.bestiaryClose) {
  el.bestiaryClose.addEventListener('click', function () { setBestiaryOpen(false); });
}
if (el.bestiaryBackdrop) {
  el.bestiaryBackdrop.addEventListener('click', function (event) {
    if (event.target === el.bestiaryBackdrop) setBestiaryOpen(false);
  });
}

if (el.devEnemySelect) {
  var devOrder = CONFIG.bestiaryOrder || Object.keys(CONFIG.enemies);
  for (var dei = 0; dei < devOrder.length; dei++) {
    var dk = devOrder[dei];
    var ds = CONFIG.enemies[dk];
    if (!ds) continue;
    var opt = document.createElement('option');
    opt.value = dk;
    opt.textContent = (ds.boss ? '[BOSS] ' : '') + ds.name + ' (W' + (ds.unlockWave || 1) + ')';
    el.devEnemySelect.appendChild(opt);
  }
}
function devSpawnSelectedEnemy() {
  var key = el.devEnemySelect ? el.devEnemySelect.value : 'footman';
  var spec = CONFIG.enemies[key];
  if (!spec) return;
  state.userPaused = false;
  state.waveInProgress = true;
  spawnEnemy(key);
  if (spec.boss) {
    var bIntro = (CONFIG.bossIntros && CONFIG.bossIntros[key]) || CONFIG.bossIntros.boss;
    bossIntro.active = true;
    bossIntro.timer = bossIntro.duration;
    bossIntro.wave = state.wave;
    bossIntro.archId = 'boss';
    bossIntro.bossType = key;
    bossIntro.bossCount = 1;
    bossIntro.title = bIntro.title;
    bossIntro.sub = 'DEV SPAWN \u00b7 ' + spec.name.toUpperCase();
    bossIntro.slammed = false;
    sfxBossIntro();
  }
  saveState();
  syncUI();
  syncLoop();
  setDevStatus('Spawned ' + spec.name + '.');
}
if (el.devSpawnEnemyBtn) {
  el.devSpawnEnemyBtn.addEventListener('click', devSpawnSelectedEnemy);
}
if (el.devHealBtn) {
  el.devHealBtn.addEventListener('click', devHealWall);
}
if (el.devKillWaveBtn) {
  el.devKillWaveBtn.addEventListener('click', devKillWave);
}
if (el.devPrestigeAddBtn) {
  el.devPrestigeAddBtn.addEventListener('click', devAddPrestige);
}
if (el.devPrestigeResetBtn) {
  el.devPrestigeResetBtn.addEventListener('click', devResetPrestige);
}
if (el.devTrophyNextBtn) {
  el.devTrophyNextBtn.addEventListener('click', function () {
    for (var i = 0; i < CONFIG.trophies.length; i++) {
      var tr = CONFIG.trophies[i];
      if (!state.trophies || !state.trophies[tr.id]) {
        unlockTrophy(tr.id);
        render(true);
        setDevStatus('Unlocked Trophy: ' + tr.name + ' (' + getUnlockedTrophyCount() + '/' + CONFIG.trophies.length + ')');
        return;
      }
    }
    setDevStatus('All ' + CONFIG.trophies.length + ' trophies already unlocked!');
  });
}
if (el.devSkyPinataBtn) {
  el.devSkyPinataBtn.addEventListener('click', function () {
    var stdPool = ['planet', 'satellite', 'comet', 'ufo', 'rocket', 'goose', 'duck', 'bread', 'plunger'];
    var sType = stdPool[Math.floor(Math.random() * stdPool.length)];
    spawnSkyEvent(sType);
    render(true);
    setDevStatus('Spawned sky piñata: ' + sType);
  });
}
if (el.devSkyEggBtn) {
  el.devSkyEggBtn.addEventListener('click', function () {
    var rType = SKY_EVENT_RARE_TYPES[Math.floor(Math.random() * SKY_EVENT_RARE_TYPES.length)];
    spawnSkyEvent(rType);
    render(true);
    setDevStatus('Spawned rare sky egg: ' + rType);
  });
}
if (el.devCameoBtn) {
  el.devCameoBtn.addEventListener('click', function () {
    var cPool = ['coin-raccoon', 'baguette-snail', 'crown-duck'];
    var cPick = cPool[Math.floor(Math.random() * cPool.length)];
    cameos.length = 0;
    spawnCameo(cPick);
    render(true);
    setDevStatus('Spawned courtyard cameo: ' + cPick);
  });
}
if (el.devHonkBtn) {
  el.devHonkBtn.addEventListener('click', function () {
    triggerMaximumHonk(true);
    setDevStatus('Triggered MAXIMUM HONK!');
  });
}
if (el.devVictory100Btn) {
  el.devVictory100Btn.addEventListener('click', function () {
    openVictoryCelebration({ preview: true });
    setDevStatus('Previewing Wave 100 Victory celebration.');
  });
}

// TODO (DEV ONLY): Multi-Run Balance Telemetry UI & Exporters
var devTelClearArmed = false;
var devTelClearTimer = null;

function resetDevTelClearConfirm() {
  devTelClearArmed = false;
  if (devTelClearTimer) {
    window.clearTimeout(devTelClearTimer);
    devTelClearTimer = null;
  }
  if (el.devTelClearBtn) {
    el.devTelClearBtn.textContent = 'Clear History';
    el.devTelClearBtn.classList.remove('is-confirm');
  }
}

function formatDevTelDuration(sec) {
  var total = Math.max(0, Math.floor(Number(sec) || 0));
  var m = Math.floor(total / 60);
  var s = total % 60;
  return m + 'm' + (s < 10 ? '0' : '') + s + 's';
}

function refreshDevTelemetryUI() {
  if (typeof devTelemetry === 'undefined' || !devTelemetry) return;
  var recOn = devTelemetry.isEnabled();
  if (el.devTelToggleBtn) {
    el.devTelToggleBtn.textContent = recOn ? 'Rec: ON' : 'Rec: OFF';
    el.devTelToggleBtn.setAttribute('aria-pressed', recOn ? 'true' : 'false');
    el.devTelToggleBtn.classList.toggle('ptk-dev-btn-gold', recOn);
  }
  if (el.devTelPatchInput && document.activeElement !== el.devTelPatchInput) {
    el.devTelPatchInput.value = devTelemetry.getPatchTag();
  }
  if (el.devTelReadout) {
    var sum = devTelemetry.getLiveSummary();
    el.devTelReadout.textContent = 'Active: W' + sum.wave
      + ' \u00b7 ' + formatDevTelDuration(sum.durationSec)
      + ' \u00b7 King ' + Math.round(sum.kingSharePct) + '% / Towers ' + Math.round(sum.towerSharePct) + '%'
      + ' \u00b7 ' + formatGold(sum.goldPerMin) + '/min'
      + ' | Saved Runs: ' + sum.savedRuns;
  }
}

function csvCell(val) {
  var s = val === null || val === undefined ? '' : String(val);
  if (s.indexOf('"') !== -1 || s.indexOf(',') !== -1 || s.indexOf('\n') !== -1 || s.indexOf('\r') !== -1) {
    return '"' + s.replace(/"/g, '""') + '"';
  }
  return s;
}

function downloadBlobFile(filename, content, mimeType) {
  var blob = new Blob([content], { type: mimeType || 'text/plain;charset=utf-8' });
  var url = URL.createObjectURL(blob);
  var a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
}

function exportDevTelemetryJson() {
  if (typeof devTelemetry === 'undefined' || !devTelemetry) return;
  var payload = devTelemetry.getStoreData();
  downloadBlobFile('ptk-telemetry-runs.json', JSON.stringify(payload, null, 2), 'application/json;charset=utf-8');
  var totalCount = payload.runs.length + (payload.activeRun ? 1 : 0);
  setDevStatus('Exported ptk-telemetry-runs.json (' + totalCount + ' run' + (totalCount === 1 ? '' : 's') + ').');
}

function exportDevTelemetryWavesCsv() {
  if (typeof devTelemetry === 'undefined' || !devTelemetry) return;
  var runs = devTelemetry.getAllRunsForExport();
  var header = [
    'runId', 'patchTag', 'prestigeLevel', 'endReason',
    'wave', 'archetype', 'outcome', 'farmingMode', 'durationSec',
    'goldEarned', 'goldPerMin', 'goldBalanceEnd', 'wallHpPct',
    'kingRank', 'equippedWeapon', 'activeTowerCount',
    'waveKingDmg', 'waveTowerDmg', 'kingSharePct'
  ];
  var lines = [header.join(',')];
  var rowCount = 0;
  for (var i = 0; i < runs.length; i++) {
    var r = runs[i];
    var waves = Array.isArray(r.waves) ? r.waves : [];
    for (var j = 0; j < waves.length; j++) {
      var w = waves[j];
      lines.push([
        r.runId, r.patchTag, r.prestigeLevel, r.endReason,
        w.wave, w.archetype, w.outcome, w.farmingMode, w.durationSec,
        w.goldEarned, w.goldPerMin, w.goldBalanceEnd, w.wallHpPct,
        w.kingRank, w.equippedWeapon, w.activeTowerCount,
        w.waveKingDmg, w.waveTowerDmg, w.kingSharePct
      ].map(csvCell).join(','));
      rowCount++;
    }
  }
  downloadBlobFile('ptk-waves.csv', lines.join('\r\n'), 'text/csv;charset=utf-8');
  setDevStatus('Exported ptk-waves.csv (' + rowCount + ' wave row' + (rowCount === 1 ? '' : 's') + ').');
}

function exportDevTelemetryBuildsCsv() {
  if (typeof devTelemetry === 'undefined' || !devTelemetry) return;
  var runs = devTelemetry.getAllRunsForExport();
  var header = [
    'runId', 'patchTag', 'prestigeLevel', 'endReason', 'bestWave',
    'entityKind', 'slotOrWeapon', 'type', 'rank', 'augmented', 'talents',
    'goldInvested', 'totalDmg', 'kills', 'bossDmg', 'dmgPer1kGold',
    'kingSharePct', 'slowEnemySec', 'armorShredBonusDmg', 'buffUptimeSec',
    'wallBlockedDmg', 'sold'
  ];
  var lines = [header.join(',')];
  var rowCount = 0;
  for (var i = 0; i < runs.length; i++) {
    var r = runs[i];
    var wKeys = Object.keys(r.kingWeapons || {});
    for (var k = 0; k < wKeys.length; k++) {
      var kw = r.kingWeapons[wKeys[k]];
      if (!kw) continue;
      lines.push([
        r.runId, r.patchTag, r.prestigeLevel, r.endReason, r.bestWave,
        'king', kw.weaponId, 'king-weapon', kw.kingRank, Boolean(kw.augmented),
        Array.isArray(kw.kingTalents) ? kw.kingTalents.join('|') : '',
        kw.goldInvested, kw.totalDmg, kw.kills, kw.bossDmg, kw.dmgPer1kGold,
        r.kingSharePct, 0, 0, 0, 0, false
      ].map(csvCell).join(','));
      rowCount++;
    }
    var towers = Array.isArray(r.towers) ? r.towers : [];
    for (var t = 0; t < towers.length; t++) {
      var tw = towers[t];
      if (!tw) continue;
      lines.push([
        r.runId, r.patchTag, r.prestigeLevel, r.endReason, r.bestWave,
        'tower', tw.slotId + '#' + tw.instanceId, tw.type + (tw.branch ? '-' + tw.branch : ''),
        tw.rank, false, Array.isArray(tw.talents) ? tw.talents.join('|') : '',
        tw.goldInvested, tw.totalDmg, tw.kills, tw.bossDmg, tw.dmgPer1kGold,
        r.kingSharePct, tw.slowEnemySec, tw.armorShredBonusDmg, tw.buffUptimeSec,
        0, Boolean(tw.sold)
      ].map(csvCell).join(','));
      rowCount++;
    }
    if (r.wall) {
      var wGoldTotal = (r.wall.wallGoldInvested || 0) + (r.wall.wallRepairGold || 0);
      var wDpg = wGoldTotal > 0 ? Math.round(((r.wall.wallThornsDmg || 0) / wGoldTotal) * 100000) / 100 : 0;
      lines.push([
        r.runId, r.patchTag, r.prestigeLevel, r.endReason, r.bestWave,
        'wall', 'wall', 'wall-L' + (r.wall.wallLevel || 0), r.wall.wallRank || 1, false, '',
        wGoldTotal, r.wall.wallThornsDmg || 0, 0, 0, wDpg,
        r.kingSharePct, 0, 0, 0, r.wall.wallBlockedDmg || 0, false
      ].map(csvCell).join(','));
      rowCount++;
    }
  }
  downloadBlobFile('ptk-builds.csv', lines.join('\r\n'), 'text/csv;charset=utf-8');
  setDevStatus('Exported ptk-builds.csv (' + rowCount + ' build row' + (rowCount === 1 ? '' : 's') + ').');
}

if (el.devTelToggleBtn) {
  el.devTelToggleBtn.addEventListener('click', function () {
    if (typeof devTelemetry === 'undefined' || !devTelemetry) return;
    devTelemetry.setEnabled(!devTelemetry.isEnabled());
    refreshDevTelemetryUI();
    setDevStatus('Telemetry recording ' + (devTelemetry.isEnabled() ? 'ON.' : 'OFF.'));
  });
}
if (el.devTelPatchInput) {
  el.devTelPatchInput.addEventListener('change', function () {
    if (typeof devTelemetry === 'undefined' || !devTelemetry) return;
    devTelemetry.setPatchTag(el.devTelPatchInput.value);
    refreshDevTelemetryUI();
    setDevStatus('Patch tag set to "' + devTelemetry.getPatchTag() + '".');
  });
  el.devTelPatchInput.addEventListener('keydown', function (event) {
    if (event.key === 'Enter') {
      event.preventDefault();
      if (typeof devTelemetry !== 'undefined' && devTelemetry) {
        devTelemetry.setPatchTag(el.devTelPatchInput.value);
        refreshDevTelemetryUI();
        setDevStatus('Patch tag set to "' + devTelemetry.getPatchTag() + '".');
      }
      el.devTelPatchInput.blur();
    }
  });
}
if (el.devTelSaveBtn) {
  el.devTelSaveBtn.addEventListener('click', function () {
    if (typeof devTelemetry === 'undefined' || !devTelemetry) return;
    var res = devTelemetry.saveRunManual();
    refreshDevTelemetryUI();
    if (res && res.archived) {
      setDevStatus('Saved run ' + res.run.runId + ' (' + devTelemetry.getSavedRunsCount() + ' archived).');
    } else {
      setDevStatus('Skipped saving empty run (0 waves & 0 dmg).');
    }
  });
}
if (el.devTelJsonBtn) {
  el.devTelJsonBtn.addEventListener('click', exportDevTelemetryJson);
}
if (el.devTelWavesCsvBtn) {
  el.devTelWavesCsvBtn.addEventListener('click', exportDevTelemetryWavesCsv);
}
if (el.devTelBuildsCsvBtn) {
  el.devTelBuildsCsvBtn.addEventListener('click', exportDevTelemetryBuildsCsv);
}
if (el.devTelClearBtn) {
  el.devTelClearBtn.addEventListener('click', function () {
    if (typeof devTelemetry === 'undefined' || !devTelemetry) return;
    if (!devTelClearArmed) {
      devTelClearArmed = true;
      el.devTelClearBtn.textContent = 'Confirm Clear?';
      el.devTelClearBtn.classList.add('is-confirm');
      devTelClearTimer = window.setTimeout(resetDevTelClearConfirm, 4000);
      return;
    }
    devTelemetry.clearHistory();
    resetDevTelClearConfirm();
    refreshDevTelemetryUI();
    setDevStatus('Cleared archived telemetry history.');
  });
}

// TODO (DEV ONLY): Fast-Forward Headless A/B Benchmark Runner (zero save contamination)
var devBenchmark = (function () {
  var BENCH_SEED = 1337;
  var SIM_DT = 0.05;
  var MAX_SCENARIO_SIM_SEC = 180;
  var CHUNK_BUDGET_MS = 16;

  var running = false;
  var cancelRequested = false;
  var chunkTimer = null;
  var lastReport = null;

  function round1(n) { return Math.round((Number(n) || 0) * 10) / 10; }
  function round2(n) { return Math.round((Number(n) || 0) * 100) / 100; }

  function createMulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function computeMedian(nums) {
    if (!nums || !nums.length) return 0;
    var sorted = nums.slice().sort(function (a, b) { return a - b; });
    var mid = Math.floor(sorted.length / 2);
    return sorted.length % 2 === 1 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  }

  function stdRankForWave(wave) {
    return Math.max(1, Math.round(wave * 1.2));
  }

  function stdWallRankForWave(wave) {
    return Math.max(1, Math.round(wave * 0.9));
  }

  function makeBenchTower(type, rank, talentsMap, branchChoice) {
    var r = Math.max(1, Math.floor(rank || 1));
    var lvl = getRankVisualLevel(r);
    var spec = CONFIG.towerTypes[type];
    var branch = null;
    if (lvl >= 3 && spec && spec.branches) {
      branch = (branchChoice === 'b' && spec.branches.b) ? 'b' : 'a';
    }
    return {
      type: type,
      level: lvl,
      rank: r,
      branch: branch,
      targetMode: 'first',
      autoBuy: false,
      investedGold: 0,
      talents: talentsMap ? Object.assign({}, talentsMap) : {},
      cooldown: 0.05,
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

  function getSelectedWave() {
    if (!el.devBenchWave) return 25;
    if (el.devBenchWave.value === 'custom') {
      var raw = el.devBenchWaveCustom ? parseInt(el.devBenchWaveCustom.value, 10) : 25;
      return Math.max(1, Math.min(500, Number.isFinite(raw) ? raw : 25));
    }
    return Math.max(1, parseInt(el.devBenchWave.value, 10) || 25);
  }

  function getSelectedConfig() {
    var suite = el.devBenchSuite ? el.devBenchSuite.value : 'weapons';
    var target = el.devBenchTarget ? el.devBenchTarget.value : '';
    var wave = getSelectedWave();
    var prestigeLevel = el.devBenchPrestige ? (parseInt(el.devBenchPrestige.value, 10) || 0) : 0;
    var synergy = Boolean(el.devBenchSynergy && el.devBenchSynergy.checked);
    return {
      suite: suite,
      target: target,
      wave: wave,
      prestigeLevel: prestigeLevel,
      synergy: synergy,
      seed: BENCH_SEED
    };
  }

  function populateTargets() {
    if (!el.devBenchSuite || !el.devBenchTarget) return;
    var suite = el.devBenchSuite.value;
    while (el.devBenchTarget.firstChild) {
      el.devBenchTarget.removeChild(el.devBenchTarget.firstChild);
    }
    function addOpt(val, label) {
      var opt = document.createElement('option');
      opt.value = val;
      opt.textContent = label;
      el.devBenchTarget.appendChild(opt);
    }
    if (suite === 'weapons') {
      addOpt('base', 'Base Only (11)');
      addOpt('both', 'Base vs. Aug (22)');
      addOpt('aug', 'Augmented Only (11)');
      if (el.devBenchSynergyLabel) el.devBenchSynergyLabel.textContent = '+Support Board';
    } else if (suite === 'talents') {
      addOpt('all-towers', 'All 6 Towers');
      for (var ti = 0; ti < TOWER_TYPE_ORDER.length; ti++) {
        var tid = TOWER_TYPE_ORDER[ti];
        var tSpec = CONFIG.towerTypes[tid];
        if (tSpec) addOpt('tower:' + tid, tSpec.name);
      }
      addOpt('all-weapons', 'All 11 Weapons');
      for (var wi = 0; wi < CONFIG.kingArsenal.length; wi++) {
        var wSpec = CONFIG.kingArsenal[wi];
        addOpt('weapon:' + wSpec.id, wSpec.name);
      }
      if (el.devBenchSynergyLabel) el.devBenchSynergyLabel.textContent = 'Synergy Partner';
    } else {
      addOpt('1000', '1,000g Budget');
      addOpt('25000', '25,000g Budget');
      addOpt('500000', '500,000g Budget');
      if (el.devBenchSynergyLabel) el.devBenchSynergyLabel.textContent = 'Team Value (+DPS)';
    }
  }

  function buildScenarios(cfg) {
    var scenarios = [];
    var stdRank = stdRankForWave(cfg.wave);
    var partnerRank = Math.max(1, Math.round(stdRank * 0.5));
    var gauntletWaves = ['horde', 'siege', 'boss'];

    if (cfg.suite === 'weapons') {
      var modes = cfg.target === 'both' ? [false, true] : (cfg.target === 'aug' ? [true] : [false]);
      for (var mi = 0; mi < modes.length; mi++) {
        var isAug = modes[mi];
        for (var wi = 0; wi < CONFIG.kingArsenal.length; wi++) {
          var wSpec = CONFIG.kingArsenal[wi];
          if ((wSpec.requiresPrestige || 0) > cfg.prestigeLevel) continue;
          scenarios.push({
            suite: 'weapons',
            group: isAug ? 'Aug' : 'Base',
            label: wSpec.name + (isAug ? ' (Aug)' : ''),
            weaponId: wSpec.id,
            name: wSpec.name + (isAug ? ' [Aug]' : ''),
            augmented: isAug,
            kingRank: stdRank,
            kingDisabled: false,
            waves: gauntletWaves.slice(),
            setup: (function (wid, aug, kRank, useSupport, pRank) {
              return function () {
                state.kingWeapons = {};
                state.kingWeapons[wid] = aug ? 2 : 1;
                state.equippedKingWeapon = wid;
                state.kingRank = kRank;
                state.kingTalents = {};
                if (useSupport) {
                  state.towerSlots[0] = makeBenchTower('frost', pRank, null, 'b');
                  state.towerSlots[1] = makeBenchTower('tar', pRank, null, 'a');
                }
              };
            })(wSpec.id, isAug, stdRank, cfg.synergy, partnerRank)
          });
        }
      }
      return scenarios;
    }

    if (cfg.suite === 'talents') {
      var target = cfg.target || 'all-towers';
      var towerTrees = [];
      var weaponTrees = [];
      if (target === 'all-towers') {
        towerTrees = TOWER_TYPE_ORDER.slice();
      } else if (target.indexOf('tower:') === 0) {
        towerTrees = [target.slice(6)];
      } else if (target === 'all-weapons') {
        weaponTrees = CONFIG.kingArsenal
          .filter(function (w) { return (w.requiresPrestige || 0) <= cfg.prestigeLevel; })
          .map(function (w) { return w.id; });
      } else if (target.indexOf('weapon:') === 0) {
        weaponTrees = [target.slice(7)];
      }

      for (var tti = 0; tti < towerTrees.length; tti++) {
        var tType = towerTrees[tti];
        var tInfo = CONFIG.towerTypes[tType];
        if (!tInfo) continue;
        var tNodes = CONFIG.talents.filter(function (t) { return t.tree === tType; }).sort(function (a, b) {
          return (a.tier - b.tier) || a.id.localeCompare(b.id);
        });
        var tPartnerTypes = ['frost', 'alchemist', 'tar', 'archer'].filter(function (p) { return p !== tType; }).slice(0, 3);
        var makeTowerSetup = function (typeId, nodeId, useSyn) {
          return function () {
            var tMap = {};
            if (nodeId) tMap[nodeId] = 1;
            state.towerSlots[0] = makeBenchTower(typeId, stdRank, tMap, 'a');
            state.kingRank = useSyn ? Math.max(1, Math.round(stdRank * 0.45)) : 1;
            if (useSyn) {
              for (var pi = 0; pi < tPartnerTypes.length; pi++) {
                state.towerSlots[pi + 1] = makeBenchTower(tPartnerTypes[pi], Math.max(1, Math.round(stdRank * 0.45)), null, 'a');
              }
            }
          };
        };
        scenarios.push({
          suite: 'talents',
          treeId: tType,
          treeShort: tInfo.shortName || tType,
          tier: 0,
          group: (tInfo.shortName || tType) + ' Base',
          talentId: 'baseline',
          talentName: 'Baseline (0)',
          name: 'Baseline (0)',
          cost: 0,
          label: (tInfo.shortName || tType) + ' · Baseline',
          kingDisabled: !cfg.synergy,
          waves: gauntletWaves.slice(),
          setup: makeTowerSetup(tType, null, cfg.synergy)
        });
        for (var ni = 0; ni < tNodes.length; ni++) {
          var tn = tNodes[ni];
          scenarios.push({
            suite: 'talents',
            treeId: tType,
            treeShort: tInfo.shortName || tType,
            tier: tn.tier || 1,
            group: (tInfo.shortName || tType) + ' T' + (tn.tier || 1),
            talentId: tn.id,
            talentName: tn.name,
            name: tn.name,
            cost: tn.cost || 0,
            label: (tInfo.shortName || tType) + ' · ' + tn.name,
            kingDisabled: !cfg.synergy,
            waves: gauntletWaves.slice(),
            setup: makeTowerSetup(tType, tn.id, cfg.synergy)
          });
        }
      }

      for (var wti = 0; wti < weaponTrees.length; wti++) {
        var wid = weaponTrees[wti];
        var wInfo = KING_WEAPON_BY_ID[wid];
        if (!wInfo) continue;
        var wNodes = (CONFIG.kingWeaponTalents[wid] || []).slice().sort(function (a, b) {
          return (a.tier - b.tier) || a.id.localeCompare(b.id);
        });
        var makeWeaponSetup = function (wId, nodeId, useSyn, minP) {
          return function () {
            if (minP > (state.prestigeLevel || 0)) state.prestigeLevel = minP;
            state.kingWeapons = {};
            state.kingWeapons[wId] = 1;
            state.equippedKingWeapon = wId;
            state.kingRank = stdRank;
            state.kingTalents = {};
            if (nodeId) state.kingTalents[nodeId] = 1;
            if (useSyn) {
              var wPartners = ['frost', 'alchemist', 'tar', 'mortar'];
              for (var pi = 0; pi < wPartners.length; pi++) {
                state.towerSlots[pi] = makeBenchTower(wPartners[pi], Math.max(1, Math.round(stdRank * 0.45)), null, 'a');
              }
            }
          };
        };
        var shortW = wInfo.name.split(' ')[0];
        var wMinP = wInfo.requiresPrestige || 0;
        scenarios.push({
          suite: 'talents',
          treeId: wid,
          treeShort: shortW,
          tier: 0,
          group: shortW + ' Base',
          talentId: 'baseline',
          talentName: 'Baseline (0)',
          name: 'Baseline (0)',
          cost: 0,
          label: wInfo.name + ' · Baseline',
          kingDisabled: false,
          waves: gauntletWaves.slice(),
          setup: makeWeaponSetup(wid, null, cfg.synergy, wMinP)
        });
        for (var wni = 0; wni < wNodes.length; wni++) {
          var wn = wNodes[wni];
          scenarios.push({
            suite: 'talents',
            treeId: wid,
            treeShort: shortW,
            tier: wn.tier || 1,
            group: shortW + ' T' + (wn.tier || 1),
            talentId: wn.id,
            talentName: wn.name,
            name: wn.name,
            cost: wn.cost || 0,
            label: wInfo.name + ' · ' + wn.name,
            kingDisabled: false,
            waves: gauntletWaves.slice(),
            setup: makeWeaponSetup(wid, wn.id, cfg.synergy, wMinP)
          });
        }
      }
      return scenarios;
    }

    // Suite C — Tower Role Matrix (All 6 Towers at Equal Gold across Swarm, Armored, Boss)
    var budget = Math.max(100, parseInt(cfg.target, 10) || 25000);
    var archetypes = [
      { id: 'horde', label: 'Swarm' },
      { id: 'march', label: 'Armored' },
      { id: 'boss', label: 'Boss' }
    ];
    for (var ai = 0; ai < archetypes.length; ai++) {
      var arch = archetypes[ai];
      for (var ti2 = 0; ti2 < TOWER_TYPE_ORDER.length; ti2++) {
        var tId = TOWER_TYPE_ORDER[ti2];
        var tSp = CONFIG.towerTypes[tId];
        if (!tSp) continue;
        scenarios.push({
          suite: 'towers',
          group: arch.label,
          archetype: arch.id,
          towerType: tId,
          budget: budget,
          name: tSp.shortName || tSp.name,
          label: arch.label + ' · ' + (tSp.shortName || tSp.name),
          kingDisabled: !cfg.synergy,
          waves: [arch.id],
          setup: (function (typeKey, goldBudget, teamVal, sRank) {
            return function () {
              var buildCost = getTowerBuildCost(typeKey);
              var rem = Math.max(0, goldBudget - buildCost);
              var extraRanks = goldBudget >= buildCost
                ? getMaxAffordableRanks(rem, getTowerRankFirstCost(typeKey, 1), CONFIG.ranking.costGrowth)
                : 0;
              var boughtRank = 1 + extraRanks;
              state.towerSlots[0] = makeBenchTower(typeKey, boughtRank, null, 'a');
              if (teamVal) {
                var dpsRank = Math.max(1, Math.round(sRank * 0.7));
                state.towerSlots[1] = makeBenchTower('archer', dpsRank, null, 'a');
                state.kingRank = dpsRank;
                state.kingWeapons = { 'butter-knife': 1 };
                state.equippedKingWeapon = 'butter-knife';
              }
              return { boughtRank: boughtRank };
            };
          })(tId, budget, cfg.synergy, stdRank)
        });
      }
    }
    return scenarios;
  }

  function postProcessResults(cfg, rows) {
    if (cfg.suite === 'weapons') {
      var byGroup = {};
      for (var i = 0; i < rows.length; i++) {
        var g = rows[i].group;
        if (!byGroup[g]) byGroup[g] = [];
        byGroup[g].push(rows[i].dps);
      }
      for (var j = 0; j < rows.length; j++) {
        var r = rows[j];
        var med = computeMedian(byGroup[r.group]);
        r.vsMedianPct = med > 0 ? round1((r.dps / med) * 100) : 100;
        r.relDisplay = r.vsMedianPct + '%';
        r.tag = r.vsMedianPct < 75 ? 'LOW' : (r.vsMedianPct > 135 ? 'HIGH' : 'OK');
      }
      return rows;
    }

    if (cfg.suite === 'talents') {
      var baseByTree = {};
      var dpsByTreeTier = {};
      for (var i2 = 0; i2 < rows.length; i2++) {
        var r2 = rows[i2];
        if (r2.tier === 0) {
          baseByTree[r2.treeId] = r2;
        } else {
          var key = r2.treeId + ':' + r2.tier;
          if (!dpsByTreeTier[key]) dpsByTreeTier[key] = [];
          dpsByTreeTier[key].push(r2.dps);
        }
      }
      for (var j2 = 0; j2 < rows.length; j2++) {
        var row = rows[j2];
        var base = baseByTree[row.treeId];
        if (row.tier === 0 || !base) {
          row.dmgLiftPct = 0;
          row.clearTimeDeltaSec = 0;
          row.vsTierMedianPct = 100;
          row.relDisplay = 'BASE';
          row.tag = 'OK';
        } else {
          row.dmgLiftPct = base.dps > 0 ? round1(((row.dps - base.dps) / base.dps) * 100) : 0;
          row.clearTimeDeltaSec = round2(row.simDurationSec - base.simDurationSec);
          var tMed = computeMedian(dpsByTreeTier[row.treeId + ':' + row.tier]);
          row.vsTierMedianPct = tMed > 0 ? round1((row.dps / tMed) * 100) : 100;
          row.relDisplay = (row.dmgLiftPct >= 0 ? '+' : '') + row.dmgLiftPct + '%';
          row.tag = row.vsTierMedianPct < 75 ? 'LOW' : (row.vsTierMedianPct > 135 ? 'HIGH' : 'OK');
        }
      }
      return rows;
    }

    // Suite C — Tower Role Matrix
    var byArch = {};
    var timeByArch = {};
    for (var i3 = 0; i3 < rows.length; i3++) {
      var r3 = rows[i3];
      if (!byArch[r3.group]) { byArch[r3.group] = []; timeByArch[r3.group] = []; }
      byArch[r3.group].push(r3.dps);
      timeByArch[r3.group].push(r3.simDurationSec);
    }
    for (var j3 = 0; j3 < rows.length; j3++) {
      var row3 = rows[j3];
      var medDps = computeMedian(byArch[row3.group]);
      var medTime = computeMedian(timeByArch[row3.group]);
      row3.vsMedianPct = medDps > 0 ? round1((row3.dps / medDps) * 100) : 100;
      row3.relDisplay = row3.vsMedianPct + '%';
      var isSupport = row3.towerType === 'tar' || row3.towerType === 'frost' || row3.towerType === 'alchemist';
      if (isSupport && cfg.synergy && medTime > 0) {
        var speedRatio = (medTime / Math.max(0.1, row3.simDurationSec)) * 100;
        row3.tag = speedRatio < 75 ? 'LOW' : (speedRatio > 135 ? 'HIGH' : 'OK');
      } else {
        row3.tag = row3.vsMedianPct < 75 ? 'LOW' : (row3.vsMedianPct > 135 ? 'HIGH' : 'OK');
      }
    }
    return rows;
  }

  function renderResultsTable(report) {
    if (!el.devBenchTableBody || !el.devBenchResultsWrap) return;
    while (el.devBenchTableBody.firstChild) {
      el.devBenchTableBody.removeChild(el.devBenchTableBody.firstChild);
    }
    var rows = report && report.results ? report.results : [];
    el.devBenchResultsWrap.hidden = rows.length === 0;
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i];
      var tr = document.createElement('tr');
      var cells = [
        r.group || '-',
        r.name || '-',
        r.outcome === 'clear' ? 'CLR' : (r.outcome === 'breach' ? 'BRC' : 'TMO'),
        formatNum(Math.round(r.dps || 0)),
        r.relDisplay || '-',
        Math.round(r.wallHpPct || 0) + '%'
      ];
      for (var c = 0; c < cells.length; c++) {
        var td = document.createElement('td');
        td.textContent = cells[c];
        tr.appendChild(td);
      }
      var tagTd = document.createElement('td');
      var tagSpan = document.createElement('span');
      var tagVal = r.tag || 'OK';
      tagSpan.className = 'ptk-dev-bench-tag ' + (tagVal === 'LOW' ? 'is-low' : (tagVal === 'HIGH' ? 'is-high' : 'is-ok'));
      tagSpan.textContent = tagVal;
      tagTd.appendChild(tagSpan);
      tr.appendChild(tagTd);
      el.devBenchTableBody.appendChild(tr);
    }
  }

  function setButtonsState(isRunning, hasReport) {
    if (el.devBenchRunBtn) el.devBenchRunBtn.disabled = isRunning;
    if (el.devBenchCancelBtn) el.devBenchCancelBtn.disabled = !isRunning;
    if (el.devBenchSuite) el.devBenchSuite.disabled = isRunning;
    if (el.devBenchTarget) el.devBenchTarget.disabled = isRunning;
    if (el.devBenchWave) el.devBenchWave.disabled = isRunning;
    if (el.devBenchWaveCustom) el.devBenchWaveCustom.disabled = isRunning;
    if (el.devBenchPrestige) el.devBenchPrestige.disabled = isRunning;
    if (el.devBenchSynergy) el.devBenchSynergy.disabled = isRunning;
    var canExport = !isRunning && Boolean(hasReport && hasReport.results && hasReport.results.length > 0);
    if (el.devBenchCsvBtn) el.devBenchCsvBtn.disabled = !canExport;
    if (el.devBenchJsonBtn) el.devBenchJsonBtn.disabled = !canExport;
    if (el.devBenchMdBtn) el.devBenchMdBtn.disabled = !canExport;
  }

  function setProgress(msg) {
    if (el.devBenchProgress) el.devBenchProgress.textContent = msg;
  }

  function runSuite() {
    if (running) return;
    var cfg = getSelectedConfig();
    var scenarios = buildScenarios(cfg);
    if (!scenarios.length) {
      setProgress('No scenarios selected.');
      return;
    }

    running = true;
    cancelRequested = false;
    setButtonsState(true, false);
    if (el.devBenchResultsWrap) el.devBenchResultsWrap.hidden = true;

    // 1. Stop live loop and capture complete snapshot
    stopLoop();
    var origRandom = Math.random;
    var snap = {
      stateJson: JSON.stringify(state),
      combatJson: JSON.stringify(combat),
      anim: Object.assign({}, anim),
      bossIntro: Object.assign({}, bossIntro),
      particles: particles.slice(),
      floatTexts: floatTexts.slice(),
      enemyProjectiles: enemyProjectiles.slice(),
      songbirds: songbirds.slice(),
      cameos: cameos.slice(),
      skyEvents: skyEvents.slice(),
      defeatModalOpen: defeatModalOpen,
      lastLowHpWarned: lastLowHpWarned,
      wallHitLineCooldown: wallHitLineCooldown,
      autoBuyTimer: autoBuyTimer,
      autoBuyCursor: autoBuyCursor
    };

    var restored = false;
    function restoreAll() {
      if (restored) return;
      restored = true;
      if (chunkTimer !== null) {
        window.clearTimeout(chunkTimer);
        chunkTimer = null;
      }
      Math.random = origRandom;
      devBenchmarkActive = false;
      devBenchmarkKingDisabled = false;
      state = JSON.parse(snap.stateJson);
      combat = JSON.parse(snap.combatJson);
      Object.assign(anim, snap.anim);
      Object.assign(bossIntro, snap.bossIntro);
      particles = snap.particles;
      floatTexts = snap.floatTexts;
      enemyProjectiles = snap.enemyProjectiles;
      songbirds = snap.songbirds;
      cameos = snap.cameos;
      skyEvents = snap.skyEvents;
      defeatModalOpen = snap.defeatModalOpen;
      lastLowHpWarned = snap.lastLowHpWarned;
      wallHitLineCooldown = snap.wallHitLineCooldown;
      autoBuyTimer = snap.autoBuyTimer;
      autoBuyCursor = snap.autoBuyCursor;
      resetPrestigeFx();
      running = false;
      syncUI();
      render(true);
      syncLoop();
    }

    devBenchmarkActive = true;
    var startWallMs = performance.now();
    var results = [];
    var sIdx = 0;
    var waveIdx = 0;
    var scenarioSimSec = 0;
    var scenarioWavesCleared = 0;
    var scenarioRng = null;
    var scenarioExtra = null;
    var scenarioInitialized = false;

    function launchWave(archId) {
      state.wave = cfg.wave;
      state.waveArchetype = archId;
      state.spawnQueue = buildWaveQueue(cfg.wave, archId);
      state.waveEnemyGold = computeWaveEnemyGold(state.spawnQueue, cfg.wave);
      state.spawnTimer = state.spawnQueue.length > 0 ? state.spawnQueue[0].delay : 0.1;
      state.waveInProgress = true;
      devBenchCollector.lastWaveOutcome = null;
    }

    function initScenario(sc) {
      scenarioRng = createMulberry32(cfg.seed);
      Math.random = scenarioRng;
      state = createDefaultState({ prestigeLevel: cfg.prestigeLevel });
      state.userPaused = false;
      state.autoNextWave = false;
      state.autoBuyEnabled = false;
      state.farmingMode = false;
      state.gameOver = false;
      state.speed = 1;
      state.wave = cfg.wave;
      state.bestWave = Math.max(cfg.wave, 1);
      var wallR = stdWallRankForWave(cfg.wave);
      state.wallRank = wallR;
      state.wallLevel = getWallVisualLevel(wallR);
      state.wallHp = getWallSpec().maxHp;

      combat = createCombatCounters();
      resetPrestigeFx();
      particles = [];
      floatTexts = [];
      enemyProjectiles = [];
      songbirds = [];
      lastLowHpWarned = false;
      wallHitLineCooldown = 0;
      defeatModalOpen = false;
      bossIntro.active = false;
      devBenchCollector.reset();
      devBenchmarkKingDisabled = Boolean(sc.kingDisabled);

      scenarioExtra = sc.setup ? sc.setup() : null;
      // Refresh wall HP in case tower talent (Spiteful Brambles) raised Wall Max HP
      state.wallHp = getWallSpec().maxHp;

      waveIdx = 0;
      scenarioSimSec = 0;
      scenarioWavesCleared = 0;
      launchWave(sc.waves[0]);
      scenarioInitialized = true;
    }

    function recordScenario(sc, outcome) {
      var maxWallHp = Math.max(1, getWallSpec().maxHp);
      var wallHpPct = round1((Math.max(0, state.wallHp || 0) / maxWallHp) * 100);
      var dur = Math.max(SIM_DT, round2(scenarioSimSec));
      var totalDmg = Math.round(devBenchCollector.totalDmg);
      var dps = round2(totalDmg / dur);
      var util = {
        slowEnemySec: round2(devBenchCollector.slowEnemySec),
        armorShredBonusDmg: Math.round(devBenchCollector.armorShredBonusDmg),
        buffUptimeSec: round2(devBenchCollector.buffUptimeSec),
        wallBlockedDmg: Math.round(devBenchCollector.wallBlockedDmg)
      };
      var row = {
        suite: sc.suite,
        group: sc.group,
        name: sc.name,
        outcome: outcome,
        wavesCleared: scenarioWavesCleared,
        simDurationSec: dur,
        totalDmg: totalDmg,
        dps: dps,
        bossDmg: Math.round(devBenchCollector.bossDmg),
        kills: devBenchCollector.kills,
        wallHpPct: wallHpPct,
        goldEarned: Math.round(devBenchCollector.goldEarned),
        utilityMetrics: util
      };
      if (sc.suite === 'weapons') {
        row.weaponId = sc.weaponId;
        row.augmented = Boolean(sc.augmented);
        row.kingRank = sc.kingRank;
      } else if (sc.suite === 'talents') {
        row.treeId = sc.treeId;
        row.tier = sc.tier;
        row.talentId = sc.talentId;
        row.talentName = sc.talentName;
        row.cost = sc.cost;
      } else {
        row.archetype = sc.archetype;
        row.towerType = sc.towerType;
        row.budget = sc.budget;
        row.rank = (scenarioExtra && scenarioExtra.boughtRank) || 1;
        row.name = sc.name + ' R' + row.rank;
      }
      results.push(row);
    }

    function stepChunk() {
      chunkTimer = null;
      if (cancelRequested) {
        restoreAll();
        setButtonsState(false, lastReport);
        setProgress('Canceled (live state restored).');
        setDevStatus('Benchmark canceled; live save restored cleanly.');
        return;
      }

      var chunkStart = performance.now();
      try {
        while (sIdx < scenarios.length) {
          var sc = scenarios[sIdx];
          if (!scenarioInitialized) {
            initScenario(sc);
          } else {
            Math.random = scenarioRng;
          }

          var outcome = null;
          while (true) {
            stepSim(SIM_DT);
            scenarioSimSec += SIM_DT;

            if (devBenchCollector.lastWaveOutcome === 'breach' || state.wallHp <= 0) {
              outcome = 'breach';
              break;
            }
            if (devBenchCollector.lastWaveOutcome === 'clear' || !state.waveInProgress) {
              scenarioWavesCleared += 1;
              waveIdx += 1;
              if (waveIdx >= sc.waves.length) {
                outcome = 'clear';
                break;
              }
              launchWave(sc.waves[waveIdx]);
            }
            if (scenarioSimSec >= MAX_SCENARIO_SIM_SEC) {
              outcome = 'timeout';
              break;
            }
            if (performance.now() - chunkStart >= CHUNK_BUDGET_MS) {
              break;
            }
          }

          if (outcome !== null) {
            recordScenario(sc, outcome);
            sIdx += 1;
            scenarioInitialized = false;
          }

          if (performance.now() - chunkStart >= CHUNK_BUDGET_MS) {
            break;
          }
        }
      } catch (err) {
        console.error('[devBenchmark] Error during benchmark:', err);
        restoreAll();
        setButtonsState(false, lastReport);
        setProgress('Error: ' + (err && err.message ? err.message : 'unknown') + ' (restored).');
        setDevStatus('Benchmark aborted on error; live state restored.');
        return;
      } finally {
        // Always restore native Math.random between chunks
        Math.random = origRandom;
      }

      var elapsedSec = round1((performance.now() - startWallMs) / 1000);
      if (sIdx < scenarios.length) {
        setProgress('Running ' + (sIdx + 1) + '/' + scenarios.length + ': ' + scenarios[sIdx].label + ' (' + elapsedSec.toFixed(1) + 's)');
        chunkTimer = window.setTimeout(stepChunk, 0);
      } else {
        postProcessResults(cfg, results);
        lastReport = {
          schemaVersion: 1,
          generatedAt: new Date().toISOString(),
          elapsedWallSec: elapsedSec,
          config: cfg,
          results: results
        };
        restoreAll();
        renderResultsTable(lastReport);
        setButtonsState(false, lastReport);
        setProgress('Done: ' + results.length + ' scenarios in ' + elapsedSec.toFixed(1) + 's');
        setDevStatus('Benchmark complete (' + results.length + ' scenarios in ' + elapsedSec.toFixed(1) + 's).');
      }
    }

    setProgress('Running 1/' + scenarios.length + ': ' + scenarios[0].label + ' (0.0s)');
    chunkTimer = window.setTimeout(stepChunk, 0);
  }

  function cancel() {
    if (!running) return;
    cancelRequested = true;
  }

  function exportCsv() {
    if (!lastReport || !lastReport.results || !lastReport.results.length) return;
    var cfg = lastReport.config;
    var header = [
      'suite', 'group', 'name', 'id', 'tier', 'augmented', 'rankOrBudget', 'cost',
      'outcome', 'wavesCleared', 'simDurationSec', 'totalDmg', 'dps', 'bossDmg', 'kills',
      'wallHpPct', 'goldEarned', 'dmgLiftPct', 'clearTimeDeltaSec', 'vsMedianPct', 'tag',
      'slowEnemySec', 'armorShredBonusDmg', 'buffUptimeSec', 'wallBlockedDmg'
    ];
    var lines = [header.join(',')];
    for (var i = 0; i < lastReport.results.length; i++) {
      var r = lastReport.results[i];
      var u = r.utilityMetrics || {};
      var idCol = r.weaponId || r.talentId || r.towerType || '';
      var rbCol = r.kingRank || (r.budget ? (r.budget + 'g/R' + (r.rank || 1)) : '');
      var relCol = typeof r.vsTierMedianPct === 'number' ? r.vsTierMedianPct : (typeof r.vsMedianPct === 'number' ? r.vsMedianPct : '');
      lines.push([
        r.suite, r.group, r.name, idCol, r.tier != null ? r.tier : '', Boolean(r.augmented), rbCol, r.cost != null ? r.cost : '',
        r.outcome, r.wavesCleared, r.simDurationSec, r.totalDmg, r.dps, r.bossDmg, r.kills,
        r.wallHpPct, r.goldEarned, r.dmgLiftPct != null ? r.dmgLiftPct : '', r.clearTimeDeltaSec != null ? r.clearTimeDeltaSec : '', relCol, r.tag || 'OK',
        u.slowEnemySec || 0, u.armorShredBonusDmg || 0, u.buffUptimeSec || 0, u.wallBlockedDmg || 0
      ].map(csvCell).join(','));
    }
    var fname = 'ptk-bench-' + cfg.suite + '-w' + cfg.wave + '.csv';
    downloadBlobFile(fname, lines.join('\r\n'), 'text/csv;charset=utf-8');
    setDevStatus('Exported ' + fname + ' (' + lastReport.results.length + ' rows).');
  }

  function exportJson() {
    if (!lastReport || !lastReport.results || !lastReport.results.length) return;
    var cfg = lastReport.config;
    var fname = 'ptk-bench-' + cfg.suite + '-w' + cfg.wave + '.json';
    downloadBlobFile(fname, JSON.stringify(lastReport, null, 2), 'application/json;charset=utf-8');
    setDevStatus('Exported ' + fname + '.');
  }

  function copyMarkdown() {
    if (!lastReport || !lastReport.results || !lastReport.results.length) return;
    var cfg = lastReport.config;
    var sorted = lastReport.results.slice().sort(function (a, b) {
      var gCmp = String(a.group || '').localeCompare(String(b.group || ''));
      if (gCmp !== 0) return gCmp;
      return (b.dps || 0) - (a.dps || 0);
    });
    var lines = [
      '### PTK A/B Benchmark — `' + cfg.suite + '` (W' + cfg.wave + ', P' + cfg.prestigeLevel + ', Synergy: ' + (cfg.synergy ? 'ON' : 'OFF') + ', Seed: ' + cfg.seed + ')',
      '',
      '| Group | Name | Outcome | DPS | Rel% | Wall HP% | Tag |',
      '| :--- | :--- | :--- | ---: | ---: | ---: | :--- |'
    ];
    for (var i = 0; i < sorted.length; i++) {
      var r = sorted[i];
      var tagStr = r.tag === 'LOW' ? '**LOW**' : (r.tag === 'HIGH' ? '**HIGH**' : 'OK');
      lines.push('| ' + r.group + ' | ' + r.name + ' | ' + r.outcome + ' | ' + formatNum(Math.round(r.dps || 0)) + ' | ' + (r.relDisplay || '-') + ' | ' + Math.round(r.wallHpPct || 0) + '% | ' + tagStr + ' |');
    }
    var md = lines.join('\n');
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(md).then(function () {
        setDevStatus('Copied Markdown table (' + sorted.length + ' rows) to clipboard.');
      }).catch(function () {
        fallbackCopyText(md, sorted.length);
      });
    } else {
      fallbackCopyText(md, sorted.length);
    }
  }

  function fallbackCopyText(text, rowCount) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setDevStatus('Copied Markdown table (' + rowCount + ' rows) to clipboard.');
    } catch (e) {
      setDevStatus('Clipboard copy failed; use Export CSV or JSON.');
    }
  }

  function init() {
    populateTargets();
    if (el.devBenchSuite) {
      el.devBenchSuite.addEventListener('change', populateTargets);
    }
    if (el.devBenchWave) {
      el.devBenchWave.addEventListener('change', function () {
        if (el.devBenchWaveCustom) {
          el.devBenchWaveCustom.hidden = el.devBenchWave.value !== 'custom';
        }
      });
    }
    if (el.devBenchRunBtn) {
      el.devBenchRunBtn.addEventListener('click', runSuite);
    }
    if (el.devBenchCancelBtn) {
      el.devBenchCancelBtn.addEventListener('click', cancel);
    }
    if (el.devBenchCsvBtn) {
      el.devBenchCsvBtn.addEventListener('click', exportCsv);
    }
    if (el.devBenchJsonBtn) {
      el.devBenchJsonBtn.addEventListener('click', exportJson);
    }
    if (el.devBenchMdBtn) {
      el.devBenchMdBtn.addEventListener('click', copyMarkdown);
    }
  }

  return {
    init: init,
    run: runSuite,
    cancel: cancel,
    isRunning: function () { return running; },
    getLastReport: function () { return lastReport; }
  };
})();
devBenchmark.init();
if (el.victoryCrownBtn) {
  el.victoryCrownBtn.addEventListener('click', function () {
    closeVictoryCelebration(true);
  });
}
if (el.victoryEndlessBtn) {
  el.victoryEndlessBtn.addEventListener('click', function () {
    closeVictoryCelebration(false);
  });
}

// First-Launch 4-Step UI Spotlight Tour
var UI_TOUR_STEPS = [
  {
    id: 'gold-shop',
    title: 'Spend Your Gold',
    body: 'Gold is the only currency here. Open the Shop to build towers, unlock King weapons, pick talents, and grab shiny hats.',
    prefer: 'below'
  },
  {
    id: 'play-speed',
    title: 'Start the Chaos',
    body: 'Hit Play to send in the squirrels\u2014or toggle speed when you want to blaze through farming waves.',
    prefer: 'below'
  },
  {
    id: 'battlefield-towers',
    title: 'Click Towers to Upgrade!',
    body: 'Don\u2019t want to dig through the Shop? Once a tower is placed, click its badge right on the battlefield to rank it up instantly. When a yellow "Talent Available" pill glows, click it to jump straight to that tower\u2019s tree.',
    prefer: 'above'
  },
  {
    id: 'options',
    title: 'Options & Auto-Stuff',
    body: 'Tweak auto-wave, auto-buy, saves, or replay this tour anytime in here. Feel free to refresh or close the game whenever you need (refreshing is recommended to grab the newest updates)\u2014your progress is saved automatically! Now defend the wall!',
    prefer: 'above'
  }
];
var uiTourStepIndex = 0;

function getTourUnionRect(nodes, stageRect, pad) {
  var p = typeof pad === 'number' ? pad : 5;
  var minX = Infinity;
  var minY = Infinity;
  var maxX = -Infinity;
  var maxY = -Infinity;
  var found = false;
  for (var i = 0; i < nodes.length; i++) {
    var node = nodes[i];
    if (!node || node.hidden) continue;
    var r = node.getBoundingClientRect();
    if (!r || r.width <= 0 || r.height <= 0) continue;
    var l = r.left - stageRect.left;
    var t = r.top - stageRect.top;
    var ri = r.right - stageRect.left;
    var b = r.bottom - stageRect.top;
    if (ri <= 0 || b <= 0 || l >= stageRect.width || t >= stageRect.height) continue;
    if (l < minX) minX = l;
    if (t < minY) minY = t;
    if (ri > maxX) maxX = ri;
    if (b > maxY) maxY = b;
    found = true;
  }
  if (!found) return null;
  var cl = Math.max(3, Math.floor(minX - p));
  var ct = Math.max(3, Math.floor(minY - p));
  var cr = Math.min(Math.floor(stageRect.width - 3), Math.ceil(maxX + p));
  var cb = Math.min(Math.floor(stageRect.height - 3), Math.ceil(maxY + p));
  var w = cr - cl;
  var h = cb - ct;
  if (w < 12 || h < 12) return null;
  return { left: cl, top: ct, width: w, height: h };
}

function getTourBattlefieldRect(stageRect) {
  var visibleBadges = [];
  if (el.towerBadgesLayer && !el.towerBadgesLayer.hidden) {
    for (var bi = 0; bi < towerBadgeWidgets.length; bi++) {
      var w = towerBadgeWidgets[bi];
      if (w && w.visible && w.group && !w.group.hidden) {
        visibleBadges.push(w.group);
      }
    }
  }
  if (visibleBadges.length > 0) {
    var badgeRect = getTourUnionRect(visibleBadges, stageRect, 8);
    if (badgeRect) return badgeRect;
  }
  var slots = CONFIG.towerSlots || [];
  if (!slots.length || !cam || cam.cw <= 0 || cam.ch <= 0) return null;
  var minX = Infinity;
  var minY = Infinity;
  var maxX = -Infinity;
  var maxY = -Infinity;
  for (var si = 0; si < slots.length; si++) {
    var pt = worldToScreen(slots[si].x, slots[si].y);
    if (pt.x < minX) minX = pt.x;
    if (pt.x > maxX) maxX = pt.x;
    if (pt.y < minY) minY = pt.y;
    if (pt.y > maxY) maxY = pt.y;
  }
  var padX = Math.round(clamp(22 * WORLD_TO_PX * cam.scale, 12, 34, 20));
  var padTop = Math.round(clamp(24 * WORLD_TO_PX * cam.scale, 14, 38, 22));
  var padBot = Math.round(clamp(20 * WORLD_TO_PX * cam.scale, 12, 34, 18));
  var cl = Math.max(4, Math.floor(minX - padX));
  var ct = Math.max(44, Math.floor(minY - padTop));
  var cr = Math.min(Math.floor(stageRect.width - 4), Math.ceil(maxX + padX));
  var cb = Math.min(Math.floor(stageRect.height - 42), Math.ceil(maxY + padBot));
  var rw = cr - cl;
  var rh = cb - ct;
  if (rw < 36 || rh < 24) return null;
  return { left: cl, top: ct, width: rw, height: rh };
}

function getTourStepTargetRect(stepId, stageRect) {
  if (stepId === 'gold-shop') {
    return getTourUnionRect([el.hudGold, el.shopBtn], stageRect, 5);
  }
  if (stepId === 'play-speed') {
    return getTourUnionRect([el.playBtn, el.speedBtn], stageRect, 5);
  }
  if (stepId === 'battlefield-towers') {
    return getTourBattlefieldRect(stageRect);
  }
  if (stepId === 'options') {
    return getTourUnionRect([el.optionsBtn], stageRect, 5);
  }
  return null;
}

function positionUiTour() {
  if (!uiTourOpen || !el.tourOverlay || !el.tourCard || !el.stage) return;
  var stageRect = el.stage.getBoundingClientRect();
  if (!stageRect || stageRect.width <= 0 || stageRect.height <= 0) return;
  var step = UI_TOUR_STEPS[uiTourStepIndex] || UI_TOUR_STEPS[0];
  var targetRect = getTourStepTargetRect(step.id, stageRect);
  var margin = 8;
  var gap = 12;
  var cardW = Math.min(el.tourCard.offsetWidth || 300, Math.max(160, Math.floor(stageRect.width - margin * 2)));
  var cardH = el.tourCard.offsetHeight || 132;

  if (!targetRect) {
    el.tourOverlay.classList.add('is-centered');
    if (el.tourSpot) el.tourSpot.hidden = true;
    var cx = Math.max(margin, Math.round((stageRect.width - cardW) / 2));
    var cy = Math.max(margin, Math.round((stageRect.height - cardH) / 2));
    el.tourCard.style.left = cx + 'px';
    el.tourCard.style.top = cy + 'px';
    return;
  }

  el.tourOverlay.classList.remove('is-centered');
  if (el.tourSpot) {
    el.tourSpot.hidden = false;
    el.tourSpot.style.left = targetRect.left + 'px';
    el.tourSpot.style.top = targetRect.top + 'px';
    el.tourSpot.style.width = targetRect.width + 'px';
    el.tourSpot.style.height = targetRect.height + 'px';
  }

  var spaceBelow = stageRect.height - (targetRect.top + targetRect.height) - margin - gap;
  var spaceAbove = targetRect.top - margin - gap;
  var top;
  if (step.prefer === 'above') {
    if (spaceAbove >= cardH) {
      top = targetRect.top - gap - cardH;
    } else if (spaceBelow >= cardH) {
      top = targetRect.top + targetRect.height + gap;
    } else {
      top = Math.round((stageRect.height - cardH) / 2);
    }
  } else {
    if (spaceBelow >= cardH) {
      top = targetRect.top + targetRect.height + gap;
    } else if (spaceAbove >= cardH) {
      top = targetRect.top - gap - cardH;
    } else {
      top = Math.round((stageRect.height - cardH) / 2);
    }
  }

  var targetCenterX = targetRect.left + targetRect.width / 2;
  var left = Math.round(targetCenterX - cardW / 2);
  var maxLeft = Math.max(margin, Math.floor(stageRect.width - cardW - margin));
  var maxTop = Math.max(margin, Math.floor(stageRect.height - cardH - margin));
  left = Math.max(margin, Math.min(maxLeft, left));
  top = Math.max(margin, Math.min(maxTop, Math.round(top)));

  el.tourCard.style.left = left + 'px';
  el.tourCard.style.top = top + 'px';
}

function renderUiTourStep() {
  if (!uiTourOpen || !el.tourOverlay) return;
  var total = UI_TOUR_STEPS.length;
  var step = UI_TOUR_STEPS[uiTourStepIndex] || UI_TOUR_STEPS[0];
  if (el.tourStep) el.tourStep.textContent = 'Step ' + (uiTourStepIndex + 1) + '/' + total;
  if (el.tourTitle) el.tourTitle.textContent = step.title;
  if (el.tourBody) el.tourBody.textContent = step.body;
  if (el.tourNextBtn) {
    el.tourNextBtn.textContent = uiTourStepIndex >= total - 1 ? 'HONK, GOT IT!' : 'Next';
  }
  positionUiTour();
}

function startUiTour(stepIdx) {
  if (!el.tourOverlay || !el.tourCard) return;
  uiTourStepIndex = Math.max(0, Math.min(UI_TOUR_STEPS.length - 1, Number(stepIdx) || 0));
  uiTourOpen = true;
  el.tourOverlay.hidden = false;
  syncLoop();
  renderUiTourStep();
}

function closeUiTour(markSeen) {
  var wasOpen = uiTourOpen;
  uiTourOpen = false;
  if (el.tourOverlay) {
    el.tourOverlay.hidden = true;
    el.tourOverlay.classList.remove('is-centered');
  }
  if (el.tourSpot) el.tourSpot.hidden = true;
  if (markSeen && !state.uiTourSeen) {
    state.uiTourSeen = true;
    saveState();
  }
  if (wasOpen) {
    syncUI();
    syncLoop();
  }
}

function canAutoStartUiTour() {
  if (welcomeScreenOpen) return false;
  if (state.uiTourSeen || uiTourOpen) return false;
  if (defeatModalOpen || offlineModalOpen || autofarmTipOpen) return false;
  if (victoryCelebration && victoryCelebration.active) return false;
  if (bossIntro && bossIntro.active) return false;
  if (el.shopBackdrop && !el.shopBackdrop.hidden) return false;
  if (el.optionsBackdrop && !el.optionsBackdrop.hidden) return false;
  if (el.bestiaryBackdrop && !el.bestiaryBackdrop.hidden) return false;
  return true;
}

function maybeStartUiTour() {
  if (canAutoStartUiTour()) {
    startUiTour(0);
  }
}

if (el.tourSkipBtn) {
  el.tourSkipBtn.addEventListener('click', function () {
    sfxClick();
    closeUiTour(true);
  });
}
if (el.tourNextBtn) {
  el.tourNextBtn.addEventListener('click', function () {
    sfxClick();
    if (uiTourStepIndex >= UI_TOUR_STEPS.length - 1) {
      closeUiTour(true);
    } else {
      uiTourStepIndex += 1;
      renderUiTourStep();
    }
  });
}
if (el.replayTourBtn) {
  el.replayTourBtn.addEventListener('click', function () {
    sfxClick();
    setOptionsOpen(false);
    startUiTour(0);
  });
}

window.addEventListener('keydown', function (event) {
  if (event.repeat) return;
  var target = event.target;
  var tag = target && target.tagName ? target.tagName.toUpperCase() : '';
  var isTextField = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (target && target.isContentEditable);
  if (welcomeScreenOpen) {
    if (event.key === 'Escape') {
      if (creditsModalOpen) { event.preventDefault(); setCreditsModalOpen(false); return; }
      if (welcomeNewGameConfirmOpen) { event.preventDefault(); setWelcomeNewGameConfirmOpen(false); return; }
      return;
    }
    if (!welcomeNewGameConfirmOpen && !creditsModalOpen && !isTextField && (event.key === 'h' || event.key === 'H')) {
      event.preventDefault();
      triggerWelcomeKingEasterEgg();
    }
    return;
  }
  if (victoryCelebration.active && (event.key === 'Escape' || (!isTextField && (event.code === 'Space' || event.key === 'Enter')))) {
    event.preventDefault();
    closeVictoryCelebration(false);
    return;
  }
  if (bossIntro.active && (event.key === 'Escape' || (!isTextField && (event.code === 'Space' || event.key === 'Enter')))) {
    event.preventDefault();
    skipBossIntro();
    return;
  }
  if (event.key === 'Escape') {
    if (uiTourOpen) { event.preventDefault(); closeUiTour(true); return; }
    if (offlineModalOpen) { event.preventDefault(); closeOfflineModal(); return; }
    // TODO (DEV ONLY): Close Dev Console on Escape
    if (el.devConsole && !el.devConsole.hidden) { event.preventDefault(); setDevConsoleOpen(false); return; }
    if (el.bestiaryBackdrop && !el.bestiaryBackdrop.hidden) { event.preventDefault(); setBestiaryOpen(false); return; }
    if (!el.optionsBackdrop.hidden) { event.preventDefault(); setOptionsOpen(false); return; }
    if (!el.shopBackdrop.hidden) { event.preventDefault(); setShopOpen(false); return; }
  }
  // TODO (DEV ONLY): Toggle Dev Console on backtick (`)
  if (event.key === '`' && !isTextField) {
    event.preventDefault();
    setDevConsoleOpen(el.devConsole ? el.devConsole.hidden : false);
    return;
  }
  // Secret Keyboard Codes (HONK or Konami) — strictly ignored inside inputs/textareas/selects/contentEditable
  if (!isTextField && event.key) {
    var kLow = String(event.key).toLowerCase();
    easterFx.keyBuffer.push(kLow);
    if (easterFx.keyBuffer.length > 12) easterFx.keyBuffer.shift();
    var tail4 = easterFx.keyBuffer.slice(-4).join('');
    var tail10 = easterFx.keyBuffer.slice(-10);
    var matchedKonami = tail10.length === 10 && easterFx.konamiSeq.every(function (k, idx) { return tail10[idx] === k; });
    if (tail4 === 'honk' || matchedKonami) {
      easterFx.keyBuffer.length = 0;
      triggerMaximumHonk(false);
    }
  }
  if (isTextField || tag === 'BUTTON' || uiTourOpen) return;
  if (event.code === 'Space' || event.key === 'p' || event.key === 'P') {
    event.preventDefault(); togglePlayPause();
  }
});

// Lightweight 1s paused-time tracker (Tactical Tea Break) & 12-4 AM late-night micro-egg (strictly idle when hidden/sleeping)
window.setInterval(function () {
  if (welcomeScreenOpen || devBenchmarkActive || document.hidden || shellSleeping || state.gameOver) return;
  var hr = new Date().getHours();
  if (hr >= 0 && hr < 4) {
    checkLateNightEgg();
  }
  if (state.userPaused && !defeatModalOpen && !offlineModalOpen && !victoryCelebration.active) {
    incStat('pausedSec', 1);
    if (easterFx.frontTorchOutTimer > 0) {
      easterFx.frontTorchOutTimer = Math.max(0, easterFx.frontTorchOutTimer - 1);
      if (easterFx.frontTorchOutTimer === 0) render(true);
    }
    if (easterFx.moonWinkTimer > 0) {
      easterFx.moonWinkTimer = Math.max(0, easterFx.moonWinkTimer - 1);
      if (easterFx.moonWinkTimer === 0) render(true);
    }
    checkTrophies();
    if (hr >= 0 && hr < 4) {
      if (!easterFx.lateNightQuipShown) {
        easterFx.lateNightQuipShown = true;
        say('Defending a plank fence at 2 AM. Peak leadership.', { sticky: true, sound: false });
      }
      easterFx.lateNightZTimer += 1;
      if (easterFx.lateNightZTimer >= 3) {
        easterFx.lateNightZTimer = 0;
        easterFx.lateNightZParticles.push({ dx: Math.round((Math.random() - 0.5) * 3), dy: 0 });
        if (easterFx.lateNightZParticles.length > 2) easterFx.lateNightZParticles.shift();
      }
      for (var zi = easterFx.lateNightZParticles.length - 1; zi >= 0; zi--) {
        easterFx.lateNightZParticles[zi].dy += 3;
        if (easterFx.lateNightZParticles[zi].dy > 14) easterFx.lateNightZParticles.splice(zi, 1);
      }
      render(true);
    } else if (easterFx.lateNightZParticles.length > 0) {
      easterFx.lateNightZParticles.length = 0;
    }
  } else if (easterFx.lateNightZParticles.length > 0) {
    easterFx.lateNightZParticles.length = 0;
  }
}, 1000);
document.addEventListener('visibilitychange', function () { if (document.hidden) saveState(); syncUI(); syncLoop(); });
window.addEventListener('beforeunload', saveState);
if (el.shopBody) {
  el.shopBody.addEventListener('pointerdown', function () { shopPointerDown = true; });
}
function releaseShopPointer() {
  if (!shopPointerDown) return;
  shopPointerDown = false;
  if (shopRebuildDeferred) {
    window.setTimeout(function () {
      if (!shopPointerDown && shopRebuildDeferred) {
        shopRebuildDeferred = false;
        renderShop(false);
      }
    }, 0);
  }
}
window.addEventListener('pointerup', releaseShopPointer);
window.addEventListener('pointercancel', releaseShopPointer);
if (typeof window.ResizeObserver === 'function') {
  new window.ResizeObserver(function () { stageSizeDirty = true; render(); if (uiTourOpen) positionUiTour(); }).observe(el.stage);
}
window.addEventListener('resize', function () { stageSizeDirty = true; render(); if (uiTourOpen) positionUiTour(); });

// =========================================================================
// Welcome / Title Screen, Wipe Confirmation, Credits & Info & King Easter Egg
// =========================================================================

function prefersReducedMotion() {
  return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
}

function isSafeExternalUrl(rawUrl) {
  if (typeof rawUrl !== 'string') return false;
  var trimmed = rawUrl.trim();
  if (!trimmed) return false;
  try {
    var parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch (_err) {
    return false;
  }
}

function hasExistingSaveProgress(rawLoaded, s) {
  if (!rawLoaded || typeof rawLoaded !== 'object' || !s) return false;
  if (s.wave > 1 || s.bestWave > 1 || s.prestigeLevel > 0 || s.prestigeBestWave > 1 || s.totalAbdications > 0) return true;
  if (s.towerSlots && s.towerSlots.some(Boolean)) return true;
  if (s.wallRank > 1 || s.wallLevel > 0 || s.kingRank > 1 || s.weaponLevel > 0) return true;
  if (s.waveInProgress || s.farmingMode || s.farmLoops > 0 || s.campaignCleared || s.endlessMode) return true;
  if (s.gold !== getPrestigeStartGold(s.prestigeLevel)) return true;
  if (s.uiTourSeen || s.nameUnlocked) return true;
  if (s.kingWeapons && Object.keys(s.kingWeapons).some(function (k) { return k === 'butter-knife' ? s.kingWeapons[k] > 1 : s.kingWeapons[k] > 0; })) return true;
  if (s.kingTalents && Object.keys(s.kingTalents).length > 0) return true;
  if (s.treasury && Object.keys(s.treasury).length > 0) return true;
  if (s.trophies && Object.keys(s.trophies).length > 0) return true;
  if (s.bestiary && Object.keys(s.bestiary).length > 0) return true;
  if (Array.isArray(s.ownedItems) && s.ownedItems.length > defaultOwnedItems().length) return true;
  return false;
}

function isPointOnWelcomeKing(wx, wy) {
  var kAnchor = (typeof getKingAnchorWorld === 'function') ? getKingAnchorWorld() : { x: CONFIG.world.kingX, y: CONFIG.world.kingY };
  return wx >= kAnchor.x - 28 && wx <= kAnchor.x + 28 && wy >= kAnchor.y - 54 && wy <= kAnchor.y + 14;
}

function triggerWelcomeKingEasterEgg() {
  if (!welcomeScreenOpen || welcomeNewGameConfirmOpen || creditsModalOpen) return;
  var quips = (CONFIG.welcomeQuips && CONFIG.welcomeQuips.length > 0)
    ? CONFIG.welcomeQuips
    : ['Good time to buy a better rock.'];
  var line = quips[welcomeQuipCursor % quips.length];
  welcomeQuipCursor = (welcomeQuipCursor + 1) % quips.length;

  anim.bounce = 1;
  anim.kingAnimTimer = 0.35;
  anim.bubblePop = 1;
  welcomeBubble = { text: line, remaining: 3.4, sticky: false };

  var kAnchor = (typeof getKingAnchorWorld === 'function') ? getKingAnchorWorld() : { x: CONFIG.world.kingX, y: CONFIG.world.kingY };
  var reduced = prefersReducedMotion();
  spawnParticles(kAnchor.x + 2, kAnchor.y - 24, '#ffffff', reduced ? 2 : 5, 'firework', reduced ? 0.45 : 0.72);
  spawnParticles(kAnchor.x + 4, kAnchor.y - 26, '#f5c94c', reduced ? 1 : 4, 'firework', reduced ? 0.45 : 0.78);
  sfxWelcomeHonk();
  if (rafId === null) render(true);
}

function syncWelcomeButtons() {
  if (!el.welcomeContinueBtn || !el.welcomeNewGameBtn) return;
  if (welcomeHasSave) {
    el.welcomeContinueBtn.disabled = false;
    el.welcomeContinueBtn.classList.add('ptk-welcome-btn-primary');
    el.welcomeContinueBtn.classList.remove('ptk-welcome-btn-secondary');
    if (el.welcomeContinueMeta) {
      var pPrefix = state.prestigeLevel > 0 ? ('P' + state.prestigeLevel + ' \u00b7 ') : '';
      el.welcomeContinueMeta.textContent = pPrefix + 'Wave ' + state.wave + ' \u00b7 ' + formatGold(state.gold);
    }
    el.welcomeNewGameBtn.classList.remove('ptk-welcome-btn-primary');
    el.welcomeNewGameBtn.classList.add('ptk-welcome-btn-secondary');
  } else {
    el.welcomeContinueBtn.disabled = true;
    el.welcomeContinueBtn.classList.remove('ptk-welcome-btn-primary');
    el.welcomeContinueBtn.classList.add('ptk-welcome-btn-secondary');
    if (el.welcomeContinueMeta) {
      el.welcomeContinueMeta.textContent = 'No save yet';
    }
    el.welcomeNewGameBtn.classList.add('ptk-welcome-btn-primary');
    el.welcomeNewGameBtn.classList.remove('ptk-welcome-btn-secondary');
  }
}

function buildCreditsModalContent() {
  if (!el.creditsBody) return;
  var info = window.HONK_HOLD_INFO || {};
  el.creditsBody.textContent = '';

  if (el.creditsVersion) {
    var ver = typeof info.version === 'string' ? info.version.trim() : '';
    el.creditsVersion.textContent = ver;
    el.creditsVersion.hidden = !ver;
  }

  function makeSection(headingText) {
    var sec = document.createElement('section');
    sec.className = 'ptk-credits-section';
    var h = document.createElement('h3');
    h.className = 'ptk-credits-section-title';
    h.textContent = headingText;
    sec.appendChild(h);
    return sec;
  }

  // About paragraphs
  var aboutList = Array.isArray(info.about)
    ? info.about.filter(function (p) { return typeof p === 'string' && p.trim().length > 0; })
    : (typeof info.about === 'string' && info.about.trim() ? [info.about.trim()] : []);
  var devNote = typeof info.devNote === 'string' ? info.devNote.trim() : '';
  if (aboutList.length > 0 || devNote) {
    var aboutSec = makeSection('About');
    for (var ai = 0; ai < aboutList.length; ai++) {
      var p = document.createElement('p');
      p.className = 'ptk-credits-p';
      p.textContent = aboutList[ai].trim();
      aboutSec.appendChild(p);
    }
    if (devNote) {
      var noteEl = document.createElement('p');
      noteEl.className = 'ptk-credits-devnote';
      noteEl.textContent = devNote;
      aboutSec.appendChild(noteEl);
    }
    el.creditsBody.appendChild(aboutSec);
  }

  // Links (only http:// and https:// allowed)
  var links = Array.isArray(info.links)
    ? info.links.filter(function (item) {
      return item && typeof item.label === 'string' && item.label.trim() && isSafeExternalUrl(item.url);
    })
    : [];
  if (links.length > 0) {
    var linksSec = makeSection('Links');
    var linksWrap = document.createElement('div');
    linksWrap.className = 'ptk-credits-links';
    for (var li = 0; li < links.length; li++) {
      var lk = links[li];
      var a = document.createElement('a');
      a.className = 'ptk-credits-link';
      a.href = lk.url.trim();
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      var lbl = document.createElement('span');
      lbl.className = 'ptk-credits-link-label';
      lbl.textContent = lk.label.trim() + ' \u2197';
      a.appendChild(lbl);
      if (typeof lk.description === 'string' && lk.description.trim()) {
        var desc = document.createElement('span');
        desc.className = 'ptk-credits-link-desc';
        desc.textContent = lk.description.trim();
        a.appendChild(desc);
      }
      linksWrap.appendChild(a);
    }
    linksSec.appendChild(linksWrap);
    el.creditsBody.appendChild(linksSec);
  }

  // Credits
  var credits = Array.isArray(info.credits)
    ? info.credits.filter(function (c) { return c && typeof c.name === 'string' && c.name.trim(); })
    : [];
  if (credits.length > 0) {
    var creditsSec = makeSection('Credits');
    var list = document.createElement('div');
    list.className = 'ptk-credits-list';
    for (var ci = 0; ci < credits.length; ci++) {
      var cr = credits[ci];
      var row = document.createElement('div');
      row.className = 'ptk-credits-row';
      var role = document.createElement('span');
      role.className = 'ptk-credits-role';
      role.textContent = typeof cr.role === 'string' ? cr.role.trim() : '';
      row.appendChild(role);
      if (isSafeExternalUrl(cr.url)) {
        var crLink = document.createElement('a');
        crLink.className = 'ptk-credits-credit-link';
        crLink.href = cr.url.trim();
        crLink.target = '_blank';
        crLink.rel = 'noopener noreferrer';
        crLink.textContent = cr.name.trim();
        row.appendChild(crLink);
      } else {
        var crName = document.createElement('span');
        crName.className = 'ptk-credits-name';
        crName.textContent = cr.name.trim();
        row.appendChild(crName);
      }
      list.appendChild(row);
    }
    creditsSec.appendChild(list);
    el.creditsBody.appendChild(creditsSec);
  }

  // Changelog (rendered newest-first as listed in HONK_HOLD_INFO.changelog)
  var releases = Array.isArray(info.changelog)
    ? info.changelog.filter(function (rel) {
      return rel && ((typeof rel.version === 'string' && rel.version.trim()) || (Array.isArray(rel.notes) && rel.notes.length > 0));
    })
    : [];
  if (releases.length > 0) {
    var logSec = makeSection('Changelog');
    var logWrap = document.createElement('div');
    logWrap.className = 'ptk-credits-changelog';
    for (var ri = 0; ri < releases.length; ri++) {
      var rel = releases[ri];
      var card = document.createElement('div');
      card.className = 'ptk-credits-release';
      var head = document.createElement('div');
      head.className = 'ptk-credits-release-head';
      var rVer = document.createElement('span');
      rVer.className = 'ptk-credits-release-ver';
      rVer.textContent = typeof rel.version === 'string' ? rel.version.trim() : '';
      head.appendChild(rVer);
      if (typeof rel.date === 'string' && rel.date.trim()) {
        var rDate = document.createElement('span');
        rDate.className = 'ptk-credits-release-date';
        rDate.textContent = rel.date.trim();
        head.appendChild(rDate);
      }
      card.appendChild(head);
      var notes = Array.isArray(rel.notes)
        ? rel.notes.filter(function (n) { return typeof n === 'string' && n.trim().length > 0; })
        : [];
      if (notes.length > 0) {
        var ul = document.createElement('ul');
        ul.className = 'ptk-credits-release-notes';
        for (var ni = 0; ni < notes.length; ni++) {
          var liEl = document.createElement('li');
          liEl.textContent = notes[ni].trim();
          ul.appendChild(liEl);
        }
        card.appendChild(ul);
      }
      logWrap.appendChild(card);
    }
    logSec.appendChild(logWrap);
    el.creditsBody.appendChild(logSec);
  }
}

function setWelcomeNewGameConfirmOpen(open) {
  welcomeNewGameConfirmOpen = Boolean(open);
  if (el.welcomeNewGameBackdrop) {
    el.welcomeNewGameBackdrop.hidden = !welcomeNewGameConfirmOpen;
  }
  if (welcomeNewGameConfirmOpen && el.welcomeNewGameCancel) {
    el.welcomeNewGameCancel.focus();
  } else if (!welcomeNewGameConfirmOpen && welcomeScreenOpen && el.welcomeNewGameBtn) {
    el.welcomeNewGameBtn.focus();
  }
}

function setCreditsModalOpen(open) {
  creditsModalOpen = Boolean(open);
  if (el.creditsBackdrop) {
    el.creditsBackdrop.hidden = !creditsModalOpen;
  }
  if (creditsModalOpen) {
    if (el.creditsBody) el.creditsBody.scrollTop = 0;
    if (el.creditsClose) el.creditsClose.focus();
  } else if (welcomeScreenOpen && el.welcomeCreditsBtn) {
    el.welcomeCreditsBtn.focus();
  }
}

function leaveWelcomeScreen(opts) {
  if (!welcomeScreenOpen) return;
  var o = opts || {};
  setWelcomeNewGameConfirmOpen(false);
  setCreditsModalOpen(false);
  welcomeScreenOpen = false;
  welcomeBubble = null;
  if (el.stage) el.stage.classList.remove('is-welcome-king-hover');
  showNotice('', true);

  if (o.isFresh) {
    state.userPaused = true;
    sayTrigger('paused', { sticky: true, sound: false });
    saveState();
  }

  syncUI();
  syncLoop();

  var reduced = prefersReducedMotion();
  if (el.stage) el.stage.classList.remove('is-welcome-screen');

  function finishTransition() {
    if (el.welcomeOverlay) {
      el.welcomeOverlay.hidden = true;
      el.welcomeOverlay.classList.remove('is-leaving');
    }
    if (o.checkOffline && pendingOfflineCheck) {
      pendingOfflineCheck = false;
      processOfflineProgress();
      syncUI();
      syncLoop();
    }
    window.requestAnimationFrame(maybeStartUiTour);
  }

  if (reduced || !el.welcomeOverlay) {
    finishTransition();
  } else {
    el.welcomeOverlay.classList.add('is-leaving');
    window.setTimeout(finishTransition, 300);
  }
}

function initWelcomeScreen() {
  var info = window.HONK_HOLD_INFO || {};
  if (el.welcomeVersion) {
    var ver = typeof info.version === 'string' ? info.version.trim() : '';
    el.welcomeVersion.textContent = ver;
    el.welcomeVersion.hidden = !ver;
  }
  if (el.welcomeTagline) {
    var tag = typeof info.tagline === 'string' ? info.tagline.trim() : '';
    el.welcomeTagline.textContent = tag;
    el.welcomeTagline.hidden = !tag;
  }
  syncWelcomeButtons();
  buildCreditsModalContent();
}

if (el.canvas) {
  el.canvas.addEventListener('mousemove', function (event) {
    if (!welcomeScreenOpen || welcomeNewGameConfirmOpen || creditsModalOpen) {
      if (el.stage) el.stage.classList.remove('is-welcome-king-hover');
      return;
    }
    var pt = screenToWorld(event.clientX, event.clientY);
    if (el.stage) el.stage.classList.toggle('is-welcome-king-hover', isPointOnWelcomeKing(pt.x, pt.y));
  });
  el.canvas.addEventListener('mouseleave', function () {
    if (el.stage) el.stage.classList.remove('is-welcome-king-hover');
  });
}

if (el.welcomeContinueBtn) {
  el.welcomeContinueBtn.addEventListener('click', function () {
    if (!welcomeHasSave || !welcomeScreenOpen) return;
    sfxClick();
    leaveWelcomeScreen({ checkOffline: true, isFresh: false });
  });
}

if (el.welcomeNewGameBtn) {
  el.welcomeNewGameBtn.addEventListener('click', function () {
    if (!welcomeScreenOpen) return;
    sfxClick();
    if (welcomeHasSave) {
      setWelcomeNewGameConfirmOpen(true);
    } else {
      leaveWelcomeScreen({ checkOffline: false, isFresh: true });
    }
  });
}

if (el.welcomeNewGameCancel) {
  el.welcomeNewGameCancel.addEventListener('click', function () {
    sfxClick();
    setWelcomeNewGameConfirmOpen(false);
  });
}

if (el.welcomeNewGameConfirm) {
  el.welcomeNewGameConfirm.addEventListener('click', function () {
    sfxClick();
    pendingOfflineCheck = false;
    welcomeHasSave = false;
    setWelcomeNewGameConfirmOpen(false);
    welcomeScreenOpen = false;
    wipeAll({ silentNotice: true, skipAutoTour: true });
    welcomeScreenOpen = true;
    leaveWelcomeScreen({ checkOffline: false, isFresh: true });
  });
}

if (el.welcomeNewGameBackdrop) {
  el.welcomeNewGameBackdrop.addEventListener('click', function (event) {
    if (event.target === el.welcomeNewGameBackdrop) {
      sfxClick();
      setWelcomeNewGameConfirmOpen(false);
    }
  });
}

if (el.welcomeCreditsBtn) {
  el.welcomeCreditsBtn.addEventListener('click', function () {
    sfxClick();
    setCreditsModalOpen(true);
  });
}

if (el.creditsClose) {
  el.creditsClose.addEventListener('click', function () {
    sfxClick();
    setCreditsModalOpen(false);
  });
}

if (el.creditsFooterClose) {
  el.creditsFooterClose.addEventListener('click', function () {
    sfxClick();
    setCreditsModalOpen(false);
  });
}

if (el.creditsBackdrop) {
  el.creditsBackdrop.addEventListener('click', function (event) {
    if (event.target === el.creditsBackdrop) {
      sfxClick();
      setCreditsModalOpen(false);
    }
  });
}

bridge = window.FiggyBridge.init({
  id: CONFIG.moduleId,
  onInit: function (msg) {
    isMuted = msg.muted !== false;
    shellSleeping = Boolean(msg.sleeping);
    theme = readThemeTokens();
    syncUI(); syncLoop();
  },
  onMute: function (muted) { isMuted = Boolean(muted); },
  onSleep: function (sleeping) {
    shellSleeping = Boolean(sleeping);
    if (shellSleeping) saveState();
    syncUI(); syncLoop();
  },
  onTheme: function () { theme = readThemeTokens(); render(true); }
});

var loaded = window.FiggyBridge.loadState(CONFIG.storageKey, null);
if (loaded) {
  state = sanitizeState(loaded);
} else {
  state = createDefaultState();
}
welcomeHasSave = hasExistingSaveProgress(loaded, state);
pendingOfflineCheck = welcomeHasSave;

if (typeof devTelemetry !== 'undefined' && devTelemetry) {
  devTelemetry.init();
}

initWelcomeScreen();
initTowerSprites();
initTowerBadges();
syncUI();
syncLoop();
