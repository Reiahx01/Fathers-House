import { describe, expect, it } from 'vitest';
import { parseHash } from '../../src/app/router';
import { parseHealingPath, healingHref } from '../../src/healing/route';
import { isHealingVault } from '../../src/healing/HealingContext';
import {
  addHealEntry, anyDone, dayStorageKey, doneCount, lastDays, lastSevenDays, moveInSession, parseDay, parseHealLog, parseSession, removeHealEntry,
  sproutFor, toggleInSession,
} from '../../src/healing/practiceLog';
import { firstTryScore, isPlayable } from '../../src/healing/caseTrainer';
import { minuteRange, worldsOf } from '../../src/healing/exercises/worlds';
import { avgDrop, parseBalance, parseWater, sortScore, sparkPoints, streak, trianglePoints } from '../../src/healing/roomsLogic';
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

describe('healing facelift helpers', () => {
  it('lists n days and grows the garden', () => {
    const days = lastDays(new Date(2026, 11, 19), 14);
    expect(days).toHaveLength(14);
    expect(dayStorageKey(days[0]!)).toBe('h:day:2026-12-06');
    expect(doneCount({ a: true, b: false, c: true })).toBe(2);
    expect([0, 1, 2, 4, 9].map(sproutFor)).toEqual(['none', 'seed', 'sprout', 'plant', 'flower']);
  });
  it('keeps a clean session list', () => {
    expect(parseSession(['a', 'zz', 'a', 3, 'b'], ['a', 'b'])).toEqual(['a', 'b']);
    expect(parseSession('junk', ['a'])).toEqual([]);
    expect(toggleInSession(['a'], 'b')).toEqual(['a', 'b']);
    expect(toggleInSession(['a', 'b'], 'a')).toEqual(['b']);
    expect(moveInSession(['a', 'b', 'c'], 'c', -1)).toEqual(['a', 'c', 'b']);
    expect(moveInSession(['a', 'b'], 'a', -1)).toEqual(['a', 'b']);
  });
  it('scores cases and skips unplayable ones', () => {
    expect(firstTryScore([{ first: 0, firstOk: true }, undefined, { first: 1, firstOk: false }])).toBe(1);
    const items = sampleHealing.cases?.items ?? [];
    expect(items.map(isPlayable)).toEqual([true, false]);
  });
  it('describes exercise worlds and lengths', () => {
    expect(worldsOf(sampleHealing.exercises)).toEqual(['Natural', 'Soul']);
    expect(minuteRange([2, 5])).toBe('2–5');
    expect(minuteRange([15])).toBe('15');
  });
});

describe('healing rooms logic', () => {
  it('cleans water and balance', () => {
    expect([parseWater(3), parseWater(-2), parseWater(99), parseWater('x')]).toEqual([3, 0, 30, 0]);
    expect(parseBalance({ work: 12, rest: 'x', diet: 2.6 })).toEqual({ work: 10, rest: 5, diet: 3 });
    expect(trianglePoints({ work: 10, rest: 10, diet: 10 }).split(' ')).toHaveLength(3);
  });
  it('counts streaks, letting today still be empty', () => {
    expect(streak([true, true, true])).toBe(3);
    expect(streak([true, true, false])).toBe(2);
    expect(streak([true, false, true, true])).toBe(2);
    expect(streak([false, false])).toBe(0);
  });
  it('scores the sorter and draws the log', () => {
    expect(sortScore({ 0: 'power', 1: 'power' }, ['power', 'authority'])).toBe(1);
    const e = (at: string, before: number, after: number) => ({ id: at, at, who: '', kind: 'self' as const, before, after, what: '' });
    const log = [e('2026-12-02', 6, 2), e('2026-12-01', 10, 0)];
    expect(sparkPoints(log, 'before', 100, 10)).toBe('0.0,0.0 100.0,4.0');
    expect(avgDrop(log)).toBe(7);
    expect(avgDrop([])).toBeNull();
  });
});
