/** React state that is also saved in the visitor's browser (via core/storage). */

import { useCallback, useState } from 'react';
import { useApp } from '../app/AppContext';

/**
 * @param key    storage key (prefixed automatically)
 * @param parse  turns whatever is stored (maybe nothing, maybe junk) into a valid value
 * @returns [value, save] where save() returns false if the browser refused to store it
 */
export function useStoredState<T>(key: string, parse: (raw: unknown) => T): [T, (next: T) => boolean] {
  const { store } = useApp();
  const [value, setValue] = useState<T>(() => parse(store.get(key)));
  const save = useCallback(
    (next: T) => {
      setValue(next);
      return store.set(key, next);
    },
    [store, key],
  );
  return [value, save];
}
