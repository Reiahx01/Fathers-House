/** The frame every healing room shares: nav, title, care line, and links to the other rooms. */

import { useEffect, type ReactNode } from 'react';
import { useHealVault } from '../HealingContext';
import { CareLine, HealNav, OtherParts, PartHeader } from '../parts';

export function PartShell({ id, children }: { id: string; children: ReactNode }) {
  const { parts } = useHealVault();
  const part = parts.find((p) => p.id === id);
  const title = part?.title ?? id;
  useEffect(() => {
    document.title = `${title} · Healing · Father's House`;
  }, [title]);
  return (
    <div className="m-page h-page">
      <HealNav current={title} />
      <PartHeader emoji={part?.emoji ?? '🌿'} title={title} lead={part?.blurb} />
      <CareLine />
      {children}
      <OtherParts current={id} />
    </div>
  );
}
