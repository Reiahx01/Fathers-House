// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { isSealed, unseal, WrongPassword, type Sealed } from '../../src/members/crypto';
import { parseMembersPath } from '../../src/members/route';
import { parseHash } from '../../src/app/router';
import { addEntry, parseLog, removeEntry } from '../../src/members/work/workLog';
import { createTone } from '../../src/hooks/useTone';
import { clipUrl } from '../../src/core/url';
import { pickVoice } from '../../src/members/SpeakButton';
import { clampPage, groupByH3, pageCount, pageOf, splitPages } from '../../src/members/paging';

const b64 = (u: Uint8Array) => Buffer.from(u).toString('base64');

/** Seal sample data the same way the maintainer's build does (gzip → AES-256-GCM, PBKDF2-SHA-256). */
async function seal(data: unknown, password: string, iter = 100000): Promise<Sealed> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const gz = await new Response(new Blob([JSON.stringify(data)]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer();
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey']);
  const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: iter }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, gz));
  return { v: 1, kdf: 'PBKDF2-SHA-256', iter, salt: b64(salt), iv: b64(iv), data: b64(ct) };
}

describe('members unlock', () => {
  it('opens with the right password and refuses a wrong one', async () => {
    const sealed = await seal({ hello: 'world' }, 'correct horse');
    expect(isSealed(sealed)).toBe(true);
    expect(await unseal(sealed, 'correct horse')).toEqual({ hello: 'world' });
    expect(await unseal(sealed, '  correct horse ')).toEqual({ hello: 'world' });
    await expect(unseal(sealed, 'Correct horse')).rejects.toBeInstanceOf(WrongPassword);
  });

  it('the committed members file is encrypted, well-formed and holds no readable content', () => {
    const raw = readFileSync(join(process.cwd(), 'src/members/vault.enc.json'), 'utf8');
    const sealed: unknown = JSON.parse(raw);
    expect(isSealed(sealed)).toBe(true);
    expect((sealed as Sealed).iter).toBeGreaterThanOrEqual(600000);
    expect(Object.keys(sealed as object).sort()).toEqual(['data', 'iter', 'iv', 'kdf', 'salt', 'v']);
    // The ciphertext is long base64, so short words can appear in it by chance.
    // Check the base64 itself instead, and check the readable fields for words.
    const { data, ...meta } = sealed as Sealed;
    expect(data).toMatch(/^[A-Za-z0-9+/]+={0,2}$/);
    const bytes = Buffer.from(data, 'base64');
    expect(bytes[0] === 0x1f && bytes[1] === 0x8b).toBe(false);
    expect(bytes.length).toBeGreaterThan(1000);
    expect(JSON.stringify(meta)).not.toMatch(/Presence|Anointing|Glory|Lion|Nelson/);
  });
});

describe('members routes', () => {
  it('parses hashes and sub-paths', () => {
    expect(parseHash('#/members', [])).toEqual({ kind: 'members', path: '' });
    expect(parseHash('#/members/faces/lion', [])).toEqual({ kind: 'members', path: 'faces/lion' });
    expect(parseMembersPath('')).toEqual({ page: 'home' });
    expect(parseMembersPath('pag')).toEqual({ page: 'pag' });
    expect(parseMembersPath('presence')).toEqual({ page: 'topic', id: 'presence' });
    expect(parseMembersPath('anointing')).toEqual({ page: 'anointing' });
    expect(parseMembersPath('temple')).toEqual({ page: 'temple' });
    expect(parseMembersPath('faces')).toEqual({ page: 'faces' });
    expect(parseMembersPath('faces/eagle')).toEqual({ page: 'face', id: 'eagle' });
    expect(parseMembersPath('notes/glory')).toEqual({ page: 'note', id: 'glory', n: 1 });
    expect(parseMembersPath('notes/glory/3')).toEqual({ page: 'note', id: 'glory', n: 3 });
    expect(parseMembersPath('energies')).toEqual({ page: 'wing', id: 'energies', n: 1 });
    expect(parseMembersPath('energies/4')).toEqual({ page: 'wing', id: 'energies', n: 4 });
    expect(parseMembersPath('energies/0')).toEqual({ page: 'missing' });
    expect(parseMembersPath('faces/../x')).toEqual({ page: 'missing' });
    expect(parseMembersPath('a/b/c')).toEqual({ page: 'missing' });
  });
});

describe('saved sessions', () => {
  const base = { ctx: 'presence', label: 'Place peace', intent: 'I put peace in my presence.', came: 'Quiet', kinds: ['A feeling'], release: 'Watch the office' };
  it('adds newest first, removes by id, and survives junk in storage', () => {
    let log = addEntry([], base, new Date('2026-12-05T10:00:00Z'), 'a');
    log = addEntry(log, { ...base, label: 'Second' }, new Date('2026-12-05T11:00:00Z'), 'b');
    expect(log.map((e) => e.id)).toEqual(['b', 'a']);
    expect(removeEntry(log, 'b').map((e) => e.id)).toEqual(['a']);
    expect(parseLog(JSON.parse(JSON.stringify(log)))).toEqual(log);
    expect(parseLog('nope')).toEqual([]);
    expect(parseLog([{ id: 'x' }, null, { ...log[0], at: 'not a date' }])).toEqual([]);
  });
});

describe('end-of-timer tone', () => {
  it('plays only after it has been unlocked by a tap', () => {
    let started = 0;
    class FakeCtx {
      state = 'running';
      currentTime = 0;
      destination = {};
      createOscillator() {
        return { type: '', frequency: { value: 0 }, connect: (n: unknown) => n, start: () => { started++; }, stop: () => undefined };
      }
      createGain() {
        const g = { gain: { setValueAtTime: () => undefined, linearRampToValueAtTime: () => undefined, exponentialRampToValueAtTime: () => undefined }, connect: (n: unknown) => n };
        return g;
      }
      resume() { return Promise.resolve(); }
    }
    const g = globalThis as unknown as { AudioContext?: unknown };
    const prev = g.AudioContext;
    g.AudioContext = FakeCtx;
    try {
      const tone = createTone();
      tone.play();
      expect(started).toBe(0);
      tone.unlock();
      tone.play();
      expect(started).toBe(1);
    } finally {
      g.AudioContext = prev;
    }
  });
});

describe('paging', () => {
  it('splits a note into an overview plus one page per section, folding in the key insight', () => {
    const pages = splitPages([
      { t: 'p', c: ['What this is.'] },
      { t: 'h2', id: 'key', c: ['🔑 Key Insight'] },
      { t: 'p', c: ['The key.'] },
      { t: 'hr' },
      { t: 'h2', id: 'one', c: ['1. First'] },
      { t: 'h3', id: 'deep', c: ['Deeper'] },
      { t: 'h2', id: 'two', c: ['2. Second'] },
    ]);
    expect(pages.map((p) => p.title)).toEqual(['Overview', 'First', 'Second']);
    expect(pages[0]!.ids).toContain('key');
    expect(pages[1]!.ids).toEqual(['one', 'deep']);
  });
  it('pages lists and clamps page numbers', () => {
    expect(pageCount(0, 10)).toBe(1);
    expect(pageCount(21, 10)).toBe(3);
    expect(pageOf([1, 2, 3, 4, 5], 2, 2)).toEqual([3, 4]);
    expect(clampPage(9, 3)).toBe(3);
    expect(clampPage(undefined, 3)).toBe(1);
  });
  it('groups sub-headings', () => {
    const g = groupByH3([{ t: 'p', c: ['intro'] }, { t: 'h3', c: ['Ra'] }, { t: 'p', c: ['Sun'] }, { t: 'h3', c: ['Ptah'] }]);
    expect(g.intro.length).toBe(1);
    expect(g.groups.map((x) => x.title)).toEqual(['Ra', 'Ptah']);
  });
});

describe('pronunciation clips', () => {
  it('builds a privacy-enhanced clip URL that starts, stops and autoplays', () => {
    const u = new URL(clipUrl('hSkri1NjMeA', 138.9, 142));
    expect(u.origin).toBe('https://www.youtube-nocookie.com');
    expect(u.searchParams.get('start')).toBe('138');
    expect(u.searchParams.get('end')).toBe('142');
    expect(u.searchParams.get('autoplay')).toBe('1');
    expect(() => clipUrl('bad id', 0, 1)).toThrow();
  });
});

describe('pronunciation voice', () => {
  it('prefers a soft female English voice, natural first', () => {
    const v = (name: string, lang = 'en-US') => ({ name, lang });
    expect(pickVoice([v('Microsoft David - English (United States)'), v('Microsoft Zira - English (United States)')])?.name).toMatch(/Zira/);
    expect(pickVoice([v('Microsoft Zira'), v('Microsoft Aria Online (Natural) - English (United States)')])?.name).toMatch(/Zira/);
    expect(pickVoice([v('Google US English'), v('Microsoft Zira - English (United States)')])?.name).toMatch(/Zira/);
    expect(pickVoice([v('Microsoft David'), v('Microsoft Aria Online (Natural) - English (United States)')])?.name).toMatch(/Aria/);
    expect(pickVoice([v('Microsoft David'), v('Google US English')])?.name).toBe('Google US English');
    expect(pickVoice([v('Microsoft David'), v('Thomas', 'fr-FR')])?.name).toBe('Microsoft David');
    expect(pickVoice([])).toBeUndefined();
  });
});
