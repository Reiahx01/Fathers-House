import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../src/core/storage.js';
import { createFruitStore, FRUIT_KEY, MAX_DAYS } from '../src/features/fruit-store.js';

const FRUIT = ['love', 'joy', 'peace'];
const STATES = ['shows', 'growing', 'thin'];
const day = (d) => () => new Date(2026, 11, d, 10);

test('sets, toggles off and counts today\'s choices', () => {
  const f = createFruitStore(createStore(null), FRUIT, STATES, day(5));
  f.toggle('love', 'shows');
  f.toggle('joy', 'thin');
  assert.deepEqual(f.today(), { love: 'shows', joy: 'thin' });
  assert.deepEqual(f.counts(), { shows: 1, growing: 0, thin: 1 });
  f.toggle('love', 'shows'); // same again clears it
  assert.deepEqual(f.today(), { joy: 'thin' });
});

test('keeps each day separate and counts recorded days', () => {
  const store = createStore(null);
  createFruitStore(store, FRUIT, STATES, day(4)).toggle('peace', 'growing');
  const f = createFruitStore(store, FRUIT, STATES, day(5));
  assert.deepEqual(f.today(), {});
  f.toggle('love', 'shows');
  assert.equal(f.daysRecorded(), 2);
  f.clearToday();
  assert.equal(f.daysRecorded(), 1);
});

test('rejects unknown fruit or states, and ignores tampered data', () => {
  const store = createStore(null);
  const f = createFruitStore(store, FRUIT, STATES, day(5));
  assert.equal(f.toggle('envy', 'shows').ok, false);
  assert.equal(f.toggle('love', 'perfect').ok, false);
  store.set(FRUIT_KEY, { '2026-12-05': { love: 'shows', hacked: 'x', joy: 'nope' } });
  assert.deepEqual(f.today(), { love: 'shows' });
});

test('keeps at most MAX_DAYS days', () => {
  const store = createStore(null);
  const all = {};
  for (let i = 0; i < MAX_DAYS + 10; i++) all[`2025-${String(1 + Math.floor(i / 28)).padStart(2, '0')}-${String(1 + (i % 28)).padStart(2, '0')}`] = { love: 'shows' };
  store.set(FRUIT_KEY, all);
  createFruitStore(store, FRUIT, STATES, day(5)).toggle('joy', 'thin');
  assert.equal(Object.keys(store.get(FRUIT_KEY, {})).length, MAX_DAYS);
});
