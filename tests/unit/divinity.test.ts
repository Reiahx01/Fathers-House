import { describe, expect, it } from 'vitest';
import { addLog, addName, chartText, openedCount, parseAnswers, parseLog, setField } from '../../src/members/divinityStore';

describe('divinity chart storage', () => {
  it('keeps only known fields and drops junk', () => {
    expect(parseAnswers({ god: { me: 'Restoration', bogus: 'x', son: 3 }, bad: 'x', empty: { me: '  ' } })).toEqual({ god: { me: 'Restoration' } });
    expect(parseAnswers(null)).toEqual({});
  });
  it('sets and clears a field', () => {
    let a = setField({}, 'god', 'me', 'Unity');
    expect(openedCount(a, ['god', 'titan'])).toBe(1);
    a = setField(a, 'god', 'me', '');
    expect(a).toEqual({});
  });
  it('adds a candidate name once', () => {
    expect(addName('', 'Durga')).toBe('Durga');
    expect(addName('Durga', 'durga')).toBe('Durga');
    expect(addName('Durga, ', 'Saraswati')).toBe('Durga, Saraswati');
  });
  it('keeps a clean revelation log, newest first', () => {
    let log = addLog([], { force: 'god', from: 'Mother', text: 'one' }, new Date('2026-12-01T00:00:00Z'));
    log = addLog(log, { force: 'god', from: 'Father', text: '   ' }, new Date('2026-12-02T00:00:00Z'));
    log = addLog(log, { force: 'titan', from: 'Son', text: 'two' }, new Date('2026-12-03T00:00:00Z'));
    expect(log.map((e) => e.text)).toEqual(['two', 'one']);
    expect(parseLog([...log, { at: 'nope', force: 'x', from: 'y', text: 'z' }, 5])).toHaveLength(2);
  });
  it('writes the chart as text', () => {
    const labels = { me: 'Me', aspects: 'A', assoc: 'B', mother: 'M', father: 'F', son: 'S', impressions: 'I' };
    const txt = chartText({ god: { me: 'Unity' } }, [{ id: 'god', name: 'Conscious' }], labels, [{ at: '2026-12-01T00:00:00Z', force: 'god', from: 'Mother', text: 'hi' }]);
    expect(txt).toContain('Conscious\n  Me: Unity');
    expect(txt).toContain('2026-12-01 (Mother): hi');
  });
});
