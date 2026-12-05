import { describe, expect, it } from 'vitest';
import { collectYoutubeIds, createAllowlist, findUnlisted } from '../../src/core/sources';
import { embedUrl, isSafeUrl, safeHref } from '../../src/core/url';

describe('public-source allowlist', () => {
  const allow = createAllowlist([{ youtube_id: 'AAAAAAAAAAA' }]);
  it('finds ids anywhere', () => {
    expect([...collectYoutubeIds({ a: [{ youtube_id: 'AAAAAAAAAAA' }, { b: { youtube_id: 'BBBBBBBBBBB' } }] })]).toEqual(['AAAAAAAAAAA', 'BBBBBBBBBBB']);
  });
  it('flags unlisted videos', () => {
    expect(findUnlisted({ youtube_id: 'BBBBBBBBBBB' }, allow)).toEqual(['BBBBBBBBBBB']);
    expect(allow.has('AAAAAAAAAAA')).toBe(true);
    expect(allow.has('bad id')).toBe(false);
  });
});

describe('url safety', () => {
  it('allows https and relative links only', () => {
    expect(isSafeUrl('https://www.caveofmystery.org')).toBe(true);
    expect(isSafeUrl('#/stage-2')).toBe(true);
    expect(isSafeUrl('./x')).toBe(true);
    const scriptUrl = ['javascript', 'alert(1)'].join(':');
    expect(isSafeUrl(scriptUrl)).toBe(false);
    expect(isSafeUrl('http://example.com')).toBe(false);
    expect(isSafeUrl('//evil.example')).toBe(false);
    expect(safeHref('data:text/html,hi')).toBeUndefined();
  });
  it('builds privacy-enhanced embeds and rejects bad ids', () => {
    expect(embedUrl('AAAAAAAAAAA', 61.7)).toBe('https://www.youtube-nocookie.com/embed/AAAAAAAAAAA?start=61&rel=0');
    expect(() => embedUrl('../../x', 0)).toThrow();
  });
});
