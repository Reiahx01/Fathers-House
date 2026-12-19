import { describe, expect, it } from 'vitest';
import {
  MAX_DEPTH,
  answeredCount,
  childrenOf,
  clampStep,
  litSeats,
  parseMinutes,
  parseNote,
  progress,
  rootsOf,
  score,
  wifeOf,
} from '../../src/members/royalStore';

// Sample shapes only: no real members content here (see AGENTS.md).
const tree = [
  { id: 'a', wife: 'b' },
  { id: 'b' },
  { id: 'c', parent: 'a', wife: 'd' },
  { id: 'd' },
  { id: 'e', parent: 'a' },
  { id: 'f', parent: 'c' },
  { id: 'g', parent: 'missing' },
];

describe('family tree', () => {
  it('finds children in data order', () => {
    expect(childrenOf(tree, 'a').map((x) => x.id)).toEqual(['c', 'e']);
    expect(childrenOf(tree, 'f')).toEqual([]);
    expect(childrenOf([{ id: 'x', parent: 'x' }], 'x')).toEqual([]);
  });
  it('finds the wife drawn beside a member', () => {
    expect(wifeOf(tree, 'a')?.id).toBe('b');
    expect(wifeOf(tree, 'e')).toBeUndefined();
    expect(wifeOf(tree, 'nobody')).toBeUndefined();
    expect(wifeOf([{ id: 'x', wife: 'x' }], 'x')).toBeUndefined();
  });
  it('roots skip wives and keep members whose parent is unknown', () => {
    expect(rootsOf(tree).map((x) => x.id)).toEqual(['a', 'g']);
    expect(rootsOf([])).toEqual([]);
  });
  it('has a sane depth limit', () => {
    expect(MAX_DEPTH).toBeGreaterThanOrEqual(4);
  });
});

describe('progress and the council ring', () => {
  it('counts ticked ids only', () => {
    expect(progress({ a: true, b: false, z: true }, ['a', 'b', 'c'])).toEqual({ n: 1, total: 3, pct: 33 });
    expect(progress({}, [])).toEqual({ n: 0, total: 0, pct: 0 });
  });
  it('lights seats in proportion and clamps', () => {
    expect(litSeats(0, 6, 70)).toBe(0);
    expect(litSeats(3, 6, 70)).toBe(35);
    expect(litSeats(6, 6, 70)).toBe(70);
    expect(litSeats(9, 6, 70)).toBe(70);
    expect(litSeats(2, 0, 70)).toBe(0);
    expect(litSeats(Number.NaN, 6, 70)).toBe(0);
  });
  it('clamps step indexes', () => {
    expect(clampStep(-3, 4)).toBe(0);
    expect(clampStep(2.7, 4)).toBe(2);
    expect(clampStep(9, 4)).toBe(3);
    expect(clampStep(Number.NaN, 4)).toBe(0);
    expect(clampStep(1, 0)).toBe(0);
  });
});

describe('quiz', () => {
  it('scores right answers', () => {
    expect(score({ 0: '1', 1: '0', 2: '2' }, [1, 1, 2])).toBe(2);
    expect(score({}, [0, 1])).toBe(0);
  });
  it('counts answered questions within range', () => {
    expect(answeredCount({ 0: '1', 1: '0', 7: '2', x: '1' }, 3)).toBe(2);
  });
});

describe('saved values', () => {
  it('parses notes', () => {
    expect(parseNote('hello', 3)).toBe('hel');
    expect(parseNote(42, 10)).toBe('');
    expect(parseNote('x', -1)).toBe('');
  });
  it('parses minutes against the options', () => {
    expect(parseMinutes(5, [3, 5, 10])).toBe(5);
    expect(parseMinutes(7, [3, 5, 10])).toBe(3);
    expect(parseMinutes('5', [3, 5, 10])).toBe(3);
    expect(parseMinutes(5, [])).toBe(0);
  });
});
