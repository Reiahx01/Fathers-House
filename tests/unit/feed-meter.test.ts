import { describe, expect, it } from 'vitest';
import { shadowSize } from '../../src/features/demons/feedMeter';

describe('shadowSize', () => {
  it('is 1 with nothing ticked', () => expect(shadowSize(0, 0)).toBe(1));
  it('grows when fed and shrinks when starved', () => {
    expect(shadowSize(2, 0)).toBeGreaterThan(1);
    expect(shadowSize(0, 2)).toBeLessThan(1);
  });
  it('stays within bounds', () => {
    expect(shadowSize(50, 0)).toBe(2.2);
    expect(shadowSize(0, 50)).toBe(0.15);
  });
});
