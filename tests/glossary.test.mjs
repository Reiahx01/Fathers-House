import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tokenize } from '../src/features/glossary.js';

const entries = [
  { term: 'The presence', match: ['presence'] },
  { term: 'Holy Spirit (Mom)', match: ['Holy Spirit'] },
  { term: 'Practicing the presence', match: ['practicing the presence'] },
];

const join = (segs) => segs.map((s) => s.text).join('');

test('links whole words only, once each', () => {
  const segs = tokenize('The presence is omnipresence; presence again.', entries);
  assert.equal(join(segs), 'The presence is omnipresence; presence again.');
  assert.equal(segs.filter((s) => s.term).length, 1);
  assert.equal(segs.find((s) => s.term).text, 'presence');
});

test('prefers the longer overlapping match', () => {
  const segs = tokenize('Keep practicing the presence daily.', entries);
  const linked = segs.filter((s) => s.term);
  assert.equal(linked.length, 1);
  assert.equal(linked[0].term, 'Practicing the presence');
});

test('returns plain text when nothing matches', () => {
  assert.deepEqual(tokenize('Just sit.', entries), [{ text: 'Just sit.' }]);
});
