/** Load one stage's content (a lazy chunk), with loading and error states. */

import { useEffect, useState } from 'react';
import { useApp } from '../app/AppContext';
import { loadStage } from '../content/load';
import type { Stage } from '../content/types';

export type StageState = { status: 'loading' } | { status: 'ready'; stage: Stage } | { status: 'error' };

export function useStageContent(slug: string): StageState {
  const { allowlist } = useApp();
  const [state, setState] = useState<StageState>({ status: 'loading' });
  useEffect(() => {
    let alive = true;
    loadStage(slug, allowlist).then(
      (stage) => {
        if (alive) setState({ status: 'ready', stage });
      },
      (error: unknown) => {
        console.error(error, (error as { details?: unknown }).details ?? '');
        if (alive) setState({ status: 'error' });
      },
    );
    return () => {
      alive = false;
    };
  }, [slug, allowlist]);
  return state;
}
