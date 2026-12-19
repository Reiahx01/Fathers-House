import { describe, expect, it } from 'vitest';
import { firstVideoKey, videoKey } from '../../src/pages/firstVideo';
import type { Quote, Stage } from '../../src/content/types';

const q = (id: string, s: number): Quote => ({ text: 'x', video_title: 'v', youtube_id: id, start: '0:01', start_s: s, confirmed: true });

function stage(partial: Partial<Stage>): Stage {
  return {
    n: 3, slug: 'x', name: 'X', color: 'green',
    intro: { his_words: q('HERO0000000', 1), guide: ['g'] },
    cards: [{ title: 'c', summary: 's', quote: q('CARD0000000', 5) }],
    practices: [], ready_when: [], journal_prompts: ['j'], safety: 's',
    page: { kicker: 'k', layout: ['care', 'cards'], sections: { cards: { heading: 'h' } } },
    ...partial,
  } as Stage;
}

describe('first video on a page', () => {
  const all = () => true;
  it('skips the hero quote (no video button) and opens the first card', () => {
    expect(firstVideoKey(stage({}), all)).toBe('CARD0000000@5');
  });
  it('prefers the heart line when there is one', () => {
    const s = stage({ intro: { his_words: q('HERO0000000', 1), guide: ['g'], heart_line: q('HEART000000', 9) } });
    expect(firstVideoKey(s, all)).toBe(videoKey(q('HEART000000', 9)));
  });
  it('skips videos that are not public, and returns null when none are', () => {
    const s = stage({ intro: { his_words: q('HERO0000000', 1), guide: ['g'], heart_line: q('PRIVATE0000', 9) } });
    expect(firstVideoKey(s, (id) => id !== 'PRIVATE0000')).toBe('CARD0000000@5');
    expect(firstVideoKey(s, () => false)).toBeNull();
  });
});
