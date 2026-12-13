import { describe, expect, it } from 'vitest';
import { addAware, parseAware, partCounts, removeAware, togglePick } from '../../src/members/nineStore';

const ids = ['ka', 'ba', 'sahu'];

describe('nine parts awareness log', () => {
  it('keeps valid entries only, newest first, known parts only', () => {
    const out = parseAware(
      [
        { at: '2026-01-01T00:00:00.000Z', parts: ['ka'], text: 'Warm.' },
        { at: '2026-02-01T00:00:00.000Z', parts: ['ba', 'nope', 'sahu', 'ka'], text: 'Light.' },
        { at: 'bad', parts: ['ka'], text: 'x' },
        { at: '2026-03-01T00:00:00.000Z', parts: ['nope'], text: 'x' },
        { at: '2026-03-02T00:00:00.000Z', parts: ['ka'], text: '  ' },
        7,
      ],
      ids,
    );
    expect(out.map((e) => e.text)).toEqual(['Light.', 'Warm.']);
    expect(out[0]!.parts).toEqual(['ba', 'sahu']);
    expect(parseAware('x', ids)).toEqual([]);
  });

  it('adds, removes, counts and limits picks to two', () => {
    const now = new Date('2026-05-05T10:00:00Z');
    let log = addAware([], ['ka', 'ba'], ' Felt both. ', now);
    expect(log[0]).toEqual({ at: now.toISOString(), parts: ['ka', 'ba'], text: 'Felt both.' });
    expect(addAware(log, [], 'x', now)).toBe(log);
    log = addAware(log, ['ka'], 'Again.', new Date('2026-05-06T10:00:00Z'));
    expect(partCounts(log)).toEqual({ ka: 2, ba: 1 });
    expect(removeAware(log, now.toISOString()).length).toBe(1);
    expect(togglePick(['ka', 'ba'], 'sahu')).toEqual(['ba', 'sahu']);
    expect(togglePick(['ka', 'ba'], 'ka')).toEqual(['ba']);
  });
});
