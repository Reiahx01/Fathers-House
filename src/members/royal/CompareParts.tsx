/** Members Royal page sections: Compare, Empire. */

import { useId, useState, type CSSProperties } from 'react';
import { Section } from '../../components/Section';
import { ToggleButton } from '../../components/ToggleButton';
import { template } from '../../core/format';
import type { RoyalData } from '../types';
import { type Lab } from './shared';

export function Compare({ d, L }: { d: RoyalData; L: Lab }) {
  const [pid, setPid] = useState(d.compare[0]?.id ?? '');
  const [side, setSide] = useState<'a' | 'b'>('a');
  const [both, setBoth] = useState(false);
  const p = d.compare.find((x) => x.id === pid) ?? d.compare[0];
  if (!p) return null;
  const face = side === 'a' ? p.a : p.b;
  const other = side === 'a' ? p.b : p.a;
  return (
    <Section heading={L('compare_h')} lead={L('compare_lead')}>
      <div className="chips" role="group" aria-label={L('compare_h')}>
        {d.compare.map((x) => (
          <ToggleButton
            key={x.id}
            className="chip"
            pressed={x.id === p.id}
            onClick={() => {
              setPid(x.id);
              setSide('a');
            }}
          >
            {x.label}
          </ToggleButton>
        ))}
      </div>
      <div className="row">
        <ToggleButton className="chip" pressed={both} onClick={() => setBoth(!both)}>
          {L('side_by_side')}
        </ToggleButton>
      </div>
      {both ? (
        <div className="tw">
          <table className="m-table ry-cmp-table">
            <caption className="sr-only">{p.label}</caption>
            <thead>
              <tr>
                <th scope="col">{L('point')}</th>
                <th scope="col">{p.a.name}</th>
                <th scope="col">{p.b.name}</th>
              </tr>
            </thead>
            <tbody>
              {p.rows.map((r) => (
                <tr key={r.k}>
                  <th scope="row">{r.k}</th>
                  <td>{r.a}</td>
                  <td>{r.b}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div key={`${p.id}-${side}`} className={`card ry-face ry-face-${side}`} aria-live="polite">
          <div className="ry-face-art" aria-hidden="true">
            {face.emoji}
          </div>
          <p className="kicker">{face.tag}</p>
          <h3>{face.name}</h3>
          <dl className="ry-dl">
            {p.rows.map((r) => (
              <div key={r.k}>
                <dt>{r.k}</dt>
                <dd>{side === 'a' ? r.a : r.b}</dd>
              </div>
            ))}
          </dl>
          <button className="primary" type="button" onClick={() => setSide(side === 'a' ? 'b' : 'a')}>
            {template(L('flip_to'), { name: other.name })}
          </button>
        </div>
      )}
      {p.list ? (
        <details className="card">
          <summary>{p.list.h}</summary>
          <dl className="ry-dl">
            {p.list.rows.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </details>
      ) : null}
      <ul className="ry-notes">
        {p.notes.map((n) => (
          <li key={n}>{n}</li>
        ))}
      </ul>
    </Section>
  );
}

export function Empire({ d, L }: { d: RoyalData; L: Lab }) {
  const base = useId();
  const [open, setOpen] = useState(d.empire.tiers[0]?.id ?? '');
  return (
    <Section heading={L('empire_h')} lead={L('empire_lead')}>
      <ol className="ry-pyramid">
        {d.empire.tiers.map((x, k) => {
          const on = open === x.id;
          return (
            <li key={x.id} className={`ry-tier ry-t-${x.id}${on ? ' is-open' : ''}`} style={{ '--i': k } as CSSProperties}>
              <button className="ry-tier-btn" type="button" aria-expanded={on} aria-controls={`${base}-${x.id}`} onClick={() => setOpen(on ? '' : x.id)}>
                <span className="kicker">{x.rank}</span>
                <span className="ry-tier-name">{x.name}</span>
              </button>
              <div id={`${base}-${x.id}`} className="ry-tier-body" hidden={!on}>
                <p>{x.text}</p>
                {x.points.length ? (
                  <ul>
                    {x.points.map((pt) => (
                      <li key={pt}>{pt}</li>
                    ))}
                  </ul>
                ) : null}
              </div>
            </li>
          );
        })}
      </ol>
      <p className="card ry-why">{d.empire.why}</p>
      <div className="tw">
        <table className="m-table">
          <caption className="sr-only">{L('vs_caption')}</caption>
          <thead>
            <tr>
              <th scope="col">{L('point')}</th>
              <th scope="col">{L('vs_kingdom')}</th>
              <th scope="col">{L('vs_empire')}</th>
            </tr>
          </thead>
          <tbody>
            {d.empire.vs.map(([a, b, c]) => (
              <tr key={a}>
                <th scope="row">{a}</th>
                <td>{b}</td>
                <td>{c}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Section>
  );
}
