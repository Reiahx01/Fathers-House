/** Shared helpers and small parts for the members Neteru page. */

import { type CSSProperties } from 'react';
import { Section } from '../../components/Section';
import { ToggleButton } from '../../components/ToggleButton';
import { useStoredState } from '../../hooks/useStoredState';
import { booleanRecord } from '../../core/guards';
import { SpeakButton, useSayFor } from '../SpeakButton';
import { type NtFilter, type NtStatus } from '../neteruStore';
import type { NeteruCard, NeteruData } from '../types';

export type Lab = (k: string, v?: Record<string, string | number>) => string;
export type StatusMap = Record<string, NtStatus>;
export const STEP = 12;
export const FIGURE = ['head', 'neck', 'torso', 'arm-l', 'arm-r', 'leg-l', 'leg-r'] as const;
export const hue = (c: NeteruCard) => ({ '--h': c.hue }) as CSSProperties;
export const mark = (c: NeteruCard) => c.glyph || c.name.charAt(0);
export const only = (k: 'family' | 'role' | 'element', v: string): Partial<NtFilter> => (k === 'family' ? { family: v } : k === 'role' ? { role: v } : { element: v });
export const join = (...xs: string[]) => xs.filter(Boolean).join(' · ');
/** A "label value" line, shown only when there is a value. */
export function Line({ k, v, cls = 'small' }: { k: string; v: string; cls?: string }) {
  return v ? (
    <p className={cls}>
      <strong>{k}</strong> {v}
    </p>
  ) : null;
}
export function Tags({ items, cls = '' }: { items: string[]; cls?: string }) {
  return items.length ? (
    <ul className={`nt-tags ${cls}`}>
      {items.map((x) => <li key={x}>{x}</li>)}
    </ul>
  ) : null;
}
export function CardFace({ c, on, st, onPick, L }: { c: NeteruCard; on: boolean; st?: NtStatus; onPick: () => void; L: Lab }) {
  const say = useSayFor(c.title);
  return (
    <li className={`nt-cell nt-g-${c.group}`} style={hue(c)}>
      <ToggleButton className={`nt-face${st ? ` is-${st}` : ''}`} pressed={on} onClick={onPick}>
        <span className="nt-n" aria-hidden="true">{c.n}</span>
        <span className={`nt-glyph${c.glyph ? '' : ' is-letter'}`} aria-hidden="true">{mark(c)}</span>
        <span className="nt-name">{c.name}</span>
        <span className="nt-means">{c.means}</span>
        {st ? <span className="nt-badge">{L(`st_${st}`)}</span> : null}
      </ToggleButton>
      {say ? <SpeakButton term={c.name} say={say} /> : null}
    </li>
  );
}
export type EntryProps = { c: NeteruCard; d: NeteruData; L: Lab; st?: NtStatus; onStatus: (s: NtStatus) => void; note: string; onNote: (v: string) => void; href: string; onStep: (dir: 1 | -1) => void };
export type EncProps = { d: NeteruData; L: Lab; sel: string; onPick: (id: string) => void; status: StatusMap; setStatus: (m: StatusMap) => boolean; hrefFor: (group: string) => string };
export function Practices({ d, L }: { d: NeteruData; L: Lab }) {
  const [tried, setTried] = useStoredState('m:neteru:tried', booleanRecord);
  return (
    <Section heading={L('practices_h')} lead={L('practices_lead')}>
      <div className="m-grid">
        {d.practices.map((x) => (
          <article key={x.id} className={`card${tried[x.id] ? ' nt-tried' : ''}`}>
            <h3><span aria-hidden="true">{x.emoji} </span>{x.name}</h3>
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
