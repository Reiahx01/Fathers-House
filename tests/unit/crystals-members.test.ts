import { describe, expect, it } from 'vitest';
import { NOTE_MAX, bandsOwned, countStatus, filterStones, parseCollection, progress, share, withNote, withStatus } from '../../src/members/crystalsStore';

const stones = [
  { id: 'a', uses: ['power'], offices: ['apostles'] },
  { id: 'b', uses: ['trauma'], offices: ['pastors'] },
  { id: 'c', uses: [], offices: ['apostles', 'prophets'] },
];

describe('collection', () => {
  it('parses only well-formed entries', () => {
    expect(parseCollection({ a: { s: 'have' }, b: { s: 'maybe', n: 'hi' }, c: { s: 'x' }, d: 'junk', e: { n: '' } })).toEqual({ a: { s: 'have' }, b: { n: 'hi' } });
    expect(parseCollection(null)).toEqual({});
    expect(parseCollection([1, 2])).toEqual({});
    expect(parseCollection({ a: { n: 'x'.repeat(NOTE_MAX + 50) } }).a?.n).toHaveLength(NOTE_MAX);
  });
  it('toggles have / want without mutating', () => {
    const start = {};
    const one = withStatus(start, 'a', 'have');
    expect(one).toEqual({ a: { s: 'have' } });
    expect(start).toEqual({});
    expect(withStatus(one, 'a', 'want')).toEqual({ a: { s: 'want' } });
    expect(withStatus(one, 'a', 'have')).toEqual({});
    expect(withStatus({ a: { s: 'have', n: 'keep' } }, 'a', 'have')).toEqual({ a: { n: 'keep' } });
  });
  it('saves and clears notes', () => {
    expect(withNote({}, 'a', 'mine')).toEqual({ a: { n: 'mine' } });
    expect(withNote({ a: { n: 'mine' } }, 'a', '')).toEqual({});
    expect(withNote({ a: { s: 'want', n: 'x' } }, 'a', '')).toEqual({ a: { s: 'want' } });
    expect(withNote({}, 'a', 'y'.repeat(NOTE_MAX + 1)).a?.n).toHaveLength(NOTE_MAX);
  });
  it('counts statuses and owned colour bands', () => {
    const col = { a: { s: 'have' as const }, b: { s: 'want' as const }, c: { n: 'n' } };
    expect(countStatus(col, 'have')).toBe(1);
    expect(countStatus(col, 'want')).toBe(1);
    const bands = [
      { id: 'crown', stones: ['a'] },
      { id: 'heart', stones: ['b'] },
      { id: 'throat', stones: [] },
    ];
    expect(bandsOwned(bands, col)).toEqual(['crown']);
    expect(bandsOwned(bands, {})).toEqual([]);
  });
});

describe('finder', () => {
  it('passes everything with no filters', () => {
    expect(filterStones(stones, { ids: null, use: '', office: '', mine: null }).map((x) => x.id)).toEqual(['a', 'b', 'c']);
  });
  it('combines colour, use, office and mine', () => {
    expect(filterStones(stones, { ids: ['a', 'b'], use: '', office: '', mine: null }).map((x) => x.id)).toEqual(['a', 'b']);
    expect(filterStones(stones, { ids: null, use: 'trauma', office: '', mine: null }).map((x) => x.id)).toEqual(['b']);
    expect(filterStones(stones, { ids: null, use: '', office: 'apostles', mine: null }).map((x) => x.id)).toEqual(['a', 'c']);
    expect(filterStones(stones, { ids: ['a'], use: '', office: 'prophets', mine: null })).toEqual([]);
    expect(filterStones(stones, { ids: [], use: '', office: '', mine: null })).toEqual([]);
    expect(filterStones(stones, { ids: null, use: '', office: '', mine: { c: { s: 'want' }, a: { n: 'note only' } } }).map((x) => x.id)).toEqual(['c']);
  });
});

describe('progress', () => {
  it('counts ticks and turns them into a share', () => {
    const p = progress({ a: true, b: false, z: true }, ['a', 'b', 'c']);
    expect(p).toEqual({ n: 1, total: 3 });
    expect(share(p)).toBeCloseTo(1 / 3);
    expect(share({ n: 0, total: 0 })).toBe(0);
    expect(share({ n: 9, total: 3 })).toBe(1);
  });
});
