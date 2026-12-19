import { describe, expect, it } from 'vitest';
import {
  EMPTY_ENTRY,
  MAX_NOTE,
  auraGradient,
  countWhere,
  entryOf,
  isEngaged,
  isWhite,
  litThrough,
  markMet,
  nextToMeet,
  parseChoice,
  parseMinutes,
  parseSpiritLog,
  runSteps,
  teamOf,
  updateEntry,
  weekPlan,
} from '../../src/members/spiritsStore';

const IDS = ['a', 'b', 'c', 'd', 'e', 'f', 'g'];
const TEAMS = [['a'], ['b', 'c'], ['d', 'e'], ['f', 'g']];

describe('encounter log', () => {
  it('parses only known ids and drops junk', () => {
    const log = parseSpiritLog({ a: { met: true, baptized: 'yes', note: 'hi' }, b: 5, zz: { met: true }, c: { note: 7 } }, IDS);
    expect(log).toEqual({ a: { met: true, baptized: false, note: 'hi' }, c: { met: false, baptized: false, note: '' } });
    expect(parseSpiritLog(null, IDS)).toEqual({});
    expect(parseSpiritLog([1, 2], IDS)).toEqual({});
  });
  it('caps notes', () => {
    const long = 'x'.repeat(MAX_NOTE + 50);
    expect(parseSpiritLog({ a: { note: long } }, IDS).a?.note).toHaveLength(MAX_NOTE);
    expect(updateEntry({}, 'a', { note: long }).a?.note).toHaveLength(MAX_NOTE);
  });
  it('reads and updates entries without mutating', () => {
    expect(entryOf({}, 'a')).toEqual(EMPTY_ENTRY);
    const before = { a: { met: true, baptized: false, note: 'n' } };
    const after = updateEntry(before, 'a', { baptized: true });
    expect(after.a).toEqual({ met: true, baptized: true, note: 'n' });
    expect(before.a.baptized).toBe(false);
  });
  it('marks a pair as met and counts', () => {
    const log = markMet({}, ['b', 'c']);
    expect(countWhere(log, IDS, 'met')).toBe(2);
    expect(countWhere(log, IDS, 'baptized')).toBe(0);
    expect(nextToMeet(log, IDS)).toBe('a');
    expect(nextToMeet(markMet(log, IDS), IDS)).toBeUndefined();
  });
  it('knows engaged and white', () => {
    expect(isEngaged({ a: { met: false, baptized: true, note: '' } }, 'a')).toBe(true);
    expect(isEngaged({}, 'a')).toBe(false);
    const all = Object.fromEntries(IDS.map((id) => [id, { met: true, baptized: true, note: '' }]));
    expect(isWhite(all, IDS)).toBe(true);
    expect(isWhite(updateEntry(all, 'g', { baptized: false }), IDS)).toBe(false);
    expect(isWhite({}, [])).toBe(false);
  });
});

describe('aura', () => {
  it('builds equal conic slices', () => {
    expect(auraGradient([])).toBe('');
    expect(auraGradient(['red'])).toBe('conic-gradient(red 0deg 360deg)');
    expect(auraGradient(['red', 'blue'])).toBe('conic-gradient(red 0deg 180deg, blue 180deg 360deg)');
  });
});

describe('first-week plans', () => {
  it('one per day gives seven days', () => {
    expect(weekPlan(TEAMS, 'one')).toEqual(IDS.map((id) => [id]));
  });
  it('his first week: a day for the one alone, two days per pair', () => {
    const plan = weekPlan(TEAMS, 'pairs');
    expect(plan).toHaveLength(7);
    expect(plan[0]).toEqual(['a']);
    expect(plan[1]).toEqual(['b', 'c']);
    expect(plan[2]).toEqual(['b', 'c']);
    expect(plan[6]).toEqual(['f', 'g']);
  });
  it('finds a team', () => {
    expect(teamOf(TEAMS, 'e')).toEqual(['d', 'e']);
    expect(teamOf(TEAMS, 'a')).toEqual(['a']);
    expect(teamOf(TEAMS, 'zz')).toEqual(['zz']);
  });
});

describe('saved choices', () => {
  it('parses a choice', () => {
    expect(parseChoice('pairs', ['one', 'pairs'] as const, 'one')).toBe('pairs');
    expect(parseChoice('x', ['one', 'pairs'] as const, 'one')).toBe('one');
    expect(parseChoice(3, ['one', 'pairs'] as const, 'one')).toBe('one');
  });
  it('parses minutes', () => {
    expect(parseMinutes(10, [5, 10, 20], 7)).toBe(10);
    expect(parseMinutes(11, [5, 10, 20], 7)).toBe(5);
    expect(parseMinutes('10', [], 7)).toBe(7);
  });
});

describe('guided runs', () => {
  const run = { before: ['one', 'two'], each: 'To the {name}.', after: ['end'] };
  const sp = [
    { id: 'a', call: 'Spirit of A' },
    { id: 'b', call: 'Spirit of B' },
  ];
  it('builds before, one per Spirit, after', () => {
    const steps = runSteps(run, sp);
    expect(steps.map((s) => s.text)).toEqual(['one', 'two', 'To the Spirit of A.', 'To the Spirit of B.', 'end']);
    expect(steps[2]?.id).toBe('a');
    expect(steps[0]?.id).toBeUndefined();
  });
  it('lights the Spirits reached so far', () => {
    const steps = runSteps(run, sp);
    expect(litThrough(steps, -1)).toEqual([]);
    expect(litThrough(steps, 1)).toEqual([]);
    expect(litThrough(steps, 2)).toEqual(['a']);
    expect(litThrough(steps, 9)).toEqual(['a', 'b']);
  });
});
