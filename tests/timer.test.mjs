import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createCountdown } from '../src/features/timer.js';

function fakeClock() {
  let t = 0;
  return { now: () => t, advance: (ms) => (t += ms) };
}

test('counts down from timestamps, not ticks', () => {
  const c = fakeClock();
  const cd = createCountdown(60, c.now);
  cd.start();
  c.advance(45_000); // e.g. the phone slept for 45 seconds
  assert.equal(cd.remainingSeconds(), 15);
  c.advance(20_000);
  assert.equal(cd.done(), true);
  assert.equal(cd.remainingSeconds(), 0);
});

test('pause freezes the remaining time', () => {
  const c = fakeClock();
  const cd = createCountdown(10, c.now);
  cd.start();
  c.advance(4000);
  cd.pause();
  c.advance(60_000);
  assert.equal(cd.remainingSeconds(), 6);
  assert.equal(cd.running, false);
  cd.start();
  c.advance(1000);
  assert.equal(cd.remainingSeconds(), 5);
});

test('rejects non-positive durations', () => {
  assert.throws(() => createCountdown(0));
});
