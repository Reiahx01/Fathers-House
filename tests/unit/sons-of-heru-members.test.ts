import { describe, expect, it } from 'vitest';
import { dirSlot, leaning, parseChoice, parseMinutes, pathPoint, signCounts, triedCount } from '../../src/members/heruStore';

const sons = [
  { id: 'a', signs: [{ id: 'a1' }, { id: 'a2' }, { id: 'a3' }, { id: 'a4' }] },
  { id: 'b', signs: [{ id: 'b1' }, { id: 'b2' }] },
  { id: 'c', signs: [] },
];

describe('self-check', () => {
  it('counts ticked signs per son', () => {
    expect(signCounts(sons, { a1: true, a2: false, b1: true })).toEqual({ a: { n: 1, total: 4 }, b: { n: 1, total: 2 }, c: { n: 0, total: 0 } });
  });
  it('leans toward the largest share, ties to the later stage', () => {
    expect(leaning(sons, {})).toBe('');
    expect(leaning(sons, { a1: true, a2: true, a3: true })).toBe('a');
    expect(leaning(sons, { a1: true, b1: true })).toBe('b');
    expect(leaning(sons, { a1: true, a2: true, b1: true })).toBe('b');
    expect(leaning(sons, { a1: true, a2: true, a3: true, a4: true, b1: true })).toBe('a');
  });
});

describe('saved choices', () => {
  it('keeps only known ids', () => {
    expect(parseChoice('b', ['a', 'b'])).toBe('b');
    expect(parseChoice('z', ['a', 'b'])).toBe('');
    expect(parseChoice(3, ['a'])).toBe('');
  });
  it('keeps only offered minutes', () => {
    expect(parseMinutes(10, [3, 5, 10], 3)).toBe(10);
    expect(parseMinutes(7, [3, 5, 10], 3)).toBe(3);
    expect(parseMinutes('5', [3, 5, 10], 3)).toBe(3);
  });
  it('counts tried items', () => {
    expect(triedCount({ x: true, y: false, z: true }, ['x', 'y'])).toBe(1);
    expect(triedCount({}, [])).toBe(0);
  });
});

describe('path and compass', () => {
  it('places the marker in the middle of its stage', () => {
    expect(pathPoint(0, 4)).toBe(12.5);
    expect(pathPoint(3, 4)).toBe(87.5);
    expect(pathPoint(-1, 4)).toBeNull();
    expect(pathPoint(4, 4)).toBeNull();
    expect(pathPoint(0, 0)).toBeNull();
  });
  it('maps direction words to compass slots', () => {
    expect(dirSlot('North')).toBe('n');
    expect(dirSlot(' west ')).toBe('w');
    expect(dirSlot('East')).toBe('e');
    expect(dirSlot('South')).toBe('s');
    expect(dirSlot('up')).toBe('');
  });
});
