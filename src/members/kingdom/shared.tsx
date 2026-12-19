/** Shared helpers and small parts for the members Kingdom page. */

import { type CSSProperties } from 'react';
import { Section } from '../../components/Section';
import { ToggleButton } from '../../components/ToggleButton';
import { useStoredState } from '../../hooks/useStoredState';
import { booleanRecord } from '../../core/guards';
import type { KingdomData } from '../types';

export type Lab = (k: string, v?: Record<string, string | number>) => string;
export type P = { d: KingdomData; L: Lab };
export type Ticks = Record<string, boolean>;
export const Q = ({ q }: { q?: string }) => (q ? <p className="m-quote">“{q}”</p> : null);
export const Src = ({ s }: { s?: string }) => (s ? <p className="small kg-src">→ {s}</p> : null);
export const ks = (n: number): number[] => Array.from({ length: Math.max(0, n) }, (_, k) => k);
export const bits = (n: number, cls?: string) => ks(n).map((k) => <span key={k} className={cls} style={{ '--k': k } as CSSProperties} />);
export function Emblem({ id }: { id: string }) {
  return (
    <span className={`kg-emblem kg-em-${id}`} aria-hidden="true">
      {bits(6)}
    </span>
  );
}
export function Practices({ d, L }: P) {
  const [tried, setTried] = useStoredState('m:kingdom:tried', booleanRecord);
  return (
    <Section heading={L('practices_h')} lead={L('practices_lead')}>
      <div className="m-grid">
        {d.practices.map((x) => (
          <article key={x.id} className={`card${tried[x.id] ? ' kg-tried' : ''}`}>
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
