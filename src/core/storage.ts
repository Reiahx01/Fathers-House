/**
 * Namespaced, versioned, failure-tolerant storage.
 * Everything a visitor saves stays in their own browser. Nothing is sent anywhere.
 * Reads return `unknown`: callers must check the shape (see core/guards.ts).
 */

export const STORAGE_PREFIX = 'fh:v1:';

export interface Backend {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export interface Store {
  /** false when we fell back to memory (private mode, blocked storage) */
  readonly persistent: boolean;
  get(key: string): unknown;
  /** @returns false when the write failed (quota, blocked) */
  set(key: string, value: unknown): boolean;
  remove(key: string): void;
}

/** In-memory stand-in used when localStorage is unavailable. */
export function memoryBackend(): Backend {
  const map = new Map<string, string>();
  return {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => {
      map.set(k, String(v));
    },
    removeItem: (k) => {
      map.delete(k);
    },
  };
}

export function createStore(backend: Backend | null, prefix: string = STORAGE_PREFIX): Store {
  const b = backend ?? memoryBackend();
  return {
    persistent: backend !== null,
    get(key) {
      try {
        const raw = b.getItem(prefix + key);
        return raw === null ? undefined : (JSON.parse(raw) as unknown);
      } catch {
        return undefined;
      }
    },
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
export function probeLocalStorage(win: { readonly localStorage?: Backend } = globalThis): Backend | null {
  try {
    const ls = win.localStorage;
    if (!ls) return null;
    const probe = `${STORAGE_PREFIX}__probe`;
    ls.setItem(probe, '1');
    ls.removeItem(probe);
    return ls;
  } catch {
    return null;
  }
}
