(function () {
  'use strict';

  var CONFIG = Object.freeze({
    schemaVersion: 1,
    storageLayoutKey: 'fidget.shell.v1.layout',
    storageSettingsKey: 'fidget.shell.v1.settings',
    modulesIndexUrl: './modules/index.json',
    gridColumns: 12,
    cellHeight: 70,
    margin: 8,
    narrowBreakpoint: 720,
    defaultTheme: 'dark',
    defaultStarterLayout: [
      { id: 'cannon-cat', x: 0, y: 0, w: 6, h: 6 },
      { id: 'game-goals', x: 6, y: 0, w: 6, h: 6 }
    ]
  });

  var MSG = Object.freeze({
    READY: 'fidget:ready',
    INIT: 'fidget:init',
    MUTE: 'fidget:mute',
    SLEEP: 'fidget:sleep',
    THEME: 'fidget:theme',
    BADGE: 'fidget:badge'
  });

  var grid = null;
  var registry = new Map();
  var mountedTiles = new Map(); // id -> { id, manifest, el, iframe, badgeEl, muteBtn, sleepBtn, muted, sleeping }
  var savedDesktopLayout = []; // [{ id, x, y, w, h }]
  var globalMuted = true; // Always starts muted on load
  var isRestoring = false;

  var dom = {};

  function getSameOrigin() {
    var origin = window.location.origin;
    if (!origin || origin === 'null') {
      return null;
    }
    return origin;
  }

  function showNotice(message) {
    if (!dom.notice) return;
    if (!message) {
      dom.notice.hidden = true;
      dom.notice.textContent = '';
      return;
    }
    dom.notice.textContent = message;
    dom.notice.hidden = false;
  }

  function loadEnvelope(key, fallback) {
    try {
      var raw = window.localStorage.getItem(key);
      if (raw === null) return fallback;
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return fallback;
      if (parsed.schemaVersion !== CONFIG.schemaVersion) return fallback;
      if (!Object.prototype.hasOwnProperty.call(parsed, 'data')) return fallback;
      return parsed.data;
    } catch (_err) {
      return fallback;
    }
  }

  function saveEnvelope(key, data) {
    var envelope = {
      moduleId: 'shell',
      schemaVersion: CONFIG.schemaVersion,
      exportedAt: new Date().toISOString(),
      data: data
    };
    try {
      window.localStorage.setItem(key, JSON.stringify(envelope));
      return true;
    } catch (_err) {
      return false;
    }
  }

  function loadSettings() {
    var defaults = {
      muted: true,
      theme: CONFIG.defaultTheme,
      tileSleeping: {}
    };
    var stored = loadEnvelope(CONFIG.storageSettingsKey, null);
    if (!stored || typeof stored !== 'object') {
      return defaults;
    }
    return {
      // Silent by default invariant: always boot muted on page load.
      muted: true,
      theme: typeof stored.theme === 'string' ? stored.theme : CONFIG.defaultTheme,
      tileSleeping:
        stored.tileSleeping && typeof stored.tileSleeping === 'object'
          ? stored.tileSleeping
          : {}
    };
  }

  function saveSettings() {
    var tileSleeping = {};
    mountedTiles.forEach(function (tile, id) {
      if (tile.manifest.pauseWhenHidden && tile.sleeping) {
        tileSleeping[id] = true;
      }
    });
    saveEnvelope(CONFIG.storageSettingsKey, {
      muted: globalMuted,
      theme: CONFIG.defaultTheme,
      tileSleeping: tileSleeping
    });
  }

  function normalizeEntryPath(entry) {
    var raw = typeof entry === 'string' && entry.trim() ? entry.trim() : 'index.html';
    raw = raw.replace(/\\/g, '/').replace(/^(\.\/)+/, '');
    if (raw.charAt(0) === '/' || raw.indexOf('..') !== -1 || raw.indexOf(':') !== -1) {
      return 'index.html';
    }
    return raw;
  }

  function validateManifest(id, raw) {
    if (!raw || typeof raw !== 'object') {
      return null;
    }
    var status = typeof raw.status === 'string' ? raw.status.toLowerCase() : 'active';
    var defaultSize = raw.defaultSize && typeof raw.defaultSize === 'object' ? raw.defaultSize : {};
    var minSize = raw.minSize && typeof raw.minSize === 'object' ? raw.minSize : {};

    return {
      id: id,
      title: typeof raw.title === 'string' && raw.title.trim() ? raw.title.trim() : id,
      description: typeof raw.description === 'string' ? raw.description.trim() : '',
      stack: typeof raw.stack === 'string' ? raw.stack : 'vanilla',
      entry: normalizeEntryPath(raw.entry),
      status: status,
      audio: Boolean(raw.audio),
      pauseWhenHidden: Boolean(raw.pauseWhenHidden),
      storagePrefix:
        typeof raw.storagePrefix === 'string'
          ? raw.storagePrefix
          : 'fidget.' + id + '.v1.',
      defaultSize: {
        w: Math.max(2, Math.min(CONFIG.gridColumns, Number(defaultSize.w) || 6)),
        h: Math.max(2, Number(defaultSize.h) || 5)
      },
      minSize: {
        w: Math.max(2, Math.min(CONFIG.gridColumns, Number(minSize.w) || 3)),
        h: Math.max(2, Number(minSize.h) || 3)
      }
    };
  }

  function fetchRegistry() {
    return fetch(CONFIG.modulesIndexUrl, { cache: 'no-store' })
      .then(function (res) {
        if (!res.ok) {
          throw new Error('Failed to load modules/index.json (HTTP ' + res.status + ')');
        }
        return res.json();
      })
      .then(function (indexData) {
        var ids = Array.isArray(indexData && indexData.modules) ? indexData.modules : [];
        var fetches = ids
          .filter(function (id) {
            return typeof id === 'string' && /^[a-z0-9][a-z0-9-_]*$/.test(id);
          })
          .map(function (id) {
            var url = './modules/' + encodeURIComponent(id) + '/toy.json';
            return fetch(url, { cache: 'no-store' })
              .then(function (res) {
                if (!res.ok) return null;
                return res.json();
              })
              .then(function (raw) {
                var manifest = validateManifest(id, raw);
                if (!manifest || manifest.status === 'idea') {
                  return null;
                }
                return manifest;
              })
              .catch(function () {
                return null;
              });
          });

        return Promise.all(fetches).then(function (manifests) {
          registry.clear();
          manifests.forEach(function (manifest) {
            if (manifest) {
              registry.set(manifest.id, manifest);
            }
          });
        });
      });
  }

  function postToTile(tile, type, payload) {
    var targetOrigin = getSameOrigin();
    if (!targetOrigin || !tile || !tile.iframe || !tile.iframe.contentWindow) {
      return;
    }
    var msg = Object.assign(
      {
        type: type,
        moduleId: tile.id
      },
      payload || {}
    );
    tile.iframe.contentWindow.postMessage(msg, targetOrigin);
  }

  function getEffectiveSleeping(tile) {
    return Boolean(tile.manifest.pauseWhenHidden && (tile.sleeping || document.hidden));
  }

  function syncGlobalMuteButton() {
    var audioTiles = [];
    mountedTiles.forEach(function (tile) {
      if (tile.manifest.audio) audioTiles.push(tile);
    });

    if (audioTiles.length > 0) {
      globalMuted = audioTiles.every(function (tile) {
        return tile.muted;
      });
    }

    dom.globalMuteBtn.setAttribute('aria-pressed', globalMuted ? 'true' : 'false');
    dom.globalMuteBtn.textContent = globalMuted ? 'Muted' : 'Unmuted';
  }

  function updateTileMuteUI(tile) {
    if (!tile.muteBtn) return;
    tile.muteBtn.setAttribute('aria-pressed', tile.muted ? 'true' : 'false');
    tile.muteBtn.textContent = tile.muted ? 'Muted' : 'Sound On';
    tile.muteBtn.classList.toggle('is-live', !tile.muted);
    tile.muteBtn.title = tile.muted ? 'Unmute this tile' : 'Mute this tile';
  }

  function updateTileSleepUI(tile) {
    if (!tile.sleepBtn) return;
    tile.sleepBtn.setAttribute('aria-pressed', tile.sleeping ? 'true' : 'false');
    tile.sleepBtn.textContent = tile.sleeping ? 'Wake' : 'Sleep';
    tile.sleepBtn.classList.toggle('is-active', tile.sleeping);
    tile.sleepBtn.title = tile.sleeping ? 'Wake this tile' : 'Put this tile to sleep';
    tile.el.classList.toggle('is-sleeping', tile.sleeping);
  }

  function setTileMuted(tile, muted) {
    if (!tile.manifest.audio) return;
    tile.muted = Boolean(muted);
    updateTileMuteUI(tile);
    postToTile(tile, MSG.MUTE, { muted: tile.muted });
    syncGlobalMuteButton();
    saveSettings();
  }

  function setTileSleeping(tile, sleeping) {
    if (!tile.manifest.pauseWhenHidden) return;
    tile.sleeping = Boolean(sleeping);
    updateTileSleepUI(tile);
    postToTile(tile, MSG.SLEEP, { sleeping: getEffectiveSleeping(tile) });
    saveSettings();
  }

  function toggleGlobalMute() {
    var nextMuted = !globalMuted;
    globalMuted = nextMuted;
    mountedTiles.forEach(function (tile) {
      if (tile.manifest.audio) {
        tile.muted = nextMuted;
        updateTileMuteUI(tile);
        postToTile(tile, MSG.MUTE, { muted: nextMuted });
      }
    });
    syncGlobalMuteButton();
    saveSettings();
  }

  function updateEmptyState() {
    dom.emptyState.hidden = mountedTiles.size > 0;
  }

  function readCurrentDesktopLayout() {
    var nodes = grid.getGridItems();
    var layout = [];
    nodes.forEach(function (el) {
      var node = el.gridstackNode;
      if (!node || !node.id || !mountedTiles.has(node.id)) return;
      layout.push({
        id: node.id,
        x: Number(node.x) || 0,
        y: Number(node.y) || 0,
        w: Number(node.w) || 6,
        h: Number(node.h) || 5
      });
    });
    return layout;
  }

  function saveLayout() {
    if (!grid || isRestoring) return;

    var currentColumn = typeof grid.getColumn === 'function' ? grid.getColumn() : CONFIG.gridColumns;
    if (currentColumn >= CONFIG.gridColumns) {
      savedDesktopLayout = readCurrentDesktopLayout();
    } else {
      // Preserve desktop coordinates while temporarily reflowed on a narrow side monitor.
      var byId = new Map();
      savedDesktopLayout.forEach(function (item) {
        byId.set(item.id, item);
      });
      var merged = [];
      mountedTiles.forEach(function (tile, id) {
        if (byId.has(id)) {
          merged.push(byId.get(id));
        } else {
          merged.push({
            id: id,
            x: 0,
            y: 0,
            w: tile.manifest.defaultSize.w,
            h: tile.manifest.defaultSize.h
          });
        }
      });
      savedDesktopLayout = merged;
    }

    saveEnvelope(CONFIG.storageLayoutKey, savedDesktopLayout);
  }

  function buildTileElement(manifest, initialSleeping) {
    var itemEl = document.createElement('div');
    itemEl.className = 'grid-stack-item';
    itemEl.setAttribute('data-module-id', manifest.id);

    var contentEl = document.createElement('div');
    contentEl.className = 'grid-stack-item-content';

    var headerEl = document.createElement('div');
    headerEl.className = 'tile-header';

    var leftEl = document.createElement('div');
    leftEl.className = 'tile-header-left';

    var titleEl = document.createElement('span');
    titleEl.className = 'tile-title';
    titleEl.textContent = manifest.title;

    var badgeEl = document.createElement('span');
    badgeEl.className = 'tile-badge';

    leftEl.appendChild(titleEl);
    leftEl.appendChild(badgeEl);

    var controlsEl = document.createElement('div');
    controlsEl.className = 'tile-controls';

    var tile = {
      id: manifest.id,
      manifest: manifest,
      el: itemEl,
      iframe: null,
      badgeEl: badgeEl,
      muteBtn: null,
      sleepBtn: null,
      muted: true,
      sleeping: Boolean(manifest.pauseWhenHidden && initialSleeping)
    };

    if (manifest.audio) {
      var muteBtn = document.createElement('button');
      muteBtn.type = 'button';
      muteBtn.className = 'tile-btn';
      muteBtn.addEventListener('click', function (event) {
        event.stopPropagation();
        setTileMuted(tile, !tile.muted);
      });
      tile.muteBtn = muteBtn;
      controlsEl.appendChild(muteBtn);
    }

    if (manifest.pauseWhenHidden) {
      var sleepBtn = document.createElement('button');
      sleepBtn.type = 'button';
      sleepBtn.className = 'tile-btn';
      sleepBtn.addEventListener('click', function (event) {
        event.stopPropagation();
        setTileSleeping(tile, !tile.sleeping);
      });
      tile.sleepBtn = sleepBtn;
      controlsEl.appendChild(sleepBtn);
    }

    var removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'tile-btn tile-btn-close';
    removeBtn.setAttribute('aria-label', 'Remove ' + manifest.title);
    removeBtn.title = 'Remove tile';
    removeBtn.innerHTML = '&times;';
    removeBtn.addEventListener('click', function (event) {
      event.stopPropagation();
      unmountModule(manifest.id);
    });
    controlsEl.appendChild(removeBtn);

    headerEl.appendChild(leftEl);
    headerEl.appendChild(controlsEl);

    var bodyEl = document.createElement('div');
    bodyEl.className = 'tile-body';

    var iframe = document.createElement('iframe');
    iframe.className = 'tile-frame';
    iframe.title = manifest.title;
    iframe.src = './modules/' + encodeURIComponent(manifest.id) + '/' + manifest.entry;
    iframe.setAttribute('loading', 'eager');
    tile.iframe = iframe;

    bodyEl.appendChild(iframe);
    contentEl.appendChild(headerEl);
    contentEl.appendChild(bodyEl);
    itemEl.appendChild(contentEl);

    updateTileMuteUI(tile);
    updateTileSleepUI(tile);

    return tile;
  }

  function mountModule(id, placement, opts) {
    var manifest = registry.get(id);
    if (!manifest || mountedTiles.has(id)) {
      return false;
    }
    var options = opts || {};
    var tile = buildTileElement(manifest, Boolean(options.sleeping));

    var widgetOpts = {
      el: tile.el,
      id: manifest.id,
      w: placement && Number(placement.w) ? Number(placement.w) : manifest.defaultSize.w,
      h: placement && Number(placement.h) ? Number(placement.h) : manifest.defaultSize.h,
      minW: manifest.minSize.w,
      minH: manifest.minSize.h
    };

    if (placement && typeof placement.x === 'number' && typeof placement.y === 'number') {
      widgetOpts.x = placement.x;
      widgetOpts.y = placement.y;
    } else {
      widgetOpts.autoPosition = true;
    }

    mountedTiles.set(id, tile);
    grid.addWidget(widgetOpts);
    updateEmptyState();
    syncGlobalMuteButton();
    renderDrawer();

    if (!options.silent) {
      saveLayout();
    }
    return true;
  }

  function unmountModule(id) {
    var tile = mountedTiles.get(id);
    if (!tile) return;
    mountedTiles.delete(id);
    grid.removeWidget(tile.el, true);
    updateEmptyState();
    syncGlobalMuteButton();
    renderDrawer();
    saveLayout();
    saveSettings();
  }

  function getStarterLayout() {
    var starters = [];
    CONFIG.defaultStarterLayout.forEach(function (entry) {
      if (registry.has(entry.id)) {
        starters.push(Object.assign({}, entry));
      }
    });
    if (starters.length === 0) {
      registry.forEach(function (manifest) {
        starters.push({
          id: manifest.id,
          w: manifest.defaultSize.w,
          h: manifest.defaultSize.h
        });
      });
    }
    return starters;
  }

  function applyLayout(items, tileSleepingMap) {
    isRestoring = true;
    try {
      grid.removeAll(true);
      mountedTiles.clear();
      grid.batchUpdate();
      items.forEach(function (entry) {
        if (!entry || typeof entry.id !== 'string' || !registry.has(entry.id)) return;
        var sleeping = Boolean(tileSleepingMap && tileSleepingMap[entry.id]);
        mountModule(entry.id, entry, { sleeping: sleeping, silent: true });
      });
      grid.batchUpdate(false);
    } finally {
      isRestoring = false;
    }
    updateEmptyState();
    syncGlobalMuteButton();
    renderDrawer();
  }

  function resetLayout() {
    try {
      window.localStorage.removeItem(CONFIG.storageLayoutKey);
    } catch (_err) {
      // Ignore storage errors
    }
    globalMuted = true;
    var starter = getStarterLayout();
    savedDesktopLayout = starter.slice();
    applyLayout(starter, {});
    saveLayout();
    saveSettings();
  }

  function setDrawerOpen(open) {
    var shouldOpen = Boolean(open);
    dom.drawer.classList.toggle('is-open', shouldOpen);
    dom.drawerBackdrop.classList.toggle('is-open', shouldOpen);
    dom.drawer.setAttribute('aria-hidden', shouldOpen ? 'false' : 'true');
    dom.drawerBackdrop.setAttribute('aria-hidden', shouldOpen ? 'false' : 'true');
    dom.addModuleBtn.setAttribute('aria-expanded', shouldOpen ? 'true' : 'false');
    if (shouldOpen) {
      renderDrawer();
      dom.closeDrawerBtn.focus();
    }
  }

  function renderDrawer() {
    if (!dom.drawerList) return;
    dom.drawerList.textContent = '';

    if (registry.size === 0) {
      var empty = document.createElement('p');
      empty.className = 'drawer-empty';
      empty.textContent = 'No active modules found in modules/index.json.';
      dom.drawerList.appendChild(empty);
      return;
    }

    registry.forEach(function (manifest) {
      var isMounted = mountedTiles.has(manifest.id);

      var card = document.createElement('article');
      card.className = 'module-card';

      var top = document.createElement('div');
      top.className = 'module-card-top';

      var title = document.createElement('span');
      title.className = 'module-card-title';
      title.textContent = manifest.title;

      var actionBtn = document.createElement('button');
      actionBtn.type = 'button';
      actionBtn.className = isMounted ? 'dock-btn' : 'dock-btn dock-btn-accent';
      actionBtn.textContent = isMounted ? 'Mounted' : 'Add';
      actionBtn.disabled = isMounted;
      if (!isMounted) {
        actionBtn.addEventListener('click', function () {
          mountModule(manifest.id, null);
        });
      }

      top.appendChild(title);
      top.appendChild(actionBtn);
      card.appendChild(top);

      if (manifest.description) {
        var desc = document.createElement('p');
        desc.className = 'module-card-desc';
        desc.textContent = manifest.description;
        card.appendChild(desc);
      }

      var meta = document.createElement('div');
      meta.className = 'module-card-meta';

      var tags = document.createElement('div');
      tags.className = 'module-tags';

      var stackTag = document.createElement('span');
      stackTag.className = 'module-tag';
      stackTag.textContent = manifest.stack;
      tags.appendChild(stackTag);

      if (manifest.audio) {
        var audioTag = document.createElement('span');
        audioTag.className = 'module-tag';
        audioTag.textContent = 'audio';
        tags.appendChild(audioTag);
      }

      if (manifest.pauseWhenHidden) {
        var sleepTag = document.createElement('span');
        sleepTag.className = 'module-tag';
        sleepTag.textContent = 'sleepable';
        tags.appendChild(sleepTag);
      }

      meta.appendChild(tags);
      card.appendChild(meta);
      dom.drawerList.appendChild(card);
    });
  }

  function findTileBySource(sourceWindow) {
    var found = null;
    mountedTiles.forEach(function (tile) {
      if (tile.iframe && tile.iframe.contentWindow === sourceWindow) {
        found = tile;
      }
    });
    return found;
  }

  function handleMessage(event) {
    var expectedOrigin = getSameOrigin();
    if (!expectedOrigin || event.origin !== expectedOrigin) {
      return;
    }
    var msg = event.data;
    if (!msg || typeof msg !== 'object' || typeof msg.type !== 'string') {
      return;
    }
    var tile = findTileBySource(event.source);
    if (!tile) {
      return;
    }

    if (msg.type === MSG.READY) {
      postToTile(tile, MSG.INIT, {
        muted: tile.manifest.audio ? tile.muted : true,
        sleeping: getEffectiveSleeping(tile),
        theme: CONFIG.defaultTheme,
        settings: {
          title: tile.manifest.title,
          audio: tile.manifest.audio,
          pauseWhenHidden: tile.manifest.pauseWhenHidden
        }
      });
      return;
    }

    if (msg.type === MSG.BADGE) {
      var text = msg.text === null || msg.text === undefined ? '' : String(msg.text).trim();
      tile.badgeEl.textContent = text.slice(0, 24);
    }
  }

  function handleVisibilityChange() {
    mountedTiles.forEach(function (tile) {
      if (tile.manifest.pauseWhenHidden) {
        postToTile(tile, MSG.SLEEP, { sleeping: getEffectiveSleeping(tile) });
      }
    });
  }

  function initGrid() {
    grid = GridStack.init(
      {
        column: CONFIG.gridColumns,
        cellHeight: CONFIG.cellHeight,
        margin: CONFIG.margin,
        float: true,
        draggable: { handle: '.tile-header' },
        resizable: { handles: 'e,se,s,sw,w' },
        columnOpts: {
          breakpointForWindow: true,
          breakpoints: [{ w: CONFIG.narrowBreakpoint, c: 1 }],
          layout: 'list'
        }
      },
      dom.grid
    );

    grid.on('dragstart resizestart', function () {
      document.body.classList.add('is-grid-interacting');
    });

    grid.on('dragstop resizestop', function () {
      document.body.classList.remove('is-grid-interacting');
      saveLayout();
    });

    grid.on('change', function () {
      if (!isRestoring) {
        saveLayout();
      }
    });

    window.addEventListener('blur', function () {
      document.body.classList.remove('is-grid-interacting');
    });
  }

  function bindEvents() {
    dom.addModuleBtn.addEventListener('click', function () {
      setDrawerOpen(!dom.drawer.classList.contains('is-open'));
    });
    dom.closeDrawerBtn.addEventListener('click', function () {
      setDrawerOpen(false);
    });
    dom.drawerBackdrop.addEventListener('click', function () {
      setDrawerOpen(false);
    });
    dom.globalMuteBtn.addEventListener('click', toggleGlobalMute);
    dom.resetLayoutBtn.addEventListener('click', resetLayout);

    window.addEventListener('message', handleMessage);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && dom.drawer.classList.contains('is-open')) {
        setDrawerOpen(false);
      }
    });
  }

  function boot() {
    dom.grid = document.getElementById('grid');
    dom.emptyState = document.getElementById('empty-state');
    dom.notice = document.getElementById('shell-notice');
    dom.addModuleBtn = document.getElementById('btn-add-module');
    dom.closeDrawerBtn = document.getElementById('btn-close-drawer');
    dom.globalMuteBtn = document.getElementById('btn-global-mute');
    dom.resetLayoutBtn = document.getElementById('btn-reset-layout');
    dom.drawer = document.getElementById('module-drawer');
    dom.drawerBackdrop = document.getElementById('drawer-backdrop');
    dom.drawerList = document.getElementById('drawer-list');

    if (typeof window.GridStack === 'undefined') {
      showNotice('GridStack failed to load from ./shell/vendor/gridstack-all.min.js.');
      return;
    }

    initGrid();
    bindEvents();

    var settings = loadSettings();
    globalMuted = true; // Silent by default invariant

    fetchRegistry()
      .then(function () {
        var saved = loadEnvelope(CONFIG.storageLayoutKey, null);
        var layoutToApply;

        if (Array.isArray(saved)) {
          layoutToApply = saved.filter(function (entry) {
            return entry && typeof entry.id === 'string' && registry.has(entry.id);
          });
          savedDesktopLayout = layoutToApply.slice();
        } else {
          layoutToApply = getStarterLayout();
          savedDesktopLayout = layoutToApply.slice();
        }

        applyLayout(layoutToApply, settings.tileSleeping);
        if (!Array.isArray(saved) && layoutToApply.length > 0) {
          saveLayout();
        }
      })
      .catch(function (err) {
        showNotice(
          'Could not load module registry. Serve Figgy over http://127.0.0.1:8000 (' +
            err.message +
            ').'
        );
      });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
