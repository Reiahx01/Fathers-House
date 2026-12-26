import { describe, expect, it } from 'vitest';
import {
  ATEN_STEPS, CIRCLES, IGNORES, LIGHT_KINDS, LIGHT_PAGE_KEY, LIGHT_VISITED_KEY, LIGHT_WORDS_KEY, PIECES, PLEXUS_LEVELS, STORM_BREATHS, WORDS_MAX,
  clampStep, countOn, isLightKind, lightOne, parseWords, share,
} from '../../src/members/lightStore';
import { parseMembersPath } from '../../src/members/route';
import { LIGHT_PAGES } from '../../src/members/light/kinds';

describe('light storybook helpers', () => {
  it('knows its eighteen page kinds, each with a component', () => {
    expect(LIGHT_KINDS).toHaveLength(18);
    expect(new Set(LIGHT_KINDS).size).toBe(18);
    for (const k of LIGHT_KINDS) expect(LIGHT_PAGES[k]).toBeTypeOf('function');
    expect(isLightKind('aten')).toBe(true);
    expect(isLightKind('nope')).toBe(false);
    expect(isLightKind(7)).toBe(false);
  });
  it('keeps its own storage keys', () => {
    expect(LIGHT_PAGE_KEY).toBe('light:page');
    expect(LIGHT_VISITED_KEY).toBe('light:visited');
    expect(LIGHT_WORDS_KEY).toBe('light:words');
  });
  it('keeps my words to plain text of at most 500 characters', () => {
    expect(WORDS_MAX).toBe(500);
    expect(parseWords('Sam is light.')).toBe('Sam is light.');
    expect(parseWords('line one\nline two')).toBe('line one\nline two');
    expect(parseWords('a\u0000b\u0007c')).toBe('abc');
    expect(parseWords('x'.repeat(900))).toHaveLength(500);
    expect(parseWords(42)).toBe('');
    expect(parseWords(null)).toBe('');
    expect(parseWords({ text: 'no' })).toBe('');
  });
  it('clamps step counters and lights one switch at a time', () => {
    expect(clampStep(3, ATEN_STEPS)).toBe(3);
    expect(clampStep(9, ATEN_STEPS)).toBe(4);
    expect(clampStep(-1, ATEN_STEPS)).toBe(0);
    expect(clampStep(2.7, PLEXUS_LEVELS)).toBe(2);
    expect(clampStep(Number.NaN, CIRCLES)).toBe(0);
    expect(clampStep('3', CIRCLES)).toBe(0);
    expect(lightOne([false, false, false], 1)).toEqual([false, true, false]);
    expect(lightOne([true, false], 5)).toEqual([true, false]);
    expect(countOn([true, false, true])).toBe(2);
  });
  it('shares progress between 0 and 1', () => {
    expect(share(0, PIECES)).toBe(0);
    expect(share(3, PIECES)).toBe(0.5);
    expect(share(9, PIECES)).toBe(1);
    expect(share(2, STORM_BREATHS)).toBe(0.5);
    expect(share(-1, IGNORES)).toBe(0);
    expect(share(1, 0)).toBe(0);
    expect(share(Number.NaN, 4)).toBe(0);
  });
  it('routes #/members/light to the storybook', () => {
    expect(parseMembersPath('light')).toEqual({ page: 'light' });
    expect(parseMembersPath('light/2')).toEqual({ page: 'wing', id: 'light', n: 2 });
  });
});
