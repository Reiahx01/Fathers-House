/** Shared helpers and small parts for the members Fabrics page. */

import { Section } from '../../components/Section';
import { ToggleButton } from '../../components/ToggleButton';
import { useStoredState } from '../../hooks/useStoredState';
import { booleanRecord } from '../../core/guards';
import type { FabricsData, FabricsPoint } from '../types';

export type Lab = (k: string, v?: Record<string, string | number>) => string;
export function Pt({ p, L }: { p: FabricsPoint; L: Lab }) {
  return (
    <div className="fb-pt">
      {p.tag ? <p className="kicker">{p.tag}</p> : null}
      <p>{p.text}</p>
      {p.quote ? <p className="m-quote">“{p.quote}”</p> : null}
      <p className="small">{p.src}</p>
      {p.tag ? <p className="small fb-tag-note">{L('testimony_note')}</p> : null}
    </div>
  );
}
export function Quotes({ list }: { list: string[] }) {
  return (
    <>
      {list.map((q) => (
        <p key={q} className="m-quote">
          “{q}”
        </p>
      ))}
    </>
  );
}
export function Practices({ d, L }: { d: FabricsData; L: Lab }) {
  const [tried, setTried] = useStoredState('m:fabrics:tried', booleanRecord);
  return (
    <Section heading={L('practices_h')} lead={L('practices_lead')}>
      <div className="m-grid">
        {d.practices.map((x) => (
          <article key={x.id} className={`card${tried[x.id] ? ' fb-tried' : ''}`}>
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
