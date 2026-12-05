import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createStore, memoryBackend, STORAGE_PREFIX } from '../src/core/storage.js';

test('round-trips values under a namespaced key', () => {
  const backend = memoryBackend();
  const store = createStore(backend);
  assert.equal(store.set('journal', [1, 2]), true);
  assert.deepEqual(store.get('journal', []), [1, 2]);
  assert.notEqual(backend.getItem(`${STORAGE_PREFIX}journal`), null);
});

test('returns the fallback for missing or corrupt data', () => {
  const backend = memoryBackend();
  backend.setItem(`${STORAGE_PREFIX}bad`, '{not json');
  const store = createStore(backend);
  assert.equal(store.get('missing', 'x'), 'x');
  assert.equal(store.get('bad', 'y'), 'y');
});

test('reports failed writes instead of throwing', () => {
  const store = createStore({ getItem: () => null, setItem: () => { throw new Error('quota'); }, removeItem() {} });
  assert.equal(store.set('k', 'v'), false);
});

test('falls back to memory when storage is unavailable', () => {
  const store = createStore(null);
  assert.equal(store.persistent, false);
  store.set('a', 1);
  assert.equal(store.get('a', 0), 1);
});
