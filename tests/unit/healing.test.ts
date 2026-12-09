import { describe, expect, it } from 'vitest';
import { parseHash } from '../../src/app/router';
import { parseHealingPath, healingHref } from '../../src/healing/route';
import { isHealingVault } from '../../src/healing/HealingContext';
import { addHealEntry, anyDone, dayStorageKey, lastSevenDays, parseDay, parseHealLog, removeHealEntry } from '../../src/healing/practiceLog';
import { sampleHealing } from '../fixtures/healing-sample';

describe('healing routes', () => {
  it('maps "#/healing/..." to the healing area', () => {
    expect(parseHash('#/healing', [])).toEqual({ kind: 'healing', path: '' });
    expect(parseHash('#/healing/exercises', [])).toEqual({ kind: 'healing', path: 'exercises' });
    expect(parseHash('#/healings', [])).toEqual({ kind: 'not-found' });
  });
  it('knows its rooms', () => {
    expect(parseHealingPath('')).toEqual({ page: 'home' });
    expect(parseHealingPath('body')).toEqual({ page: 'part', id: 'body' });
    expect(parseHealingPath('body/2')).toEqual({ page: 'missing' });
    expect(parseHealingPath('nope')).toEqual({ page: 'missing' });
    expect(healingHref()).toBe('#/healing');
    expect(healingHref('practice')).toBe('#/healing/practice');
  });
  it('recognises unlocked content', () => {
    expect(isHealingVault(sampleHealing)).toBe(true);
    expect(isHealingVault({ v: 1 })).toBe(false);
  });
});

describe('healing practice storage', () => {
  it('keys days by local date and lists the last seven', () => {
    const d = new Date(2026, 11, 9, 23, 30);
    expect(dayStorageKey(d)).toBe('h:day:2026-12-09');
    const week = lastSevenDays(d);
    expect(week).toHaveLength(7);
    expect(dayStorageKey(week[0]!)).toBe('h:day:2026-12-03');
    expect(dayStorageKey(week[6]!)).toBe('h:day:2026-12-09');
  });
  it('cleans day records', () => {
    expect(parseDay({ affirm: true, x: 'junk' })).toEqual({ affirm: true });
    expect(anyDone({ a: false })).toBe(false);
    expect(anyDone({ a: false, b: true })).toBe(true);
  });
  it('adds, cleans and removes log entries', () => {
    const now = new Date('2026-12-09T12:00:00Z');
    let log = addHealEntry([], { who: 'Sam', kind: 'injury', before: 8, after: 2, what: 'Knee' }, now, 'a');
    log = addHealEntry(log, { who: '', kind: 'self', before: 12, after: -1, what: '' }, new Date('2026-12-10T12:00:00Z'), 'b');
    expect(log.map((e) => e.id)).toEqual(['b', 'a']);
    expect(log[0]).toMatchObject({ before: 10, after: 0 });
    const parsed = parseHealLog([...log, { id: 'x', at: 'nope' }, 'junk', { ...log[1], kind: 'other' }]);
    expect(parsed.map((e) => e.id)).toEqual(['b', 'a']);
    expect(removeHealEntry(parsed, 'b').map((e) => e.id)).toEqual(['a']);
    expect(parseHealLog(null)).toEqual([]);
  });
});
