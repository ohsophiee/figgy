(function () {
  "use strict";

  var CONFIG = Object.freeze({
    schemaVersion: 1,
    storageLayoutKey: "fidget.shell.v1.layout",
    storageGroupsKey: "fidget.shell.v1.layout_groups",
    storageSettingsKey: "fidget.shell.v1.settings",
    modulesIndexUrl: "./modules/index.json",
    customDbName: "figgy_custom_modules_v1",
    customStoreName: "modules",
    customFallbackStorageKey: "fidget.shell.v1.custom_modules",
    customStateKeyPrefix: "fidget.custom.",
    customMaxHtmlBytes: 512 * 1024,
    customMaxStateBytes: 256 * 1024,
    customMaxErrorReports: 20,
    customAuthors: ["Sophie", "Sean"],
    submitIssueBaseUrl: "https://github.com/ohsophiee/figgy/issues/new",
    submitIssueTemplate: "submit-module.yml",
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
    CUSTOM_LOAD: "fidget:custom:load",
    CUSTOM_SAVE: "fidget:custom:save",
    CUSTOM_STATE: "fidget:custom:state",
    CUSTOM_ERROR: "fidget:custom:error",
  });

  var grid = null;
  var registry = new Map();
  var customModules = new Map(); // id -> custom module record
  var mountedTiles = new Map(); // id -> tile state
  var savedDesktopLayout = []; // [{ id, x, y, w, h }]
  var minimizedIds = new Set();
  var focusedId = null;
  var globalMuted = true; // Always starts muted on load
  var isRestoring = false;
  var customDbPromise = null;
  var useCustomFallbackStore = false;
  var editingCustomId = null;
  var uploadedFilename = "";
  var pendingDeleteId = null;
  var pendingDeleteTimer = null;
  var layoutGroups = [];
  var pendingLayoutDeleteId = null;
  var pendingLayoutDeleteTimer = null;
  var layoutStatusTimer = null;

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

  function normalizeAuthor(value) {
    if (typeof value !== "string") return "";
    return value.replace(/\s+/g, " ").trim().slice(0, 40);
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
      author: normalizeAuthor(raw.author),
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

  function getByteLength(str) {
    if (typeof str !== "string") return 0;
    if (typeof TextEncoder === "function") {
      return new TextEncoder().encode(str).length;
    }
    return str.length * 2;
  }

  function safeJsonForScript(value) {
    var raw = JSON.stringify(value);
    if (raw === undefined) return "null";
    return raw
      .replace(/</g, "\\u003c")
      .replace(/>/g, "\\u003e")
      .replace(/\u2028/g, "\\u2028")
      .replace(/\u2029/g, "\\u2029");
  }

  function copyTextToClipboard(text) {
    var value = String(text || "");
    if (
      navigator.clipboard &&
      typeof navigator.clipboard.writeText === "function"
    ) {
      return navigator.clipboard.writeText(value).then(
        function () {
          return true;
        },
        function () {
          return fallbackCopyText(value);
        }
      );
    }
    return Promise.resolve(fallbackCopyText(value));
  }

  function fallbackCopyText(text) {
    try {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.top = "-9999px";
      ta.style.left = "-9999px";
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return Boolean(ok);
    } catch (_err) {
      return false;
    }
  }

  function decodeHtmlEntities(str) {
    if (!str) return "";
    return str
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .replace(/&#39;|&#x27;/gi, "'");
  }

  function clampInt(value, min, max, fallback) {
    var n = Math.round(Number(value));
    if (!isFinite(n)) return fallback;
    return Math.max(min, Math.min(max, n));
  }

  function slugifyTitle(text) {
    var cleaned = String(text || "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40)
      .replace(/-+$/g, "");
    return cleaned || "widget";
  }

  function makeUniqueCustomId(slug, ignoreId) {
    var base = "custom-" + slug;
    var candidate = base;
    var suffix = 2;
    while (
      candidate !== ignoreId &&
      (registry.has(candidate) || customModules.has(candidate))
    ) {
      candidate = base + "-" + suffix;
      suffix += 1;
    }
    return candidate;
  }

  function stripMarkdownFences(raw) {
    var text = String(raw || "").trim();
    var match = text.match(/^```(?:html?|HTML?)?\s*\r?\n([\s\S]*?)\r?\n?```$/);
    if (match) {
      return match[1].trim();
    }
    return text;
  }

  function getCustomStateKey(id) {
    return (
      CONFIG.customStateKeyPrefix + id + ".v" + CONFIG.schemaVersion + ".state"
    );
  }

  function loadCustomStateRecord(id) {
    try {
      var raw = window.localStorage.getItem(getCustomStateKey(id));
      if (raw === null) return { found: false, data: undefined };
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") {
        return { found: false, data: undefined };
      }
      if (parsed.schemaVersion !== CONFIG.schemaVersion) {
        return { found: false, data: undefined };
      }
      if (!Object.prototype.hasOwnProperty.call(parsed, "data")) {
        return { found: false, data: undefined };
      }
      return { found: true, data: parsed.data };
    } catch (_err) {
      return { found: false, data: undefined };
    }
  }

  function saveCustomState(id, data) {
    var serialized;
    try {
      serialized = JSON.stringify(data);
    } catch (_err) {
      return false;
    }
    if (serialized === undefined) {
      return false;
    }
    if (getByteLength(serialized) > CONFIG.customMaxStateBytes) {
      return false;
    }
    var envelope = {
      moduleId: id,
      schemaVersion: CONFIG.schemaVersion,
      exportedAt: new Date().toISOString(),
      data: JSON.parse(serialized),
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

  function removeCustomState(id) {
    try {
      window.localStorage.removeItem(getCustomStateKey(id));
    } catch (_err) {
      // Ignore storage errors
    }
  }

  function normalizeCustomRecord(raw) {
    if (!raw || typeof raw !== "object") return null;
    if (typeof raw.id !== "string" || raw.id.indexOf("custom-") !== 0) {
      return null;
    }
    if (typeof raw.html !== "string" || !raw.html.trim()) return null;
    var title =
      typeof raw.title === "string" && raw.title.trim()
        ? raw.title.trim().slice(0, 60)
        : "Custom Widget";
    var slug =
      typeof raw.slug === "string" && raw.slug.trim()
        ? slugifyTitle(raw.slug)
        : slugifyTitle(raw.id.replace(/^custom-/, ""));
    var minW = clampInt(raw.minSize && raw.minSize.w, 2, CONFIG.gridColumns, 3);
    var minH = clampInt(raw.minSize && raw.minSize.h, 2, 16, 3);
    var defW = clampInt(
      raw.defaultSize && raw.defaultSize.w,
      minW,
      CONFIG.gridColumns,
      Math.max(minW, 4)
    );
    var defH = clampInt(
      raw.defaultSize && raw.defaultSize.h,
      minH,
      16,
      Math.max(minH, 4)
    );
    return {
      id: raw.id,
      slug: slug,
      title: title,
      description:
        typeof raw.description === "string"
          ? raw.description.trim().slice(0, 200)
          : "",
      author: normalizeAuthor(raw.author),
      html: raw.html,
      defaultSize: { w: defW, h: defH },
      minSize: { w: minW, h: minH },
      audio: Boolean(raw.audio),
      pauseWhenHidden: raw.pauseWhenHidden !== false,
      createdAt:
        typeof raw.createdAt === "string"
          ? raw.createdAt
          : new Date().toISOString(),
      updatedAt:
        typeof raw.updatedAt === "string"
          ? raw.updatedAt
          : new Date().toISOString(),
    };
  }

  function toCustomManifest(record) {
    return {
      id: record.id,
      slug: record.slug,
      title: record.title,
      description: record.description,
      author: normalizeAuthor(record.author) || "You",
      stack: "custom",
      entry: "",
      status: "active",
      isCustom: true,
      audio: Boolean(record.audio),
      pauseWhenHidden: Boolean(record.pauseWhenHidden),
      storagePrefix: CONFIG.customStateKeyPrefix + record.id + ".v1.",
      defaultSize: {
        w: record.defaultSize.w,
        h: record.defaultSize.h,
      },
      minSize: {
        w: record.minSize.w,
        h: record.minSize.h,
      },
    };
  }

  function readCustomFallbackList() {
    var stored = loadEnvelope(CONFIG.customFallbackStorageKey, []);
    if (!Array.isArray(stored)) return [];
    var valid = [];
    stored.forEach(function (item) {
      var rec = normalizeCustomRecord(item);
      if (rec) valid.push(rec);
    });
    return valid;
  }

  function writeCustomFallbackList(list) {
    return saveEnvelope(CONFIG.customFallbackStorageKey, list);
  }

  function openCustomDb() {
    if (useCustomFallbackStore) {
      return Promise.reject(new Error("IndexedDB unavailable"));
    }
    if (customDbPromise) {
      return customDbPromise;
    }
    if (typeof window.indexedDB === "undefined" || !window.indexedDB) {
      useCustomFallbackStore = true;
      return Promise.reject(new Error("IndexedDB unavailable"));
    }
    customDbPromise = new Promise(function (resolve, reject) {
      var req;
      try {
        req = window.indexedDB.open(CONFIG.customDbName, 1);
      } catch (err) {
        useCustomFallbackStore = true;
        reject(err);
        return;
      }
      req.onupgradeneeded = function () {
        var db = req.result;
        if (!db.objectStoreNames.contains(CONFIG.customStoreName)) {
          db.createObjectStore(CONFIG.customStoreName, { keyPath: "id" });
        }
      };
      req.onsuccess = function () {
        var db = req.result;
        db.onversionchange = function () {
          db.close();
          customDbPromise = null;
        };
        resolve(db);
      };
      req.onerror = function () {
        useCustomFallbackStore = true;
        customDbPromise = null;
        reject(req.error || new Error("IndexedDB open failed"));
      };
      req.onblocked = function () {
        useCustomFallbackStore = true;
        customDbPromise = null;
        reject(new Error("IndexedDB blocked"));
      };
    });
    return customDbPromise;
  }

  function loadAllCustomModules() {
    customModules.clear();
    return openCustomDb()
      .then(function (db) {
        return new Promise(function (resolve, reject) {
          var tx = db.transaction(CONFIG.customStoreName, "readonly");
          var store = tx.objectStore(CONFIG.customStoreName);
          var req = store.getAll();
          req.onsuccess = function () {
            resolve(Array.isArray(req.result) ? req.result : []);
          };
          req.onerror = function () {
            reject(req.error || new Error("Failed reading custom modules"));
          };
        });
      })
      .catch(function () {
        useCustomFallbackStore = true;
        return readCustomFallbackList();
      })
      .then(function (rows) {
        rows.forEach(function (raw) {
          var rec = normalizeCustomRecord(raw);
          if (rec) {
            customModules.set(rec.id, rec);
          }
        });
      });
  }

  function saveCustomModuleRecord(record) {
    return openCustomDb()
      .then(function (db) {
        return new Promise(function (resolve, reject) {
          var tx = db.transaction(CONFIG.customStoreName, "readwrite");
          var store = tx.objectStore(CONFIG.customStoreName);
          var req = store.put(record);
          req.onsuccess = function () {
            resolve(true);
          };
          req.onerror = function () {
            reject(req.error || new Error("Failed saving custom module"));
          };
        });
      })
      .catch(function () {
        useCustomFallbackStore = true;
        var list = readCustomFallbackList().filter(function (item) {
          return item.id !== record.id;
        });
        list.push(record);
        if (!writeCustomFallbackList(list)) {
          throw new Error("Storage quota exceeded.");
        }
        return true;
      })
      .then(function () {
        customModules.set(record.id, record);
        registry.set(record.id, toCustomManifest(record));
        return record;
      });
  }

  function deleteCustomModuleRecord(id) {
    return openCustomDb()
      .then(function (db) {
        return new Promise(function (resolve, reject) {
          var tx = db.transaction(CONFIG.customStoreName, "readwrite");
          var store = tx.objectStore(CONFIG.customStoreName);
          var req = store.delete(id);
          req.onsuccess = function () {
            resolve(true);
          };
          req.onerror = function () {
            reject(req.error || new Error("Failed deleting custom module"));
          };
        });
      })
      .catch(function () {
        useCustomFallbackStore = true;
        var list = readCustomFallbackList().filter(function (item) {
          return item.id !== id;
        });
        writeCustomFallbackList(list);
        return true;
      })
      .then(function () {
        customModules.delete(id);
        registry.delete(id);
        removeCustomState(id);
      });
  }

  function registerCustomModules() {
    customModules.forEach(function (record) {
      registry.set(record.id, toCustomManifest(record));
    });
  }

  function extractAuthorFromHtml(rawInput) {
    var cleaned = stripMarkdownFences(rawInput);
    if (!cleaned) return "";
    var metaMatch = cleaned.match(/<!--\s*FIGGY_CUSTOM:\s*(\{[\s\S]*?\})\s*-->/i);
    if (!metaMatch) return "";
    try {
      var parsedMeta = JSON.parse(metaMatch[1]);
      if (parsedMeta && typeof parsedMeta === "object") {
        return normalizeAuthor(parsedMeta.author);
      }
    } catch (_err) {
      // Ignore malformed metadata
    }
    return "";
  }

  function parseCustomHtml(rawInput, opts) {
    var options = opts || {};
    var cleaned = stripMarkdownFences(rawInput);
    if (!cleaned) {
      return {
        ok: false,
        error: "Paste single-file HTML or upload a .html file first.",
      };
    }
    if (getByteLength(cleaned) > CONFIG.customMaxHtmlBytes) {
      return {
        ok: false,
        error: "HTML is too large (max 512 KB).",
      };
    }
    if (
      !/<(?:!doctype|html|head|body|div|main|section|canvas|svg|script|style)\b/i.test(
        cleaned
      )
    ) {
      return {
        ok: false,
        error:
          "Input does not look like HTML. Include <!doctype html> or valid HTML elements.",
      };
    }

    var meta = {};
    var metaMatch = cleaned.match(
      /<!--\s*FIGGY_CUSTOM:\s*(\{[\s\S]*?\})\s*-->/i
    );
    if (metaMatch) {
      try {
        var parsedMeta = JSON.parse(metaMatch[1]);
        if (parsedMeta && typeof parsedMeta === "object") {
          meta = parsedMeta;
        }
      } catch (_err) {
        // Fall back gracefully to <title> and defaults
      }
    }

    var title = "";
    if (typeof meta.title === "string" && meta.title.trim()) {
      title = meta.title.trim();
    } else {
      var titleMatch = cleaned.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
      if (titleMatch && titleMatch[1].trim()) {
        title = decodeHtmlEntities(titleMatch[1].replace(/\s+/g, " ").trim());
      } else if (options.fileName) {
        title = String(options.fileName)
          .replace(/\.html?$/i, "")
          .replace(/[-_]+/g, " ")
          .trim();
      }
    }
    if (!title) {
      title = "Custom Widget";
    }
    title = title.slice(0, 60);

    var description =
      typeof meta.description === "string"
        ? meta.description.trim().slice(0, 200)
        : "";

    var author = "";
    if (typeof options.author === "string" && options.author.trim()) {
      author = options.author.trim().slice(0, 60);
    } else if (typeof meta.author === "string" && meta.author.trim()) {
      author = meta.author.trim().slice(0, 60);
    }

    var rawMin =
      meta.minSize && typeof meta.minSize === "object" ? meta.minSize : {};
    var rawDef =
      meta.defaultSize && typeof meta.defaultSize === "object"
        ? meta.defaultSize
        : {};

    var minW = clampInt(rawMin.w, 2, CONFIG.gridColumns, 3);
    var minH = clampInt(rawMin.h, 2, 16, 3);
    var defW = clampInt(rawDef.w, minW, CONFIG.gridColumns, Math.max(minW, 4));
    var defH = clampInt(rawDef.h, minH, 16, Math.max(minH, 4));

    var existing = options.existingId
      ? customModules.get(options.existingId)
      : null;
    var inputAuthor = normalizeAuthor(options.author);
    var metaAuthor = normalizeAuthor(meta.author);
    var author =
      inputAuthor ||
      metaAuthor ||
      (existing ? normalizeAuthor(existing.author) : "");
    var slug = existing ? existing.slug : slugifyTitle(title);
    var id = existing ? existing.id : makeUniqueCustomId(slug, null);
    if (!existing && id !== "custom-" + slug) {
      slug = id.replace(/^custom-/, "");
    }
    var now = new Date().toISOString();

    return {
      ok: true,
      record: {
        id: id,
        slug: slug,
        title: title,
        description: description,
        author: author,
        html: cleaned,
        defaultSize: { w: defW, h: defH },
        minSize: { w: minW, h: minH },
        audio: Boolean(meta.audio),
        pauseWhenHidden: meta.pauseWhenHidden !== false,
        createdAt: existing ? existing.createdAt : now,
        updatedAt: now,
      },
    };
  }

  function injectFiggyShim(html, manifest) {
    var saved = loadCustomStateRecord(manifest.id);
    var bootConfig = {
      id: manifest.id,
      title: manifest.title,
      audio: Boolean(manifest.audio),
      pauseWhenHidden: Boolean(manifest.pauseWhenHidden),
      muted: true,
      sleeping: Boolean(manifest.pauseWhenHidden && document.hidden),
      theme: CONFIG.defaultTheme,
      hasState: saved.found,
      state: saved.found ? saved.data : null,
      maxStateBytes: CONFIG.customMaxStateBytes,
      maxErrors: CONFIG.customMaxErrorReports,
    };

    var shimScript =
      "<script>(function(){" +
      "var C=" +
      safeJsonForScript(bootConfig) +
      ";" +
      "var muted=!!C.muted,sleeping=!!C.sleeping,hasState=!!C.hasState,state=C.state;" +
      "var initMsg=null,initCbs=[],muteCbs=[],sleepCbs=[];" +
      "var errCount=0,lastErr='',lastErrAt=0;" +
      "function clone(v){try{return v===undefined?undefined:JSON.parse(JSON.stringify(v));}catch(_e){return v;}}" +
      "function post(type,p){try{var m={type:type,moduleId:C.id};if(p){for(var k in p){if(Object.prototype.hasOwnProperty.call(p,k))m[k]=p[k];}}window.parent.postMessage(m,'*');return true;}catch(_e){return false;}}" +
      "function callAll(list,arg1,arg2){for(var i=0;i<list.length;i++){try{list[i](arg1,arg2);}catch(_e){}}}" +
      "function reportErr(message,lineno,colno){" +
      "var msg=String(message||'Unknown error').slice(0,300);" +
      "var now=Date.now();" +
      "if(errCount>=C.maxErrors)return;" +
      "if(msg===lastErr&&now-lastErrAt<500)return;" +
      "lastErr=msg;lastErrAt=now;errCount++;" +
      "post('fidget:custom:error',{message:msg,lineno:Number(lineno)||0,colno:Number(colno)||0});" +
      "}" +
      "window.addEventListener('error',function(e){reportErr(e&&e.message||(e&&e.error&&e.error.message),e&&e.lineno,e&&e.colno);});" +
      "window.addEventListener('unhandledrejection',function(e){var r=e&&e.reason;reportErr(r&&r.message?r.message:String(r||'Unhandled promise rejection'),0,0);});" +
      "window.addEventListener('message',function(e){" +
      "if(e.source!==window.parent)return;" +
      "var m=e.data;if(!m||typeof m!=='object'||typeof m.type!=='string')return;" +
      "if(m.type==='fidget:init'){" +
      "muted=!!m.muted;sleeping=!!m.sleeping;initMsg=m;" +
      "if(typeof m.theme==='string')document.documentElement.setAttribute('data-theme',m.theme);" +
      "callAll(initCbs,m);" +
      "}else if(m.type==='fidget:mute'){" +
      "muted=!!m.muted;callAll(muteCbs,muted,m);" +
      "}else if(m.type==='fidget:sleep'){" +
      "sleeping=!!m.sleeping;callAll(sleepCbs,sleeping,m);" +
      "}else if(m.type==='fidget:theme'){" +
      "if(typeof m.theme==='string')document.documentElement.setAttribute('data-theme',m.theme);" +
      "}else if(m.type==='fidget:custom:state'){" +
      "hasState=!!m.found;state=m.found?clone(m.data):null;" +
      "}" +
      "});" +
      "window.Figgy=Object.freeze({" +
      "loadState:function(fb){return hasState?clone(state):fb;}," +
      "saveState:function(data){try{var s=JSON.stringify(data);if(s===undefined||s.length*2>C.maxStateBytes)return false;var c=JSON.parse(s);hasState=true;state=c;return post('fidget:custom:save',{data:c});}catch(_e){return false;}}," +
      "setBadge:function(t){return post('fidget:badge',{text:t===null||t===undefined?'':String(t)});}," +
      "isMuted:function(){return muted;}," +
      "isSleeping:function(){return sleeping;}," +
      "onInit:function(fn){if(typeof fn==='function'){initCbs.push(fn);if(initMsg){var im=initMsg;Promise.resolve().then(function(){try{fn(im);}catch(_e){}});}}}," +
      "onMute:function(fn){if(typeof fn==='function')muteCbs.push(fn);}," +
      "onSleep:function(fn){if(typeof fn==='function')sleepCbs.push(fn);}" +
      "});" +
      "post('fidget:ready');" +
      "post('fidget:custom:load');" +
      "})();</script>";

    var source = String(html || "");
    if (/<head\b[^>]*>/i.test(source)) {
      return source.replace(/<head\b[^>]*>/i, function (match) {
        return match + shimScript;
      });
    }
    if (/<!doctype\b[^>]*>/i.test(source)) {
      return source.replace(/<!doctype\b[^>]*>/i, function (match) {
        return match + shimScript;
      });
    }
    return shimScript + source;
  }

  function buildPromptText(idea) {
    var trimmed =
      String(idea || "").trim() || "a calm minimalist utility widget";
    return [
      "Build a Figgy side-monitor widget as a single self-contained HTML file.",
      "",
      "Widget idea: " + trimmed,
      "",
      "Strict requirements:",
      "1. Output ONLY a single-file HTML/CSS/JS document from <!doctype html> through </html>. No external CDNs, no external fonts/images/scripts, no React, no TypeScript, no build step.",
      "2. Include this exact metadata comment inside <head> (update values to match your widget):",
      '   <!-- FIGGY_CUSTOM: {"title":"Short Title","description":"One-line description.","author":"Your Name","defaultSize":{"w":4,"h":4},"minSize":{"w":3,"h":3},"audio":false,"pauseWhenHidden":true} -->',
      "3. Layout: fill 100vw × 100vh with overflow: hidden on html, body (scroll only inside inner panels if needed). Must stay clean and usable down to ~260×240px.",
      "4. Visual style: calm low-glare dark palette using #0b1122 (bg), #14192b (surface), #263047 (border), #e6edf7 (text), #6ea8fe (accent), and #f5c94c (highlight).",
      '5. Security: use textContent (never raw innerHTML with dynamic/user text). Any external links must be http:// or https:// only with target="_blank" rel="noopener noreferrer".',
      "6. Audio: silent by default. Do not autoplay audio on load. Check window.Figgy.isMuted() before playing any sound and react to window.Figgy.onMute(fn).",
      "7. Sleep & focus: pause requestAnimationFrame loops and heavy timers when window.Figgy.isSleeping() || document.hidden, and react to window.Figgy.onSleep(fn). Never hijack keyboard shortcuts while focus is inside an input, textarea, or select.",
      "8. Storage & bridge: do NOT use localStorage directly (the iframe is sandboxed in a null origin). Use window.Figgy.loadState(fallback), window.Figgy.saveState(data), window.Figgy.setBadge(text), window.Figgy.onInit(fn), window.Figgy.onMute(fn), and window.Figgy.onSleep(fn).",
    ].join("\n");
  }

  function buildFixPrompt(tile) {
    var err = tile.lastError || { message: "Unknown error", lineno: 0, colno: 0 };
    var loc =
      err.lineno > 0
        ? "Line " + err.lineno + (err.colno > 0 ? ", col " + err.colno : "")
        : "Unknown line";
    return [
      'The Figgy custom widget "' +
        tile.manifest.title +
        '" (' +
        tile.id +
        ") threw a runtime error:",
      "",
      "Error: " + err.message,
      "Location: " + loc,
      "",
      "Please fix this bug and return the complete updated single-file HTML document from <!doctype html> through </html>.",
      "Keep the <!-- FIGGY_CUSTOM: {...} --> comment in <head>, zero external CDNs, calm dark palette, textContent only, silent-by-default audio, and window.Figgy bridge calls (no localStorage).",
    ].join("\n");
  }

  function buildSubmitIssueUrl(record) {
    var url = new URL(CONFIG.submitIssueBaseUrl);
    if (url.protocol !== "https:") {
      return null;
    }
    url.searchParams.set("template", CONFIG.submitIssueTemplate);
    url.searchParams.set("title", "[Module]: " + record.title);
    url.searchParams.set("module-id", record.slug);
    url.searchParams.set(
      "description",
      record.description || record.title + " custom widget for Figgy."
    );
    if (record.author) {
      url.searchParams.set("author", record.author);
    }
    return url.toString();
  }

  function exportCustomModule(record) {
    var blob = new Blob([record.html], { type: "text/html;charset=utf-8" });
    var objectUrl = URL.createObjectURL(blob);
    var link = document.createElement("a");
    link.href = objectUrl;
    link.download = record.slug + ".html";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(function () {
      URL.revokeObjectURL(objectUrl);
    }, 1000);
  }

  function postToTile(tile, type, payload) {
    if (!tile || !tile.iframe || !tile.iframe.contentWindow) {
      return;
    }
    var isCustom = Boolean(tile.manifest && tile.manifest.isCustom);
    var targetOrigin = isCustom ? "*" : getSameOrigin();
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
      errorBtn: null,
      badgeText: "",
      lastError: null,
      errorResetTimer: null,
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
      errorBtn.hidden = true;
      errorBtn.textContent = "! Error";
      errorBtn.title = "Runtime error — click to copy AI fix prompt";
      errorBtn.addEventListener("click", function (event) {
        event.stopPropagation();
        if (!tile.lastError) return;
        copyTextToClipboard(buildFixPrompt(tile)).then(function (ok) {
          errorBtn.textContent = ok ? "Copied!" : "Copy failed";
          errorBtn.classList.toggle("is-copied", ok);
          if (tile.errorResetTimer) {
            clearTimeout(tile.errorResetTimer);
          }
          tile.errorResetTimer = setTimeout(function () {
            errorBtn.textContent = "! Error";
            errorBtn.classList.remove("is-copied");
            tile.errorResetTimer = null;
          }, 1800);
        });
      });
      tile.errorBtn = errorBtn;
      leftEl.appendChild(errorBtn);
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
      var customRec = customModules.get(manifest.id);
      iframe.setAttribute("sandbox", "allow-scripts");
      iframe.srcdoc = injectFiggyShim(customRec ? customRec.html : "", manifest);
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
    if (shouldOpen) {
      setLayoutsMenuOpen(false);
    }
    dom.arrangeMenu.hidden = !shouldOpen;
    dom.arrangeBtn.setAttribute("aria-expanded", shouldOpen ? "true" : "false");
  }

  function normalizeLayoutGroup(raw) {
    if (!raw || typeof raw !== "object") return null;
    var name =
      typeof raw.name === "string" ? raw.name.replace(/\s+/g, " ").trim().slice(0, 40) : "";
    var id = typeof raw.id === "string" ? raw.id.trim() : "";
    if (!name || !id) return null;

    var items = [];
    if (Array.isArray(raw.items)) {
      raw.items.forEach(function (entry) {
        if (!entry || typeof entry !== "object" || typeof entry.id !== "string") return;
        items.push({
          id: entry.id,
          x: Number(entry.x) || 0,
          y: Number(entry.y) || 0,
          w: Number(entry.w) || 6,
          h: Number(entry.h) || 5,
        });
      });
    }

    var minIds = Array.isArray(raw.minimizedIds)
      ? raw.minimizedIds.filter(function (mid) {
          return typeof mid === "string";
        })
      : [];

    var focId = typeof raw.focusedId === "string" && raw.focusedId ? raw.focusedId : null;

    return {
      name: name,
      id: id,
      items: items,
      minimizedIds: minIds,
      focusedId: focId,
    };
  }

  function loadLayoutGroups() {
    var stored = loadEnvelope(CONFIG.storageGroupsKey, []);
    if (!Array.isArray(stored)) return [];
    var groups = [];
    stored.forEach(function (entry) {
      var normalized = normalizeLayoutGroup(entry);
      if (normalized) groups.push(normalized);
    });
    return groups;
  }

  function saveLayoutGroups(groups) {
    return saveEnvelope(CONFIG.storageGroupsKey, groups);
  }

  function setLayoutsStatus(message, kind) {
    if (!dom.layoutsStatus) return;
    if (layoutStatusTimer) {
      clearTimeout(layoutStatusTimer);
      layoutStatusTimer = null;
    }
    if (!message) {
      dom.layoutsStatus.textContent = "";
      dom.layoutsStatus.hidden = true;
      dom.layoutsStatus.classList.remove("is-ok", "is-error");
      return;
    }
    dom.layoutsStatus.textContent = message;
    dom.layoutsStatus.hidden = false;
    dom.layoutsStatus.classList.toggle("is-ok", kind === "ok");
    dom.layoutsStatus.classList.toggle("is-error", kind === "error");
    layoutStatusTimer = setTimeout(function () {
      dom.layoutsStatus.textContent = "";
      dom.layoutsStatus.hidden = true;
      dom.layoutsStatus.classList.remove("is-ok", "is-error");
      layoutStatusTimer = null;
    }, 2400);
  }

  function clearPendingLayoutDelete() {
    pendingLayoutDeleteId = null;
    if (pendingLayoutDeleteTimer) {
      clearTimeout(pendingLayoutDeleteTimer);
      pendingLayoutDeleteTimer = null;
    }
  }

  function getCurrentLayoutSnapshot() {
    var currentColumn =
      grid && typeof grid.getColumn === "function"
        ? grid.getColumn()
        : CONFIG.gridColumns;

    var sourceItems =
      grid && focusedId === null && currentColumn >= CONFIG.gridColumns
        ? readCurrentDesktopLayout()
        : savedDesktopLayout;

    var items = sourceItems
      .filter(function (entry) {
        return entry && typeof entry.id === "string" && mountedTiles.has(entry.id);
      })
      .map(function (entry) {
        return {
          id: entry.id,
          x: Number(entry.x) || 0,
          y: Number(entry.y) || 0,
          w: Number(entry.w) || 6,
          h: Number(entry.h) || 5,
        };
      });

    var activeMin = [];
    minimizedIds.forEach(function (id) {
      if (mountedTiles.has(id)) activeMin.push(id);
    });

    return {
      items: items,
      minimizedIds: activeMin,
      focusedId: focusedId && mountedTiles.has(focusedId) ? focusedId : null,
    };
  }

  function setLayoutsMenuOpen(open) {
    if (!dom.layoutsMenu || !dom.layoutsBtn) return;
    var shouldOpen = Boolean(open);
    if (shouldOpen) {
      if (dom.arrangeMenu && !dom.arrangeMenu.hidden) {
        dom.arrangeMenu.hidden = true;
        dom.arrangeBtn.setAttribute("aria-expanded", "false");
      }
      renderLayoutsMenu();
    } else {
      clearPendingLayoutDelete();
    }
    dom.layoutsMenu.hidden = !shouldOpen;
    dom.layoutsBtn.setAttribute("aria-expanded", shouldOpen ? "true" : "false");
    if (shouldOpen && dom.layoutsNameInput) {
      dom.layoutsNameInput.focus();
    }
  }

  function saveCurrentLayoutGroup() {
    if (!dom.layoutsNameInput) return;
    var name = dom.layoutsNameInput.value.replace(/\s+/g, " ").trim().slice(0, 40);
    if (!name) {
      setLayoutsStatus("Enter a name first.", "error");
      dom.layoutsNameInput.focus();
      return;
    }

    var snapshot = getCurrentLayoutSnapshot();
    var lower = name.toLowerCase();
    var existingIdx = layoutGroups.findIndex(function (g) {
      return g.name.toLowerCase() === lower;
    });

    var record;
    var updated = false;
    if (existingIdx !== -1) {
      record = {
        name: name,
        id: layoutGroups[existingIdx].id,
        items: snapshot.items,
        minimizedIds: snapshot.minimizedIds,
        focusedId: snapshot.focusedId,
      };
      layoutGroups[existingIdx] = record;
      updated = true;
    } else {
      record = {
        name: name,
        id: "group-" + Date.now() + "-" + slugifyTitle(name),
        items: snapshot.items,
        minimizedIds: snapshot.minimizedIds,
        focusedId: snapshot.focusedId,
      };
      layoutGroups.push(record);
    }

    if (!saveLayoutGroups(layoutGroups)) {
      setLayoutsStatus("Could not save layout.", "error");
      return;
    }

    dom.layoutsNameInput.value = "";
    clearPendingLayoutDelete();
    renderLayoutsMenu();
    setLayoutsStatus((updated ? "Updated " : "Saved ") + '"' + name + '".', "ok");
  }

  function loadLayoutGroup(id) {
    var group = layoutGroups.find(function (g) {
      return g.id === id;
    });
    if (!group) return;

    var validItems = group.items
      .filter(function (entry) {
        return entry && typeof entry.id === "string" && registry.has(entry.id);
      })
      .map(function (entry) {
        return {
          id: entry.id,
          x: Number(entry.x) || 0,
          y: Number(entry.y) || 0,
          w: Number(entry.w) || 6,
          h: Number(entry.h) || 5,
        };
      });

    var settings = loadSettings();
    savedDesktopLayout = validItems.slice();
    applyLayout(
      validItems,
      settings.tileSleeping,
      group.minimizedIds,
      group.focusedId
    );
    saveLayout();
    setLayoutsMenuOpen(false);
  }

  function deleteLayoutGroup(id) {
    if (pendingLayoutDeleteId !== id) {
      clearPendingLayoutDelete();
      pendingLayoutDeleteId = id;
      pendingLayoutDeleteTimer = setTimeout(function () {
        clearPendingLayoutDelete();
        renderLayoutsMenu();
      }, 3500);
      renderLayoutsMenu();
      return;
    }

    clearPendingLayoutDelete();
    layoutGroups = layoutGroups.filter(function (g) {
      return g.id !== id;
    });
    saveLayoutGroups(layoutGroups);
    renderLayoutsMenu();
    setLayoutsStatus("Layout deleted.", "ok");
  }

  function renderLayoutsMenu() {
    if (!dom.layoutsList) return;
    dom.layoutsList.textContent = "";

    if (layoutGroups.length === 0) {
      var empty = document.createElement("p");
      empty.className = "layouts-empty";
      empty.textContent = "No saved layouts yet.";
      dom.layoutsList.appendChild(empty);
      return;
    }

    layoutGroups.forEach(function (group) {
      var row = document.createElement("div");
      row.className = "layouts-row";

      var loadBtn = document.createElement("button");
      loadBtn.type = "button";
      loadBtn.className = "arrange-item layouts-load-btn";
      loadBtn.setAttribute("role", "menuitem");
      loadBtn.title = "Load " + group.name;

      var nameSpan = document.createElement("span");
      nameSpan.className = "layouts-name";
      nameSpan.textContent = group.name;

      var countSpan = document.createElement("span");
      countSpan.className = "layouts-count";
      var count = group.items.length;
      countSpan.textContent = count === 1 ? "1 tile" : count + " tiles";

      loadBtn.appendChild(nameSpan);
      loadBtn.appendChild(countSpan);
      loadBtn.addEventListener("click", function () {
        loadLayoutGroup(group.id);
      });

      var delBtn = document.createElement("button");
      delBtn.type = "button";
      var isConfirming = pendingLayoutDeleteId === group.id;
      delBtn.className =
        "tile-btn layouts-delete-btn" +
        (isConfirming ? " dock-btn-danger-active" : "");
      delBtn.textContent = isConfirming ? "Confirm?" : "\u00d7";
      delBtn.setAttribute(
        "aria-label",
        isConfirming ? "Confirm delete " + group.name : "Delete " + group.name
      );
      delBtn.title = isConfirming
        ? "Click again to delete " + group.name
        : "Delete " + group.name;
      delBtn.addEventListener("click", function (event) {
        event.stopPropagation();
        deleteLayoutGroup(group.id);
      });

      row.appendChild(loadBtn);
      row.appendChild(delBtn);
      dom.layoutsList.appendChild(row);
    });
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
      setLayoutsMenuOpen(false);
      renderDrawer();
      dom.closeDrawerBtn.focus();
    }
  }

  function refreshMountedCustomTile(id) {
    var existing = mountedTiles.get(id);
    var manifest = registry.get(id);
    var record = customModules.get(id);
    if (!existing || !manifest || !record) return;

    var hadSameCapabilities =
      existing.manifest.audio === manifest.audio &&
      existing.manifest.pauseWhenHidden === manifest.pauseWhenHidden;

    if (hadSameCapabilities) {
      existing.manifest = manifest;
      if (existing.titleEl) {
        existing.titleEl.textContent = manifest.title;
      }
      existing.lastError = null;
      if (existing.errorResetTimer) {
        clearTimeout(existing.errorResetTimer);
        existing.errorResetTimer = null;
      }
      if (existing.errorBtn) {
        existing.errorBtn.hidden = true;
        existing.errorBtn.textContent = "! Error";
        existing.errorBtn.classList.remove("is-copied");
      }
      existing.badgeText = "";
      existing.badgeEl.textContent = "";
      existing.lastSentSleeping = null;
      existing.iframe.title = manifest.title;
      existing.iframe.srcdoc = injectFiggyShim(record.html, manifest);
      grid.update(existing.el, {
        minW: manifest.minSize.w,
        minH: manifest.minSize.h,
      });
      syncWindowModeClasses();
      syncGlobalMuteButton();
      return;
    }

    // Capabilities changed (audio/sleep toggle); remount in place preserving slot.
    var node = existing.el.gridstackNode;
    var placement = node
      ? {
          x: Number(node.x) || 0,
          y: Number(node.y) || 0,
          w: Math.max(
            manifest.minSize.w,
            Number(node.w) || manifest.defaultSize.w
          ),
          h: Math.max(
            manifest.minSize.h,
            Number(node.h) || manifest.defaultSize.h
          ),
        }
      : null;
    var wasMin = minimizedIds.has(id);
    var wasFocused = focusedId === id;
    var wasSlept = existing.userSlept;

    isRestoring = true;
    try {
      mountedTiles.delete(id);
      grid.removeWidget(existing.el, true);
      mountModule(id, placement, { sleeping: wasSlept, silent: true });
      if (wasMin) minimizedIds.add(id);
      if (wasFocused) focusedId = id;
    } finally {
      isRestoring = false;
    }
    syncWindowModeClasses();
    syncGlobalMuteButton();
    renderDrawer();
    saveLayout();
  }

  function setCustomPanelOpen(open) {
    if (!dom.customPanel || !dom.customToggleBtn) return;
    var shouldOpen = Boolean(open);
    if (shouldOpen && !editingCustomId && dom.customAuthorInput) {
      dom.customAuthorInput.value = "";
    }
    dom.customPanel.hidden = !shouldOpen;
    dom.customToggleBtn.setAttribute(
      "aria-expanded",
      shouldOpen ? "true" : "false"
    );
    dom.customToggleArrow.textContent = shouldOpen ? "\u25b4" : "\u25be";
  }

  function setCustomPromptStatus(text, kind) {
    if (!dom.customPromptStatus) return;
    dom.customPromptStatus.textContent = text || "";
    dom.customPromptStatus.hidden = !text;
    dom.customPromptStatus.classList.toggle("is-ok", kind === "ok");
    dom.customPromptStatus.classList.toggle("is-error", kind === "error");
  }

  function setCustomImportStatus(text, kind) {
    if (!dom.customImportStatus) return;
    dom.customImportStatus.textContent = text || "";
    dom.customImportStatus.hidden = !text;
    dom.customImportStatus.classList.toggle("is-ok", kind === "ok");
    dom.customImportStatus.classList.toggle("is-error", kind === "error");
  }

  function clearCustomEditMode() {
    editingCustomId = null;
    uploadedFilename = "";
    if (dom.customStep2Label) {
      dom.customStep2Label.textContent = "2. Import Code";
    }
    if (dom.customCancelEditBtn) {
      dom.customCancelEditBtn.hidden = true;
    }
    if (dom.customImportBtn) {
      dom.customImportBtn.textContent = "Import & Add";
    }
    if (dom.customAuthorInput) {
      dom.customAuthorInput.value = "";
    }
  }

  function openCustomEditMode(record) {
    editingCustomId = record.id;
    uploadedFilename = "";
    setCustomPanelOpen(true);
    setCustomImportStatus("", "");
    if (dom.customStep2Label) {
      dom.customStep2Label.textContent = "2. Edit: " + record.title;
    }
    if (dom.customCancelEditBtn) {
      dom.customCancelEditBtn.hidden = false;
    }
    if (dom.customImportBtn) {
      dom.customImportBtn.textContent = "Save Changes";
    }
    if (dom.customAuthorInput) {
      dom.customAuthorInput.value = record.author || "";
    }
    if (dom.customCodeInput) {
      dom.customCodeInput.value = record.html;
      dom.customCodeInput.focus();
      dom.customCodeInput.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    }
  }

  function buildCustomDrawerUI() {
    if (!dom.drawerList) return;
    dom.drawerList.textContent = "";

    var section = document.createElement("section");
    section.className = "custom-section";
    section.setAttribute("aria-label", "Custom Module Builder");

    var toggleBtn = document.createElement("button");
    toggleBtn.type = "button";
    toggleBtn.id = "btn-custom-module-toggle";
    toggleBtn.className = "dock-btn dock-btn-accent custom-toggle-btn";
    toggleBtn.setAttribute("aria-expanded", "false");

    var toggleLabel = document.createElement("span");
    toggleLabel.textContent = "+ Custom Module";
    var toggleArrow = document.createElement("span");
    toggleArrow.textContent = "\u25be";
    toggleArrow.setAttribute("aria-hidden", "true");
    toggleBtn.appendChild(toggleLabel);
    toggleBtn.appendChild(toggleArrow);

    var panel = document.createElement("div");
    panel.id = "custom-module-panel";
    panel.className = "custom-panel";
    panel.hidden = true;

    // Step 1: Generate Prompt
    var step1 = document.createElement("div");
    step1.className = "custom-step";

    var step1Label = document.createElement("label");
    step1Label.className = "custom-step-label";
    step1Label.setAttribute("for", "custom-idea-input");
    step1Label.textContent = "1. Generate Prompt";

    var ideaInput = document.createElement("textarea");
    ideaInput.id = "custom-idea-input";
    ideaInput.className = "custom-textarea";
    ideaInput.rows = 3;
    ideaInput.placeholder = "e.g., a minimal Pomodoro timer with break chime";

    var step1Row = document.createElement("div");
    step1Row.className = "custom-row";

    var copyPromptBtn = document.createElement("button");
    copyPromptBtn.type = "button";
    copyPromptBtn.className = "dock-btn module-card-btn";
    copyPromptBtn.textContent = "Copy AI Prompt";

    var promptStatus = document.createElement("span");
    promptStatus.className = "custom-status";
    promptStatus.setAttribute("role", "status");
    promptStatus.hidden = true;

    step1Row.appendChild(copyPromptBtn);
    step1Row.appendChild(promptStatus);
    step1.appendChild(step1Label);
    step1.appendChild(ideaInput);
    step1.appendChild(step1Row);

    // Step 2: Import Code
    var step2 = document.createElement("div");
    step2.className = "custom-step";

    var step2Head = document.createElement("div");
    step2Head.className = "custom-step-head";

    var step2Label = document.createElement("label");
    step2Label.className = "custom-step-label";
    step2Label.setAttribute("for", "custom-code-input");
    step2Label.textContent = "2. Import Code";

    var cancelEditBtn = document.createElement("button");
    cancelEditBtn.type = "button";
    cancelEditBtn.className = "tile-btn";
    cancelEditBtn.textContent = "Cancel";
    cancelEditBtn.hidden = true;

    step2Head.appendChild(step2Label);
    step2Head.appendChild(cancelEditBtn);

    var codeInput = document.createElement("textarea");
    codeInput.id = "custom-code-input";
    codeInput.className = "custom-textarea custom-textarea-code";
    codeInput.rows = 6;
    codeInput.spellcheck = false;
    codeInput.placeholder = "Paste single-file <!doctype html> code here...";

    var authorLabel = document.createElement("label");
    authorLabel.className = "custom-step-label";
    authorLabel.setAttribute("for", "custom-author-input");
    authorLabel.textContent = "Created by (optional)";

    var authorInput = document.createElement("input");
    authorInput.type = "text";
    authorInput.id = "custom-author-input";
    authorInput.className = "custom-input";
    authorInput.maxLength = 40;
    authorInput.placeholder = "Your name or handle";
    authorInput.autocomplete = "off";

    var fileInput = document.createElement("input");
    fileInput.type = "file";
    fileInput.accept = ".html,.htm,text/html";
    fileInput.className = "custom-file-input";

    var step2Row = document.createElement("div");
    step2Row.className = "custom-row";

    var authorRow = document.createElement("div");
    authorRow.className = "custom-author-row";

    var authorLabel = document.createElement("label");
    authorLabel.className = "custom-step-label";
    authorLabel.setAttribute("for", "custom-author-select");
    authorLabel.textContent = "Created by";

    var authorSelect = document.createElement("select");
    authorSelect.id = "custom-author-select";
    authorSelect.className = "custom-select";

    var authorPlaceholder = document.createElement("option");
    authorPlaceholder.value = "";
    authorPlaceholder.textContent = "Select\u2026";
    authorSelect.appendChild(authorPlaceholder);

    CONFIG.customAuthors.forEach(function (name) {
      var opt = document.createElement("option");
      opt.value = name;
      opt.textContent = name;
      authorSelect.appendChild(opt);
    });

    authorRow.appendChild(authorLabel);
    authorRow.appendChild(authorSelect);

    var uploadBtn = document.createElement("button");
    uploadBtn.type = "button";
    uploadBtn.className = "dock-btn module-card-btn";
    uploadBtn.textContent = "Upload .html File";

    var importBtn = document.createElement("button");
    importBtn.type = "button";
    importBtn.className = "dock-btn dock-btn-accent module-card-btn";
    importBtn.textContent = "Import & Add";

    var importStatus = document.createElement("p");
    importStatus.className = "custom-status";
    importStatus.setAttribute("role", "status");
    importStatus.hidden = true;

    step2Row.appendChild(uploadBtn);
    step2Row.appendChild(importBtn);
    step2.appendChild(step2Head);
    step2.appendChild(codeInput);
    step2.appendChild(authorLabel);
    step2.appendChild(authorInput);
    step2.appendChild(fileInput);
    step2.appendChild(step2Row);
    step2.appendChild(importStatus);

    panel.appendChild(step1);
    panel.appendChild(step2);
    section.appendChild(toggleBtn);
    section.appendChild(panel);

    var cardsContainer = document.createElement("div");
    cardsContainer.id = "drawer-cards";
    cardsContainer.className = "drawer-cards";

    dom.drawerList.appendChild(section);
    dom.drawerList.appendChild(cardsContainer);

    dom.customToggleBtn = toggleBtn;
    dom.customToggleArrow = toggleArrow;
    dom.customPanel = panel;
    dom.customIdeaInput = ideaInput;
    dom.customPromptStatus = promptStatus;
    dom.customStep2Label = step2Label;
    dom.customCancelEditBtn = cancelEditBtn;
    dom.customCodeInput = codeInput;
    dom.customAuthorInput = authorInput;
    dom.customFileInput = fileInput;
    dom.customImportBtn = importBtn;
    dom.customImportStatus = importStatus;
    dom.drawerCards = cardsContainer;

    toggleBtn.addEventListener("click", function () {
      setCustomPanelOpen(panel.hidden);
    });

    copyPromptBtn.addEventListener("click", function () {
      var prompt = buildPromptText(ideaInput.value);
      copyTextToClipboard(prompt).then(function (ok) {
        if (ok) {
          setCustomPromptStatus("Copied!", "ok");
          setTimeout(function () {
            if (promptStatus.textContent === "Copied!") {
              setCustomPromptStatus("", "");
            }
          }, 2200);
        } else {
          setCustomPromptStatus("Could not copy automatically.", "error");
        }
      });
    });

    cancelEditBtn.addEventListener("click", function () {
      clearCustomEditMode();
      codeInput.value = "";
      setCustomImportStatus("", "");
    });

    uploadBtn.addEventListener("click", function () {
      fileInput.value = "";
      fileInput.click();
    });

    function autoFillAuthorFromCode() {
      if (normalizeAuthor(authorInput.value)) return;
      var detected = extractAuthorFromHtml(codeInput.value);
      if (detected) {
        authorInput.value = detected;
      }
    }

    codeInput.addEventListener("input", autoFillAuthorFromCode);

    fileInput.addEventListener("change", function () {
      var file = fileInput.files && fileInput.files[0];
      if (!file) return;
      if (file.size > CONFIG.customMaxHtmlBytes) {
        setCustomImportStatus("File is too large (max 512 KB).", "error");
        return;
      }
      var reader = new FileReader();
      reader.onload = function () {
        uploadedFilename = file.name || "";
        codeInput.value = typeof reader.result === "string" ? reader.result : "";
        autoFillAuthorFromCode();
        setCustomImportStatus("Loaded " + file.name + ". Ready to import.", "ok");
      };
      reader.onerror = function () {
        setCustomImportStatus("Could not read that file.", "error");
      };
      reader.readAsText(file);
    });

    importBtn.addEventListener("click", function () {
      var isEditing = Boolean(editingCustomId);
      var result = parseCustomHtml(codeInput.value, {
        existingId: editingCustomId,
        fileName: uploadedFilename,
        author: authorInput.value,
      });
      if (!result.ok) {
        setCustomImportStatus(result.error, "error");
        return;
      }
      importBtn.disabled = true;
      saveCustomModuleRecord(result.record)
        .then(function (saved) {
          codeInput.value = "";
          clearCustomEditMode();
          if (isEditing && mountedTiles.has(saved.id)) {
            refreshMountedCustomTile(saved.id);
            setCustomImportStatus('Updated "' + saved.title + '".', "ok");
          } else if (!mountedTiles.has(saved.id)) {
            mountModule(saved.id, null);
            setCustomImportStatus(
              'Added "' + saved.title + '" to your board.',
              "ok"
            );
          } else {
            setCustomImportStatus('Saved "' + saved.title + '".', "ok");
          }
          renderDrawer();
        })
        .catch(function (err) {
          setCustomImportStatus(
            "Could not save custom module (" + err.message + ").",
            "error"
          );
        })
        .then(function () {
          importBtn.disabled = false;
        });
    });
  }

  function renderDrawer() {
    var target = dom.drawerCards || dom.drawerList;
    if (!target) return;
    target.textContent = "";

    if (registry.size === 0) {
      var empty = document.createElement("p");
      empty.className = "drawer-empty";
      empty.textContent = "No active modules found in modules/index.json.";
      target.appendChild(empty);
      return;
    }

    registry.forEach(function (manifest) {
      var isMounted = mountedTiles.has(manifest.id);
      var isCustom = Boolean(manifest.isCustom);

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

      if (manifest.author) {
        var authorEl = document.createElement("p");
        authorEl.className = "module-card-author";
        authorEl.textContent = "Created by " + manifest.author;
        card.appendChild(authorEl);
      }

      var meta = document.createElement("div");
      meta.className = "module-card-meta";

      var tags = document.createElement("div");
      tags.className = "module-tags";

      var stackTag = document.createElement("span");
      stackTag.className =
        "module-tag" + (isCustom ? " module-tag-custom" : "");
      stackTag.textContent = isCustom ? "custom" : manifest.stack;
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

      if (isCustom) {
        var customRec = customModules.get(manifest.id);
        var customRow = document.createElement("div");
        customRow.className = "module-card-custom-actions";

        var cardFeedback = document.createElement("p");
        cardFeedback.className = "module-card-feedback";
        cardFeedback.setAttribute("role", "status");
        cardFeedback.hidden = true;

        var editBtn = document.createElement("button");
        editBtn.type = "button";
        editBtn.className = "dock-btn module-card-btn";
        editBtn.textContent = "Edit";
        editBtn.addEventListener("click", function () {
          if (customRec) {
            openCustomEditMode(customRec);
          }
        });

        var exportBtn = document.createElement("button");
        exportBtn.type = "button";
        exportBtn.className = "dock-btn module-card-btn";
        exportBtn.textContent = "Export";
        exportBtn.addEventListener("click", function () {
          if (customRec) {
            exportCustomModule(customRec);
          }
        });

        var submitBtn = document.createElement("button");
        submitBtn.type = "button";
        submitBtn.className = "dock-btn module-card-btn";
        submitBtn.textContent = "Submit";
        submitBtn.addEventListener("click", function () {
          if (!customRec) return;
          exportCustomModule(customRec);
          cardFeedback.textContent =
            "Downloaded " +
            customRec.slug +
            ".html \u2014 drag & drop it into the GitHub form!";
          cardFeedback.hidden = false;
          var issueUrl = buildSubmitIssueUrl(customRec);
          if (issueUrl) {
            var link = document.createElement("a");
            link.href = issueUrl;
            link.target = "_blank";
            link.rel = "noopener noreferrer";
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
          }
          setTimeout(function () {
            cardFeedback.hidden = true;
          }, 5000);
        });

        var deleteBtn = document.createElement("button");
        deleteBtn.type = "button";
        var isConfirming = pendingDeleteId === manifest.id;
        deleteBtn.className =
          "dock-btn module-card-btn dock-btn-danger" +
          (isConfirming ? " dock-btn-danger-active" : "");
        deleteBtn.textContent = isConfirming ? "Confirm?" : "Delete";
        deleteBtn.addEventListener("click", function () {
          if (pendingDeleteId !== manifest.id) {
            pendingDeleteId = manifest.id;
            if (pendingDeleteTimer) {
              clearTimeout(pendingDeleteTimer);
            }
            pendingDeleteTimer = setTimeout(function () {
              pendingDeleteId = null;
              pendingDeleteTimer = null;
              renderDrawer();
            }, 3500);
            renderDrawer();
            return;
          }
          pendingDeleteId = null;
          if (pendingDeleteTimer) {
            clearTimeout(pendingDeleteTimer);
            pendingDeleteTimer = null;
          }
          if (editingCustomId === manifest.id) {
            clearCustomEditMode();
            if (dom.customCodeInput) dom.customCodeInput.value = "";
          }
          if (mountedTiles.has(manifest.id)) {
            unmountModule(manifest.id);
          }
          deleteCustomModuleRecord(manifest.id).then(function () {
            renderDrawer();
            saveLayout();
            saveSettings();
          });
        });

        customRow.appendChild(editBtn);
        customRow.appendChild(exportBtn);
        customRow.appendChild(submitBtn);
        customRow.appendChild(deleteBtn);
        card.appendChild(customRow);
        card.appendChild(cardFeedback);
      }

      target.appendChild(card);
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

  function postCustomStateToTile(tile) {
    var record = loadCustomStateRecord(tile.id);
    postToTile(tile, MSG.CUSTOM_STATE, {
      found: record.found,
      data: record.found ? record.data : null,
    });
  }

  function handleCustomMessage(tile, msg) {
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
      postCustomStateToTile(tile);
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
      postCustomStateToTile(tile);
      return;
    }

    if (msg.type === MSG.CUSTOM_SAVE) {
      if (!Object.prototype.hasOwnProperty.call(msg, "data")) return;
      saveCustomState(tile.id, msg.data);
      return;
    }

    if (msg.type === MSG.CUSTOM_ERROR) {
      var message =
        typeof msg.message === "string" && msg.message.trim()
          ? msg.message.trim().slice(0, 300)
          : "Unknown runtime error";
      tile.lastError = {
        message: message,
        lineno: Number(msg.lineno) || 0,
        colno: Number(msg.colno) || 0,
        at: Date.now(),
      };
      if (tile.errorBtn) {
        tile.errorBtn.hidden = false;
        tile.errorBtn.title =
          "Runtime error: " + message + " \u2014 click to copy AI fix prompt";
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

    if (tile.manifest && tile.manifest.isCustom) {
      if (
        event.origin !== "null" ||
        event.source !== tile.iframe.contentWindow
      ) {
        return;
      }
      handleCustomMessage(tile, msg);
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

  function isFullscreenActive() {
    return Boolean(
      document.fullscreenElement || document.webkitFullscreenElement
    );
  }

  function syncFullscreenButton() {
    if (!dom.fullscreenBtn) return;
    var active = isFullscreenActive();
    dom.fullscreenBtn.setAttribute("aria-pressed", active ? "true" : "false");
    dom.fullscreenBtn.textContent = active
      ? "Exit Fullscreen Mode"
      : "Enter Fullscreen Mode";
    dom.fullscreenBtn.title = active
      ? "Exit fullscreen mode (or press Esc)"
      : "Toggle fullscreen mode";
  }

  function toggleFullscreen() {
    var root = document.documentElement;
    var requestFn =
      root.requestFullscreen || root.webkitRequestFullscreen || null;
    var exitFn =
      document.exitFullscreen || document.webkitExitFullscreen || null;

    if (isFullscreenActive()) {
      if (!exitFn) {
        showNotice("Fullscreen exit is not supported by this browser.");
        return;
      }
      var exitResult;
      try {
        exitResult = exitFn.call(document);
      } catch (_err) {
        showNotice("Could not exit fullscreen mode.");
        return;
      }
      if (exitResult && typeof exitResult.catch === "function") {
        exitResult.catch(function () {
          showNotice("Could not exit fullscreen mode.");
        });
      }
      return;
    }

    if (!requestFn) {
      showNotice("Fullscreen mode is not supported by this browser.");
      return;
    }
    var enterResult;
    try {
      enterResult = requestFn.call(root);
    } catch (_err) {
      showNotice("Could not enter fullscreen mode.");
      return;
    }
    if (enterResult && typeof enterResult.catch === "function") {
      enterResult.catch(function () {
        showNotice("Could not enter fullscreen mode.");
      });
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
      if (
        dom.layoutsMenu &&
        !dom.layoutsMenu.hidden &&
        !event.target.closest(".layouts-wrap")
      ) {
        setLayoutsMenuOpen(false);
      }
    });

    if (dom.layoutsBtn && dom.layoutsMenu) {
      dom.layoutsBtn.addEventListener("click", function (event) {
        event.stopPropagation();
        setLayoutsMenuOpen(dom.layoutsMenu.hidden);
      });

      dom.layoutsMenu.addEventListener("click", function (event) {
        event.stopPropagation();
      });

      if (dom.layoutsSaveBtn) {
        dom.layoutsSaveBtn.addEventListener("click", saveCurrentLayoutGroup);
      }

      if (dom.layoutsNameInput) {
        dom.layoutsNameInput.addEventListener("keydown", function (event) {
          if (event.key === "Enter") {
            event.preventDefault();
            saveCurrentLayoutGroup();
          } else if (event.key === "Escape") {
            event.preventDefault();
            setLayoutsMenuOpen(false);
            dom.layoutsBtn.focus();
          }
        });
      }
    }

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
    if (dom.fullscreenBtn) {
      dom.fullscreenBtn.addEventListener("click", toggleFullscreen);
    }
    dom.resetLayoutBtn.addEventListener("click", resetLayout);

    window.addEventListener("message", handleMessage);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    document.addEventListener("fullscreenchange", syncFullscreenButton);
    document.addEventListener("webkitfullscreenchange", syncFullscreenButton);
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
      } else if (dom.layoutsMenu && !dom.layoutsMenu.hidden) {
        setLayoutsMenuOpen(false);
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
    dom.layoutsBtn = document.getElementById("btn-layouts");
    dom.layoutsMenu = document.getElementById("layouts-menu");
    dom.layoutsNameInput = document.getElementById("layouts-name-input");
    dom.layoutsSaveBtn = document.getElementById("btn-layouts-save");
    dom.layoutsStatus = document.getElementById("layouts-status");
    dom.layoutsList = document.getElementById("layouts-list");
    dom.addModuleBtn = document.getElementById("btn-add-module");
    dom.closeDrawerBtn = document.getElementById("btn-close-drawer");
    dom.globalMuteBtn = document.getElementById("btn-global-mute");
    dom.fullscreenBtn = document.getElementById("btn-fullscreen");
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

    buildCustomDrawerUI();
    initGrid();
    bindEvents();
    syncFullscreenButton();

    layoutGroups = loadLayoutGroups();
    var settings = loadSettings();
    globalMuted = true; // Silent by default invariant

    fetchRegistry()
      .then(function () {
        return loadAllCustomModules().then(function () {
          registerCustomModules();
        });
      })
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