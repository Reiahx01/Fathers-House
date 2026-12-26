// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { authOriginFrom, isPublishableKey } from '../../src/account/origin';
import { readConfig } from '../../src/account/config';
import { cleanDisplayName, isAvatarDataUrl, isGifHeader, isSingleEmoji, parseProfile, DEFAULT_PROFILE } from '../../src/account/rules';
import { CSP, cspDirectives, cspFor, CSP_DIRECTIVES } from '../../csp';

const URL_OK = 'https://abcdefghijklmnop.supabase.co';
const KEY_OK = 'sb_publishable_abcdefghijklmnopqrstuvwxyz';

describe('account settings', () => {
  it('accepts only a Supabase project origin', () => {
    expect(authOriginFrom(`${URL_OK}/`)).toBe(URL_OK);
    expect(authOriginFrom('http://abcdefghijklmnop.supabase.co')).toBeNull();
    expect(authOriginFrom('https://evil.example.com')).toBeNull();
    expect(authOriginFrom("https://abcdefghijklmnop.supabase.co; script-src 'unsafe-inline'")).toBeNull();
    expect(authOriginFrom(undefined)).toBeNull();
    expect(isPublishableKey(KEY_OK)).toBe(true);
    expect(isPublishableKey('short')).toBe(false);
  });
  it('is off without settings, preview until launched, then on', () => {
    expect(readConfig({}).mode).toBe('off');
    expect(readConfig({ VITE_SUPABASE_URL: URL_OK }).mode).toBe('off');
    expect(readConfig({ VITE_SUPABASE_URL: URL_OK, VITE_SUPABASE_ANON_KEY: KEY_OK }).mode).toBe('preview');
    expect(readConfig({ VITE_SUPABASE_URL: URL_OK, VITE_SUPABASE_ANON_KEY: KEY_OK, VITE_ACCOUNTS_LAUNCHED: '1' }).mode).toBe('on');
  });
});

describe('content security policy with accounts', () => {
  it('is unchanged when accounts are off', () => {
    expect(cspFor()).toBe(CSP);
    expect(cspFor('https://evil.example.com')).toBe(CSP);
  });
  it('adds only the project origin to connect-src', () => {
    const d = cspDirectives(URL_OK);
    expect(d['connect-src']).toBe(`'self' ${URL_OK}`);
    for (const [k, v] of Object.entries(CSP_DIRECTIVES)) if (k !== 'connect-src') expect(d[k]).toBe(v);
    expect(cspFor(URL_OK)).not.toMatch(/unsafe-|\*|http:/);
  });
});

describe('account input rules', () => {
  it('cleans display names', () => {
    expect(cleanDisplayName('  Ahnrei   W ')).toBe('Ahnrei W');
    expect(cleanDisplayName('   ')).toBeNull();
    expect(cleanDisplayName('x'.repeat(41))).toBeUndefined();
    expect(cleanDisplayName('a\u0000b')).toBe('ab');
  });
  it('accepts exactly one emoji', () => {
    expect(isSingleEmoji('🕊️')).toBe(true);
    expect(isSingleEmoji('🔥')).toBe(true);
    expect(isSingleEmoji('🔥🔥')).toBe(false);
    expect(isSingleEmoji('a')).toBe(false);
    expect(isSingleEmoji('<b>')).toBe(false);
  });
  it('checks GIF bytes and image data URLs', () => {
    expect(isGifHeader(new Uint8Array([71, 73, 70, 56, 57, 97]))).toBe(true);
    expect(isGifHeader(new Uint8Array([137, 80, 78, 71, 13, 10]))).toBe(false);
    expect(isAvatarDataUrl('data:image/gif;base64,R0lGODlhAQABAAAAACw=')).toBe(true);
    expect(isAvatarDataUrl('data:image/svg+xml;base64,PHN2Zz4=')).toBe(false);
    expect(isAvatarDataUrl(['javascript', 'alert(1)'].join(':'))).toBe(false);
    expect(isAvatarDataUrl('https://example.com/a.gif')).toBe(false);
  });
  it('falls back to the default picture for odd profile rows', () => {
    expect(parseProfile(null)).toEqual(DEFAULT_PROFILE);
    expect(parseProfile({ display_name: 'A', avatar_kind: 'photo', avatar_value: 'https://x' })).toEqual({ ...DEFAULT_PROFILE, display_name: 'A' });
    expect(parseProfile({ display_name: null, avatar_kind: 'emoji', avatar_value: '🔥' }).avatar_value).toBe('🔥');
  });
});
