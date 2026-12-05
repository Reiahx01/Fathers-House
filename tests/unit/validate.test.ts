import { describe, expect, it } from 'vitest';
import { validate, type Schema } from '../../src/core/validate';

const schema: Schema = {
  type: 'object',
  props: { name: { type: 'string', min: 1 }, n: { type: 'number', integer: true }, tags: { type: 'array', items: 'string' }, kind: { type: 'enum', values: ['a', 'b'] } },
  optional: ['tags'],
  extra: false,
};

describe('validate', () => {
  it('accepts valid values', () => {
    expect(validate({ name: 'x', n: 2, kind: 'a' }, schema)).toEqual([]);
  });
  it('reports readable paths', () => {
    const errors = validate({ name: '', n: 1.5, kind: 'z', tags: [1], extra: true }, schema, 'thing');
    expect(errors).toEqual(
      expect.arrayContaining([
        'thing.name: too short',
        'thing.n: expected integer',
        'thing.tags[0]: expected string, got number',
        'thing.kind: must be one of a, b',
        'thing.extra: unexpected field',
      ]),
    );
  });
  it('reports missing fields', () => {
    expect(validate({}, schema)).toContain('$.name: missing');
  });
});
