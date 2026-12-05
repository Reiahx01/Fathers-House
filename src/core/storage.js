/**
 * Namespaced, versioned, failure-tolerant storage.
 * Everything a visitor saves stays in their own browser. Nothing is sent anywhere.
 */

export const STORAGE_PREFIX = 'fh:v1:';

/** In-memory stand-in used when localStorage is unavailable (private mode, blocked). */
export function memoryBackend() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => void map.set(k, String(v)),
    removeItem: (k) => void map.delete(k),
  };
}

/**
 * @param {Storage|null} backend  window.localStorage, or null to fall back to memory
 * @param {string} prefix
 */
export function createStore(backend, prefix = STORAGE_PREFIX) {
  const persistent = Boolean(backend);
  const b = backend || memoryBackend();
  return {
    persistent,
    get(key, fallback) {
      try {
        const raw = b.getItem(prefix + key);
        return raw === null ? fallback : JSON.parse(raw);
      } catch {
        return fallback;
      }
    },
    /** @returns {boolean} false when the write failed (quota, blocked) */
    set(key, value) {
      try {
        b.setItem(prefix + key, JSON.stringify(value));
        return true;
      } catch {
        return false;
      }
    },
    remove(key) {
      try {
        b.removeItem(prefix + key);
      } catch {
        /* ignore */
      }
    },
  };
}

/** The browser's localStorage if it works, else null. */
export function probeLocalStorage(win = globalThis) {
  try {
    const ls = win.localStorage;
    const probe = `${STORAGE_PREFIX}__probe`;
    ls.setItem(probe, '1');
    ls.removeItem(probe);
    return ls;
  } catch {
    return null;
  }
}
