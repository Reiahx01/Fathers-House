/**
 * Holds the unlocked healing content in memory for this tab only (never saved to storage).
 * It has its own encrypted file and its own password, separate from the members area.
 */

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { isSealed, unseal, WrongPassword } from '../members/crypto';
import type { UnlockResult } from '../members/MembersContext';
import { template } from '../core/format';
import type { HealingVault } from './types';

let cached: HealingVault | null = null;

interface HealingApi {
  vault: HealingVault | null;
  unlock(password: string): Promise<UnlockResult>;
  lock(): void;
}

const HealingContext = createContext<HealingApi | null>(null);

export function isHealingVault(x: unknown): x is HealingVault {
  if (!x || typeof x !== 'object') return false;
  const v = x as Record<string, unknown>;
  return v.v === 1 && typeof v.ui === 'object' && Array.isArray(v.parts) && Array.isArray(v.exercises) && typeof v.flow === 'object' &&
    typeof v.chakras === 'object' && typeof v.culture === 'object' && Array.isArray(v.foundations);
}

/** `initial` is for tests: start already unlocked with sample content. */
export function HealingProvider({ children, initial }: { children: ReactNode; initial?: HealingVault }) {
  const [vault, setVault] = useState<HealingVault | null>(initial ?? cached);
  const unlock = useCallback(async (password: string): Promise<UnlockResult> => {
    try {
      const mod = (await import('./vault.enc.json')) as { default: unknown };
      if (!isSealed(mod.default)) return 'error';
      const data = await unseal(mod.default, password);
      if (!isHealingVault(data)) return 'error';
      cached = data;
      setVault(data);
      return 'ok';
    } catch (e) {
      if (e instanceof WrongPassword) return 'wrong';
      console.error(e);
      return 'error';
    }
  }, []);
  const lock = useCallback(() => {
    cached = null;
    setVault(null);
  }, []);
  const api = useMemo(() => ({ vault, unlock, lock }), [vault, unlock, lock]);
  return <HealingContext.Provider value={api}>{children}</HealingContext.Provider>;
}

export function useHealing(): HealingApi {
  const api = useContext(HealingContext);
  if (!api) throw new Error('useHealing must be used inside <HealingProvider>');
  return api;
}

/** The unlocked healing content (only call inside unlocked healing pages). */
export function useHealVault(): HealingVault {
  const { vault } = useHealing();
  if (!vault) throw new Error('healing content is locked');
  return vault;
}

/** A healing UI label, with {placeholders} filled. */
export function useHL(): (key: string, vars?: Record<string, string | number>) => string {
  const { ui } = useHealVault();
  return useCallback(
    (key, vars) => {
      const raw = ui[key];
      const text = typeof raw === 'string' ? raw : key;
      return vars ? template(text, vars) : text;
    },
    [ui],
  );
}
