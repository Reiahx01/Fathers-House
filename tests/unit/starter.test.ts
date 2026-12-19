import { describe, expect, it } from 'vitest';
import { addFilter, addTriune, lastDays, parseFilters, parseTriune, parseVisited, removeFilter, removeTriune, threadCount, MAX_FILTERS } from '../../src/features/starter/starterStore';

let n = 0;
const id = () => `id${n++}`;
const at = (y: number, m: number, d: number) => new Date(y, m - 1, d, 12, 0, 0);

describe('Starter Pack triune log', () => {
  it('cleans whatever is stored', () => {
    expect(parseTriune(undefined)).toEqual([]);
    expect(parseTriune('x')).toEqual([]);
    const raw = [
      { id: 'a', day: '2026-12-18', parts: ['spirit', 'body', 'nope'] },
      { id: 'b', day: 'bad', parts: [] },
      { id: '', day: '2026-12-18', parts: [] },
      { id: 'c', day: '2026-12-19', parts: [], note: '  hi  ' },
      null,
    ];
    expect(parseTriune(raw)).toEqual([
      { id: 'c', day: '2026-12-19', parts: [], note: 'hi' },
      { id: 'a', day: '2026-12-18', parts: ['body', 'spirit'] },
    ]);
  });

  it('adds a session on the local day, keeping part order and dropping unknown parts', () => {
    const log = addTriune([], ['spirit', 'none', 'soul'], '  faint  ', at(2026, 12, 19), id);
    expect(log[0]).toMatchObject({ day: '2026-12-19', parts: ['soul', 'spirit'], note: 'faint' });
    const nothing = addTriune(log, ['none'], '', at(2026, 12, 19), id);
    expect(nothing[0]?.parts).toEqual([]);
    expect(nothing[0]?.note).toBeUndefined();
    expect(removeTriune(nothing, nothing[0]!.id)).toHaveLength(1);
  });

  it('builds the last fourteen days, oldest first', () => {
    const log = parseTriune([
      { id: 'a', day: '2026-12-19', parts: ['body'] },
      { id: 'b', day: '2026-12-19', parts: ['spirit'] },
      { id: 'c', day: '2026-12-06', parts: [] },
      { id: 'd', day: '2026-12-05', parts: ['soul'] },
    ]);
    const days = lastDays(log, at(2026, 12, 19));
    expect(days).toHaveLength(14);
    expect(days[0]?.day).toBe('2026-12-06');
    expect(days[0]).toMatchObject({ logged: true, parts: { body: false, soul: false, spirit: false } });
    expect(days[13]).toMatchObject({ day: '2026-12-19', logged: true, parts: { body: true, soul: false, spirit: true } });
    expect(days.some((d) => d.day === '2026-12-05')).toBe(false);
  });

  it('crosses month ends', () => {
    expect(lastDays([], at(2027, 1, 2), 3).map((d) => d.day)).toEqual(['2026-12-31', '2027-01-01', '2027-01-02']);
  });
});

describe('Starter Pack filters', () => {
  it('keeps a short list of unique lines', () => {
    expect(parseFilters(['a', ' A ', '', 3, 'b'])).toEqual(['a', 'b']);
    let list: string[] = [];
    for (let k = 0; k < 20; k++) list = addFilter(list, `f${k}`);
    expect(list).toHaveLength(MAX_FILTERS);
    expect(addFilter(['x'], 'X')).toEqual(['x']);
    expect(removeFilter(['x', 'y'], 'x')).toEqual(['y']);
  });
  it('draws more threads for more filters', () => {
    expect(threadCount(0, 0)).toBe(0);
    expect(threadCount(100, 2)).toBe(26);
    expect(threadCount(500, 0)).toBe(24);
  });
  it('only a stored true counts as visited', () => {
    expect(parseVisited(true)).toBe(true);
    expect(parseVisited('true')).toBe(false);
  });
});
