import { describe, expect, it } from 'vitest';
import { createCountdown } from '../../src/features/practices/timer';

describe('countdown', () => {
  it('counts from timestamps, pauses and resumes', () => {
    let t = 0;
    const cd = createCountdown(10, () => t);
    expect(cd.started).toBe(false);
    cd.start();
    t = 4000;
    expect(cd.remainingSeconds()).toBe(6);
    cd.pause();
    t = 9000;
    expect(cd.remainingSeconds()).toBe(6);
    expect(cd.started).toBe(true);
    cd.start();
    t = 15000;
    expect(cd.done()).toBe(true);
    expect(cd.progress()).toBe(1);
  });
  it('rejects bad durations', () => {
    expect(() => createCountdown(0)).toThrow();
  });
});
