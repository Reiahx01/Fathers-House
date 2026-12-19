import { describe, expect, it } from 'vitest';
import {
  dialLevel,
  filterExercises,
  isWorld,
  mastery,
  needleDeg,
  parseDay,
  parseTone,
  share,
  toggleDay,
  waveSeconds,
  worldsOf,
  zoneOf,
} from '../../src/members/energiesStore';

const items = [
  { id: 'a', dir: 'up' as const },
  { id: 'b', dir: 'up' as const },
  { id: 'x', dir: 'down' as const },
  { id: 'y', dir: 'down' as const },
];

describe('my day on the frequency dial', () => {
  it('keeps only today and only true ticks', () => {
    expect(parseDay({ day: '2026-12-18', done: { a: true, b: 'yes', x: false } }, '2026-12-18')).toEqual({ a: true });
    expect(parseDay({ day: '2026-12-17', done: { a: true } }, '2026-12-18')).toEqual({});
    expect(parseDay(null, '2026-12-18')).toEqual({});
    expect(parseDay({ day: '2026-12-18', done: [true] }, '2026-12-18')).toEqual({});
  });
  it('toggles a tick on and off', () => {
    expect(toggleDay({}, '2026-12-18', 'a')).toEqual({ day: '2026-12-18', done: { a: true } });
    expect(toggleDay({ a: true, b: true }, '2026-12-18', 'a')).toEqual({ day: '2026-12-18', done: { b: true } });
  });
  it('moves the needle up and down from the middle', () => {
    expect(dialLevel(items, {})).toBe(0.5);
    expect(dialLevel(items, { a: true, b: true })).toBe(1);
    expect(dialLevel(items, { x: true, y: true })).toBe(0);
    expect(dialLevel(items, { a: true, x: true })).toBe(0.5);
    expect(dialLevel(items, { a: true })).toBe(0.75);
    expect(dialLevel([], { a: true })).toBe(0.5);
  });
  it('finds the zone and the angle', () => {
    expect(zoneOf(0, 3)).toBe(0);
    expect(zoneOf(0.5, 3)).toBe(1);
    expect(zoneOf(1, 3)).toBe(2);
    expect(zoneOf(0.5, 0)).toBe(0);
    expect(needleDeg(0)).toBe(-90);
    expect(needleDeg(0.5)).toBe(0);
    expect(needleDeg(1)).toBe(90);
    expect(needleDeg(Number.NaN)).toBe(-90);
  });
});

describe('one tone', () => {
  it('accepts only an allowed number', () => {
    expect(parseTone(396, [174, 396])).toBe(396);
    expect(parseTone('396', [396])).toBe(0);
    expect(parseTone(100, [396])).toBe(0);
    expect(parseTone(undefined, [396])).toBe(0);
  });
  it('waves faster as the frequency rises', () => {
    expect(waveSeconds(174)).toBe(2.4);
    expect(waveSeconds(963)).toBe(0.6);
    expect(waveSeconds(10000)).toBe(0.6);
    expect(waveSeconds(10)).toBe(2.4);
    expect(waveSeconds(528)).toBeLessThan(waveSeconds(396));
  });
});

describe('exercises and mastery', () => {
  const list = [
    { id: 'n', world: 'natural' as const },
    { id: 'a', world: 'all' as const },
    { id: 's', world: 'spirit' as const },
    { id: 'y', world: 'any' as const },
  ];
  it('knows the worlds', () => {
    expect(isWorld('astral')).toBe(true);
    expect(isWorld('any')).toBe(false);
    expect(isWorld(3)).toBe(false);
    expect(worldsOf('any')).toEqual(['natural', 'astral', 'spirit']);
    expect(worldsOf('spirit')).toEqual(['spirit']);
  });
  it('filters by world, counting any/all everywhere', () => {
    expect(filterExercises(list, '').map((x) => x.id)).toEqual(['n', 'a', 's', 'y']);
    expect(filterExercises(list, 'astral').map((x) => x.id)).toEqual(['a', 'y']);
    expect(filterExercises(list, 'spirit').map((x) => x.id)).toEqual(['a', 's', 'y']);
  });
  it('counts tried exercises per world', () => {
    expect(mastery(list, { n: true, a: true, junk: true })).toEqual({
      natural: { n: 2, total: 3 },
      astral: { n: 1, total: 2 },
      spirit: { n: 1, total: 3 },
    });
    expect(mastery([], {})).toEqual({ natural: { n: 0, total: 0 }, astral: { n: 0, total: 0 }, spirit: { n: 0, total: 0 } });
  });
  it('gives a safe share', () => {
    expect(share(1, 0)).toBe(0);
    expect(share(1, 2)).toBe(0.5);
    expect(share(3, 2)).toBe(1);
  });
});
