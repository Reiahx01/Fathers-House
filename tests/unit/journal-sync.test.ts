import { describe, expect, it } from 'vitest';
import { createStore } from '../../src/core/storage';
import {
  addEntry,
  applySync,
  claimDeviceEntries,
  deviceOnly,
  dropAccount,
  entryKey,
  pendingFor,
  readEntries,
  visibleEntries,
  type JournalEntry,
} from '../../src/features/journal/journalStore';

const base = { q: 'Q', a: 'A', from: 'Journal', stage: 0 };

describe('journal sync rules', () => {
  it('marks entries written signed in as belonging to the account', () => {
    const store = createStore(null);
    addEntry(store, { prompt: 'Q', answer: 'out', source: 'J', stage: 0 }, () => 1);
    addEntry(store, { prompt: 'Q', answer: 'in', source: 'J', stage: 0 }, () => 2, 'me');
    const all = readEntries(store);
    expect(all[0]?.u).toBeUndefined();
    expect(all[1]).toMatchObject({ u: 'me', s: false });
    expect(pendingFor(all, 'me')).toHaveLength(1);
  });
  it('shows only device entries and the signed-in person’s own', () => {
    const all: JournalEntry[] = [{ ...base, t: 1 }, { ...base, t: 2, u: 'me', s: true }, { ...base, t: 3, u: 'them', s: true }];
    expect(visibleEntries(all).map((e) => e.t)).toEqual([1]);
    expect(visibleEntries(all, 'me').map((e) => e.t)).toEqual([1, 2]);
  });
  it('claims device entries only when asked, and drops an account’s copies on sign-out', () => {
    const all: JournalEntry[] = [{ ...base, t: 1 }, { ...base, t: 2, u: 'them', s: true }];
    expect(deviceOnly(all)).toHaveLength(1);
    const claimed = claimDeviceEntries(all, 'me');
    expect(claimed[0]).toMatchObject({ u: 'me', s: false });
    expect(claimed[1]?.u).toBe('them');
    expect(dropAccount(claimed, 'me').map((e) => e.t)).toEqual([2]);
  });
  it('merges a sync without duplicates', () => {
    const all: JournalEntry[] = [{ ...base, t: 5, u: 'me', s: false }];
    const merged = applySync(all, 'me', [entryKey({ t: 5, q: 'Q' })], [
      { ...base, t: 5 },
      { ...base, t: 3, a: 'from my phone' },
    ]);
    expect(merged.map((e) => e.t)).toEqual([3, 5]);
    expect(merged.every((e) => e.u === 'me' && e.s === true)).toBe(true);
  });
  it('keeps old saved entries readable', () => {
    const store = createStore(null);
    store.set('journal', [{ t: 1, q: 'q', a: 'a', from: 'J', stage: 1 }, { t: 2, q: 'q', a: 'a', u: 7 }]);
    const all = readEntries(store);
    expect(all).toHaveLength(2);
    expect(all[1]?.u).toBeUndefined();
  });
});
