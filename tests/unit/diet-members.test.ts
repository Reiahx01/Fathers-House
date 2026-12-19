import { describe, expect, it } from 'vitest';
import { MAX_WATER, bumpWater, clampStep, dayOf, lastDays, lengthPercent, parseLog, plateGradient, progress, pruneLog, relHeights, tickCount, toggleTick } from '../../src/members/dietStore';

describe('progress and steps', () => {
  it('counts ticked ids only', () => {
    expect(progress({ a: true, b: false, z: true }, ['a', 'b', 'c'])).toEqual({ n: 1, total: 3, p: 1 / 3 });
    expect(progress({}, [])).toEqual({ n: 0, total: 0, p: 0 });
  });
  it('clamps a step', () => {
    expect(clampStep(5, 3)).toBe(2);
    expect(clampStep(-1, 3)).toBe(0);
    expect(clampStep(1.7, 3)).toBe(1);
    expect(clampStep(Number.NaN, 3)).toBe(0);
    expect(clampStep(2, 0)).toBe(0);
  });
});

describe('plate', () => {
  it('slices the plate evenly and skips bad colours', () => {
    expect(plateGradient([])).toBe('none');
    expect(plateGradient(['#ff0000'])).toBe('conic-gradient(#ff0000 0deg 360deg)');
    expect(plateGradient(['#f00', 'red', '#00f'])).toBe('conic-gradient(#f00 0deg 180deg, #00f 180deg 360deg)');
    expect(plateGradient(['url(x)'])).toBe('none');
  });
});

describe('water & rest tally', () => {
  it('parses only well-formed days', () => {
    const log = parseLog({ '2026-12-18': { w: 3.6, t: { warm_am: true, bad: 'x' } }, nope: { w: 1 }, '2026-12-17': 'x', '2026-12-16': { w: 999 } });
    expect(log).toEqual({ '2026-12-18': { w: 3, t: { warm_am: true } }, '2026-12-16': { w: MAX_WATER, t: {} } });
    expect(parseLog(null)).toEqual({});
    expect(parseLog({ '2026-12-18': { w: -2 } })).toEqual({ '2026-12-18': { w: 0, t: {} } });
  });
  it('gives an empty day when nothing is saved', () => {
    expect(dayOf({}, '2026-12-18')).toEqual({ w: 0, t: {} });
    expect(tickCount({ w: 0, t: { a: true, b: true } })).toBe(2);
  });
  it('lists the last days across a month end', () => {
    expect(lastDays('2026-12-02', 3)).toEqual(['2026-11-30', '2026-12-01', '2026-12-02']);
    expect(lastDays('2026-12-18', 1)).toEqual(['2026-12-18']);
    expect(lastDays('bad', 3)).toEqual([]);
    expect(lastDays('2026-12-18', 0)).toEqual([]);
  });
  it('counts water without going below zero or past the cap', () => {
    let log = bumpWater({}, '2026-12-18', 1);
    log = bumpWater(log, '2026-12-18', 1);
    expect(dayOf(log, '2026-12-18').w).toBe(2);
    expect(dayOf(bumpWater({}, '2026-12-18', -1), '2026-12-18').w).toBe(0);
    expect(dayOf(bumpWater({ '2026-12-18': { w: MAX_WATER, t: {} } }, '2026-12-18', 1), '2026-12-18').w).toBe(MAX_WATER);
  });
  it('toggles ticks on and off', () => {
    const on = toggleTick({}, '2026-12-18', 'moved');
    expect(dayOf(on, '2026-12-18').t).toEqual({ moved: true });
    expect(dayOf(toggleTick(on, '2026-12-18', 'moved'), '2026-12-18').t).toEqual({});
  });
  it('drops old days', () => {
    const log = { '2026-12-18': { w: 1, t: {} }, '2026-12-01': { w: 2, t: {} }, '2027-01-01': { w: 3, t: {} } };
    expect(Object.keys(pruneLog(log, '2026-12-18'))).toEqual(['2026-12-18']);
    expect(Object.keys(pruneLog(log, '2026-12-18', 30)).sort()).toEqual(['2026-12-01', '2026-12-18']);
    expect(Object.keys(bumpWater(log, '2026-12-18', 1))).toEqual(['2026-12-18']);
  });
  it('scales bars to the biggest day', () => {
    expect(relHeights([0, 2, 4])).toEqual([0, 0.5, 1]);
    expect(relHeights([0, 0])).toEqual([0, 0]);
    expect(relHeights([])).toEqual([]);
  });
});

describe('fasting timeline', () => {
  it('places lengths on a log scale', () => {
    expect(lengthPercent(960, 960)).toBe(100);
    expect(lengthPercent(2000, 960)).toBe(100);
    expect(lengthPercent(0, 960)).toBe(0);
    expect(lengthPercent(24, 0)).toBe(0);
    const day = lengthPercent(24, 960);
    expect(day).toBeGreaterThan(0);
    expect(day).toBeLessThan(lengthPercent(72, 960));
  });
});
