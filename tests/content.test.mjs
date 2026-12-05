import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkAllContent } from '../scripts/lib/check-content.mjs';

test('all content files pass their schemas and the public-source guard', async () => {
  const problems = await checkAllContent();
  assert.deepEqual(problems, []);
});
