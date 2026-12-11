import { describe, expect, it } from 'vitest';
import { addBeing, addLog, parseBeings, readiness, removeBeing, setStatus, type Being } from '../../src/members/beingsStore';

const b: Being = { id: 'a', name: 'Zach', job: 'Guardian', realms: ['spirit'], form: '', ball: false, personality: '', abilities: '', created: '2026-12-10T00:00:00Z', status: 'made', log: [] };

describe('being workshop storage', () => {
  it('cleans what was stored', () => {
    const out = parseBeings([{ ...b, realms: ['spirit', 'moon'], status: 'nope' }, { ...b }, { ...b, id: 'c', name: ' ' }, 4], ['spirit', 'astral'], ['made', 'blessed']);
    expect(out).toHaveLength(1);
    expect(out[0]).toMatchObject({ realms: ['spirit'], status: 'made' });
  });
  it('says what is still missing', () => {
    expect(readiness({ name: '', job: 'x', realms: [] }, { ceiling: true, budget: false, calm: false }, true)).toEqual(['name', 'realm', 'budget', 'calm']);
    expect(readiness({ name: 'a', job: 'x', realms: ['spirit'] }, { ceiling: true, budget: true, calm: false }, false)).toEqual([]);
  });
  it('adds, logs, updates and removes', () => {
    let l = addBeing([], b);
    l = addLog(l, 'a', ' slept well ', new Date('2026-12-11T00:00:00Z'));
    l = addLog(l, 'a', '   ', new Date());
    l = setStatus(l, 'a', 'blessed');
    expect(l[0]).toMatchObject({ status: 'blessed', log: [{ text: 'slept well' }] });
    expect(removeBeing(l, 'a')).toEqual([]);
  });
});
