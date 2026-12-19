import { describe, expect, it } from 'vitest';
import { clampStep, countDone, knownTicks, oneOf, progressOf, routePoints, sprouts, toggleId, tubOf, twoThirds } from '../../src/members/kingdomStore';

describe('ticks and progress', () => {
  it('counts only true ticks among the given ids', () => {
    expect(countDone({ a: true, b: false, z: true }, ['a', 'b', 'c'])).toBe(1);
    expect(countDone({}, [])).toBe(0);
  });
  it('gives a share from 0 to 1', () => {
    expect(progressOf({ a: true, b: true }, ['a', 'b', 'c', 'd'])).toBe(0.5);
    expect(progressOf({ a: true }, [])).toBe(0);
  });
  it('toggles one id and drops unticked ones', () => {
    expect(toggleId({ a: true, b: false }, 'c')).toEqual({ a: true, c: true });
    expect(toggleId({ a: true, c: true }, 'a')).toEqual({ c: true });
  });
  it('keeps only known, true saved ticks', () => {
    expect(knownTicks({ draw: true, rules: 'x', old: true, seed: false }, ['draw', 'rules', 'seed'])).toEqual({ draw: true });
    expect(knownTicks(null, ['draw'])).toEqual({});
    expect(knownTicks([true], ['0'])).toEqual({});
  });
});

describe('inner democracy', () => {
  it('passes at two-thirds', () => {
    expect(twoThirds(2, 3)).toBe(true);
    expect(twoThirds(3, 3)).toBe(true);
    expect(twoThirds(1, 3)).toBe(false);
    expect(twoThirds(0, 0)).toBe(false);
  });
});

describe('map', () => {
  it('draws more sprouts as progress grows, within bounds', () => {
    expect(sprouts(0, 10)).toBe(0);
    expect(sprouts(0.5, 10)).toBe(5);
    expect(sprouts(1, 10)).toBe(10);
    expect(sprouts(7, 10)).toBe(10);
    expect(sprouts(Number.NaN, 10)).toBe(0);
  });
  it('builds the route in step order and skips unknown places', () => {
    const places = [
      { id: 'a', x: 10, y: 90 },
      { id: 'b', x: 50, y: 50 },
    ];
    expect(routePoints(places, ['b', 'x', 'a'])).toBe('50,50 10,90');
    expect(routePoints(places, [])).toBe('');
  });
});

describe('choices, guides and the tub', () => {
  it('accepts only allowed saved choices', () => {
    expect(oneOf('joy', ['joy', 'isaiah'], 'joy')).toBe('joy');
    expect(oneOf('isaiah', ['joy', 'isaiah'], 'joy')).toBe('isaiah');
    expect(oneOf('nope', ['joy', 'isaiah'], 'joy')).toBe('joy');
    expect(oneOf(3, ['joy'], 'joy')).toBe('joy');
  });
  it('clamps guide steps between not-started and finished', () => {
    expect(clampStep(-5, 3)).toBe(-1);
    expect(clampStep(1.7, 3)).toBe(1);
    expect(clampStep(9, 3)).toBe(3);
    expect(clampStep(Number.NaN, 3)).toBe(-1);
  });
  it('fills the tub and turns dense at the threshold', () => {
    expect(tubOf(3, 6)).toEqual({ fill: 0.5, dense: false });
    expect(tubOf(6, 6)).toEqual({ fill: 1, dense: true });
    expect(tubOf(9, 6).dense).toBe(true);
    expect(tubOf(1, 0)).toEqual({ fill: 1, dense: true });
  });
});
