import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validate } from '../src/core/validate.js';

const schema = {
  type: 'object',
  props: { name: { type: 'string', min: 1 }, n: { type: 'number', integer: true }, tags: { type: 'array', items: 'string' } },
  optional: ['tags'],
  extra: false,
};

test('accepts a valid value', () => {
  assert.deepEqual(validate({ name: 'a', n: 1 }, schema), []);
});

test('reports missing, wrong-typed and unexpected fields with paths', () => {
  const errors = validate({ n: 1.5, tags: [1], zzz: true }, schema);
  assert.ok(errors.some((e) => e.includes('$.name: missing')));
  assert.ok(errors.some((e) => e.includes('$.n: expected integer')));
  assert.ok(errors.some((e) => e.includes('$.tags[0]: expected string')));
  assert.ok(errors.some((e) => e.includes('$.zzz: unexpected field')));
});
