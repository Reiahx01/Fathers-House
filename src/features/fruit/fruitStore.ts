/**
 * Nine-fruit tracker data: one state per fruit per local day, kept in the visitor's browser.
 * Pure apart from the injected store, so it is unit tested.
 */

import type { Store } from '../../core/storage';
import { isRecord } from '../../core/guards';
import { localDateKey } from '../../core/format';

export const FRUIT_KEY = 'fruit';
export const MAX_DAYS = 120;

export type Day = Record<string, string>;

export interface FruitStore {
  today(): Day;
  toggle(fruitId: string, stateId: string): { ok: boolean; day: Day };
  clearToday(): boolean;
  counts(): Record<string, number>;
  daysRecorded(): number;
}

export function createFruitStore(store: Store, fruitIds: readonly string[], stateIds: readonly string[], now: () => Date = () => new Date()): FruitStore {
  const fruits = new Set(fruitIds);
  const states = new Set(stateIds);

  const load = (): Record<string, unknown> => {
    const raw = store.get(FRUIT_KEY);
    return isRecord(raw) ? { ...raw } : {};
  };

  /** Drop unknown fruit/states so tampered or old data can't break the page. */
  const clean = (day: unknown): Day => {
    const out: Day = {};
    if (isRecord(day)) for (const [f, s] of Object.entries(day)) if (fruits.has(f) && typeof s === 'string' && states.has(s)) out[f] = s;
    return out;
  };

  const save = (all: Record<string, unknown>): boolean => {
    const days = Object.keys(all).sort();
    for (const d of days.slice(0, Math.max(0, days.length - MAX_DAYS))) delete all[d];
    return store.set(FRUIT_KEY, all);
  };

  const api: FruitStore = {
    today: () => clean(load()[localDateKey(now())]),
    toggle(fruitId, stateId) {
      if (!fruits.has(fruitId) || !states.has(stateId)) return { ok: false, day: api.today() };
      const all = load();
      const key = localDateKey(now());
      const day = clean(all[key]);
      if (day[fruitId] === stateId) delete day[fruitId];
      else day[fruitId] = stateId;
      all[key] = day;
      return { ok: save(all), day };
    },
    clearToday() {
      const all = load();
      delete all[localDateKey(now())];
      return store.set(FRUIT_KEY, all);
    },
    counts() {
      const c: Record<string, number> = Object.fromEntries([...states].map((s) => [s, 0]));
      for (const s of Object.values(api.today())) c[s] = (c[s] ?? 0) + 1;
      return c;
    },
    daysRecorded: () => Object.values(load()).filter((d) => Object.keys(clean(d)).length > 0).length,
  };
  return api;
}
