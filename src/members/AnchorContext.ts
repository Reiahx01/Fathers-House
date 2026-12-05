/** Lets in-note links jump to a heading that may be on another page of the same note. */

import { createContext, useContext } from 'react';

export type GoToAnchor = (id: string) => void;

export const AnchorContext = createContext<GoToAnchor | null>(null);

export function useGoToAnchor(): GoToAnchor {
  const go = useContext(AnchorContext);
  return go ?? ((id: string) => document.getElementById(`n-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
}

/** Set before changing page, read once the new page has mounted. */
let pending: string | null = null;
export const setPendingAnchor = (id: string | null) => {
  pending = id;
};
export const takePendingAnchor = (): string | null => {
  const id = pending;
  pending = null;
  return id;
};
