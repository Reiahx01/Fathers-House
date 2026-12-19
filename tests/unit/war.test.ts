import { describe, expect, it } from 'vitest';
import { addWarLog, blockedPowers, MAX_WAR_LOG, parseWarLog, removeWarLog } from '../../src/members/warStore';

const e = (id: string, at: string, notes: string[] = ['x']) => ({ id, at, kind: 'self', notes });

describe('war log', () => {
  it('drops junk and sorts newest first', () => {
    const log = parseWarLog([e('a', '2026-01-01T00:00:00Z'), { id: 1 }, 'x', e('b', '2026-02-01T00:00:00Z'), { ...e('c', 'not a date') }]);
    expect(log.map((x) => x.id)).toEqual(['b', 'a']);
    expect(parseWarLog(null)).toEqual([]);
  });
  it('adds only entries with something written, and caps the length', () => {
    expect(addWarLog([], e('a', '2026-01-01T00:00:00Z', ['  ', '']))).toEqual([]);
    let log: ReturnType<typeof parseWarLog> = [];
    for (let i = 0; i < MAX_WAR_LOG + 5; i++) log = addWarLog(log, e(String(i), '2026-01-01T00:00:00Z', [' note ']));
    expect(log).toHaveLength(MAX_WAR_LOG);
    expect(log[0]?.notes[0]).toBe('note');
  });
  it('removes by id', () => {
    expect(removeWarLog([e('a', '2026-01-01T00:00:00Z'), e('b', '2026-01-01T00:00:00Z')], 'a').map((x) => x.id)).toEqual(['b']);
  });
});

describe('blockedPowers', () => {
  it('lists the powers whose fear is ticked', () => {
    expect(blockedPowers([{ id: 'dunamis' }, { id: 'exousia' }], { exousia: true, other: true })).toEqual(['exousia']);
  });
});
