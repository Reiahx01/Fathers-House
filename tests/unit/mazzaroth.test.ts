import { describe, expect, it } from 'vitest';
import { houseOn, parseHouse, ringPos } from '../../src/members/mazzaroth';

const hs = [
  { id: 'aries', start: [3, 21] as [number, number] },
  { id: 'sagittarius', start: [11, 22] as [number, number] },
  { id: 'capricorn', start: [12, 22] as [number, number] },
  { id: 'aquarius', start: [1, 20] as [number, number] },
];

describe('mazzaroth wheel', () => {
  it('finds the house for a date, wrapping the new year', () => {
    expect(houseOn(hs, 12, 10)?.id).toBe('sagittarius');
    expect(houseOn(hs, 12, 25)?.id).toBe('capricorn');
    expect(houseOn(hs, 1, 5)?.id).toBe('capricorn');
    expect(houseOn(hs, 1, 20)?.id).toBe('aquarius');
    expect(houseOn(hs, 3, 21)?.id).toBe('aries');
  });
  it('only keeps a known birth house', () => {
    expect(parseHouse('aries', ['aries'])).toBe('aries');
    expect(parseHouse('ophiuchus', ['aries'])).toBe('');
  });
  it('puts the first house at the top', () => {
    const [x, y] = ringPos(0, 12);
    expect(Math.round(x)).toBe(50);
    expect(Math.round(y)).toBe(10);
  });
});
