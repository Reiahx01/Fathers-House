import { describe, expect, it } from 'vitest';
import { ALL, MINE, barPercent, countBy, energyShare, filterPlants, oilsByNumber, parseShelf, shelfCounts, shelfList, toggleShelf, triedCount } from '../../src/members/herbsStore';

const plants = [
  { id: 'a', uses: ['oil'], who: ['mother'], mhz: 118 },
  { id: 'b', uses: ['oil', 'incense'], who: ['father'], mhz: 147 },
  { id: 'c', uses: ['food'], who: [] as string[] },
  { id: 'd', uses: ['sacred', 'food'], who: ['mother', 'asar'], mhz: Number.NaN },
];

describe('the apothecary shelf', () => {
  it('keeps only have / want values', () => {
    expect(parseShelf({ a: 'have', b: 'want', c: 'maybe', d: true })).toEqual({ a: 'have', b: 'want' });
    expect(parseShelf(null)).toEqual({});
    expect(parseShelf(['have'])).toEqual({});
  });
  it('toggles and switches a status', () => {
    expect(toggleShelf({}, 'a', 'have')).toEqual({ a: 'have' });
    expect(toggleShelf({ a: 'have' }, 'a', 'have')).toEqual({});
    expect(toggleShelf({ a: 'have', b: 'want' }, 'a', 'want')).toEqual({ a: 'want', b: 'want' });
  });
  it('counts only plants still on the page', () => {
    expect(shelfCounts({ a: 'have', b: 'want', z: 'have' }, ['a', 'b', 'c'])).toEqual({ have: 1, want: 1 });
    expect(shelfCounts({}, [])).toEqual({ have: 0, want: 0 });
  });
  it('lists the shelf in page order', () => {
    expect(shelfList(plants, { d: 'have', a: 'have', b: 'want' }, 'have').map((p) => p.id)).toEqual(['a', 'd']);
  });
});

describe('the plant finder', () => {
  it('filters by use, by member, by both, or not at all', () => {
    expect(filterPlants(plants, ALL, ALL, {})).toHaveLength(4);
    expect(filterPlants(plants, 'food', ALL, {}).map((p) => p.id)).toEqual(['c', 'd']);
    expect(filterPlants(plants, ALL, 'mother', {}).map((p) => p.id)).toEqual(['a', 'd']);
    expect(filterPlants(plants, 'oil', 'mother', {}).map((p) => p.id)).toEqual(['a']);
    expect(filterPlants(plants, 'oil', 'asar', {})).toEqual([]);
  });
  it('shows only my shelf under MINE', () => {
    expect(filterPlants(plants, MINE, ALL, { b: 'want', c: 'have' }).map((p) => p.id)).toEqual(['b', 'c']);
    expect(filterPlants(plants, MINE, 'father', { b: 'want', c: 'have' }).map((p) => p.id)).toEqual(['b']);
    expect(filterPlants(plants, MINE, ALL, {})).toEqual([]);
  });
  it('counts plants per chip', () => {
    expect(countBy(plants, (p) => p.uses)).toEqual({ oil: 2, incense: 1, food: 2, sacred: 1 });
    expect(countBy(plants, (p) => p.who)).toEqual({ mother: 2, father: 1, asar: 1 });
  });
});

describe('the oil chart', () => {
  it('keeps numbered oils, highest first', () => {
    expect(oilsByNumber(plants).map((p) => p.id)).toEqual(['b', 'a']);
  });
  it('turns numbers into bar widths', () => {
    expect(barPercent(320, 320)).toBe(100);
    expect(barPercent(68, 320)).toBe(21.3);
    expect(barPercent(500, 320)).toBe(100);
    expect(barPercent(-5, 320)).toBe(0);
    expect(barPercent(10, 0)).toBe(0);
  });
});

describe('the food ladder and practices', () => {
  it('draws less energy on each rung', () => {
    expect(energyShare(0, 3)).toBe(1);
    expect(energyShare(1, 3)).toBe(0.68);
    expect(energyShare(2, 3)).toBe(0.35);
    expect(energyShare(9, 3)).toBe(0.35);
    expect(energyShare(0, 1)).toBe(1);
  });
  it('counts tried practices', () => {
    expect(triedCount({ a: true, b: false, z: true }, ['a', 'b', 'c'])).toBe(1);
  });
});
