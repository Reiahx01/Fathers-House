// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { isSealed, unseal, WrongPassword, type Sealed } from '../../src/members/crypto';
import { parseMembersPath } from '../../src/members/route';
import { parseHash } from '../../src/app/router';
import { addEntry, parseLog, removeEntry } from '../../src/members/work/workLog';
import { createTone } from '../../src/hooks/useTone';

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
    expect(raw).not.toMatch(/Presence|Anointing|Glory|Lion|Nelson/);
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
    expect(parseMembersPath('notes/glory')).toEqual({ page: 'note', id: 'glory' });
    expect(parseMembersPath('faces/../x')).toEqual({ page: 'missing' });
    expect(parseMembersPath('nope')).toEqual({ page: 'missing' });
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
