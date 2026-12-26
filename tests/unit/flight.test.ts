import { describe, expect, it } from 'vitest';
import {
  FLIGHT_KINDS, FLIGHT_PAGE_KEY, FLIGHT_VISITED_KEY, STRINGS, breathPhase, clampFocus, clampWeight, isBalanced, isFlightKind, liftFor, secondsLeft, tiltDeg,
} from '../../src/members/flightStore';
import { parseMembersPath } from '../../src/members/route';
import { FLIGHT_PAGES } from '../../src/members/flight/kinds';

describe('flight storybook helpers', () => {
  it('knows its fifteen page kinds, each with a component', () => {
    expect(FLIGHT_KINDS).toHaveLength(15);
    expect(new Set(FLIGHT_KINDS).size).toBe(15);
    for (const k of FLIGHT_KINDS) expect(FLIGHT_PAGES[k]).toBeTypeOf('function');
    expect(isFlightKind('maat')).toBe(true);
    expect(isFlightKind('nope')).toBe(false);
    expect(isFlightKind(3)).toBe(false);
  });
  it('keeps its own storage keys', () => {
    expect(FLIGHT_PAGE_KEY).toBe('flight:page');
    expect(FLIGHT_VISITED_KEY).toBe('flight:visited');
  });
  it('lifts the child as the strings snap, within range', () => {
    expect(liftFor(0, STRINGS, 70)).toBe(0);
    expect(liftFor(3, 6, 70)).toBe(35);
    expect(liftFor(6, 6, 70)).toBe(70);
    expect(liftFor(99, 6, 70)).toBe(70);
    expect(liftFor(-2, 6, 70)).toBe(0);
    expect(liftFor(Number.NaN, 6, 70)).toBe(0);
    expect(liftFor(2, 0, 70)).toBe(0);
  });
  it('weighs the scale: clamps weights, tilts toward the heavier side, levels when equal', () => {
    expect(clampWeight(7)).toBe(5);
    expect(clampWeight(-1)).toBe(0);
    expect(clampWeight(2.9)).toBe(2);
    expect(isBalanced(2, 2)).toBe(true);
    expect(isBalanced(3, 1)).toBe(false);
    expect(tiltDeg(2, 2)).toBe(0);
    expect(tiltDeg(3, 1)).toBeGreaterThan(0);
    expect(tiltDeg(1, 3)).toBeLessThan(0);
    expect(tiltDeg(5, 0)).toBe(14);
    expect(tiltDeg(0, 5)).toBe(-14);
  });
  it('breathes in for 4 and out for 6, never holding', () => {
    expect(breathPhase(0).phase).toBe('in');
    expect(breathPhase(2000)).toEqual({ phase: 'in', k: 0.5 });
    expect(breathPhase(4000)).toEqual({ phase: 'out', k: 1 });
    expect(breathPhase(7000).phase).toBe('out');
    expect(breathPhase(10000).phase).toBe('in');
    expect(breathPhase(Number.NaN).phase).toBe('in');
  });
  it('counts seconds down and keeps the focus dot in range', () => {
    expect(secondsLeft(30000, 0)).toBe(30);
    expect(secondsLeft(30000, 29001)).toBe(1);
    expect(secondsLeft(30000, 40000)).toBe(0);
    expect(clampFocus(5)).toBe(2);
    expect(clampFocus(-1)).toBe(0);
    expect(clampFocus(Number.NaN)).toBe(0);
  });
  it('routes #/members/flight to the storybook', () => {
    expect(parseMembersPath('flight')).toEqual({ page: 'flight' });
    expect(parseMembersPath('flight/2')).toEqual({ page: 'wing', id: 'flight', n: 2 });
  });
});
