import { describe, expect, it } from 'vitest';
import { addLine, addThanks, cameCount, markCame, parseThanks, removeThanks } from '../../src/features/economy/thanksLog';

let n = 0;
const id = () => `id${n++}`;

describe('Economy of El thank-you log', () => {
  it('adds today\'s lines once each, newest first', () => {
    const now = new Date('2026-12-19T12:00:00Z');
    let log = addThanks([], ['Time for my book', ' time for my book ', '', 'A car that runs'], now, id);
    expect(log.map((e) => e.text)).toEqual(['Time for my book', 'A car that runs']);
    log = addThanks(log, ['Health'], new Date('2026-12-20T12:00:00Z'), id);
    expect(parseThanks(log)[0]?.text).toBe('Health');
  });
  it('marks, unmarks and removes entries', () => {
    const log = addThanks([], ['One', 'Two'], new Date('2026-12-19T12:00:00Z'), id);
    const first = log[0]!.id;
    const marked = markCame(log, first, new Date('2026-12-21T12:00:00Z'));
    expect(cameCount(marked)).toBe(1);
    expect(cameCount(markCame(marked, first, null))).toBe(0);
    expect(removeThanks(marked, first)).toHaveLength(1);
  });
  it('cleans stored junk', () => {
    expect(parseThanks('junk')).toEqual([]);
    expect(parseThanks([{ id: 'a', text: 'ok', at: '2026-12-19T00:00:00Z', came: 'nope' }, { id: 'b', text: '', at: 'x' }, 5])).toEqual([
      { id: 'a', text: 'ok', at: '2026-12-19T00:00:00Z' },
    ]);
  });
  it('builds the walk list without blanks or repeats', () => {
    expect(addLine(addLine(['A'], 'a'), '  ')).toEqual(['A']);
    expect(addLine(['A'], 'B')).toEqual(['A', 'B']);
  });
});
