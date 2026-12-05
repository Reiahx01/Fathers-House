import { describe, expect, it } from 'vitest';
import { formatClock, formatStart, localDateKey, parseClock, template } from '../../src/core/format';

describe('format', () => {
  it('parses clocks', () => {
    expect(parseClock('2:00')).toBe(120);
    expect(parseClock('1:02:05')).toBe(3725);
    expect(() => parseClock('abc')).toThrow();
  });
  it('formats countdowns, rounding up', () => {
    expect(formatClock(125)).toBe('02:05');
    expect(formatClock(0.2)).toBe('00:01');
    expect(formatClock(-3)).toBe('00:00');
  });
  it('formats video start times', () => {
    expect(formatStart(384)).toBe('6:24');
    expect(formatStart(5041)).toBe('1:24:01');
    expect(formatStart(0)).toBe('0:00');
  });
  it('fills templates and leaves unknown keys', () => {
    expect(template('Step {i} of {n}', { i: 1, n: 5 })).toBe('Step 1 of 5');
    expect(template('{x} stays', {})).toBe('{x} stays');
  });
  it('uses the local date', () => {
    expect(localDateKey(new Date(2026, 0, 2, 23, 30))).toBe('2026-01-02');
  });
});
