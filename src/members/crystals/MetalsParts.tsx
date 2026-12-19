/** Members Crystals page sections: Metals, Body, Scripture. */

import { useState, type CSSProperties } from 'react';
import { Section } from '../../components/Section';
import { ToggleButton } from '../../components/ToggleButton';
import { Switch } from '../parts';
import type { CrystalsData } from '../types';
import { gemStyle, Points, Facts, type Lab } from './shared';

export function Metals({ d, L }: { d: CrystalsData; L: Lab }) {
  const [sel, setSel] = useState(d.metals.list[0]?.id ?? '');
  const m = d.metals.list.find((x) => x.id === sel);
  return (
    <Section heading={L('metals_h')} lead={L('metals_lead')}>
      <div className="cy-shelf" role="group" aria-label={L('metals_h')}>
        {d.metals.list.map((x) => (
          <ToggleButton key={x.id} className="cy-metal" pressed={sel === x.id} onClick={() => setSel(x.id)}>
            <span className="cy-ingot" style={gemStyle(x.css1, x.css2)} aria-hidden="true" />
            <span>{x.name}</span>
          </ToggleButton>
        ))}
      </div>
      {m ? (
        <article className="card" aria-live="polite">
          <h3>{m.name}</h3>
          <p>{m.text}</p>
          {m.quote ? <p className="m-quote">“{m.quote}”</p> : null}
          <Points items={m.points} />
          <Facts facts={m.facts} L={L} />
          <p className="small">{m.src}</p>
        </article>
      ) : null}
      <ul className="cy-points">
        {d.metals.points.map((x) => (
          <li key={x.text}>
            {x.text} <span className="small">({x.src})</span>
          </li>
        ))}
      </ul>
    </Section>
  );
}

export function Body({ d, L }: { d: CrystalsData; L: Lab }) {
  const [sel, setSel] = useState(d.body[0]?.id ?? '');
  const x = d.body.find((b) => b.id === sel);
  return (
    <Section heading={L('body_h')} lead={L('body_lead')}>
      <div className="cy-body-grid">
        <div className="cy-body-map" role="group" aria-label={L('body_h')}>
          <div className={`cy-figure cy-at-${sel}`} aria-hidden="true">
            {['head', 'pineal', 'torso', 'bones', 'earth'].map((k) => (
              <span key={k} className={`cy-${k}`} />
            ))}
          </div>
          {d.body.map((b) => (
            <ToggleButton key={b.id} className="cy-spot" style={{ left: `${b.x}%`, top: `${b.y}%` }} pressed={sel === b.id} onClick={() => setSel(b.id)}>
              {b.name}
            </ToggleButton>
          ))}
        </div>
        {x ? (
          <article className="card" aria-live="polite">
            <h3>{x.name}</h3>
            <p>{x.text}</p>
            {x.quote ? <p className="m-quote">“{x.quote}”</p> : null}
            <Points items={x.points} />
            <Facts facts={x.facts} L={L} />
            <p className="small">{x.src}</p>
          </article>
        ) : null}
      </div>
    </Section>
  );
}

export function Scripture({ d, L }: { d: CrystalsData; L: Lab }) {
  const [view, setView] = useState<'text' | 'his'>('text');
  const sc = d.scripture;
  return (
    <Section heading={L('scripture_h')} lead={L('scripture_lead')}>
      <div className="card cy-plate-card">
        <div className={`cy-plate${view === 'his' ? ' is-his' : ''}`} aria-hidden="true">
          {sc.plate.map((c, k) => (
            <span key={`${c}-${k}`} className="cy-pstone" style={{ '--g1': c, '--k': k } as CSSProperties} />
          ))}
          <span className="cy-ut cy-ut-1" />
          <span className="cy-ut cy-ut-2" />
        </div>
        <div>
          <h3>{L('plate_h')}</h3>
          <Switch label={L('plate_h')} value={view} options={[{ id: 'text', label: L('plate_text') }, { id: 'his', label: L('plate_his') }]} onChange={setView} />
          <p aria-live="polite">{view === 'text' ? sc.plateText : sc.plateHis}</p>
        </div>
      </div>
      <div className="m-acc">
        {sc.items.map((x) => (
          <details key={x.id} className="card m-detail">
            <summary>
              <span aria-hidden="true">{x.emoji} </span>
              {x.title}
            </summary>
            {x.text ? <p>{x.text}</p> : null}
            {x.quote ? <p className="m-quote">“{x.quote}”</p> : null}
            <Points items={x.points} />
            <Facts facts={x.facts} L={L} />
            <p className="small">{x.src}</p>
          </details>
        ))}
      </div>
    </Section>
  );
}
