import { describe, expect, it } from 'vitest';
import { addNote, counts, daysSince, grow, parseGarden, plant, speak, uproot } from '../../src/members/manifestStore';

const now = new Date('2026-12-17T12:00:00Z');
const base = { id: 'a', intent: 'A new job', kind: 'calling', sees: 'the desk', feels: 'glad', decree: 'It is done.', capacity: 7 };

describe('manifestation garden', () => {
  it('plants, grows to bloom, and stops there', () => {
    let g = plant([], base, now);
    expect(g[0]?.stage).toBe('seed');
    g = grow(g, 'a', now);
    expect(g[0]?.stage).toBe('sprout');
    g = grow(g, 'a', now);
    expect(g[0]?.stage).toBe('bloom');
    expect(g[0]?.bloomedAt).toBe(now.toISOString());
    expect(grow(g, 'a', now)).toEqual(g);
    expect(counts(g)).toEqual({ seed: 0, sprout: 0, bloom: 1 });
  });

  it('ignores empty intents and notes', () => {
    expect(plant([], { ...base, intent: '  ' }, now)).toEqual([]);
    const g = plant([], base, now);
    expect(addNote(g, 'a', '  ', now)).toEqual(g);
  });

  it('counts speaking, keeps notes, uproots', () => {
    let g = speak(speak(plant([], base, now), 'a'), 'a');
    expect(g[0]?.spoken).toBe(2);
    g = addNote(g, 'a', 'Got a call back', now);
    expect(g[0]?.notes[0]?.text).toBe('Got a call back');
    expect(uproot(g, 'a')).toEqual([]);
  });

  it('reads stored data defensively', () => {
    expect(parseGarden('junk')).toEqual([]);
    const g = parseGarden([{ id: 'x', at: now.toISOString(), intent: 'Peace', stage: 'weird', capacity: 99, spoken: -3, notes: [{ at: 'bad', text: 'x' }] }, { id: 'y' }]);
    expect(g).toHaveLength(1);
    expect(g[0]).toMatchObject({ stage: 'seed', capacity: 10, spoken: 0, notes: [] });
  });

  it('counts days', () => {
    expect(daysSince('2026-12-10T12:00:00Z', now)).toBe(7);
  });
});
