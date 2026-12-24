(function () {
  'use strict';

  var MESSAGE_TYPES = Object.freeze({
    READY: 'fidget:ready',
    INIT: 'fidget:init',
    MUTE: 'fidget:mute',
    SLEEP: 'fidget:sleep',
    THEME: 'fidget:theme',
    BADGE: 'fidget:badge'
  });

  var SCHEMA_VERSION = 1;
  var activeModuleId = null;
  var activeListener = null;

  function getSameOrigin() {
    var origin = window.location.origin;
    if (!origin || origin === 'null') {
      return null;
    }
    return origin;
  }

  function resolveModuleId(overrideId) {
    return overrideId || activeModuleId || 'unknown';
  }

  function getStorageKey(key, moduleId) {
    var id = resolveModuleId(moduleId);
    var prefix = 'fidget.' + id + '.v' + SCHEMA_VERSION + '.';
    if (typeof key !== 'string' || !key) {
      return prefix + 'state';
    }
    return key.indexOf(prefix) === 0 ? key : prefix + key;
  }

  function postToShell(type, payload) {
    var targetOrigin = getSameOrigin();
    if (!targetOrigin || window.parent === window) {
      return false;
    }
    var message = Object.assign(
      {
        type: type,
        moduleId: resolveModuleId()
      },
      payload || {}
    );
    window.parent.postMessage(message, targetOrigin);
    return true;
  }

  function sendBadge(text) {
    var safeText = text === null || text === undefined ? '' : String(text);
    return postToShell(MESSAGE_TYPES.BADGE, { text: safeText });
  }

  function loadState(key, fallback) {
    var fullKey = getStorageKey(key);
    try {
      var raw = window.localStorage.getItem(fullKey);
      if (raw === null) {
        return fallback;
      }
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') {
        return fallback;
      }
      if (!Object.prototype.hasOwnProperty.call(parsed, 'data')) {
        return fallback;
      }
      if (parsed.schemaVersion !== SCHEMA_VERSION) {
        return fallback;
      }
      return parsed.data;
    } catch (_err) {
      return fallback;
    }
  }

  function saveState(key, data) {
    var fullKey = getStorageKey(key);
    var envelope = {
      moduleId: resolveModuleId(),
      schemaVersion: SCHEMA_VERSION,
      exportedAt: new Date().toISOString(),
      data: data
    };
    try {
      window.localStorage.setItem(fullKey, JSON.stringify(envelope));
      return true;
    } catch (_err) {
      return false;
    }
  }

  function init(options) {
    var opts = options || {};
    if (!opts.id || typeof opts.id !== 'string') {
      throw new Error('FiggyBridge.init requires a string module id.');
    }

    if (activeListener) {
      window.removeEventListener('message', activeListener);
      activeListener = null;
    }

    activeModuleId = opts.id;

    activeListener = function (event) {
      var expectedOrigin = getSameOrigin();
      if (!expectedOrigin || event.origin !== expectedOrigin) {
        return;
      }
      if (window.parent !== window && event.source !== window.parent) {
        return;
      }
      var msg = event.data;
      if (!msg || typeof msg !== 'object' || typeof msg.type !== 'string') {
        return;
      }

      switch (msg.type) {
        case MESSAGE_TYPES.INIT:
          if (typeof opts.onInit === 'function') {
            opts.onInit(msg);
          }
          break;
        case MESSAGE_TYPES.MUTE:
          if (typeof opts.onMute === 'function') {
            opts.onMute(Boolean(msg.muted), msg);
          }
          break;
        case MESSAGE_TYPES.SLEEP:
          if (typeof opts.onSleep === 'function') {
            opts.onSleep(Boolean(msg.sleeping), msg);
          }
          break;
        case MESSAGE_TYPES.THEME:
          if (typeof opts.onTheme === 'function') {
            opts.onTheme(msg.theme, msg);
          }
          break;
        default:
          break;
      }
    };

    window.addEventListener('message', activeListener);
    postToShell(MESSAGE_TYPES.READY);

    return {
      id: activeModuleId,
      sendBadge: sendBadge,
      loadState: loadState,
      saveState: saveState,
      destroy: function () {
        if (activeListener) {
          window.removeEventListener('message', activeListener);
          activeListener = null;
        }
      }
    };
  }

  window.FiggyBridge = Object.freeze({
    TYPES: MESSAGE_TYPES,
    init: init,
    sendBadge: sendBadge,
    loadState: loadState,
    saveState: saveState,
    getStorageKey: getStorageKey
  });
})();
