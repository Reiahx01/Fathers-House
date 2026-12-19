/** Shared helpers and small parts for the members Spirits page. */

import { type CSSProperties } from 'react';
import { Section } from '../../components/Section';
import { ToggleButton } from '../../components/ToggleButton';
import { useStoredState } from '../../hooks/useStoredState';
import { booleanRecord } from '../../core/guards';
import { type SpiritLog } from '../spiritsStore';
import type { SpiritsData } from '../types';

export type Lab = (k: string, v?: Record<string, string | number>) => string;
export interface P {
  d: SpiritsData;
  L: Lab;
}
export interface LogP extends P {
  log: SpiritLog;
  setLog: (next: SpiritLog) => boolean;
}
export const tint = (c: string) => ({ '--c': c }) as CSSProperties;
/** A small CSS-drawn lamp (decorative). */
export function Flame({ c, lit }: { c: string; lit: boolean }) {
  return (
    <span className={`ss-lamp${lit ? ' is-lit' : ''}`} style={tint(c)} aria-hidden="true">
      <span className="ss-flame" />
      <span className="ss-cup" />
    </span>
  );
}
export function Practices({ d, L }: P) {
  const [tried, setTried] = useStoredState('m:spirits:tried', booleanRecord);
  return (
    <Section heading={L('practices_h')} lead={L('practices_lead')}>
      <div className="m-grid">
        {d.practices.map((x) => (
          <article key={x.id} className={`card${tried[x.id] ? ' ss-tried' : ''}`}>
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
