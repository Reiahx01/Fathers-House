/** Shared helpers and small parts for the members Diet page. */

import { useState } from 'react';
import { Section } from '../../components/Section';
import { ToggleButton } from '../../components/ToggleButton';
import { useStoredState } from '../../hooks/useStoredState';
import { booleanRecord } from '../../core/guards';
import type { DietCard, DietData } from '../types';

export type Lab = (k: string, v?: Record<string, string | number>) => string;
export type P = { d: DietData; L: Lab };
export const Src = ({ s }: { s: string }) => (
  <p className="small"><span aria-hidden="true">→ </span>{s}</p>
);
export function Fact({ text, L }: { text: string; L: Lab }) {
  return (
    <div className="dt-fact">
      <p className="dt-tag"><span aria-hidden="true">⚠️ </span>{L('fact_check')}</p>
      <p>{text}</p>
    </div>
  );
}
/** His view as taught, then the fact check and the safety line (kept visibly apart). */
export function Teach({ c, L }: { c: DietCard; L: Lab }) {
  return (
    <>
      <div className="dt-his">
        <p className="dt-tag">{L('his_view')}</p>
        <p>{c.text}</p>
        {c.quote ? <p className="m-quote">“{c.quote}”</p> : null}
        <Src s={c.src} />
      </div>
      {c.fact ? <Fact text={c.fact} L={L} /> : null}
      {c.safe ? (
        <p className="dt-safe">
          <span aria-hidden="true">🩺 </span>
          <strong>{L('safe_h')}</strong> {c.safe}
        </p>
      ) : null}
    </>
  );
}
export function Detail({ c, L, cls = '' }: { c: DietCard; L: Lab; cls?: string }) {
  return (
    <div className={`card dt-detail ${cls}`} aria-live="polite">
      <h3>{c.emoji ? <span aria-hidden="true">{c.emoji} </span> : null}{c.title}</h3>
      <Teach c={c} L={L} />
    </div>
  );
}
export function Picker({ items, L, label }: { items: DietCard[]; L: Lab; label: string }) {
  const [sel, setSel] = useState(items[0]?.id ?? '');
  const c = items.find((x) => x.id === sel) ?? items[0];
  return (
    <div className="dt-picker">
      <div className="chips" role="group" aria-label={label}>
        {items.map((x) => (
          <ToggleButton key={x.id} className="chip" pressed={c?.id === x.id} onClick={() => setSel(x.id)}>
            {x.emoji ? <span aria-hidden="true">{x.emoji} </span> : null}
            {x.title}
          </ToggleButton>
        ))}
      </div>
      {c ? <Detail key={c.id} c={c} L={L} /> : null}
    </div>
  );
}
export const Pick = ({ h, items, L }: { h: string; items: DietCard[]; L: Lab }) => (
  <>
    <h3>{L(h)}</h3>
    <Picker items={items} L={L} label={L(h)} />
  </>
);
export function Care({ text, title, top }: { text: string; title: string; top?: boolean }) {
  return (
    <div className={`card hv-care dt-care${top ? ' dt-care-top' : ''}`} role="note">
      <p>
        <span aria-hidden="true">🩺 </span>
        <strong>{title}</strong> {text}
      </p>
    </div>
  );
}
export function Culture({ d, L }: P) {
  return (
    <Section heading={L('culture_h')} lead={L('culture_lead')}>
      <div className="card dt-high">
        <div className="dt-sky" aria-hidden="true">
          <span className="dt-eagle">🦅</span>
          <span className="dt-sickline">{L('sick_line')}</span>
        </div>
        <ul className="dt-points">
          {d.insight.points.map((p) => <li key={p}>{p}</li>)}
        </ul>
        <p className="small">{d.insight.who}</p>
        <p className="m-quote">“{d.insight.quote}”</p>
      </div>
      <Picker items={d.culture} L={L} label={L('culture_h')} />
    </Section>
  );
}
export function Rest({ d, L }: P) {
  const [down, setDown] = useState(false);
  return (
    <Section heading={L('rest_h')} lead={L('rest_lead')}>
      <div className="card dt-rest">
        <div className={`dt-phone${down ? ' is-charging' : ''}`} aria-hidden="true">
          <span className="dt-batt"><span className="dt-batt-fill" /></span>
          <span className="dt-cord" />
        </div>
        <div>
          <p className="m-quote">“{d.rest.quote}”</p>
          <Fact text={d.rest.fact} L={L} />
          <ToggleButton className="primary" pressed={down} onClick={() => setDown(!down)}>
            {down ? L('phone_up') : L('phone_down')}
          </ToggleButton>
        </div>
      </div>
      <Picker items={d.rest.cards} L={L} label={L('rest_h')} />
    </Section>
  );
}
export function Practices({ d, L }: P) {
  const [tried, setTried] = useStoredState('m:diet:tried', booleanRecord);
  return (
    <Section heading={L('practices_h')} lead={L('practices_lead')}>
      <div className="m-grid">
        {d.practices.map((x) => (
          <article key={x.id} className={`card${tried[x.id] ? ' dt-tried' : ''}`}>
            <h3>
              <span aria-hidden="true">{x.emoji} </span>
              {x.name}
            </h3>
            <p>{x.text}</p>
            {x.care ? <p className="dt-safe"><span aria-hidden="true">🩺 </span>{x.care}</p> : null}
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
