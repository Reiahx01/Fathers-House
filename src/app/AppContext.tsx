/** Site-wide data every component can read: content, the public-video allowlist and the visitor's store. */

import { createContext, useContext, type ReactNode } from 'react';
import type { SharedContent } from '../content/load';
import type { Store } from '../core/storage';

export interface AppData extends SharedContent {
  store: Store;
}

const AppContext = createContext<AppData | null>(null);

export function AppProvider({ value, children }: { value: AppData; children: ReactNode }) {
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppData {
  const data = useContext(AppContext);
  if (!data) throw new Error('useApp must be used inside <AppProvider>');
  return data;
}
