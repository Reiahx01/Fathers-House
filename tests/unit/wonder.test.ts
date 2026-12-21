import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { nextQuote, parseSeen, starField } from '../../src/features/wonder/wonderStore';
import { loadShared } from '../../src/content/load';

describe('wonder welcome', () => {
  it('only a stored true counts as seen', () => {
    expect(parseSeen(true)).toBe(true);
    expect(parseSeen('true')).toBe(false);
    expect(parseSeen(undefined)).toBe(false);
  });
  it('cycles through the quotes', () => {
    expect(nextQuote(0, 3)).toBe(1);
    expect(nextQuote(2, 3)).toBe(0);
    expect(nextQuote(5, 0)).toBe(0);
  });
  it('draws the same stars every time, inside the sky', () => {
    const a = starField(50);
    expect(a).toEqual(starField(50));
    expect(a).toHaveLength(50);
    for (const s of a) {
      expect(s.x).toBeGreaterThanOrEqual(0);
      expect(s.x).toBeLessThan(1);
      expect(s.y).toBeGreaterThanOrEqual(0);
      expect(s.y).toBeLessThan(1);
    }
  });
  it('quotes only public videos, with their listed titles', () => {
    const shared = loadShared();
    const wonder = shared.site.ui.wonder;
    expect(wonder).toBeTruthy();
    const titles = new Map(shared.sources.map((s) => [s.youtube_id, s.title]));
    for (const { quote } of wonder?.quotes ?? []) expect(titles.get(quote.youtube_id), quote.text).toBe(quote.video_title);
    const raw = JSON.parse(readFileSync(join(process.cwd(), 'content/site.json'), 'utf8')) as { version: string };
    expect(raw.version).toBeTruthy();
  });
});
