/**
 * One sign-in for the whole site. Knows who is signed in and their profile, and opens the sign-in
 * dialog. Loads the sign-in client only when a session was saved earlier or someone taps "Sign in".
 */

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useApp } from '../app/AppContext';
import { config, type AccountMode } from './config';
import { getAuth } from './client';
import { loadProfile } from './profile';
import { DEFAULT_PROFILE, type Profile } from './rules';

/** Called after sign-out, so the journal can remove (or keep) its copies. */
export type SignOutListener = (userId: string, clearDevice: boolean) => void;

export interface AccountApi {
  mode: AccountMode;
  /** Sign-in UI shows: accounts are on, or in preview and this visitor opened #/account. */
  visible: boolean;
  userId?: string;
  email?: string;
  profile: Profile;
  refreshProfile(): Promise<void>;
  signInOpen: boolean;
  openSignIn(): void;
  closeSignIn(): void;
  signOut(clearDevice: boolean): Promise<void>;
  onSignOut(fn: SignOutListener): () => void;
  /** Preview mode: show sign-in on this device from now on (called by the #/account page). */
  optIn(): void;
  /** Remembers where to come back to after the sign-in redirect. */
  rememberReturn(): void;
}

const PREVIEW_KEY = 'account:preview';
const RETURN_KEY = 'account:return';
const SESSION_KEY = 'auth'; // client.ts AUTH_STORAGE_KEY without the "fh:v1:" prefix

const OFF: AccountApi = {
  mode: 'off',
  visible: false,
  profile: DEFAULT_PROFILE,
  refreshProfile: async () => {},
  signInOpen: false,
  openSignIn: () => {},
  closeSignIn: () => {},
  signOut: async () => {},
  onSignOut: () => () => {},
  optIn: () => {},
  rememberReturn: () => {},
};

const AccountContext = createContext<AccountApi>(OFF);

export function useAccount(): AccountApi {
  return useContext(AccountContext);
}

function hasAuthCode(): boolean {
  return new URLSearchParams(window.location.search).has('code');
}

export function AccountProvider({ children }: { children: ReactNode }) {
  const { store } = useApp();
  const [userId, setUserId] = useState<string>();
  const [email, setEmail] = useState<string>();
  const [profile, setProfile] = useState<Profile>(DEFAULT_PROFILE);
  const [signInOpen, setSignInOpen] = useState(false);
  const [optedIn, setOptedIn] = useState(() => store.get(PREVIEW_KEY) === true);
  const attached = useRef(false);
  const current = useRef<string | undefined>(undefined);
  const listeners = useRef(new Set<SignOutListener>());

  const apply = useCallback(
    async (id?: string, mail?: string) => {
      if (id === current.current) return; // token refreshes for the same person change nothing
      current.current = id;
      setUserId(id);
      setEmail(mail);
      setProfile(DEFAULT_PROFILE);
      if (!id) return;
      setSignInOpen(false);
      if (hasAuthCode()) {
        // Back from the sign-in link: drop ?code= and return to the page they started on.
        const back = store.get(RETURN_KEY);
        store.remove(RETURN_KEY);
        window.history.replaceState(null, '', window.location.pathname + window.location.hash);
        if (typeof back === 'string' && back.startsWith('#/') && back !== window.location.hash) window.location.hash = back;
      }
      try {
        setProfile(await loadProfile(id));
      } catch {
        /* offline: keep the default picture */
      }
    },
    [store],
  );

  const attach = useCallback(async () => {
    if (attached.current || config.mode === 'off') return;
    attached.current = true;
    try {
      const auth = await getAuth();
      const { data } = await auth.getSession();
      await apply(data.session?.user.id, data.session?.user.email);
      auth.onAuthStateChange((_event, session) => {
        // Never call other auth methods inside this callback (it can deadlock): defer.
        setTimeout(() => void apply(session?.user.id, session?.user.email), 0);
      });
    } catch {
      attached.current = false;
    }
  }, [apply]);

  useEffect(() => {
    if (config.mode !== 'off' && (store.get(SESSION_KEY) !== undefined || hasAuthCode())) void attach();
  }, [attach, store]);

  const signOut = useCallback(
    async (clearDevice: boolean) => {
      const id = current.current;
      try {
        const auth = await getAuth();
        await auth.signOut({ scope: 'local' }); // this device only; other devices stay signed in
      } catch {
        /* offline: still sign out here */
      }
      store.remove(SESSION_KEY);
      if (id) listeners.current.forEach((fn) => fn(id, clearDevice));
      await apply(undefined);
    },
    [apply, store],
  );

  const value = useMemo<AccountApi>(() => {
    if (config.mode === 'off') return OFF;
    return {
      mode: config.mode,
      visible: config.mode === 'on' || optedIn,
      userId,
      email,
      profile,
      refreshProfile: async () => {
        if (current.current) setProfile(await loadProfile(current.current));
      },
      signInOpen,
      openSignIn: () => {
        setSignInOpen(true);
        void attach();
      },
      closeSignIn: () => setSignInOpen(false),
      signOut,
      onSignOut: (fn) => {
        listeners.current.add(fn);
        return () => {
          listeners.current.delete(fn);
        };
      },
      optIn: () => {
        if (store.get(PREVIEW_KEY) !== true) store.set(PREVIEW_KEY, true);
        setOptedIn(true);
      },
      rememberReturn: () => {
        store.set(RETURN_KEY, window.location.hash || '#/');
      },
    };
  }, [optedIn, userId, email, profile, signInOpen, attach, signOut, store]);

  return <AccountContext.Provider value={value}>{children}</AccountContext.Provider>;
}
