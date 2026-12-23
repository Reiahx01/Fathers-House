import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  alongPoints, clampPage, DRAWN_KINDS, easeOut, flamePath, LAMP_COUNT, lightLamp, litCount, parseLamps, parsePage, parseVisited,
  quadPoint, secondsLeft, seeded, SPIRIT_COLOURS, starPath,
} from '../../src/features/drawn/drawnStore';
import { checkStageRules } from '../../src/content/rules';
import type { Stage } from '../../src/content/types';

describe('The Path, Drawn: saved state', () => {
  it('keeps the page inside the book', () => {
    expect(clampPage(3, 22)).toBe(3);
    expect(clampPage(-4, 22)).toBe(0);
    expect(clampPage(99, 22)).toBe(21);
    expect(clampPage(2.9, 22)).toBe(2);
    expect(clampPage('5', 22)).toBe(0);
    expect(clampPage(Number.NaN, 22)).toBe(0);
    expect(clampPage(5, 0)).toBe(0);
    expect(parsePage(7)).toBe(7);
    expect(parsePage(-1)).toBe(0);
    expect(parsePage('7')).toBe(0);
  });

  it('turns whatever is stored into exactly seven lamps', () => {
    expect(parseLamps(undefined)).toEqual([false, false, false, false, false, false, false]);
    expect(parseLamps([true, 'true', 1, true])).toEqual([true, false, false, true, false, false, false]);
    expect(parseLamps(Array(12).fill(true))).toHaveLength(LAMP_COUNT);
    expect(parseLamps({ 0: true })).toEqual(parseLamps([]));
  });

  it('lights one lamp at a time, never out of range', () => {
    const one = lightLamp(parseLamps([]), 2);
    expect(one[2]).toBe(true);
    expect(litCount(one)).toBe(1);
    expect(lightLamp(one, 9)).toEqual(one);
    expect(lightLamp(one, -1)).toEqual(one);
    expect(lightLamp(one, 1.5)).toEqual(one);
    const all = [0, 1, 2, 3, 4, 5, 6].reduce((l, i) => lightLamp(l, i), parseLamps([]));
    expect(litCount(all)).toBe(7);
  });

  it('only a stored true counts as visited', () => {
    expect(parseVisited(true)).toBe(true);
    expect(parseVisited('true')).toBe(false);
  });
});

describe('The Path, Drawn: drawing helpers', () => {
  it('uses one colour per Spirit', () => {
    expect(SPIRIT_COLOURS).toHaveLength(7);
    expect(new Set(SPIRIT_COLOURS).size).toBe(7);
  });
  it('draws the same stars every visit', () => {
    expect(starPath(10, 10, 5, seeded(3))).toBe(starPath(10, 10, 5, seeded(3)));
    expect(starPath(10, 10, 5, seeded(3))).toMatch(/^M[\d.]+ [\d.]+(L[\d.]+ [\d.]+){9}Z$/);
  });
  it('keeps seeded numbers between 0 and 1', () => {
    const r = seeded(0);
    for (let i = 0; i < 50; i++) {
      const v = r();
      expect(v).toBeGreaterThan(0);
      expect(v).toBeLessThan(1);
    }
  });
  it('puts a flame base where asked', () => {
    expect(flamePath(100, 200)).toMatch(/^M100 200 /);
  });
  it('follows curves and polylines end to end', () => {
    expect(quadPoint([0, 0], [5, 10], [10, 0], 0)).toEqual([0, 0]);
    expect(quadPoint([0, 0], [5, 10], [10, 0], 1)).toEqual([10, 0]);
    expect(quadPoint([0, 0], [5, 10], [10, 0], 0.5)).toEqual([5, 5]);
    expect(alongPoints([[0, 0], [10, 0], [10, 10]], 0.75)).toEqual([10, 5]);
    expect(alongPoints([[0, 0], [10, 0]], 2)).toEqual([10, 0]);
    expect(alongPoints([], 0.5)).toEqual([0, 0]);
  });
  it('eases and counts down', () => {
    expect(easeOut(0)).toBe(0);
    expect(easeOut(1)).toBe(1);
    expect(easeOut(0.5)).toBeGreaterThan(0.5);
    expect(secondsLeft(30000, 0)).toBe(30);
    expect(secondsLeft(30000, 29001)).toBe(1);
    expect(secondsLeft(30000, 40000)).toBe(0);
  });
});

describe('The Path, Drawn: content', () => {
  const book = JSON.parse(readFileSync(join(process.cwd(), 'content/focus/drawn.json'), 'utf8')) as Stage;
  const pages = book.page.sections.drawn?.pages ?? [];
  it('has 22 pages, each a known kind, none twice', () => {
    expect(pages).toHaveLength(22);
    for (const p of pages) expect(DRAWN_KINDS).toContain(p.id);
    expect(new Set(pages.map((p) => p.id)).size).toBe(pages.length);
  });
  it('has seven lamps in Isaiah 11:2 order, each with his words', () => {
    const lamps = pages.find((p) => p.id === 'lampstand')?.spirits ?? [];
    expect(lamps.map((s) => s.name)).toEqual(['Spirit of the Lord', 'Wisdom', 'Understanding', 'Counsel', 'Might', 'Knowledge', 'Fear of the Lord']);
    for (const s of lamps) expect(s.quote.confirmed).toBe(true);
  });
  it('walks the way in through four steps, each with words to show', () => {
    const steps = pages.find((p) => p.id === 'wayin')?.steps ?? [];
    expect(steps).toHaveLength(4);
    for (const s of steps) expect(Boolean(s.quote) || Boolean(s.summary)).toBe(true);
  });
  it('links each son to its stage', () => {
    const sons = ['imsety', 'hapi', 'duamutef', 'qebehsenuef'];
    sons.forEach((id, i) => expect(pages.find((p) => p.id === id)?.link?.to).toBe(`stage-${i + 1}`));
  });
  it('says the lamp colours are the book\u2019s own key', () => {
    const lamp = pages.find((p) => p.id === 'lampstand');
    expect(lamp?.note ?? '').toMatch(/own key/);
    expect(lamp?.flag ?? '').toMatch(/aren't his teaching/);
  });
});

describe('focus pages without cards or practices', () => {
  const book = JSON.parse(readFileSync(join(process.cwd(), 'content/focus/drawn.json'), 'utf8')) as Stage;
  it('pass when those sections are not on the page', () => {
    expect(checkStageRules('drawn', book, 'focus')).toEqual([]);
  });
  it('fail when an empty list is put on the page', () => {
    const withCards = { ...book, page: { ...book.page, layout: [...book.page.layout, 'cards' as const], sections: { ...book.page.sections, cards: { heading: 'Cards' } } } };
    expect(checkStageRules('drawn', withCards, 'focus').join(' ')).toMatch(/"cards" but its list is empty/);
  });
});
