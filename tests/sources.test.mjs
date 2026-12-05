import { test } from 'node:test';
import assert from 'node:assert/strict';
import { collectYoutubeIds, createAllowlist, findUnlisted } from '../src/core/sources.js';

test('finds every nested youtube_id', () => {
  const ids = collectYoutubeIds({ a: { youtube_id: 'AAAAAAAAAAA' }, b: [{ youtube_id: 'BBBBBBBBBBB' }] });
  assert.deepEqual([...ids].sort(), ['AAAAAAAAAAA', 'BBBBBBBBBBB']);
});

test('flags videos that are not on the public allowlist', () => {
  const allow = createAllowlist([{ youtube_id: 'AAAAAAAAAAA', title: 'ok' }]);
  assert.deepEqual(findUnlisted({ x: { youtube_id: 'BBBBBBBBBBB' } }, allow), ['BBBBBBBBBBB']);
  assert.equal(allow.has('not-an-id'), false);
});
