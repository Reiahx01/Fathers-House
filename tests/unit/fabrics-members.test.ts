import { describe, expect, it } from 'vitest';
import { METER_MAX, byValue, meterPos, parseChoices, progress, setChoice, tally, wornLayers } from '../../src/members/fabricsStore';

describe('meter', () => {
  it('places numbers on a log scale', () => {
    expect(meterPos(METER_MAX)).toBe(100);
    expect(meterPos(100)).toBe(50);
    expect(meterPos(5000)).toBeCloseTo(92.5, 1);
    expect(meterPos(20000)).toBe(100);
  });
  it('puts zero, one, junk and bad scales at 0', () => {
    expect(meterPos(0)).toBe(0);
    expect(meterPos(1)).toBe(0);
    expect(meterPos(Number.NaN)).toBe(0);
    expect(meterPos(50, 1)).toBe(0);
  });
  it('orders highest first and keeps ties in place', () => {
    const items = [
      { id: 'a', val: 15 },
      { id: 'b', val: 5000 },
      { id: 'c', val: 0 },
      { id: 'd', val: 5000 },
    ];
    expect(byValue(items).map((x) => x.id)).toEqual(['b', 'd', 'a', 'c']);
    expect(items[0]?.id).toBe('a');
  });
});

describe('progress', () => {
  it('counts only ticked known ids', () => {
    expect(progress({ a: true, b: false, z: true }, ['a', 'b', 'c'])).toEqual({ n: 1, total: 3 });
    expect(progress({}, [])).toEqual({ n: 0, total: 0 });
  });
});

describe('wardrobe', () => {
  const fabrics = [
    { id: 'linen', favor: true },
    { id: 'cotton', favor: true },
    { id: 'polyester', favor: false },
    { id: 'wool-linen', favor: false },
  ];
  const ids = fabrics.map((f) => f.id);
  it('keeps only known fabric picks', () => {
    expect(parseChoices({ wear: 'linen', sheets: 'velvet', beds: 3 }, ids)).toEqual({ wear: 'linen' });
    expect(parseChoices('x', ids)).toEqual({});
    expect(parseChoices(null, ids)).toEqual({});
  });
  it('sets and clears a slot without touching the others', () => {
    const cur = { wear: 'linen' };
    expect(setChoice(cur, 'sheets', 'cotton')).toEqual({ wear: 'linen', sheets: 'cotton' });
    expect(setChoice(cur, 'wear', '')).toEqual({});
    expect(cur).toEqual({ wear: 'linen' });
  });
  it('tallies the majority and spots wool + linen', () => {
    const slots = ['wear', 'sheets', 'blankets', 'space'];
    expect(tally({}, slots, fabrics, 'wool-linen')).toEqual({ picked: 0, favor: 0, mix: false, inFavor: false });
    expect(tally({ wear: 'linen', sheets: 'cotton', blankets: 'polyester' }, slots, fabrics, 'wool-linen')).toEqual({ picked: 3, favor: 2, mix: false, inFavor: true });
    expect(tally({ wear: 'linen', sheets: 'polyester' }, slots, fabrics, 'wool-linen').inFavor).toBe(false);
    expect(tally({ wear: 'wool-linen', other: 'linen' }, slots, fabrics, 'wool-linen')).toEqual({ picked: 1, favor: 0, mix: true, inFavor: false });
  });
});

describe('cloaks', () => {
  it('draws one cloak at a time, or layers them', () => {
    expect(wornLayers(-1, 15, false)).toBe(0);
    expect(wornLayers(0, 15, false)).toBe(1);
    expect(wornLayers(15, 15, false)).toBe(0);
    expect(wornLayers(4, 15, true)).toBe(5);
    expect(wornLayers(15, 15, true)).toBe(15);
    expect(wornLayers(3, 0, true)).toBe(0);
  });
});
