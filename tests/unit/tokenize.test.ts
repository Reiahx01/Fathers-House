import { describe, expect, it } from 'vitest';
import { tokenize } from '../../src/features/glossary/tokenize';

const entries = [
  { term: 'Presence', plain: '', match: ['presence'] },
  { term: 'Holy Spirit', plain: '', match: ['Holy Spirit'] },
  { term: 'Spirit', plain: '', match: ['Spirit'] },
];

describe('glossary tokenize', () => {
  it('links whole words once and never overlaps', () => {
    const segs = tokenize('Sit in the presence. Holy Spirit is there; the presence stays.', entries);
    expect(segs.filter((s) => s.term).map((s) => s.text)).toEqual(['presence', 'Holy Spirit']);
    expect(segs.map((s) => s.text).join('')).toBe('Sit in the presence. Holy Spirit is there; the presence stays.');
  });
  it('ignores partial words', () => {
    expect(tokenize('omnipresence', entries).some((s) => s.term)).toBe(false);
  });
});
