/** "Skip to content". Moves focus without changing the hash (the hash is the router). */

import type { RefObject } from 'react';
import { useApp } from '../app/AppContext';

export function SkipLink({ target }: { target: RefObject<HTMLElement | null> }) {
  const { site } = useApp();
  return (
    <a
      className="skip"
      href="#main"
      onClick={(e) => {
        e.preventDefault();
        target.current?.focus();
      }}
    >
      {site.ui.shell.skip}
    </a>
  );
}
