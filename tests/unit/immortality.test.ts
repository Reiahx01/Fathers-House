import { describe, expect, it } from 'vitest';
import { addFear, lovedCount, parseCourt, parseFears, removeFear, setLove } from '../../src/features/immortality/immortalityStore';

describe('immortality page storage', () => {
  it('adds fears once, trims them and skips blanks', () => {
    let l = addFear([], '  getting old ', 'a');
    l = addFear(l, 'Getting old', 'b');
    l = addFear(l, '   ', 'c');
    expect(l).toEqual([{ id: 'a', text: 'getting old', love: false }]);
  });
  it('hands a fear to love and back, and removes it', () => {
    let l = addFear(addFear([], 'one', 'a'), 'two', 'b');
    l = setLove(l, 'a', true);
    expect(lovedCount(l)).toBe(1);
    l = removeFear(l, 'a');
    expect(l.map((f) => f.id)).toEqual(['b']);
  });
  it('cleans what was stored', () => {
    expect(parseFears([{ id: 'a', text: 'x', love: true }, { id: 'a', text: 'dup' }, { id: 'b', text: ' ' }, 4, null])).toEqual([{ id: 'a', text: 'x', love: true }]);
    expect(parseFears('nope')).toEqual([]);
  });
  it('only accepts a known court', () => {
    expect(parseCourt('inner', ['outer', 'inner'])).toBe('inner');
    expect(parseCourt('roof', ['outer', 'inner'])).toBe('');
    expect(parseCourt(3, ['outer'])).toBe('');
  });
});
