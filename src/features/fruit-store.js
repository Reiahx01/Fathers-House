/**
 * Nine-fruit tracker data: one state per fruit per local day, kept in the visitor's browser.
 * Pure apart from the injected store, so it is unit tested.
 */

import { localDateKey } from '../core/format.js';

export const FRUIT_KEY = 'fruit';
export const MAX_DAYS = 120;

/**
 * @param {object} store       core/storage store
 * @param {string[]} fruitIds  allowed fruit ids
 * @param {string[]} stateIds  allowed state ids
 * @param {() => Date} today   injectable for tests
 */
export function createFruitStore(store, fruitIds, stateIds, today = () => new Date()) {
  const fruits = new Set(fruitIds);
  const states = new Set(stateIds);

  function load() {
    const raw = store.get(FRUIT_KEY, {});
    return raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  }

  /** Drop unknown fruit/states so tampered or old data can't break the page. */
  function clean(day) {
    const out = {};
    if (day && typeof day === 'object') {
      for (const [f, s] of Object.entries(day)) if (fruits.has(f) && states.has(s)) out[f] = s;
    }
    return out;
  }

  function save(all) {
    const days = Object.keys(all).sort();
    for (const d of days.slice(0, Math.max(0, days.length - MAX_DAYS))) delete all[d];
    return store.set(FRUIT_KEY, all);
  }

  return {
    /** Today's choices: { fruitId: stateId } */
    today() {
      return clean(load()[localDateKey(today())]);
    },
    /** Set (or, if it's already set to the same state, clear) one fruit for today. */
    toggle(fruitId, stateId) {
      if (!fruits.has(fruitId) || !states.has(stateId)) return { ok: false };
      const all = load();
      const key = localDateKey(today());
      const day = clean(all[key]);
      if (day[fruitId] === stateId) delete day[fruitId];
      else day[fruitId] = stateId;
      all[key] = day;
      return { ok: save(all), day };
    },
    clearToday() {
      const all = load();
      delete all[localDateKey(today())];
      return store.set(FRUIT_KEY, all);
    },
    /** How many fruit are in each state today: { stateId: n } */
    counts() {
      const c = Object.fromEntries([...states].map((s) => [s, 0]));
      for (const s of Object.values(this.today())) c[s] += 1;
      return c;
    },
    /** Number of days with at least one choice. */
    daysRecorded() {
      return Object.values(load()).filter((d) => Object.keys(clean(d)).length > 0).length;
    },
  };
}
