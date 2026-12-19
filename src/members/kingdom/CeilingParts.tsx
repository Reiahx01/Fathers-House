/** Members Kingdom page sections: Ceiling, Gallery, GroupProject. */

import { useState } from 'react';
import { Section } from '../../components/Section';
import { ToggleButton } from '../../components/ToggleButton';
import { toggleId, tubOf } from '../kingdomStore';
import { Q, Src, type P, type Ticks } from './shared';

export function Ceiling({ d, L }: P) {
  const [shown, setShown] = useState<Ticks>({});
  return (
    <Section heading={L('lim_h')} lead={L('lim_lead')}>
      <Q q={d.beings.quote} />
      <ul className="kg-limits">
        {d.beings.limits.map((x) => (
          <li key={x.id} className={`card kg-limit${shown[x.id] ? ` is-${x.v}` : ''}`}>
            <p className="kg-limit-q">{x.q}</p>
            <div aria-live="polite">
              {shown[x.id] ? (
                <p>
                  <b>{L(`v_${x.v}`)}</b> · {x.why}
                </p>
              ) : (
                <button className="ghost" type="button" onClick={() => setShown({ ...shown, [x.id]: true })}>
                  {L('reveal')}
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>
      {Object.keys(shown).length ? (
        <button className="ghost" type="button" onClick={() => setShown({})}>
          {L('lim_reset')}
        </button>
      ) : null}
      <Src s={d.beings.limitsSrc} />
      <h3>{L('principles_h')}</h3>
      <div className="m-acc">
        {d.beings.principles.map((pr) => (
          <details key={pr.title} className="card m-detail">
            <summary>{pr.title}</summary>
            <p>{pr.text}</p>
            <Q q={pr.quote} />
            <Src s={pr.src} />
          </details>
        ))}
      </div>
    </Section>
  );
}

export function Gallery({ d, L }: P) {
  const [sel, setSel] = useState(d.beings.mine[0]?.id ?? '');
  const b = d.beings.mine.find((x) => x.id === sel);
  return (
    <Section heading={L('mine_h')} lead={L('mine_lead')}>
      <div className="kg-gallery" role="group" aria-label={L('mine_h')}>
        {d.beings.mine.map((x) => (
          <ToggleButton key={x.id} className="kg-being" pressed={x.id === sel} onClick={() => setSel(x.id)}>
            <span className={`kg-orb kg-k-${x.kind}`} aria-hidden="true">
              <span />
            </span>
            <span className="small">{x.name}</span>
          </ToggleButton>
        ))}
      </div>
      {b ? (
        <div className="card" aria-live="polite">
          <h3>{b.name}</h3>
          <p>{b.text}</p>
          <Q q={b.quote} />
          <Src s={b.src} />
        </div>
      ) : null}
    </Section>
  );
}

export function GroupProject({ d, L }: P) {
  const [n, setN] = useState(0);
  const [shown, setShown] = useState<Ticks>({});
  const tub = tubOf(n, d.belief.dense);
  return (
    <Section heading={L('belief_h')} lead={L('belief_lead')}>
      <div className={`card kg-tubcard${tub.dense ? ' is-dense' : ''}`}>
        <div className="kg-tub" aria-hidden="true">
          <span className="kg-liquid" style={{ height: `${8 + 80 * tub.fill}%` }} />
          <span className="kg-entity" />
        </div>
        <div>
          <p aria-live="polite">{tub.dense ? L('tub_dense') : L('tub_n', { n, total: d.belief.dense })}</p>
          <div className="row">
            <button className="primary" type="button" disabled={tub.dense} onClick={() => setN(n + 1)}>
              {L('pour')}
            </button>
            {n ? (
              <button className="ghost" type="button" onClick={() => setN(0)}>
                {L('empty')}
              </button>
            ) : null}
          </div>
        </div>
      </div>
      <ul>
        {d.belief.points.map((p) => (
          <li key={p}>{p}</li>
        ))}
      </ul>
      <Q q={d.belief.quote} />
      <h3>{L('check_h')}</h3>
      <p className="small">{L('check_lead')}</p>
      <ul className="kg-signs">
        {d.belief.signs.map((s) => (
          <li key={s.id}>
            <ToggleButton className={`kg-sign${shown[s.id] ? ` is-${s.who}` : ''}`} pressed={shown[s.id] === true} onClick={() => setShown(toggleId(shown, s.id))}>
              <span>{s.sign}</span>
              <span className="small" aria-live="polite">
                {shown[s.id] ? L(`who_${s.who}`) : L('tap_who')}
              </span>
            </ToggleButton>
          </li>
        ))}
      </ul>
      <Q q={d.belief.fix} />
      <Src s={d.belief.src} />
    </Section>
  );
}
