import { describe, expect, it } from 'vitest';
import {
  FILL_STEPS, JOURNAL_MAX, LISTEN_MS, LOAD_STEPS, RIBBONS, TALK_MS, TBOOK_HREF, TBOOK_JOURNAL_KEY, TBOOK_KINDS, TBOOK_PAGE_KEY, TBOOK_PATH, TBOOK_VISITED_KEY,
  isTBookHref, isTBookKind, parseJournal, roundPhase,
} from '../../src/members/tbookStore';
import { parseMembersPath } from '../../src/members/route';
import { TBOOK_PAGES } from '../../src/members/tbook/kinds';

describe('tongues storybook helpers', () => {
  it('knows its fourteen page kinds, each with a component', () => {
    expect(TBOOK_KINDS).toHaveLength(14);
    expect(new Set(TBOOK_KINDS).size).toBe(14);
    for (const k of TBOOK_KINDS) expect(TBOOK_PAGES[k]).toBeTypeOf('function');
    expect(isTBookKind('listen')).toBe(true);
    expect(isTBookKind('nope')).toBe(false);
    expect(isTBookKind(1)).toBe(false);
  });
  it('keeps its own storage keys', () => {
    expect(TBOOK_PAGE_KEY).toBe('tbook:page');
    expect(TBOOK_VISITED_KEY).toBe('tbook:visited');
    expect(TBOOK_JOURNAL_KEY).toBe('tbook:journal');
  });
  it('matches the book link and nothing else', () => {
    expect(TBOOK_PATH).toBe('tongues/book');
    expect(TBOOK_HREF).toBe('#/members/tongues/book');
    expect(isTBookHref('#/members/tongues/book')).toBe(true);
    expect(isTBookHref('#/members/tongues/book/')).toBe(true);
    expect(isTBookHref('#/members/tongues')).toBe(false);
    expect(isTBookHref('#/members/tongues/bookx')).toBe(false);
    expect(isTBookHref(null)).toBe(false);
    expect(isTBookHref(undefined)).toBe(false);
  });
  it('routes the deep link to the Tongues page with the book open', () => {
    expect(parseMembersPath('tongues/book')).toEqual({ page: 'tongues', book: true });
    expect(parseMembersPath('tongues')).toEqual({ page: 'tongues' });
    expect(parseMembersPath('tongues/2')).toEqual({ page: 'wing', id: 'tongues', n: 2 });
  });
  it('keeps the journal to plain text of at most 1000 characters', () => {
    expect(JOURNAL_MAX).toBe(1000);
    expect(parseJournal('A picture of a door.\nPeace.')).toBe('A picture of a door.\nPeace.');
    expect(parseJournal('a\u0000b\u001bc')).toBe('abc');
    expect(parseJournal('y'.repeat(1500))).toHaveLength(1000);
    expect(parseJournal(7)).toBe('');
    expect(parseJournal(undefined)).toBe('');
  });
  it('splits the round into a minute of talking and a minute of listening', () => {
    expect(TALK_MS).toBe(60000);
    expect(LISTEN_MS).toBe(60000);
    expect(roundPhase(0)).toEqual({ phase: 'talk', left: 60 });
    expect(roundPhase(59001)).toEqual({ phase: 'talk', left: 1 });
    expect(roundPhase(60000)).toEqual({ phase: 'listen', left: 60 });
    expect(roundPhase(119500)).toEqual({ phase: 'listen', left: 1 });
    expect(roundPhase(120000)).toEqual({ phase: 'done', left: 0 });
    expect(roundPhase(Number.NaN)).toEqual({ phase: 'talk', left: 60 });
    expect(roundPhase(-5)).toEqual({ phase: 'talk', left: 60 });
  });
  it('has small, fixed step counts for its drawings', () => {
    expect(FILL_STEPS).toBe(3);
    expect(RIBBONS).toBe(3);
    expect(LOAD_STEPS).toBe(4);
  });
});
