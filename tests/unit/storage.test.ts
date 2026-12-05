import { describe, expect, it } from 'vitest';
import { createStore, memoryBackend, probeLocalStorage, STORAGE_PREFIX, type Backend } from '../../src/core/storage';

describe('storage', () => {
  it('namespaces keys and round-trips JSON', () => {
    const b = memoryBackend();
    const s = createStore(b);
    expect(s.set('a', { x: 1 })).toBe(true);
    expect(b.getItem(`${STORAGE_PREFIX}a`)).toBe('{"x":1}');
    expect(s.get('a')).toEqual({ x: 1 });
    s.remove('a');
    expect(s.get('a')).toBeUndefined();
  });
  it('returns undefined for junk instead of throwing', () => {
    const b = memoryBackend();
    b.setItem(`${STORAGE_PREFIX}bad`, '{not json');
    expect(createStore(b).get('bad')).toBeUndefined();
  });
  it('reports failed writes', () => {
    const full: Backend = { getItem: () => null, setItem: () => { throw new Error('quota'); }, removeItem: () => undefined };
    expect(createStore(full).set('k', 1)).toBe(false);
  });
  it('falls back to memory when storage is blocked', () => {
    const blocked = { get localStorage(): Backend { throw new Error('blocked'); } };
    expect(probeLocalStorage(blocked)).toBeNull();
    expect(createStore(null).persistent).toBe(false);
  });
});
