import { describe, expect, it } from 'vitest';
import { needsEndConfirm, sessionReducer, type SessionState } from '../../src/features/practices/sessionModel';
import { hrefFor, parseHash } from '../../src/app/router';
import type { Practice } from '../../src/content/types';

const quote = { text: 'q', video_title: 'v', youtube_id: 'AAAAAAAAAAA', start: '0:00', start_s: 0, confirmed: true };
const practice: Practice = {
  id: 'p',
  title: 'P',
  why: 'w',
  sources: [],
  short: { minutes: 1, steps: [{ text: 'a' }, { text: 'b', timer: '0:30' }] },
  deeper: { minutes: 2, steps: [{ text: 'a' }] },
  what_came: 'wc',
  quote,
};

describe('session model', () => {
  it('walks steps, then asks what came', () => {
    let s = sessionReducer(null, { type: 'start', practice, length: 'short' }) as SessionState;
    expect(needsEndConfirm(s)).toBe(false);
    s = sessionReducer(s, { type: 'next' }) as SessionState;
    expect(s.index).toBe(1);
    s = sessionReducer(s, { type: 'timeUp' }) as SessionState;
    expect(s.view).toBe('timeUp');
    s = sessionReducer(s, { type: 'next' }) as SessionState;
    expect(s.view).toBe('whatCame');
    expect(sessionReducer(s, { type: 'back' })).toBe(s);
    expect(sessionReducer(s, { type: 'close' })).toBeNull();
  });
  it('confirms before ending mid-way', () => {
    let s = sessionReducer(null, { type: 'start', practice, length: 'short' }) as SessionState;
    s = sessionReducer(s, { type: 'next' }) as SessionState;
    expect(needsEndConfirm(s)).toBe(true);
    s = sessionReducer(s, { type: 'askEnd' }) as SessionState;
    expect(s.confirmingEnd).toBe(true);
    expect((sessionReducer(s, { type: 'cancelEnd' }) as SessionState).confirmingEnd).toBe(false);
  });
});

describe('router', () => {
  const slugs = ['stage-0', 'stage-1', 'stage-2'];
  it('maps hashes to stages', () => {
    expect(parseHash('', slugs)).toEqual({ kind: 'stage', slug: 'stage-0' });
    expect(parseHash('#/stage-2', slugs)).toEqual({ kind: 'stage', slug: 'stage-2' });
    expect(parseHash('#/stage-9', slugs)).toEqual({ kind: 'not-found' });
    expect(parseHash('#main', slugs)).toBeNull();
    expect(hrefFor('stage-0')).toBe('#/');
    expect(hrefFor('stage-1')).toBe('#/stage-1');
  });
});
