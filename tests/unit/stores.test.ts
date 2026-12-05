import { describe, expect, it } from 'vitest';
import { createStore } from '../../src/core/storage';
import { addEntry, journalToText, readEntries, MAX_ENTRY_CHARS } from '../../src/features/journal/journalStore';
import { createFruitStore, FRUIT_KEY, MAX_DAYS } from '../../src/features/fruit/fruitStore';
import { logPracticeDay, readPracticeDays } from '../../src/features/practices/practiceDays';

describe('journal store', () => {
  it('adds, trims, ignores empties and exports', () => {
    const store = createStore(null);
    expect(addEntry(store, { prompt: 'Q', answer: '   ', source: 'J', stage: 0 }).ok).toBe(false);
    const r = addEntry(store, { prompt: 'Q', answer: ` ${'x'.repeat(MAX_ENTRY_CHARS + 10)} `, source: 'J', stage: 2 }, () => 1);
    expect(r.ok).toBe(true);
    expect(readEntries(store)[0]?.a.length).toBe(MAX_ENTRY_CHARS);
    expect(journalToText(readEntries(store), 'T', () => 'D')).toContain('D · J\nQ\n');
  });
  it('drops malformed entries', () => {
    const store = createStore(null);
    store.set('journal', [{ t: 'x' }, { t: 1, q: 'q', a: 'a' }, 'junk']);
    expect(readEntries(store)).toHaveLength(1);
  });
});

describe('fruit store', () => {
  const fruits = ['love', 'joy'];
  const states = ['shows', 'thin'];
  it('toggles per day and counts', () => {
    const store = createStore(null);
    const f = createFruitStore(store, fruits, states, () => new Date(2026, 11, 5));
    f.toggle('love', 'thin');
    expect(f.counts()).toEqual({ shows: 0, thin: 1 });
    f.toggle('love', 'thin');
    expect(f.today()).toEqual({});
    expect(f.toggle('evil', 'thin').ok).toBe(false);
  });
  it('cleans tampered data and keeps only recent days', () => {
    const store = createStore(null);
    const old: Record<string, unknown> = { '2026-01-01': { love: 'shows', hack: 'x' } };
    for (let i = 0; i < MAX_DAYS + 5; i++) old[`2025-${String(i).padStart(3, '0')}`] = { joy: 'shows' };
    store.set(FRUIT_KEY, old);
    const f = createFruitStore(store, fruits, states, () => new Date(2026, 0, 1));
    expect(f.today()).toEqual({ love: 'shows' });
    f.toggle('joy', 'thin');
    expect(Object.keys(store.get(FRUIT_KEY) as object).length).toBeLessThanOrEqual(MAX_DAYS);
  });
});

describe('practice days', () => {
  it('logs each local day once', () => {
    const store = createStore(null);
    logPracticeDay(store, new Date(2026, 11, 5, 9));
    logPracticeDay(store, new Date(2026, 11, 5, 21));
    expect(readPracticeDays(store)).toEqual(['2026-12-05']);
  });
});
