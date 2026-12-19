/** Members Spirits page sections: Basics, SpiritCard, Menorah, Prism. */

import { useState, type CSSProperties } from 'react';
import { Section } from '../../components/Section';
import { ToggleButton } from '../../components/ToggleButton';
import { template } from '../../core/format';
import { Sources, Switch } from '../parts';
import { auraGradient, isEngaged, isWhite, type SpiritLog } from '../spiritsStore';
import type { SpiritInfo } from '../types';
import { tint, Flame, type Lab, type P } from './shared';

export function Basics({ d, L }: P) {
  const [side, setSide] = useState<'gift' | 'spirit'>('spirit');
  const [org, setOrg] = useState(d.what.origins[0]?.id ?? '');
  const o = d.what.origins.find((x) => x.id === org);
  return (
    <Section heading={L('what_h')} lead={L('what_lead')}>
      <div className={`card ss-vs is-${side}`}>
        <div className="ss-vs-art" aria-hidden="true">
          <span className="ss-box" />
          <Flame c="#f2b347" lit={side === 'spirit'} />
        </div>
        <div>
          <Switch label={L('vs_h')} value={side} options={[{ id: 'gift', label: L('vs_gift') }, { id: 'spirit', label: L('vs_spirit') }]} onChange={setSide} />
          <ul className="ss-points" aria-live="polite">
            {(side === 'gift' ? d.what.gift : d.what.spirit).map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </div>
      </div>
      <div className="ss-facts">
        {d.what.facts.map((f) => (
          <details key={f.id} className="card ss-fact">
            <summary>{f.title}</summary>
            <p>{f.text}</p>
          </details>
        ))}
      </div>
      <h3>{L('origin_h')}</h3>
      <p className="small">{L('origin_lead')}</p>
      <div className="ss-origins" role="group" aria-label={L('origin_h')}>
        {d.what.origins.map((x) => (
          <ToggleButton key={x.id} className="chip" pressed={org === x.id} onClick={() => setOrg(x.id)}>
            {x.title}
          </ToggleButton>
        ))}
      </div>
      {o ? (
        <div className="card ss-breath" aria-live="polite">
          <span className="ss-breath-art" aria-hidden="true" />
          <p>{o.text}</p>
          <p className="small">→ {o.src}</p>
        </div>
      ) : null}
    </Section>
  );
}

export function SpiritCard({ s, total, L }: { s: SpiritInfo; total: number; L: Lab }) {
  return (
    <article className="card ss-card" style={tint(s.color)} aria-live="polite">
      <p className="kicker">
        {template(L('spirit_n'), { n: s.n, total })} · {s.colorName}
      </p>
      <h3>{s.name}</h3>
      <dl className="ss-dl">
        <dt>{L('domain')}</dt>
        <dd>{s.domain}</dd>
        <dt>{L('gender')}</dt>
        <dd>{s.gender}</dd>
        <dt>{L('pair')}</dt>
        <dd>{s.pair}</dd>
        <dt>{L('example')}</dt>
        <dd>{s.example}</dd>
      </dl>
      <p className="m-quote">“{s.quote}”</p>
      <ul className="ss-points">
        {s.points.map((x) => (
          <li key={x}>{x}</li>
        ))}
      </ul>
      <Sources src={s.src} />
    </article>
  );
}

export function Menorah({ d, L, log }: P & { log: SpiritLog }) {
  const [sel, setSel] = useState(d.spirits[0]?.id ?? '');
  const s = d.spirits.find((x) => x.id === sel);
  return (
    <Section heading={L('menorah_h')} lead={L('menorah_lead')}>
      <div className="ss-menorah">
        <div className="ss-lamps" role="group" aria-label={L('menorah_h')}>
          {d.spirits.map((x) => (
            <ToggleButton key={x.id} className={`ss-branch${isEngaged(log, x.id) ? ' is-met' : ''}`} style={tint(x.color)} pressed={sel === x.id} onClick={() => setSel(x.id)}>
              <Flame c={x.color} lit={sel === x.id || isEngaged(log, x.id)} />
              <span className="ss-bn" aria-hidden="true">
                {x.n}
              </span>
              <span className="ss-bname">{x.short}</span>
            </ToggleButton>
          ))}
        </div>
        <div className="ss-arcs" aria-hidden="true">
          {[1, 2, 3].map((k) => (
            <span key={k} className="ss-arc" style={{ '--k': k } as CSSProperties} />
          ))}
          <span className="ss-stem" />
          <span className="ss-base" />
        </div>
      </div>
      <p className="small ss-center">{L('pairs_line')}</p>
      {s ? <SpiritCard s={s} total={d.spirits.length} L={L} /> : null}
    </Section>
  );
}

export function Prism({ d, L, log }: P & { log: SpiritLog }) {
  const [sel, setSel] = useState(d.spirits[0]?.id ?? '');
  const [white, setWhite] = useState(false);
  const s = d.spirits.find((x) => x.id === sel);
  const ids = d.spirits.map((x) => x.id);
  const lit = d.spirits.filter((x) => isEngaged(log, x.id)).map((x) => x.color);
  const all = isWhite(log, ids);
  return (
    <Section heading={L('prism_h')} lead={L('prism_lead')}>
      <div className={`ss-prism${white ? ' is-white' : ''}`}>
        <div className="ss-glass" aria-hidden="true">
          <span className="ss-beam" />
          <span className="ss-tri" />
        </div>
        <div className="ss-bands" role="group" aria-label={L('prism_h')}>
          {d.spirits.map((x, i) => (
            <ToggleButton
              key={x.id}
              className="ss-band"
              style={{ '--c': x.color, '--i': i } as CSSProperties}
              pressed={!white && sel === x.id}
              onClick={() => {
                setSel(x.id);
                setWhite(false);
              }}
            >
              <span className="ss-band-c">{x.colorName}</span>
              <span className="ss-band-n">{x.short}</span>
            </ToggleButton>
          ))}
        </div>
      </div>
      <div className="row row-center">
        <ToggleButton className="chip" pressed={white} onClick={() => setWhite(!white)}>
          {white ? L('white_off') : L('white_on')}
        </ToggleButton>
      </div>
      <div className="card ss-gov" style={tint(white ? '#ffffff' : (s?.color ?? '#ffffff'))} aria-live="polite">
        {white ? (
          <>
            <h3>{L('white_h')}</h3>
            <p>{d.prism.white}</p>
          </>
        ) : s ? (
          <>
            <h3>
              {s.colorName} · {s.name}
            </h3>
            <p>
              <strong>{L('governs')}</strong> {s.domain}
            </p>
            <p className="small">{L('gifts')}</p>
            <ul className="ss-gifts">
              {s.gifts.map((g) => (
                <li key={g}>{g}</li>
              ))}
            </ul>
            {s.tongues ? <p className="small">{s.tongues}</p> : null}
          </>
        ) : null}
      </div>
      <div className="card ss-aura-row">
        <div className={`ss-aura${all ? ' is-white' : ''}`} style={{ '--aura': auraGradient(lit) || 'none' } as CSSProperties} aria-hidden="true">
          <span className="ss-you">✦</span>
        </div>
        <div>
          <h3>{L('aura_h')}</h3>
          <p aria-live="polite">{all ? L('aura_white') : lit.length ? L('aura_n', { n: lit.length, total: ids.length }) : L('aura_none')}</p>
        </div>
      </div>
      <details className="card ss-more">
        <summary>{L('eyes_h')}</summary>
        <ul className="ss-points">
          {d.prism.points.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
        <Sources src={d.prism.src} />
      </details>
    </Section>
  );
}
