import { describe, expect, it } from 'vitest';
import { addJourney, oneOf, parseJourneys, removeJourney, shortText, wayCounts } from '../../src/members/heavenStore';

describe('heaven journeys storage', () => {
  it('drops junk and keeps valid entries, newest first', () => {
    const raw = [
      { at: '2026-01-01T00:00:00.000Z', way: 'eagle', dest: 'Throne room', text: 'Light.' },
      { at: 'nope', way: 'eagle', dest: '', text: 'x' },
      { at: '2026-02-01T00:00:00.000Z', way: 'ram', dest: '', text: 'Climbed.', level: 4 },
      { at: '2026-03-01T00:00:00.000Z', way: 'ram', dest: '', text: '   ' },
      { at: '2026-03-02T00:00:00.000Z', way: 'ram', dest: '', text: 'Bad level', level: 9 },
      'junk',
    ];
    const out = parseJourneys(raw);
    expect(out.map((j) => j.text)).toEqual(['Bad level', 'Climbed.', 'Light.']);
    expect(out[0]!.level).toBeUndefined();
    expect(out[1]!.level).toBe(4);
    expect(parseJourneys('x')).toEqual([]);
  });

  it('adds, removes and counts', () => {
    const now = new Date('2026-05-05T10:00:00Z');
    let log = addJourney([], { way: 'gates', dest: ' Yeshua ', text: ' A gate of pearl. ' }, now);
    expect(log[0]).toEqual({ way: 'gates', dest: 'Yeshua', text: 'A gate of pearl.', at: now.toISOString() });
    expect(addJourney(log, { way: 'gates', dest: '', text: '  ' }, now)).toBe(log);
    log = addJourney(log, { way: 'ram', dest: '', text: 'Up.', level: 3 }, new Date('2026-05-06T10:00:00Z'));
    expect(wayCounts(log)).toEqual({ gates: 1, ram: 1 });
    expect(removeJourney(log, now.toISOString()).length).toBe(1);
  });

  it('guards saved choices', () => {
    expect(oneOf(['eagle', 'ram'])('ram')).toBe('ram');
    expect(oneOf(['eagle', 'ram'])('fly')).toBe('');
    expect(shortText(5)).toBe('');
    expect(shortText('x'.repeat(300)).length).toBe(200);
  });
});
