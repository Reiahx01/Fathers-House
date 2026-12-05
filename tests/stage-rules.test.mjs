import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkStageRules } from '../scripts/lib/check-content.mjs';

const base = { n: 1, page: { layout: ['practices'], sections: { practices: {} } } };

test('accepts a consistent stage', () => {
  assert.deepEqual(checkStageRules('stage-1', base), []);
});

test('catches a file name that does not match the stage number', () => {
  assert.ok(checkStageRules('stage-2', base).some((p) => p.includes('"n" is 1')));
});

test('catches layout sections whose content is missing', () => {
  const stage = { n: 1, page: { layout: ['care', 'sense', 'cards'], sections: {} } };
  const problems = checkStageRules('stage-1', stage);
  assert.ok(problems.some((p) => p.includes('"care"')));
  assert.ok(problems.some((p) => p.includes('"sense"')));
  assert.ok(problems.some((p) => p.includes('page.sections.cards')));
});

test('catches a duplicated section', () => {
  const stage = { n: 1, page: { layout: ['cards', 'cards'], sections: { cards: {} } } };
  assert.ok(checkStageRules('stage-1', stage).some((p) => p.includes('twice')));
});

test('catches a fruit section without page.fruit', () => {
  const stage = { n: 1, page: { layout: ['fruit'], sections: { fruit: {} } } };
  assert.ok(checkStageRules('stage-1', stage).some((p) => p.includes('"fruit"')));
});
