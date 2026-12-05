import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseClock, formatClock, template, localDateKey } from '../src/core/format.js';

test('parseClock reads m:ss and h:mm:ss', () => {
  assert.equal(parseClock('2:00'), 120);
  assert.equal(parseClock('15:00'), 900);
  assert.equal(parseClock('1:24:01'), 5041);
});

test('parseClock rejects bad input', () => {
  assert.throws(() => parseClock('abc'));
  assert.throws(() => parseClock('5'));
});

test('formatClock pads and rounds up', () => {
  assert.equal(formatClock(125), '02:05');
  assert.equal(formatClock(0.2), '00:01');
  assert.equal(formatClock(-3), '00:00');
});

test('template fills known keys and keeps unknown ones', () => {
  assert.equal(template('Step {i} of {n}', { i: 1, n: 5 }), 'Step 1 of 5');
  assert.equal(template('{x} stays', {}), '{x} stays');
});

test('localDateKey uses the local calendar day', () => {
  assert.equal(localDateKey(new Date(2026, 11, 4, 23, 30)), '2026-12-04');
});
