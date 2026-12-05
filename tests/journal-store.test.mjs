import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../src/core/storage.js';
import { createJournalStore, MAX_ENTRY_CHARS, MAX_ENTRIES } from '../src/features/journal-store.js';

test('adds, lists and exports entries', () => {
  const j = createJournalStore(createStore(null), () => 1000);
  assert.equal(j.add({ prompt: 'What came?', answer: ' peace ', source: 'Sit', stage: 0 }).ok, true);
  assert.equal(j.list().length, 1);
  assert.equal(j.list()[0].a, 'peace');
  assert.match(j.toText('Journal', () => 'DATE'), /DATE · Sit\nWhat came\?\npeace/);
});

test('ignores empty answers', () => {
  const j = createJournalStore(createStore(null));
  assert.equal(j.add({ prompt: 'q', answer: '   ' }).ok, false);
  assert.equal(j.list().length, 0);
});

test('caps entry size and entry count', () => {
  const j = createJournalStore(createStore(null));
  j.add({ prompt: 'q', answer: 'x'.repeat(MAX_ENTRY_CHARS + 50) });
  assert.equal(j.list()[0].a.length, MAX_ENTRY_CHARS);
  for (let i = 0; i < MAX_ENTRIES + 5; i++) j.add({ prompt: 'q', answer: String(i) });
  assert.equal(j.list().length, MAX_ENTRIES);
});

test('drops malformed stored entries', () => {
  const store = createStore(null);
  store.set('journal', [{ t: 1, q: 'q', a: 'a' }, { nope: true }, 'junk']);
  assert.equal(createJournalStore(store).list().length, 1);
});
