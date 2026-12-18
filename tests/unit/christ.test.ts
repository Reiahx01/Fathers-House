import { describe, expect, it } from 'vitest';
import { SLOTS, countOf, progress, score } from '../../src/members/christStore';

describe('christhood helpers', () => {
  it('has seven slots with the centre in the middle', () => {
    expect(Object.keys(SLOTS)).toHaveLength(7);
    expect(SLOTS.center).toEqual({ x: 50, y: 50 });
    expect(SLOTS.top!.x).toBe(SLOTS.bottom!.x);
  });
  it('counts, clamps and scores', () => {
    expect(countOf({ a: true, b: false, c: true }, ['a', 'b', 'c', 'd'])).toBe(2);
    expect(progress(11, 11)).toBe(1);
    expect(progress(3, 0)).toBe(0);
    expect(score({ '0': '1', '1': '0', '2': '2' }, [1, 2, 2])).toBe(2);
  });
});
