(function () {
  "use strict";

  var CONFIG = Object.freeze({
    schemaVersion: 1,
    storageLayoutKey: "fidget.shell.v1.layout",
    storageSettingsKey: "fidget.shell.v1.settings",
    modulesIndexUrl: "./modules/index.json",
    gridColumns: 12,
    cellHeight: 70,
    margin: 8,
    narrowBreakpoint: 720,
    defaultTheme: "dark",
    defaultStarterLayout: [{ id: "protect-the-king", x: 0, y: 0, w: 12, h: 8 }],
  });

  var MSG = Object.freeze({
    READY: "fidget:ready",
    INIT: "fidget:init",
    MUTE: "fidget:mute",
    SLEEP: "fidget:sleep",
    THEME: "fidget:theme",
    BADGE: "fidget:badge",
  });

  var grid = null;
  var registry = new Map();
  var mountedTiles = new Map(); // id -> tile state
  var savedDesktopLayout = []; // [{ id, x, y, w, h }]
  var minimizedIds = new Set();
  var focusedId = null;
  var globalMuted = true; // Always starts muted on load
  var isRestoring = false;

  var dom = {};

  function getSameOrigin() {
    var origin = window.location.origin;
    if (!origin || origin === "null") {
      return null;
    }
    return origin;
  }

  function showNotice(message) {
    if (!dom.notice) return;
    if (!message) {
      dom.notice.hidden = true;
      dom.notice.textContent = "";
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
      if (!parsed || typeof parsed !== "object") return fallback;
      if (parsed.schemaVersion !== CONFIG.schemaVersion) return fallback;
      if (!Object.prototype.hasOwnProperty.call(parsed, "data"))
        return fallback;
      return parsed.data;
    } catch (_err) {
      return fallback;
    }
  }

  function saveEnvelope(key, data) {
    var envelope = {
      moduleId: "shell",
      schemaVersion: CONFIG.schemaVersion,
      exportedAt: new Date().toISOString(),
      data: data,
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
      tileSleeping: {},
    };
    var stored = loadEnvelope(CONFIG.storageSettingsKey, null);
    if (!stored || typeof stored !== "object") {
      return defaults;
    }
    return {
      // Silent by default invariant: always boot muted on page load.
      muted: true,
      theme:
        typeof stored.theme === "string" ? stored.theme : CONFIG.defaultTheme,
      tileSleeping:
        stored.tileSleeping && typeof stored.tileSleeping === "object"
          ? stored.tileSleeping
          : {},
    };
  }

  function saveSettings() {
    var tileSleeping = {};
    mountedTiles.forEach(function (tile, id) {
      if (tile.manifest.pauseWhenHidden && tile.userSlept) {
        tileSleeping[id] = true;
      }
    });
    saveEnvelope(CONFIG.storageSettingsKey, {
      muted: globalMuted,
      theme: CONFIG.defaultTheme,
      tileSleeping: tileSleeping,
    });
  }

  function normalizeEntryPath(entry) {
    var raw =
      typeof entry === "string" && entry.trim() ? entry.trim() : "index.html";
    raw = raw.replace(/\\/g, "/").replace(/^(\.\/)+/, "");
    if (
      raw.charAt(0) === "/" ||
      raw.indexOf("..") !== -1 ||
      raw.indexOf(":") !== -1
    ) {
      return "index.html";
    }
    return raw;
  }

  function validateManifest(id, raw) {
    if (!raw || typeof raw !== "object") {
      return null;
    }
    var status =
      typeof raw.status === "string" ? raw.status.toLowerCase() : "active";
    var defaultSize =
      raw.defaultSize && typeof raw.defaultSize === "object"
        ? raw.defaultSize
        : {};
    var minSize =
      raw.minSize && typeof raw.minSize === "object" ? raw.minSize : {};

    return {
      id: id,
      title:
        typeof raw.title === "string" && raw.title.trim()
          ? raw.title.trim()
          : id,
      description:
        typeof raw.description === "string" ? raw.description.trim() : "",
      stack: typeof raw.stack === "string" ? raw.stack : "vanilla",
      entry: normalizeEntryPath(raw.entry),
      status: status,
      audio: Boolean(raw.audio),
      pauseWhenHidden: Boolean(raw.pauseWhenHidden),
      storagePrefix:
        typeof raw.storagePrefix === "string"
          ? raw.storagePrefix
          : "fidget." + id + ".v1.",
      defaultSize: {
        w: Math.max(
          2,
          Math.min(CONFIG.gridColumns, Number(defaultSize.w) || 6)
        ),
        h: Math.max(2, Number(defaultSize.h) || 5),
      },
      minSize: {
        w: Math.max(2, Math.min(CONFIG.gridColumns, Number(minSize.w) || 3)),
        h: Math.max(2, Number(minSize.h) || 3),
      },
    };
  }

  function fetchRegistry() {
    return fetch(CONFIG.modulesIndexUrl, { cache: "no-store" })
      .then(function (res) {
        if (!res.ok) {
          throw new Error(
            "Failed to load modules/index.json (HTTP " + res.status + ")"
          );
        }
        return res.json();
      })
      .then(function (indexData) {
        var ids = Array.isArray(indexData && indexData.modules)
          ? indexData.modules
          : [];
        var fetches = ids
          .filter(function (id) {
            return typeof id === "string" && /^[a-z0-9][a-z0-9-_]*$/.test(id);
          })
          .map(function (id) {
            var url = "./modules/" + encodeURIComponent(id) + "/toy.json";
            return fetch(url, { cache: "no-store" })
              .then(function (res) {
                if (!res.ok) return null;
                return res.json();
              })
              .then(function (raw) {
                var manifest = validateManifest(id, raw);
                if (!manifest || manifest.status === "idea") {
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
        moduleId: tile.id,
      },
      payload || {}
    );
    tile.iframe.contentWindow.postMessage(msg, targetOrigin);
  }

  function isTileHiddenOnBoard(tileId) {
    if (minimizedIds.has(tileId)) {
      return true;
    }
    if (focusedId !== null && focusedId !== tileId) {
      return true;
    }
    return false;
  }

  function getEffectiveSleeping(tile) {
    return Boolean(
      tile.manifest.pauseWhenHidden &&
        (tile.userSlept || tile.autoSlept || document.hidden)
    );
  }

  function syncTileSleepState(tile, forcePost) {
    if (!tile) return;
    var shouldAutoSleep = isTileHiddenOnBoard(tile.id);
    tile.autoSlept = shouldAutoSleep;

    if (tile.sleepBtn) {
      tile.sleepBtn.setAttribute(
        "aria-pressed",
        tile.userSlept ? "true" : "false"
      );
      tile.sleepBtn.textContent = tile.userSlept ? "Wake" : "Sleep";
      tile.sleepBtn.classList.toggle("is-active", tile.userSlept);
      tile.sleepBtn.title = tile.userSlept
        ? "Wake this tile"
        : "Put this tile to sleep";
    }
    tile.el.classList.toggle("is-sleeping", tile.userSlept);

    if (!tile.manifest.pauseWhenHidden) return;
    var effective = getEffectiveSleeping(tile);
    if (forcePost || tile.lastSentSleeping !== effective) {
      tile.lastSentSleeping = effective;
      postToTile(tile, MSG.SLEEP, { sleeping: effective });
    }
  }

  function syncAllSleepStates(forcePost) {
    mountedTiles.forEach(function (tile) {
      syncTileSleepState(tile, forcePost);
    });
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

    dom.globalMuteBtn.setAttribute(
      "aria-pressed",
      globalMuted ? "true" : "false"
    );
    dom.globalMuteBtn.textContent = globalMuted ? "Muted" : "Unmuted";
  }

  function updateTileMuteUI(tile) {
    if (!tile.muteBtn) return;
    tile.muteBtn.setAttribute("aria-pressed", tile.muted ? "true" : "false");
    tile.muteBtn.textContent = tile.muted ? "Muted" : "Sound On";
    tile.muteBtn.classList.toggle("is-live", !tile.muted);
    tile.muteBtn.title = tile.muted ? "Unmute this tile" : "Mute this tile";
  }

  function setTileMuted(tile, muted) {
    if (!tile.manifest.audio) return;
    tile.muted = Boolean(muted);
    updateTileMuteUI(tile);
    postToTile(tile, MSG.MUTE, { muted: tile.muted });
    syncGlobalMuteButton();
    saveSettings();
  }

  function setTileUserSlept(tile, slept) {
    if (!tile.manifest.pauseWhenHidden) return;
    tile.userSlept = Boolean(slept);
    syncTileSleepState(tile, true);
    renderDockTabs();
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
    var visibleCount = 0;
    mountedTiles.forEach(function (_tile, id) {
      if (!minimizedIds.has(id)) {
        visibleCount += 1;
      }
    });

    if (mountedTiles.size === 0) {
      dom.emptyTitle.textContent = "No modules mounted";
      dom.emptyDesc.textContent =
        "Open + Add Module to place a tile on your board, or click Reset Layout to restore the starter layout.";
      dom.emptyState.hidden = false;
    } else if (visibleCount === 0 && focusedId === null) {
      dom.emptyTitle.textContent = "All open tiles are minimized";
      dom.emptyDesc.textContent =
        "Click any tab in the bar above to restore a tile right where you left it.";
      dom.emptyState.hidden = false;
    } else {
      dom.emptyState.hidden = true;
    }
  }

  function syncWindowModeClasses() {
    var inFocus = focusedId !== null && mountedTiles.has(focusedId);
    if (!inFocus) {
      focusedId = null;
    }

    document.body.classList.toggle("is-focus-mode", inFocus);
    dom.dashboard.classList.toggle("workspace-focused", inFocus);

    if (grid) {
      grid.enableMove(!inFocus);
      grid.enableResize(!inFocus);
    }

    mountedTiles.forEach(function (tile, id) {
      var isFocused = inFocus && id === focusedId;
      var isMinimized = !isFocused && minimizedIds.has(id);
      var isHiddenByFocus = inFocus && !isFocused;

      tile.el.classList.toggle("is-focused", isFocused);
      tile.el.classList.toggle("is-minimized", isMinimized);
      tile.el.classList.toggle("is-hidden-by-focus", isHiddenByFocus);
      tile.el.setAttribute(
        "aria-hidden",
        isMinimized || isHiddenByFocus ? "true" : "false"
      );

      if (tile.focusBtn) {
        tile.focusBtn.textContent = isFocused ? "\u2921" : "\u2922";
        tile.focusBtn.classList.toggle("is-active", isFocused);
        tile.focusBtn.setAttribute(
          "aria-pressed",
          isFocused ? "true" : "false"
        );
        tile.focusBtn.setAttribute(
          "aria-label",
          isFocused ? "Exit focus mode" : "Focus " + tile.manifest.title
        );
        tile.focusBtn.title = isFocused
          ? "Exit focus mode (Grid View)"
          : "Focus / Fullscreen";
      }
    });

    syncAllSleepStates(false);
    renderDockTabs();
    updateEmptyState();
  }

  function renderDockTabs() {
    if (!dom.dockTabs) return;
    var inFocus = focusedId !== null && mountedTiles.has(focusedId);
    var hasMinimized = minimizedIds.size > 0;

    if (!inFocus && !hasMinimized) {
      dom.dockTabs.hidden = true;
      dom.dockTabs.textContent = "";
      return;
    }

    dom.dockTabs.textContent = "";
    var listEl = document.createElement("div");
    listEl.className = "dock-tabs-list";

    if (!inFocus && hasMinimized) {
      var label = document.createElement("span");
      label.className = "dock-tabs-label";
      label.textContent = "Minimized:";
      listEl.appendChild(label);
    }

    mountedTiles.forEach(function (tile, id) {
      var isMin = minimizedIds.has(id);
      var isAct = inFocus && id === focusedId;
      if (!inFocus && !isMin) return;

      var tab = document.createElement("button");
      tab.type = "button";
      tab.className =
        "dock-tab" +
        (isAct ? " is-active" : "") +
        (isMin ? " is-minimized" : "");
      tab.setAttribute("role", "tab");
      tab.setAttribute("aria-selected", isAct ? "true" : "false");
      tab.title = isMin
        ? "Restore " + tile.manifest.title
        : isAct
        ? tile.manifest.title + " (focused)"
        : "Switch focus to " + tile.manifest.title;

      var dot = document.createElement("span");
      dot.className =
        "dock-tab-dot" +
        (isAct ? " is-active" : "") +
        (getEffectiveSleeping(tile) ? " is-sleeping" : "");
      tab.appendChild(dot);

      var titleSpan = document.createElement("span");
      titleSpan.className = "dock-tab-title";
      titleSpan.textContent = tile.manifest.title;
      tab.appendChild(titleSpan);

      if (tile.badgeText) {
        var badgeSpan = document.createElement("span");
        badgeSpan.className = "dock-tab-badge";
        badgeSpan.textContent = tile.badgeText;
        tab.appendChild(badgeSpan);
      }

      tab.addEventListener("click", function () {
        if (inFocus) {
          focusModule(id);
        } else {
          restoreModule(id);
        }
      });

      listEl.appendChild(tab);
    });

    dom.dockTabs.appendChild(listEl);

    if (inFocus) {
      var exitBtn = document.createElement("button");
      exitBtn.type = "button";
      exitBtn.className = "dock-btn dock-tabs-exit";
      exitBtn.textContent = "Grid View";
      exitBtn.addEventListener("click", exitFocusMode);
      dom.dockTabs.appendChild(exitBtn);
    }

    dom.dockTabs.hidden = false;
  }

  function minimizeModule(id) {
    if (!mountedTiles.has(id)) return;
    minimizedIds.add(id);
    if (focusedId === id) {
      focusedId = null;
    }
    syncWindowModeClasses();
    saveLayout();
  }

  function restoreModule(id) {
    if (!mountedTiles.has(id)) return;
    minimizedIds.delete(id);
    syncWindowModeClasses();
    saveLayout();
  }

  function focusModule(id) {
    if (!mountedTiles.has(id)) return;
    minimizedIds.delete(id);
    focusedId = id;
    syncWindowModeClasses();
    saveLayout();
  }

  function toggleFocusModule(id) {
    if (!mountedTiles.has(id)) return;
    if (focusedId === id) {
      exitFocusMode();
    } else {
      focusModule(id);
    }
  }

  function exitFocusMode() {
    if (focusedId === null) return;
    focusedId = null;
    syncWindowModeClasses();
    saveLayout();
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
        h: Number(node.h) || 5,
      });
    });
    return layout;
  }

  function saveLayout() {
    if (!grid || isRestoring) return;

    var currentColumn =
      typeof grid.getColumn === "function"
        ? grid.getColumn()
        : CONFIG.gridColumns;

    // Never overwrite saved desktop coordinates while in Focus mode or narrow reflow.
    if (focusedId === null && currentColumn >= CONFIG.gridColumns) {
      savedDesktopLayout = readCurrentDesktopLayout();
    } else {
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
            h: tile.manifest.defaultSize.h,
          });
        }
      });
      savedDesktopLayout = merged;
    }

    var activeMin = [];
    minimizedIds.forEach(function (id) {
      if (mountedTiles.has(id)) activeMin.push(id);
    });

    saveEnvelope(CONFIG.storageLayoutKey, {
      items: savedDesktopLayout,
      minimizedIds: activeMin,
      focusedId: focusedId && mountedTiles.has(focusedId) ? focusedId : null,
    });
  }

  function buildTileElement(manifest, initialUserSlept) {
    var itemEl = document.createElement("div");
    itemEl.className = "grid-stack-item";
    itemEl.setAttribute("data-module-id", manifest.id);

    var contentEl = document.createElement("div");
    contentEl.className = "grid-stack-item-content";

    var headerEl = document.createElement("div");
    headerEl.className = "tile-header";

    var leftEl = document.createElement("div");
    leftEl.className = "tile-header-left";

    var titleEl = document.createElement("span");
    titleEl.className = "tile-title";
    titleEl.textContent = manifest.title;

    var badgeEl = document.createElement("span");
    badgeEl.className = "tile-badge";

    leftEl.appendChild(titleEl);
    leftEl.appendChild(badgeEl);

    var controlsEl = document.createElement("div");
    controlsEl.className = "tile-controls";

    var tile = {
      id: manifest.id,
      manifest: manifest,
      el: itemEl,
      iframe: null,
      badgeEl: badgeEl,
      badgeText: "",
      muteBtn: null,
      sleepBtn: null,
      focusBtn: null,
      muted: true,
      userSlept: Boolean(manifest.pauseWhenHidden && initialUserSlept),
      autoSlept: false,
      lastSentSleeping: null,
    };

    if (manifest.audio) {
      var muteBtn = document.createElement("button");
      muteBtn.type = "button";
      muteBtn.className = "tile-btn";
      muteBtn.addEventListener("click", function (event) {
        event.stopPropagation();
        setTileMuted(tile, !tile.muted);
      });
      tile.muteBtn = muteBtn;
      controlsEl.appendChild(muteBtn);
    }

    if (manifest.pauseWhenHidden) {
      var sleepBtn = document.createElement("button");
      sleepBtn.type = "button";
      sleepBtn.className = "tile-btn";
      sleepBtn.addEventListener("click", function (event) {
        event.stopPropagation();
        setTileUserSlept(tile, !tile.userSlept);
      });
      tile.sleepBtn = sleepBtn;
      controlsEl.appendChild(sleepBtn);
    }

    var minBtn = document.createElement("button");
    minBtn.type = "button";
    minBtn.className = "tile-btn tile-btn-win";
    minBtn.textContent = "\u2212";
    minBtn.setAttribute("aria-label", "Minimize " + manifest.title);
    minBtn.title = "Minimize to bar";
    minBtn.addEventListener("click", function (event) {
      event.stopPropagation();
      minimizeModule(manifest.id);
    });
    controlsEl.appendChild(minBtn);

    var focusBtn = document.createElement("button");
    focusBtn.type = "button";
    focusBtn.className = "tile-btn tile-btn-win";
    focusBtn.textContent = "\u2922";
    focusBtn.setAttribute("aria-pressed", "false");
    focusBtn.setAttribute("aria-label", "Focus " + manifest.title);
    focusBtn.title = "Focus / Fullscreen";
    focusBtn.addEventListener("click", function (event) {
      event.stopPropagation();
      toggleFocusModule(manifest.id);
    });
    tile.focusBtn = focusBtn;
    controlsEl.appendChild(focusBtn);

    var removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.className = "tile-btn tile-btn-close";
    removeBtn.setAttribute("aria-label", "Remove " + manifest.title);
    removeBtn.title = "Remove tile";
    removeBtn.textContent = "\u00d7";
    removeBtn.addEventListener("click", function (event) {
      event.stopPropagation();
      unmountModule(manifest.id);
    });
    controlsEl.appendChild(removeBtn);

    headerEl.addEventListener("dblclick", function (event) {
      if (
        event.target &&
        event.target.closest &&
        event.target.closest(".tile-controls")
      ) {
        return;
      }
      toggleFocusModule(manifest.id);
    });

    headerEl.appendChild(leftEl);
    headerEl.appendChild(controlsEl);

    var bodyEl = document.createElement("div");
    bodyEl.className = "tile-body";

    var iframe = document.createElement("iframe");
    iframe.className = "tile-frame";
    iframe.title = manifest.title;
    iframe.src =
      "./modules/" + encodeURIComponent(manifest.id) + "/" + manifest.entry;
    iframe.setAttribute("loading", "eager");
    tile.iframe = iframe;

    bodyEl.appendChild(iframe);
    contentEl.appendChild(headerEl);
    contentEl.appendChild(bodyEl);
    itemEl.appendChild(contentEl);

    updateTileMuteUI(tile);
    syncTileSleepState(tile, false);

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
      w:
        placement && Number(placement.w)
          ? Number(placement.w)
          : manifest.defaultSize.w,
      h:
        placement && Number(placement.h)
          ? Number(placement.h)
          : manifest.defaultSize.h,
      minW: manifest.minSize.w,
      minH: manifest.minSize.h,
    };

    if (
      placement &&
      typeof placement.x === "number" &&
      typeof placement.y === "number"
    ) {
      widgetOpts.x = placement.x;
      widgetOpts.y = placement.y;
    } else {
      widgetOpts.autoPosition = true;
    }

    mountedTiles.set(id, tile);
    grid.addWidget(widgetOpts);

    if (options.openFull) {
      focusedId = id;
      minimizedIds.delete(id);
    }

    syncWindowModeClasses();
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
    minimizedIds.delete(id);
    if (focusedId === id) {
      focusedId = null;
    }
    grid.removeWidget(tile.el, true);
    syncWindowModeClasses();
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
          h: manifest.defaultSize.h,
        });
      });
    }
    return starters;
  }

  function applyLayout(items, tileSleepingMap, savedMinIds, savedFocusId) {
    isRestoring = true;
    try {
      grid.removeAll(true);
      mountedTiles.clear();
      minimizedIds.clear();
      focusedId = null;

      grid.batchUpdate();
      items.forEach(function (entry) {
        if (!entry || typeof entry.id !== "string" || !registry.has(entry.id))
          return;
        var userSlept = Boolean(tileSleepingMap && tileSleepingMap[entry.id]);
        mountModule(entry.id, entry, { sleeping: userSlept, silent: true });
      });
      grid.batchUpdate(false);

      if (Array.isArray(savedMinIds)) {
        savedMinIds.forEach(function (id) {
          if (typeof id === "string" && mountedTiles.has(id)) {
            minimizedIds.add(id);
          }
        });
      }
      if (typeof savedFocusId === "string" && mountedTiles.has(savedFocusId)) {
        focusedId = savedFocusId;
        minimizedIds.delete(savedFocusId);
      }
    } finally {
      isRestoring = false;
    }

    syncWindowModeClasses();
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
    applyLayout(starter, {}, [], null);
    saveLayout();
    saveSettings();
  }

  function setArrangeMenuOpen(open) {
    var shouldOpen = Boolean(open);
    dom.arrangeMenu.hidden = !shouldOpen;
    dom.arrangeBtn.setAttribute("aria-expanded", shouldOpen ? "true" : "false");
  }

  function arrangeVisibleTiles(mode) {
    setArrangeMenuOpen(false);
    if (focusedId !== null) {
      focusedId = null;
      syncWindowModeClasses();
    }

    var visible = [];
    mountedTiles.forEach(function (tile, id) {
      if (!minimizedIds.has(id)) {
        visible.push(tile);
      }
    });
    if (visible.length === 0) return;

    var count = visible.length;
    var cols = 2;
    if (mode === "split" || mode === "grid2x2") {
      cols = 2;
    } else if (mode === "auto") {
      if (count === 1) cols = 1;
      else if (count <= 4) cols = 2;
      else cols = 3;
    }

    var rows = Math.ceil(count / cols);
    var tileW = Math.floor(CONFIG.gridColumns / cols);

    var dockH = dom.dockBar ? dom.dockBar.offsetHeight : 52;
    var tabsH =
      dom.dockTabs && !dom.dockTabs.hidden ? dom.dockTabs.offsetHeight : 0;
    var availH = Math.max(280, window.innerHeight - dockH - tabsH - 20);
    var totalGridRows = Math.max(4, Math.floor(availH / CONFIG.cellHeight));

    var targetRows = mode === "grid2x2" ? 2 : rows;
    var tileH = Math.max(
      4,
      Math.floor(totalGridRows / Math.max(1, targetRows))
    );

    grid.batchUpdate();
    visible.forEach(function (tile, idx) {
      var colIdx = idx % cols;
      var rowIdx = Math.floor(idx / cols);
      var w = Math.max(tile.manifest.minSize.w, tileW);
      var h = Math.max(tile.manifest.minSize.h, tileH);
      grid.update(tile.el, {
        x: Math.min(CONFIG.gridColumns - w, colIdx * tileW),
        y: rowIdx * tileH,
        w: w,
        h: h,
      });
    });
    grid.batchUpdate(false);
    saveLayout();
  }

  function setDrawerOpen(open) {
    var shouldOpen = Boolean(open);
    dom.drawer.classList.toggle("is-open", shouldOpen);
    dom.drawerBackdrop.classList.toggle("is-open", shouldOpen);
    dom.drawer.setAttribute("aria-hidden", shouldOpen ? "false" : "true");
    dom.drawerBackdrop.setAttribute(
      "aria-hidden",
      shouldOpen ? "false" : "true"
    );
    dom.addModuleBtn.setAttribute(
      "aria-expanded",
      shouldOpen ? "true" : "false"
    );
    if (shouldOpen) {
      setArrangeMenuOpen(false);
      renderDrawer();
      dom.closeDrawerBtn.focus();
    }
  }

  function renderDrawer() {
    if (!dom.drawerList) return;
    dom.drawerList.textContent = "";

    if (registry.size === 0) {
      var empty = document.createElement("p");
      empty.className = "drawer-empty";
      empty.textContent = "No active modules found in modules/index.json.";
      dom.drawerList.appendChild(empty);
      return;
    }

    registry.forEach(function (manifest) {
      var isMounted = mountedTiles.has(manifest.id);

      var card = document.createElement("article");
      card.className = "module-card";

      var top = document.createElement("div");
      top.className = "module-card-top";

      var title = document.createElement("span");
      title.className = "module-card-title";
      title.textContent = manifest.title;

      var actions = document.createElement("div");
      actions.className = "module-card-actions";

      if (isMounted) {
        var focusExistingBtn = document.createElement("button");
        focusExistingBtn.type = "button";
        focusExistingBtn.className = "dock-btn";
        focusExistingBtn.style.height = "28px";
        focusExistingBtn.style.padding = "0 9px";
        focusExistingBtn.style.fontSize = "11.5px";
        focusExistingBtn.textContent = "Open Full";
        focusExistingBtn.addEventListener("click", function () {
          setDrawerOpen(false);
          focusModule(manifest.id);
        });
        actions.appendChild(focusExistingBtn);
      } else {
        var fullBtn = document.createElement("button");
        fullBtn.type = "button";
        fullBtn.className = "dock-btn";
        fullBtn.style.height = "28px";
        fullBtn.style.padding = "0 9px";
        fullBtn.style.fontSize = "11.5px";
        fullBtn.textContent = "Open Full";
        fullBtn.addEventListener("click", function () {
          setDrawerOpen(false);
          mountModule(manifest.id, null, { openFull: true });
        });
        actions.appendChild(fullBtn);

        var addBtn = document.createElement("button");
        addBtn.type = "button";
        addBtn.className = "dock-btn dock-btn-accent";
        addBtn.style.height = "28px";
        addBtn.style.padding = "0 10px";
        addBtn.style.fontSize = "11.5px";
        addBtn.textContent = "Add";
        addBtn.addEventListener("click", function () {
          mountModule(manifest.id, null);
        });
        actions.appendChild(addBtn);
      }

      top.appendChild(title);
      top.appendChild(actions);
      card.appendChild(top);

      if (manifest.description) {
        var desc = document.createElement("p");
        desc.className = "module-card-desc";
        desc.textContent = manifest.description;
        card.appendChild(desc);
      }

      var meta = document.createElement("div");
      meta.className = "module-card-meta";

      var tags = document.createElement("div");
      tags.className = "module-tags";

      var stackTag = document.createElement("span");
      stackTag.className = "module-tag";
      stackTag.textContent = manifest.stack;
      tags.appendChild(stackTag);

      if (manifest.audio) {
        var audioTag = document.createElement("span");
        audioTag.className = "module-tag";
        audioTag.textContent = "audio";
        tags.appendChild(audioTag);
      }

      if (manifest.pauseWhenHidden) {
        var sleepTag = document.createElement("span");
        sleepTag.className = "module-tag";
        sleepTag.textContent = "sleepable";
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
    if (!msg || typeof msg !== "object" || typeof msg.type !== "string") {
      return;
    }
    var tile = findTileBySource(event.source);
    if (!tile) {
      return;
    }

    if (msg.type === MSG.READY) {
      var effectiveSleeping = getEffectiveSleeping(tile);
      tile.lastSentSleeping = effectiveSleeping;
      postToTile(tile, MSG.INIT, {
        muted: tile.manifest.audio ? tile.muted : true,
        sleeping: effectiveSleeping,
        theme: CONFIG.defaultTheme,
        settings: {
          title: tile.manifest.title,
          audio: tile.manifest.audio,
          pauseWhenHidden: tile.manifest.pauseWhenHidden,
        },
      });
      return;
    }

    if (msg.type === MSG.BADGE) {
      var text =
        msg.text === null || msg.text === undefined
          ? ""
          : String(msg.text).trim().slice(0, 24);
      tile.badgeText = text;
      tile.badgeEl.textContent = text;
      renderDockTabs();
    }
  }

  function handleVisibilityChange() {
    syncAllSleepStates(true);
    renderDockTabs();
  }

  function initGrid() {
    grid = GridStack.init(
      {
        column: CONFIG.gridColumns,
        cellHeight: CONFIG.cellHeight,
        margin: CONFIG.margin,
        float: true,
        draggable: { handle: ".tile-header" },
        resizable: { handles: "e,se,s,sw,w" },
        columnOpts: {
          breakpointForWindow: true,
          breakpoints: [{ w: CONFIG.narrowBreakpoint, c: 1 }],
          layout: "list",
        },
      },
      dom.grid
    );

    grid.on("dragstart resizestart", function () {
      document.body.classList.add("is-grid-interacting");
    });

    grid.on("dragstop resizestop", function () {
      document.body.classList.remove("is-grid-interacting");
      saveLayout();
    });

    grid.on("change", function () {
      if (!isRestoring && focusedId === null) {
        saveLayout();
      }
    });

    window.addEventListener("blur", function () {
      document.body.classList.remove("is-grid-interacting");
    });
  }

  function bindEvents() {
    dom.arrangeBtn.addEventListener("click", function (event) {
      event.stopPropagation();
      setArrangeMenuOpen(dom.arrangeMenu.hidden);
    });

    dom.arrangeMenu.addEventListener("click", function (event) {
      var item =
        event.target && event.target.closest
          ? event.target.closest("[data-arrange]")
          : null;
      if (!item) return;
      arrangeVisibleTiles(item.getAttribute("data-arrange"));
    });

    document.addEventListener("click", function (event) {
      if (!dom.arrangeMenu.hidden && !event.target.closest(".arrange-wrap")) {
        setArrangeMenuOpen(false);
      }
    });

    dom.addModuleBtn.addEventListener("click", function () {
      setDrawerOpen(!dom.drawer.classList.contains("is-open"));
    });
    dom.closeDrawerBtn.addEventListener("click", function () {
      setDrawerOpen(false);
    });
    dom.drawerBackdrop.addEventListener("click", function () {
      setDrawerOpen(false);
    });
    dom.globalMuteBtn.addEventListener("click", toggleGlobalMute);
    dom.resetLayoutBtn.addEventListener("click", resetLayout);

    window.addEventListener("message", handleMessage);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    document.addEventListener("keydown", function (event) {
      if (event.key !== "Escape") return;
      var target = event.target;
      var tag = target && target.tagName ? target.tagName.toUpperCase() : "";
      if (
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        tag === "SELECT" ||
        (target && target.isContentEditable)
      ) {
        return;
      }
      if (!dom.arrangeMenu.hidden) {
        setArrangeMenuOpen(false);
      } else if (dom.drawer.classList.contains("is-open")) {
        setDrawerOpen(false);
      } else if (focusedId !== null) {
        exitFocusMode();
      }
    });
  }

  function boot() {
    dom.dockBar = document.querySelector(".dock-bar");
    dom.dockTabs = document.getElementById("dock-tabs");
    dom.dashboard = document.getElementById("dashboard");
    dom.grid = document.getElementById("grid");
    dom.emptyState = document.getElementById("empty-state");
    dom.emptyTitle = document.getElementById("empty-title");
    dom.emptyDesc = document.getElementById("empty-desc");
    dom.notice = document.getElementById("shell-notice");
    dom.arrangeBtn = document.getElementById("btn-arrange");
    dom.arrangeMenu = document.getElementById("arrange-menu");
    dom.addModuleBtn = document.getElementById("btn-add-module");
    dom.closeDrawerBtn = document.getElementById("btn-close-drawer");
    dom.globalMuteBtn = document.getElementById("btn-global-mute");
    dom.resetLayoutBtn = document.getElementById("btn-reset-layout");
    dom.drawer = document.getElementById("module-drawer");
    dom.drawerBackdrop = document.getElementById("drawer-backdrop");
    dom.drawerList = document.getElementById("drawer-list");

    if (typeof window.GridStack === "undefined") {
      showNotice(
        "GridStack failed to load from ./shell/vendor/gridstack-all.min.js."
      );
      return;
    }

    initGrid();
    bindEvents();

    var settings = loadSettings();
    globalMuted = true; // Silent by default invariant

    fetchRegistry()
      .then(function () {
        var saved = loadEnvelope(CONFIG.storageLayoutKey, null);
        var layoutItems;
        var savedMinIds = [];
        var savedFocusId = null;

        if (Array.isArray(saved)) {
          // Backward compatibility with v1 array-only layout saves
          layoutItems = saved.filter(function (entry) {
            return (
              entry && typeof entry.id === "string" && registry.has(entry.id)
            );
          });
          savedDesktopLayout = layoutItems.slice();
        } else if (
          saved &&
          typeof saved === "object" &&
          Array.isArray(saved.items)
        ) {
          layoutItems = saved.items.filter(function (entry) {
            return (
              entry && typeof entry.id === "string" && registry.has(entry.id)
            );
          });
          savedDesktopLayout = layoutItems.slice();
          savedMinIds = Array.isArray(saved.minimizedIds)
            ? saved.minimizedIds
            : [];
          savedFocusId =
            typeof saved.focusedId === "string" ? saved.focusedId : null;
        } else {
          layoutItems = getStarterLayout();
          savedDesktopLayout = layoutItems.slice();
        }

        applyLayout(
          layoutItems,
          settings.tileSleeping,
          savedMinIds,
          savedFocusId
        );
        if (!saved && layoutItems.length > 0) {
          saveLayout();
        }
      })
      .catch(function (err) {
        showNotice(
          "Could not load module registry. Serve Figgy over http://127.0.0.1:8000 (" +
            err.message +
            ")."
        );
      });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
