import { describe, expect, it } from 'vitest';
import { logRank, missingPieces, parseRankLog, scoreOf } from '../../src/features/warfare/warfareStore';

describe('warfare page storage', () => {
  it('keeps a clean rank history, newest first, without repeats', () => {
    let log = logRank([], 'soldier', new Date('2026-12-01T00:00:00Z'));
    log = logRank(log, 'soldier', new Date('2026-12-02T00:00:00Z'));
    log = logRank(log, 'general', new Date('2026-12-03T00:00:00Z'));
    expect(log.map((e) => e.tier)).toEqual(['general', 'soldier']);
    expect(parseRankLog([...log, { at: 'x', tier: 'soldier' }, { at: '2026-12-04T00:00:00Z', tier: 'nope' }, 7], ['soldier', 'general'])).toEqual(log);
    expect(parseRankLog(null, ['soldier'])).toEqual([]);
  });
  it('scores the flip cards and lists missing armor', () => {
    expect(scoreOf({ a: 'x', b: 'y', z: 'q' }, { a: 'x', b: 'n' })).toEqual({ done: 2, right: 1 });
    expect(missingPieces(['helmet', 'belt', 'shoes'], { belt: true })).toEqual(['helmet', 'shoes']);
  });
});
