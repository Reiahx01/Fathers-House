/** Shared helpers and small parts for the members Crystals page. */

import { type CSSProperties } from 'react';
import { Section } from '../../components/Section';
import { ToggleButton } from '../../components/ToggleButton';
import { useStoredState } from '../../hooks/useStoredState';
import { booleanRecord } from '../../core/guards';
import type { CrystalFact, CrystalStone, CrystalsData } from '../types';

export type Lab = (k: string, v?: Record<string, string | number>) => string;
export const STATUSES = ['have', 'want'] as const;
export const gemStyle = (a: string, b: string) => ({ '--g1': a, '--g2': b }) as CSSProperties;
export function Gem({ s, big }: { s: CrystalStone; big?: boolean }) {
  return (
    <span className={`cy-gem cy-cut-${s.cut}${big ? ' cy-gem-big' : ''}`} style={gemStyle(s.css1, s.css2)} aria-hidden="true">
      <span className="cy-facet cy-f1" />
      <span className="cy-facet cy-f2" />
      <span className="cy-glint" />
    </span>
  );
}
export function Points({ items }: { items: string[] }) {
  if (!items.length) return null;
  return (
    <ul>
      {items.map((pt) => (
        <li key={pt}>{pt}</li>
      ))}
    </ul>
  );
}
export function Line({ k, v }: { k: string; v?: string }) {
  return v ? (
    <p className="small">
      <strong>{k}</strong> {v}
    </p>
  ) : null;
}
export function Facts({ facts, L }: { facts: CrystalFact[]; L: Lab }) {
  if (!facts.length) return null;
  return (
    <ul className="cy-facts">
      {facts.map((f) => (
        <li key={f.text} className={`cy-fact cy-fact-${f.kind}`}>
          <strong className="cy-fact-tag">{f.kind === 'science' ? L('fact_science') : L('fact_claim')}</strong> {f.text}
        </li>
      ))}
    </ul>
  );
}
export function Practices({ d, L }: { d: CrystalsData; L: Lab }) {
  const [tried, setTried] = useStoredState('m:crystals:tried', booleanRecord);
  return (
    <Section heading={L('practices_h')} lead={L('practices_lead')}>
      <div className="m-grid">
        {d.practices.map((x) => (
          <article key={x.id} className={`card${tried[x.id] ? ' cy-tried' : ''}`}>
            <h3>
              <span aria-hidden="true">{x.emoji} </span>
              {x.name}
            </h3>
            <p>{x.text}</p>
            <p className="small">{x.src}</p>
            <ToggleButton className="chip" pressed={tried[x.id] === true} onClick={() => setTried({ ...tried, [x.id]: !tried[x.id] })}>
              {tried[x.id] ? `✓ ${L('tried')}` : L('mark_tried')}
            </ToggleButton>
          </article>
        ))}
      </div>
    </Section>
  );
}
