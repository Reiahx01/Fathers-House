/**
 * Holds the unlocked members content in memory for this tab only (never saved to storage).
 * Leaving the members area keeps it unlocked until the tab closes or you press Lock.
 */

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import type { MembersVault } from './types';
import { isSealed, unseal, WrongPassword } from './crypto';

let cached: MembersVault | null = null;

export type UnlockResult = 'ok' | 'wrong' | 'error';

interface MembersApi {
  vault: MembersVault | null;
  unlock(password: string): Promise<UnlockResult>;
  lock(): void;
}

const MembersContext = createContext<MembersApi | null>(null);

function isVault(x: unknown): x is MembersVault {
  if (!x || typeof x !== 'object') return false;
  const v = x as Record<string, unknown>;
  return v.v === 1 && typeof v.ui === 'object' && typeof v.notes === 'object' && typeof v.faces === 'object' &&
    typeof v.topics === 'object' && typeof v.anointing === 'object' && typeof v.pag === 'object' && typeof v.facesHub === 'object' &&
    typeof v.tongues === 'object' && typeof v.work === 'object' && typeof v.temple === 'object' && typeof v.wings === 'object';
}

/** `initial` is for tests: start already unlocked with sample content. */
export function MembersProvider({ children, initial }: { children: ReactNode; initial?: MembersVault }) {
  const [vault, setVault] = useState<MembersVault | null>(initial ?? cached);
  const unlock = useCallback(async (password: string): Promise<UnlockResult> => {
    try {
      const mod = (await import('./vault.enc.json')) as { default: unknown };
      if (!isSealed(mod.default)) return 'error';
      const data = await unseal(mod.default, password);
      if (!isVault(data)) return 'error';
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
  return <MembersContext.Provider value={api}>{children}</MembersContext.Provider>;
}

export function useMembers(): MembersApi {
  const api = useContext(MembersContext);
  if (!api) throw new Error('useMembers must be used inside <MembersProvider>');
  return api;
}

/** The unlocked vault (only call inside unlocked members pages). */
export function useVault(): MembersVault {
  const { vault } = useMembers();
  if (!vault) throw new Error('members content is locked');
  return vault;
}

/** A members UI label, with {placeholders} filled. */
export function useLabel(): (key: string, vars?: Record<string, string | number>) => string {
  const { ui } = useVault();
  return useCallback(
    (key, vars) => {
      const raw = ui[key];
      const text = typeof raw === 'string' ? raw : key;
      return vars ? text.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m)) : text;
    },
    [ui],
  );
}

export function useLabelList(key: string): string[] {
  const { ui } = useVault();
  const raw = ui[key];
  return Array.isArray(raw) ? raw : [];
}
