import { describe, expect, it } from 'vitest';
import {
  EMPTY_FILTER,
  clipRecord,
  countStatus,
  filterCards,
  isFiltered,
  makeQuiz,
  matches,
  optionsOf,
  pageIndex,
  parseBest,
  parseStatus,
  rng,
  scoreQuiz,
  shuffle,
  stripNum,
  toggleStatus,
  wrapIndex,
  type NtCardLike,
} from '../../src/members/neteruStore';

// Made-up sample cards (never real members text in tests).
const card = (id: string, extra: Partial<NtCardLike> = {}): NtCardLike => ({
  id,
  title: `1. ${id}`,
  name: id,
  group: 'a',
  means: '',
  his: '',
  domains: [],
  ctx: '',
  role: '',
  element: '',
  family: [],
  ...extra,
});

const cards = [
  card('alpha', { group: 'a', means: 'Bright One', domains: ['Light', 'Song'], role: 'Elder', family: ['f1'] }),
  card('beta', { group: 'a', his: 'keeper of doors', domains: ['Doors'], element: 'Air' }),
  card('gamma', { group: 'b', ctx: 'a river spirit', domains: ['Water'], role: 'Elder', family: ['f1', 'f2'] }),
  card('delta', { group: 'b', element: 'Air' }),
];

describe('my neteru', () => {
  it('keeps only valid statuses', () => {
    expect(parseStatus({ a: 'met', b: 'studying', c: 'x', d: 1 })).toEqual({ a: 'met', b: 'studying' });
    expect(parseStatus(null)).toEqual({});
    expect(parseStatus(['met'])).toEqual({});
  });
  it('toggles a status on and off without mutating', () => {
    const start = { a: 'met' as const };
    expect(toggleStatus(start, 'a', 'met')).toEqual({});
    expect(toggleStatus(start, 'a', 'studying')).toEqual({ a: 'studying' });
    expect(toggleStatus(start, 'b', 'met')).toEqual({ a: 'met', b: 'met' });
    expect(start).toEqual({ a: 'met' });
  });
  it('counts met and studying', () => {
    expect(countStatus({ a: 'met', b: 'studying', z: 'met' }, ['a', 'b', 'c'])).toEqual({ met: 1, studying: 1, total: 3 });
  });
  it('clips saved notes and drops blanks', () => {
    expect(clipRecord({ a: 'abcdef', b: '  ', c: 3 }, 3)).toEqual({ a: 'abc' });
    expect(clipRecord('x', 3)).toEqual({});
  });
  it('parses a best score', () => {
    expect(parseBest(5)).toBe(5);
    expect(parseBest(-1)).toBe(0);
    expect(parseBest(2.5)).toBe(0);
    expect(parseBest('7')).toBe(0);
  });
});

describe('search and filters', () => {
  it('strips entry numbers and matches every word', () => {
    expect(stripNum('12. Some (Name)')).toBe('Some (Name)');
    expect(stripNum('Plain')).toBe('Plain');
    expect(matches('bright one', 'The Bright One')).toBe(true);
    expect(matches('bright two', 'The Bright One')).toBe(false);
    expect(matches('  ', 'anything')).toBe(true);
  });
  it('searches names, meanings, domains, his entry and context', () => {
    const ids = (f: Partial<typeof EMPTY_FILTER>, st: Record<string, 'met' | 'studying'> = {}) => filterCards(cards, { ...EMPTY_FILTER, ...f }, st).map((c) => c.id);
    expect(ids({})).toEqual(['alpha', 'beta', 'gamma', 'delta']);
    expect(ids({ q: 'song' })).toEqual(['alpha']);
    expect(ids({ q: 'doors' })).toEqual(['beta']);
    expect(ids({ q: 'river' })).toEqual(['gamma']);
    expect(ids({ group: 'b' })).toEqual(['gamma', 'delta']);
    expect(ids({ family: 'f1' })).toEqual(['alpha', 'gamma']);
    expect(ids({ role: 'Elder', group: 'b' })).toEqual(['gamma']);
    expect(ids({ element: 'Air' })).toEqual(['beta', 'delta']);
    expect(ids({ mine: 'any' }, { beta: 'met', delta: 'studying' })).toEqual(['beta', 'delta']);
    expect(ids({ mine: 'met' }, { beta: 'met', delta: 'studying' })).toEqual(['beta']);
    expect(ids({ mine: 'studying' }, { beta: 'met', delta: 'studying' })).toEqual(['delta']);
  });
  it('knows when a filter is set', () => {
    expect(isFiltered(EMPTY_FILTER)).toBe(false);
    expect(isFiltered({ ...EMPTY_FILTER, q: '  ' })).toBe(false);
    expect(isFiltered({ ...EMPTY_FILTER, element: 'Air' })).toBe(true);
  });
  it('lists distinct options in order', () => {
    expect(optionsOf(cards, (c) => c.role)).toEqual(['Elder']);
    expect(optionsOf(cards, (c) => c.element)).toEqual(['Air']);
    expect(optionsOf(cards, (c) => c.group)).toEqual(['a', 'b']);
  });
});

describe('pages and steps', () => {
  it('finds the chapter page by title start, ignoring a leading emoji', () => {
    const titles = ['Overview', '🗂️ Grid', 'The Things', '🆕 The New Things (full)'];
    expect(pageIndex(titles, 'The Things')).toBe(3);
    expect(pageIndex(titles, 'The New Things')).toBe(4);
    expect(pageIndex(titles, 'grid')).toBe(2);
    expect(pageIndex(titles, 'Missing')).toBe(0);
  });
  it('wraps an index', () => {
    expect(wrapIndex(4, 4)).toBe(0);
    expect(wrapIndex(-1, 4)).toBe(3);
    expect(wrapIndex(2, 0)).toBe(0);
    expect(wrapIndex(Number.NaN, 3)).toBe(0);
  });
});

describe('quiz', () => {
  it('has a repeatable random source and shuffle', () => {
    const a = rng(7);
    const b = rng(7);
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
    const s = shuffle([1, 2, 3, 4, 5], 3);
    expect([...s].sort()).toEqual([1, 2, 3, 4, 5]);
    expect(shuffle([1, 2, 3, 4, 5], 3)).toEqual(s);
  });
  it('builds questions from cards with domains', () => {
    const qs = makeQuiz(cards, 11, 5, 3);
    expect(qs).toHaveLength(3);
    for (const q of qs) {
      expect(['alpha', 'beta', 'gamma']).toContain(q.answer);
      expect(q.options).toContain(q.answer);
      expect(q.options).toHaveLength(3);
      expect(q.options).not.toContain('delta');
      expect(new Set(q.options).size).toBe(q.options.length);
    }
    expect(makeQuiz(cards, 11, 5, 3)).toEqual(qs);
    expect(makeQuiz([card('x', { domains: ['A'] })], 1, 3)).toEqual([]);
  });
  it('scores answers', () => {
    const qs = [
      { answer: 'a', options: ['a', 'b'] },
      { answer: 'b', options: ['a', 'b'] },
    ];
    expect(scoreQuiz(qs, { 0: 'a', 1: 'a' })).toBe(1);
    expect(scoreQuiz(qs, { 0: 'a', 1: 'b' })).toBe(2);
    expect(scoreQuiz(qs, {})).toBe(0);
  });
});
