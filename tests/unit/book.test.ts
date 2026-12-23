import { describe, expect, it } from 'vitest';
import { BOOK_HREF, isBookHref } from '../../src/app/router';
import { turnDirection } from '../../src/features/drawn/drawnStore';

describe('Putting it all together: links that open the book', () => {
  it('matches the book link and nothing else', () => {
    expect(BOOK_HREF).toBe('#/drawn');
    expect(isBookHref('#/drawn')).toBe(true);
    expect(isBookHref('#/drawn/')).toBe(true);
    expect(isBookHref('#/drawnx')).toBe(false);
    expect(isBookHref('#/starter')).toBe(false);
    expect(isBookHref('https://example.org/#/drawn')).toBe(false);
    expect(isBookHref(null)).toBe(false);
    expect(isBookHref(undefined)).toBe(false);
  });
});

describe('Putting it all together: page-turn direction', () => {
  it('slides forward on Next and back on Back', () => {
    expect(turnDirection(3, 4, 22)).toBe('next');
    expect(turnDirection(4, 3, 22)).toBe('back');
  });
  it('treats "Back to page 1" from the last page as a forward turn', () => {
    expect(turnDirection(21, 0, 22)).toBe('next');
    expect(turnDirection(1, 0, 22)).toBe('back');
  });
});
