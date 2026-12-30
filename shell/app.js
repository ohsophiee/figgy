(function () {
  "use strict";

  var CONFIG = Object.freeze({
    schemaVersion: 1,
    storageLayoutKey: "fidget.shell.v1.layout",
    storageSettingsKey: "fidget.shell.v1.settings",
    customDbName: "figgy_custom_modules_v1",
    customDbStore: "modules",
    customFallbackStorageKey: "fidget.shell.v1.custom_modules",
    maxCustomHtmlBytes: 512 * 1024,
    maxCustomStateBytes: 256 * 1024,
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
    CUSTOM_SAVE: "fidget:custom:save",
    CUSTOM_LOAD: "fidget:custom:load",
    CUSTOM_STATE: "fidget:custom:state",
    CUSTOM_ERROR: "fidget:custom:error",
  });

  var grid = null;
  var registry = new Map();
  var mountedTiles = new Map(); // id -> tile state
  var savedDesktopLayout = []; // [{ id, x, y, w, h }]
  var minimizedIds = new Set();
  var focusedId = null;
  var globalMuted = true; // Always starts muted on load
  var isRestoring = false;
  var editingCustomId = null;
  var pendingDeleteId = null;
  var pendingDeleteTimer = null;
  var customDbPromise = null;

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

  function getByteSize(str) {
    if (typeof Blob !== "undefined") {
      return new Blob([str]).size;
    }
    return str.length * 2;
  }

  function getCustomStateKey(id) {
    return "fidget.custom." + id + ".v1.state";
  }

  function loadCustomState(id) {
    try {
      var raw = window.localStorage.getItem(getCustomStateKey(id));
      if (raw === null) {
        return { hasValue: false, data: undefined };
      }
      var parsed = JSON.parse(raw);
      if (
        !parsed ||
        typeof parsed !== "object" ||
        parsed.schemaVersion !== CONFIG.schemaVersion ||
        !Object.prototype.hasOwnProperty.call(parsed, "data")
      ) {
        return { hasValue: false, data: undefined };
      }
      return { hasValue: true, data: parsed.data };
    } catch (_err) {
      return { hasValue: false, data: undefined };
    }
  }

  function saveCustomState(id, data) {
    var serializedData;
    try {
      serializedData = JSON.stringify(data === undefined ? null : data);
    } catch (_err) {
      return false;
    }
    if (
      typeof serializedData !== "string" ||
      getByteSize(serializedData) > CONFIG.maxCustomStateBytes
    ) {
      return false;
    }
    var envelope = {
      moduleId: id,
      schemaVersion: CONFIG.schemaVersion,
      exportedAt: new Date().toISOString(),
      data: data === undefined ? null : data,
    };
    try {
      window.localStorage.setItem(
        getCustomStateKey(id),
        JSON.stringify(envelope)
      );
      return true;
    } catch (_err) {
      return false;
    }
  }

  function deleteCustomState(id) {
    try {
      window.localStorage.removeItem(getCustomStateKey(id));
    } catch (_err) {
      // Ignore storage errors
    }
  }

  function openCustomDb() {
    if (customDbPromise) {
      return customDbPromise;
    }
    if (typeof window.indexedDB === "undefined") {
      customDbPromise = Promise.resolve(null);
      return customDbPromise;
    }
    customDbPromise = new Promise(function (resolve) {
      try {
        var req = window.indexedDB.open(CONFIG.customDbName, 1);
        req.onupgradeneeded = function (event) {
          var db = event.target.result;
          if (!db.objectStoreNames.contains(CONFIG.customDbStore)) {
            db.createObjectStore(CONFIG.customDbStore, { keyPath: "id" });
          }
        };
        req.onsuccess = function (event) {
          resolve(event.target.result);
        };
        req.onerror = function () {
          resolve(null);
        };
      } catch (_err) {
        resolve(null);
      }
    });
    return customDbPromise;
  }

  function loadFallbackCustomRecords() {
    var list = loadEnvelope(CONFIG.customFallbackStorageKey, []);
    return Array.isArray(list) ? list : [];
  }

  function saveFallbackCustomRecords(records) {
    return saveEnvelope(CONFIG.customFallbackStorageKey, records);
  }

  function loadAllCustomRecords() {
    return openCustomDb().then(function (db) {
      if (!db) {
        return loadFallbackCustomRecords();
      }
      return new Promise(function (resolve) {
        try {
          var tx = db.transaction(CONFIG.customDbStore, "readonly");
          var store = tx.objectStore(CONFIG.customDbStore);
          var req = store.getAll();
          req.onsuccess = function () {
            resolve(Array.isArray(req.result) ? req.result : []);
          };
          req.onerror = function () {
            resolve(loadFallbackCustomRecords());
          };
        } catch (_err) {
          resolve(loadFallbackCustomRecords());
        }
      });
    });
  }

  function saveCustomRecord(record) {
    return openCustomDb().then(function (db) {
      if (!db) {
        var existing = loadFallbackCustomRecords().filter(function (item) {
          return item && item.id !== record.id;
        });
        existing.push(record);
        return saveFallbackCustomRecords(existing);
      }
      return new Promise(function (resolve) {
        try {
          var tx = db.transaction(CONFIG.customDbStore, "readwrite");
          var store = tx.objectStore(CONFIG.customDbStore);
          store.put(record);
          tx.oncomplete = function () {
            resolve(true);
          };
          tx.onerror = function () {
            resolve(false);
          };
        } catch (_err) {
          resolve(false);
        }
      });
    });
  }

  function deleteCustomRecord(id) {
    return openCustomDb().then(function (db) {
      if (!db) {
        var existing = loadFallbackCustomRecords().filter(function (item) {
          return item && item.id !== id;
        });
        return saveFallbackCustomRecords(existing);
      }
      return new Promise(function (resolve) {
        try {
          var tx = db.transaction(CONFIG.customDbStore, "readwrite");
          var store = tx.objectStore(CONFIG.customDbStore);
          store.delete(id);
          tx.oncomplete = function () {
            resolve(true);
          };
          tx.onerror = function () {
            resolve(false);
          };
        } catch (_err) {
          resolve(false);
        }
      });
    });
  }

  function clampInt(val, min, max, fallback) {
    var n = Math.round(Number(val));
    if (!Number.isFinite(n)) return fallback;
    return Math.max(min, Math.min(max, n));
  }

  function validateCustomManifest(record) {
    if (!record || typeof record !== "object") return null;
    if (typeof record.id !== "string" || record.id.indexOf("custom-") !== 0) {
      return null;
    }
    if (typeof record.html !== "string" || !record.html.trim()) {
      return null;
    }
    var minW = clampInt(
      record.minSize && record.minSize.w,
      2,
      CONFIG.gridColumns,
      3
    );
    var minH = clampInt(record.minSize && record.minSize.h, 2, 12, 3);
    var defW = Math.max(
      minW,
      clampInt(
        record.defaultSize && record.defaultSize.w,
        2,
        CONFIG.gridColumns,
        4
      )
    );
    var defH = Math.max(
      minH,
      clampInt(record.defaultSize && record.defaultSize.h, 2, 12, 4)
    );

    return {
      id: record.id,
      title:
        typeof record.title === "string" && record.title.trim()
          ? record.title.trim().slice(0, 60)
          : "Custom Widget",
      description:
        typeof record.description === "string"
          ? record.description.trim().slice(0, 180)
          : "",
      stack: "custom",
      entry: "srcdoc",
      status: "active",
      isCustom: true,
      audio: Boolean(record.audio),
      pauseWhenHidden: record.pauseWhenHidden !== false,
      storagePrefix: "fidget.custom." + record.id + ".v1.",
      defaultSize: { w: defW, h: defH },
      minSize: { w: minW, h: minH },
      html: record.html,
      createdAt: record.createdAt || new Date().toISOString(),
      updatedAt: record.updatedAt || new Date().toISOString(),
    };
  }

  function stripMarkdownFences(raw) {
    var text = String(raw || "").trim();
    var fenceMatch = text.match(/^```(?:html|htm)?\s*\r?\n([\s\S]*?)\r?\n?```$/i);
    if (fenceMatch) {
      return fenceMatch[1].trim();
    }
    return text;
  }

  function slugifyCustomId(title, existingId) {
    if (existingId && existingId.indexOf("custom-") === 0) {
      return existingId;
    }
    var baseSlug = String(title || "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 36);
    if (!baseSlug) {
      baseSlug = "widget";
    }
    var baseId = "custom-" + baseSlug;
    if (!registry.has(baseId)) {
      return baseId;
    }
    var suffix = 2;
    while (registry.has(baseId + "-" + suffix)) {
      suffix += 1;
    }
    return baseId + "-" + suffix;
  }

  function parseCustomHtmlInput(rawInput, existingId) {
    var html = stripMarkdownFences(rawInput);
    if (!html) {
      return { error: "Paste single-file HTML or upload an .html file first." };
    }
    if (getByteSize(html) > CONFIG.maxCustomHtmlBytes) {
      return {
        error: "HTML exceeds the 512 KB limit. Keep assets lightweight and inline.",
      };
    }
    if (!/<[a-z][\s\S]*>/i.test(html)) {
      return {
        error: "Input does not look like valid HTML. Paste the full HTML document.",
      };
    }

    var meta = {};
    var metaMatch = html.match(
      /<!--\s*FIGGY_CUSTOM\s*:\s*(\{[\s\S]*?\})\s*-->/i
    );
    if (metaMatch) {
      try {
        var parsedMeta = JSON.parse(metaMatch[1]);
        if (parsedMeta && typeof parsedMeta === "object") {
          meta = parsedMeta;
        }
      } catch (_err) {
        // Ignore malformed metadata comment and fall back to defaults
      }
    }

    var fallbackTitle = "";
    var titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    if (titleMatch) {
      fallbackTitle = titleMatch[1].replace(/<[^>]*>/g, "").trim();
    }

    var title =
      typeof meta.title === "string" && meta.title.trim()
        ? meta.title.trim().slice(0, 60)
        : fallbackTitle
        ? fallbackTitle.slice(0, 60)
        : "Custom Widget";

    var minW = clampInt(
      meta.minSize && meta.minSize.w,
      2,
      CONFIG.gridColumns,
      3
    );
    var minH = clampInt(meta.minSize && meta.minSize.h, 2, 12, 3);
    var defW = Math.max(
      minW,
      clampInt(meta.defaultSize && meta.defaultSize.w, 2, CONFIG.gridColumns, 4)
    );
    var defH = Math.max(
      minH,
      clampInt(meta.defaultSize && meta.defaultSize.h, 2, 12, 4)
    );

    var id = slugifyCustomId(title, existingId);
    var now = new Date().toISOString();
    var prev = existingId ? registry.get(existingId) : null;

    var record = {
      id: id,
      title: title,
      description:
        typeof meta.description === "string"
          ? meta.description.trim().slice(0, 180)
          : "",
      defaultSize: { w: defW, h: defH },
      minSize: { w: minW, h: minH },
      audio: Boolean(meta.audio),
      pauseWhenHidden: meta.pauseWhenHidden !== false,
      html: html,
      createdAt: prev && prev.createdAt ? prev.createdAt : now,
      updatedAt: now,
    };

    return { record: record };
  }

  function safeJsonForInlineScript(value) {
    return JSON.stringify(value)
      .replace(/</g, "\\u003c")
      .replace(/>/g, "\\u003e")
      .replace(/&/g, "\\u0026")
      .replace(/\u2028/g, "\\u2028")
      .replace(/\u2029/g, "\\u2029");
  }

  function injectFiggyShim(customHtml, manifest) {
    var initialState = loadCustomState(manifest.id);
    var bootData = safeJsonForInlineScript({
      id: manifest.id,
      hasState: Boolean(initialState.hasValue),
      state: initialState.hasValue ? initialState.data : null,
    });

    // Single-line shim so runtime error line numbers in user HTML remain accurate.
    var shimCode =
      "(function(){'use strict';" +
      "var B=" +
      bootData +
      ";" +
      "var S={muted:true,sleeping:false,theme:'dark',inited:false,initMsg:null,hasState:B.hasState,state:B.state};" +
      "var L={init:[],mute:[],sleep:[],theme:[]};" +
      "function post(t,p){try{window.parent.postMessage(Object.assign({type:t,moduleId:B.id},p||{}),'*');}catch(_e){}}" +
      "function emit(k,a,b){var list=L[k];for(var i=0;i<list.length;i++){try{list[i](a,b);}catch(_e){}}}" +
      "window.addEventListener('message',function(e){" +
      "if(e.source!==window.parent)return;" +
      "var m=e.data;if(!m||typeof m!=='object'||typeof m.type!=='string')return;" +
      "if(m.type==='fidget:init'){" +
      "S.muted=Boolean(m.muted);S.sleeping=Boolean(m.sleeping);if(m.theme)S.theme=m.theme;" +
      "if(m.hasState){S.hasState=true;S.state=m.state;}" +
      "S.inited=true;S.initMsg=m;emit('init',m);" +
      "}else if(m.type==='fidget:mute'){S.muted=Boolean(m.muted);emit('mute',S.muted,m);}" +
      "else if(m.type==='fidget:sleep'){S.sleeping=Boolean(m.sleeping);emit('sleep',S.sleeping,m);}" +
      "else if(m.type==='fidget:theme'){if(m.theme)S.theme=m.theme;emit('theme',S.theme,m);}" +
      "else if(m.type==='fidget:custom:state'){if(m.hasState){S.hasState=true;S.state=m.data;}}" +
      "});" +
      "window.addEventListener('error',function(e){" +
      "post('fidget:custom:error',{message:String((e&&e.message)||'Runtime error').slice(0,300),lineno:Number(e&&e.lineno)||0,colno:Number(e&&e.colno)||0});" +
      "});" +
      "window.addEventListener('unhandledrejection',function(e){" +
      "var r=e&&e.reason;var msg=r&&r.message?r.message:String(r||'Unhandled promise rejection');" +
      "post('fidget:custom:error',{message:String(msg).slice(0,300),lineno:0,colno:0});" +
      "});" +
      "window.Figgy=Object.freeze({" +
      "loadState:function(fb){post('fidget:custom:load');return S.hasState?S.state:fb;}," +
      "saveState:function(d){S.hasState=true;S.state=d;post('fidget:custom:save',{data:d});return true;}," +
      "setBadge:function(t){post('fidget:badge',{text:t===null||t===undefined?'':String(t)});}," +
      "isMuted:function(){return S.muted;}," +
      "isSleeping:function(){return S.sleeping;}," +
      "onInit:function(fn){if(typeof fn==='function'){L.init.push(fn);if(S.inited){try{fn(S.initMsg);}catch(_e){}}}}," +
      "onMute:function(fn){if(typeof fn==='function'){L.mute.push(fn);}}," +
      "onSleep:function(fn){if(typeof fn==='function'){L.sleep.push(fn);}}," +
      "onTheme:function(fn){if(typeof fn==='function'){L.theme.push(fn);}}" +
      "});" +
      "post('fidget:ready');" +
      "})();";

    var scriptTag = "<script>" + shimCode + "<" + "/script>";
    var headMatch = customHtml.match(/<head\b[^>]*>/i);
    if (headMatch) {
      var insertPos = headMatch.index + headMatch[0].length;
      return (
        customHtml.slice(0, insertPos) +
        scriptTag +
        customHtml.slice(insertPos)
      );
    }
    return scriptTag + customHtml;
  }

  function buildAiPrompt(ideaText) {
    var idea = String(ideaText || "").trim() || "a compact side-monitor utility widget";
    return [
      "Create a single-file HTML widget for my Figgy side-monitor dashboard.",
      "",
      "Widget idea: " + idea,
      "",
      "Requirements:",
      "1. Output ONLY one complete, self-contained HTML file (inline CSS and JS, zero external CDNs, zero external fonts/images/network calls).",
      "2. Include this metadata comment inside <head> (adjust values to fit the widget):",
      '   <!-- FIGGY_CUSTOM: {"title":"Widget Title","description":"Short 1-line description","defaultSize":{"w":4,"h":4},"minSize":{"w":3,"h":3},"audio":false,"pauseWhenHidden":true} -->',
      "3. Visual style: calm, low-glare dark theme matching Figgy (#0e1116 background, #161b22 surface, #2a313c border, #e6edf3 text, #8b949e muted text, #58a6ff accent). Fill 100vw x 100vh cleanly with no outer scrollbars and stay usable at narrow side-monitor widths.",
      "4. Persistence & lifecycle: This widget runs inside a sandboxed srcdoc iframe where localStorage is blocked. Use the injected window.Figgy API instead:",
      "   - window.Figgy.loadState(fallback) -> returns saved state or fallback",
      "   - window.Figgy.saveState(data) -> persists JSON-serializable state (<256 KB)",
      "   - window.Figgy.setBadge(text) -> optional short status badge in tile header",
      "   - window.Figgy.isMuted() / window.Figgy.onMute(fn) -> start silent by default; only play Web Audio when not muted and after a user click",
      "   - window.Figgy.isSleeping() / window.Figgy.onSleep(fn) -> pause animations/timers while sleeping or document.hidden",
      "   - window.Figgy.onInit(fn) -> receives { muted, sleeping, theme }",
      "5. Use textContent (not innerHTML) for any user-entered text.",
    ].join("\n");
  }

  function buildErrorFixPrompt(tile) {
    var err = tile.lastError || { message: "Unknown runtime error", lineno: 0, colno: 0 };
    var loc =
      err.lineno > 0
        ? "Line " + err.lineno + (err.colno > 0 ? ", column " + err.colno : "")
        : "Line unknown";
    return [
      'My Figgy custom widget "' + tile.manifest.title + '" threw a runtime error inside its sandboxed iframe:',
      "",
      "Error: " + err.message,
      "Location: " + loc,
      "",
      "Please fix this error and return the complete, updated single-file HTML document.",
      "Keep the <!-- FIGGY_CUSTOM: {...} --> comment in <head>, keep zero external dependencies, and continue using window.Figgy (loadState/saveState/onMute/onSleep/setBadge) instead of localStorage.",
    ].join("\n");
  }

  function copyTextToClipboard(text) {
    if (
      navigator.clipboard &&
      typeof navigator.clipboard.writeText === "function"
    ) {
      return navigator.clipboard.writeText(text).then(
        function () {
          return true;
        },
        function () {
          return fallbackCopyText(text);
        }
      );
    }
    return Promise.resolve(fallbackCopyText(text));
  }

  function fallbackCopyText(text) {
    try {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      ta.style.pointerEvents = "none";
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return Boolean(ok);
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
    var builtInPromise = fetch(CONFIG.modulesIndexUrl, { cache: "no-store" })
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

        return Promise.all(fetches);
      });

    return Promise.all([builtInPromise, loadAllCustomRecords()]).then(function (
      results
    ) {
      var builtInManifests = results[0];
      var customRecords = results[1];
      registry.clear();
      builtInManifests.forEach(function (manifest) {
        if (manifest) {
          registry.set(manifest.id, manifest);
        }
      });
      if (Array.isArray(customRecords)) {
        customRecords.forEach(function (record) {
          var customManifest = validateCustomManifest(record);
          if (customManifest && !registry.has(customManifest.id)) {
            registry.set(customManifest.id, customManifest);
          }
        });
      }
    });
  }

  function postToTile(tile, type, payload) {
    if (!tile || !tile.iframe || !tile.iframe.contentWindow) {
      return;
    }
    var targetOrigin =
      tile.manifest && tile.manifest.isCustom ? "*" : getSameOrigin();
    if (!targetOrigin) {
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
      titleEl: titleEl,
      iframe: null,
      badgeEl: badgeEl,
      badgeText: "",
      errorBtn: null,
      lastError: null,
      muteBtn: null,
      sleepBtn: null,
      focusBtn: null,
      muted: true,
      userSlept: Boolean(manifest.pauseWhenHidden && initialUserSlept),
      autoSlept: false,
      lastSentSleeping: null,
    };

    if (manifest.isCustom) {
      var errorBtn = document.createElement("button");
      errorBtn.type = "button";
      errorBtn.className = "tile-btn tile-btn-error";
      errorBtn.textContent = "! Error";
      errorBtn.hidden = true;
      errorBtn.title = "Widget error — click to copy fix prompt for your AI";
      errorBtn.addEventListener("click", function (event) {
        event.stopPropagation();
        var prompt = buildErrorFixPrompt(tile);
        copyTextToClipboard(prompt).then(function (ok) {
          errorBtn.textContent = ok ? "Copied!" : "Copy failed";
          window.setTimeout(function () {
            if (tile.lastError) {
              errorBtn.textContent = "! Error";
            }
          }, 1800);
        });
      });
      tile.errorBtn = errorBtn;
      controlsEl.appendChild(errorBtn);
    }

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
    if (manifest.isCustom) {
      iframe.setAttribute("sandbox", "allow-scripts");
      iframe.srcdoc = injectFiggyShim(manifest.html, manifest);
    } else {
      iframe.src =
        "./modules/" + encodeURIComponent(manifest.id) + "/" + manifest.entry;
    }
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

  function setCustomStatus(message, kind) {
    if (!dom.customStatus) return;
    dom.customStatus.textContent = message || "";
    dom.customStatus.classList.toggle("is-error", kind === "error");
    dom.customStatus.classList.toggle("is-ok", kind === "ok");
  }

  function setCustomPanelOpen(open, editId) {
    var shouldOpen = Boolean(open);
    if (!shouldOpen) {
      editingCustomId = null;
    } else if (typeof editId === "string" && registry.has(editId)) {
      editingCustomId = editId;
    } else if (editId === null) {
      editingCustomId = null;
    }

    if (dom.customPanel) {
      dom.customPanel.hidden = !shouldOpen;
    }
    if (dom.customToggleBtn) {
      dom.customToggleBtn.setAttribute(
        "aria-expanded",
        shouldOpen ? "true" : "false"
      );
      dom.customToggleBtn.textContent = shouldOpen
        ? "Close Custom Module"
        : "+ Custom Module";
    }

    if (editingCustomId && registry.has(editingCustomId)) {
      var target = registry.get(editingCustomId);
      if (dom.customPanelHeading) {
        dom.customPanelHeading.textContent = "Edit: " + target.title;
      }
      if (dom.customHtmlInput) {
        dom.customHtmlInput.value = target.html || "";
      }
      if (dom.customImportBtn) {
        dom.customImportBtn.textContent = "Save Changes";
      }
      if (dom.customCancelEditBtn) {
        dom.customCancelEditBtn.hidden = false;
      }
      setCustomStatus("", "");
    } else {
      if (dom.customPanelHeading) {
        dom.customPanelHeading.textContent = "Create or Import Custom Module";
      }
      if (dom.customImportBtn) {
        dom.customImportBtn.textContent = "Import & Add";
      }
      if (dom.customCancelEditBtn) {
        dom.customCancelEditBtn.hidden = true;
      }
      if (shouldOpen) {
        setCustomStatus("", "");
      }
    }
  }

  function exportCustomModule(manifest) {
    if (!manifest || !manifest.isCustom) return;
    var blob = new Blob([manifest.html || ""], {
      type: "text/html;charset=utf-8",
    });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = manifest.id + ".html";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 500);
  }

  function deleteCustomModule(id) {
    if (!registry.has(id)) return;
    var manifest = registry.get(id);
    if (!manifest || !manifest.isCustom) return;

    if (editingCustomId === id) {
      if (dom.customHtmlInput) dom.customHtmlInput.value = "";
      setCustomPanelOpen(false, null);
    }

    if (mountedTiles.has(id)) {
      unmountModule(id);
    }
    registry.delete(id);
    deleteCustomState(id);
    deleteCustomRecord(id).then(function () {
      renderDrawer();
    });
  }

  function handleCustomImport() {
    if (!dom.customHtmlInput) return;
    var rawHtml = dom.customHtmlInput.value;
    var parsed = parseCustomHtmlInput(rawHtml, editingCustomId);
    if (parsed.error) {
      setCustomStatus(parsed.error, "error");
      return;
    }

    var record = parsed.record;
    var manifest = validateCustomManifest(record);
    if (!manifest) {
      setCustomStatus("Could not build custom module manifest.", "error");
      return;
    }

    var wasEditing = Boolean(editingCustomId);
    saveCustomRecord(record).then(function (ok) {
      if (!ok) {
        setCustomStatus(
          "Could not save custom module (browser storage unavailable or full).",
          "error"
        );
        return;
      }

      registry.set(manifest.id, manifest);

      if (wasEditing && mountedTiles.has(manifest.id)) {
        var existingTile = mountedTiles.get(manifest.id);
        var node = existingTile.el.gridstackNode;
        var placement = node
          ? { x: node.x, y: node.y, w: node.w, h: node.h }
          : null;
        var wasFocused = focusedId === manifest.id;
        var wasMin = minimizedIds.has(manifest.id);
        var wasSlept = existingTile.userSlept;

        unmountModule(manifest.id);
        mountModule(manifest.id, placement, {
          sleeping: wasSlept,
          openFull: wasFocused,
        });
        if (wasMin && !wasFocused) {
          minimizeModule(manifest.id);
        }
      } else if (!mountedTiles.has(manifest.id)) {
        mountModule(manifest.id, null);
      }

      dom.customHtmlInput.value = "";
      editingCustomId = null;
      setCustomPanelOpen(false, null);
      setCustomStatus(
        wasEditing
          ? 'Updated "' + manifest.title + '".'
          : 'Imported "' + manifest.title + '" and added to board.',
        "ok"
      );
      renderDrawer();
    });
  }

  function buildCustomDrawerSection() {
    var section = document.createElement("section");
    section.className = "custom-drawer-section";
    section.setAttribute("aria-label", "Custom Module Builder");

    var toggleBtn = document.createElement("button");
    toggleBtn.type = "button";
    toggleBtn.className = "dock-btn dock-btn-accent custom-toggle-btn";
    toggleBtn.textContent = "+ Custom Module";
    toggleBtn.setAttribute("aria-expanded", "false");
    toggleBtn.addEventListener("click", function () {
      var isOpen = !dom.customPanel.hidden;
      setCustomPanelOpen(!isOpen, null);
      if (!isOpen && dom.customIdeaInput) {
        dom.customIdeaInput.focus();
      }
    });
    dom.customToggleBtn = toggleBtn;
    section.appendChild(toggleBtn);

    var panel = document.createElement("div");
    panel.className = "custom-panel";
    panel.hidden = true;
    dom.customPanel = panel;

    var head = document.createElement("div");
    head.className = "custom-panel-head";

    var heading = document.createElement("h3");
    heading.className = "custom-panel-heading";
    heading.textContent = "Create or Import Custom Module";
    dom.customPanelHeading = heading;
    head.appendChild(heading);

    var cancelEditBtn = document.createElement("button");
    cancelEditBtn.type = "button";
    cancelEditBtn.className = "module-card-mini-btn";
    cancelEditBtn.textContent = "Cancel Edit";
    cancelEditBtn.hidden = true;
    cancelEditBtn.addEventListener("click", function () {
      dom.customHtmlInput.value = "";
      setCustomPanelOpen(false, null);
    });
    dom.customCancelEditBtn = cancelEditBtn;
    head.appendChild(cancelEditBtn);
    panel.appendChild(head);

    // Step 1: Generate Prompt
    var step1 = document.createElement("div");
    step1.className = "custom-step";

    var step1Label = document.createElement("label");
    step1Label.className = "custom-step-label";
    step1Label.setAttribute("for", "custom-idea-input");
    step1Label.textContent = "Step 1 — Generate Prompt";
    step1.appendChild(step1Label);

    var ideaInput = document.createElement("textarea");
    ideaInput.id = "custom-idea-input";
    ideaInput.className = "custom-textarea";
    ideaInput.rows = 2;
    ideaInput.placeholder =
      "e.g., a minimal Pomodoro timer with break chime";
    dom.customIdeaInput = ideaInput;
    step1.appendChild(ideaInput);

    var step1Row = document.createElement("div");
    step1Row.className = "custom-row";

    var copyPromptBtn = document.createElement("button");
    copyPromptBtn.type = "button";
    copyPromptBtn.className = "dock-btn custom-btn-sm";
    copyPromptBtn.textContent = "Copy AI Prompt";

    var copyFeedback = document.createElement("span");
    copyFeedback.className = "custom-feedback";
    copyFeedback.setAttribute("role", "status");

    var copyTimer = null;
    copyPromptBtn.addEventListener("click", function () {
      var prompt = buildAiPrompt(ideaInput.value);
      copyTextToClipboard(prompt).then(function (ok) {
        copyFeedback.textContent = ok ? "Copied!" : "Could not copy";
        if (copyTimer) window.clearTimeout(copyTimer);
        copyTimer = window.setTimeout(function () {
          copyFeedback.textContent = "";
        }, 2000);
      });
    });

    step1Row.appendChild(copyPromptBtn);
    step1Row.appendChild(copyFeedback);
    step1.appendChild(step1Row);
    panel.appendChild(step1);

    // Step 2: Import Code
    var step2 = document.createElement("div");
    step2.className = "custom-step";

    var step2Label = document.createElement("label");
    step2Label.className = "custom-step-label";
    step2Label.setAttribute("for", "custom-html-input");
    step2Label.textContent = "Step 2 — Import Code";
    step2.appendChild(step2Label);

    var htmlInput = document.createElement("textarea");
    htmlInput.id = "custom-html-input";
    htmlInput.className = "custom-textarea custom-textarea-code";
    htmlInput.rows = 5;
    htmlInput.placeholder =
      "Paste the single-file HTML returned by your AI (```html fences are stripped automatically)...";
    dom.customHtmlInput = htmlInput;
    step2.appendChild(htmlInput);

    var fileInput = document.createElement("input");
    fileInput.type = "file";
    fileInput.accept = ".html,.htm,text/html";
    fileInput.hidden = true;
    fileInput.addEventListener("change", function () {
      var file = fileInput.files && fileInput.files[0];
      fileInput.value = "";
      if (!file) return;
      if (file.size > CONFIG.maxCustomHtmlBytes) {
        setCustomStatus(
          "Selected file exceeds the 512 KB limit.",
          "error"
        );
        return;
      }
      var reader = new FileReader();
      reader.onload = function () {
        htmlInput.value = typeof reader.result === "string" ? reader.result : "";
        setCustomStatus('Loaded "' + file.name + '". Click Import & Add.', "ok");
      };
      reader.onerror = function () {
        setCustomStatus("Failed to read selected file.", "error");
      };
      reader.readAsText(file);
    });
    step2.appendChild(fileInput);

    var step2Row = document.createElement("div");
    step2Row.className = "custom-row";

    var uploadBtn = document.createElement("button");
    uploadBtn.type = "button";
    uploadBtn.className = "dock-btn custom-btn-sm";
    uploadBtn.textContent = "Upload .html File";
    uploadBtn.addEventListener("click", function () {
      fileInput.click();
    });

    var importBtn = document.createElement("button");
    importBtn.type = "button";
    importBtn.className = "dock-btn dock-btn-accent custom-btn-sm";
    importBtn.textContent = "Import & Add";
    importBtn.addEventListener("click", handleCustomImport);
    dom.customImportBtn = importBtn;

    step2Row.appendChild(uploadBtn);
    step2Row.appendChild(importBtn);
    step2.appendChild(step2Row);

    var statusEl = document.createElement("p");
    statusEl.className = "custom-status";
    statusEl.setAttribute("role", "status");
    dom.customStatus = statusEl;
    step2.appendChild(statusEl);

    panel.appendChild(step2);
    section.appendChild(panel);
    return section;
  }

  function ensureDrawerStructure() {
    if (!dom.drawerList) return;
    if (!dom.customSection) {
      dom.customSection = buildCustomDrawerSection();
      dom.drawerCards = document.createElement("div");
      dom.drawerCards.className = "drawer-cards";
      dom.drawerList.textContent = "";
      dom.drawerList.appendChild(dom.customSection);
      dom.drawerList.appendChild(dom.drawerCards);
    }
  }

  function renderDrawer() {
    if (!dom.drawerList) return;
    ensureDrawerStructure();
    dom.drawerCards.textContent = "";

    if (registry.size === 0) {
      var empty = document.createElement("p");
      empty.className = "drawer-empty";
      empty.textContent = "No active modules found in modules/index.json.";
      dom.drawerCards.appendChild(empty);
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
      stackTag.className =
        "module-tag" + (manifest.isCustom ? " module-tag-custom" : "");
      stackTag.textContent = manifest.isCustom ? "custom" : manifest.stack;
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

      if (manifest.isCustom) {
        var customActions = document.createElement("div");
        customActions.className = "module-card-custom-actions";

        var editBtn = document.createElement("button");
        editBtn.type = "button";
        editBtn.className = "module-card-mini-btn";
        editBtn.textContent = "Edit";
        editBtn.addEventListener("click", function () {
          setCustomPanelOpen(true, manifest.id);
          if (dom.drawerList) {
            dom.drawerList.scrollTop = 0;
          }
          if (dom.customHtmlInput) {
            dom.customHtmlInput.focus();
          }
        });
        customActions.appendChild(editBtn);

        var exportBtn = document.createElement("button");
        exportBtn.type = "button";
        exportBtn.className = "module-card-mini-btn";
        exportBtn.textContent = "Export";
        exportBtn.addEventListener("click", function () {
          exportCustomModule(manifest);
        });
        customActions.appendChild(exportBtn);

        var delBtn = document.createElement("button");
        delBtn.type = "button";
        var isConfirming = pendingDeleteId === manifest.id;
        delBtn.className =
          "module-card-mini-btn is-danger" +
          (isConfirming ? " is-confirm" : "");
        delBtn.textContent = isConfirming ? "Confirm?" : "Delete";
        delBtn.addEventListener("click", function () {
          if (pendingDeleteId === manifest.id) {
            pendingDeleteId = null;
            if (pendingDeleteTimer) {
              window.clearTimeout(pendingDeleteTimer);
              pendingDeleteTimer = null;
            }
            deleteCustomModule(manifest.id);
          } else {
            pendingDeleteId = manifest.id;
            if (pendingDeleteTimer) {
              window.clearTimeout(pendingDeleteTimer);
            }
            pendingDeleteTimer = window.setTimeout(function () {
              pendingDeleteId = null;
              pendingDeleteTimer = null;
              renderDrawer();
            }, 4000);
            renderDrawer();
          }
        });
        customActions.appendChild(delBtn);

        meta.appendChild(customActions);
      }

      card.appendChild(meta);
      dom.drawerCards.appendChild(card);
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

  function handleCustomTileMessage(tile, msg) {
    if (msg.type === MSG.READY) {
      var effectiveSleeping = getEffectiveSleeping(tile);
      tile.lastSentSleeping = effectiveSleeping;
      var savedState = loadCustomState(tile.id);
      postToTile(tile, MSG.INIT, {
        muted: tile.manifest.audio ? tile.muted : true,
        sleeping: effectiveSleeping,
        theme: CONFIG.defaultTheme,
        hasState: savedState.hasValue,
        state: savedState.hasValue ? savedState.data : null,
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
      return;
    }

    if (msg.type === MSG.CUSTOM_LOAD) {
      var loaded = loadCustomState(tile.id);
      postToTile(tile, MSG.CUSTOM_STATE, {
        hasState: loaded.hasValue,
        data: loaded.hasValue ? loaded.data : null,
      });
      return;
    }

    if (msg.type === MSG.CUSTOM_SAVE) {
      saveCustomState(tile.id, msg.data);
      return;
    }

    if (msg.type === MSG.CUSTOM_ERROR) {
      var errMsg =
        typeof msg.message === "string" && msg.message.trim()
          ? msg.message.trim().slice(0, 300)
          : "Runtime error";
      var lineno = Math.max(0, Math.round(Number(msg.lineno) || 0));
      var colno = Math.max(0, Math.round(Number(msg.colno) || 0));
      tile.lastError = {
        message: errMsg,
        lineno: lineno,
        colno: colno,
      };
      if (tile.errorBtn) {
        tile.errorBtn.hidden = false;
        tile.errorBtn.textContent = "! Error";
        tile.errorBtn.title =
          "Runtime error: " +
          errMsg +
          (lineno > 0 ? " (line " + lineno + ")" : "") +
          " — click to copy fix prompt";
      }
    }
  }

  function handleMessage(event) {
    var msg = event.data;
    if (!msg || typeof msg !== "object" || typeof msg.type !== "string") {
      return;
    }
    var tile = findTileBySource(event.source);
    if (!tile) {
      return;
    }

    if (tile.manifest.isCustom) {
      if (
        event.origin !== "null" ||
        event.source !== tile.iframe.contentWindow
      ) {
        return;
      }
      handleCustomTileMessage(tile, msg);
      return;
    }

    var expectedOrigin = getSameOrigin();
    if (!expectedOrigin || event.origin !== expectedOrigin) {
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
