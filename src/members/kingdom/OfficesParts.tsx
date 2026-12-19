/** Members Kingdom page sections: Offices, Democracy, Guide. */

import { useState } from 'react';
import { useStoredState } from '../../hooks/useStoredState';
import { Section } from '../../components/Section';
import { ToggleButton } from '../../components/ToggleButton';
import { StayTimer } from '../HeavenJourney';
import { Switch } from '../parts';
import { clampStep, countDone, oneOf, toggleId, twoThirds } from '../kingdomStore';
import type { KingdomGuide } from '../types';
import { Q, Src, Emblem, type Lab, type P, type Ticks } from './shared';

export function Offices({ d, L }: P) {
  const [sel, setSel] = useState<string>(d.offices[0]?.id ?? 'king');
  const o = d.offices.find((x) => x.id === sel) ?? d.offices[0];
  return (
    <Section heading={L('offices_h')} lead={L('offices_lead')}>
      <div className="kg-offices" role="group" aria-label={L('offices_h')}>
        {d.offices.map((x) => (
          <ToggleButton key={x.id} className={`kg-office kg-o-${x.id}`} pressed={x.id === o?.id} onClick={() => setSel(x.id)}>
            <Emblem id={x.id} />
            <span className="kg-office-name">{x.name}</span>
            <span className="small">{x.rule}</span>
          </ToggleButton>
        ))}
      </div>
      {o ? (
        <div className={`card kg-office-card kg-o-${o.id}`} aria-live="polite">
          <dl className="kg-facts">
            {(
              [
                ['o_court', o.court],
                ['o_part', o.part],
                ['o_rule', o.rule],
                ['o_coach', o.coach],
                ['o_gap', o.gap],
              ] as const
            ).map(([k, v]) => (
              <div key={k}>
                <dt>{L(k)}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <h3>{L('o_def')}</h3>
          {o.def.map((q) => (
            <Q key={q} q={q} />
          ))}
          <ul>
            {o.points.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
          {o.symbol ? (
            <p>
              <b>{L('o_symbol')}</b> · {o.symbol}
            </p>
          ) : null}
          {o.payoff ? (
            <p>
              <b>{L('o_payoff')}</b> · {o.payoff}
            </p>
          ) : null}
          <Q q={o.quote} />
          <Src s={o.src} />
        </div>
      ) : null}
    </Section>
  );
}

export function Democracy({ d, L }: P) {
  const [votes, setVotes] = useState<Ticks>({});
  const [lvl, setLvl] = useState(d.democracy.protocols[0]?.id ?? '');
  const ids = d.offices.map((o) => o.id);
  const n = countDone(votes, ids);
  const ok = twoThirds(n, ids.length);
  const pr = d.democracy.protocols.find((x) => x.id === lvl);
  return (
    <Section heading={L('dem_h')} lead={L('dem_lead')}>
      <div className={`card kg-dem${ok ? ' is-agreed' : ''}`}>
        <div className="kg-seats">
          {d.offices.map((o) => (
            <ToggleButton key={o.id} className={`kg-seat kg-o-${o.id}`} pressed={votes[o.id] === true} onClick={() => setVotes(toggleId(votes, o.id))}>
              <Emblem id={o.id} />
              <span className="kg-office-name">{o.name}</span>
              <span className="small">{votes[o.id] ? `✓ ${L('agrees')}` : L('tap_agree')}</span>
            </ToggleButton>
          ))}
        </div>
        <span className="kg-ballot" aria-hidden="true" />
        <p className="w-door-count" aria-live="polite">
          {L('agree_n', { n, total: ids.length })} · {ok ? L('dem_yes') : L('dem_no')}
        </p>
        {n ? (
          <button className="ghost" type="button" onClick={() => setVotes({})}>
            {L('dem_reset')}
          </button>
        ) : null}
      </div>
      <div className="m-grid">
        <article className="card">
          <h3>{L('chain_h')}</h3>
          <ol className="kg-chain">
            {d.democracy.chain.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ol>
        </article>
        <article className="card">
          <h3>{L('fails_h')}</h3>
          <ul>
            {d.democracy.fails.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </article>
      </div>
      <div className="card kg-proto">
        <h3>{L('proto_h')}</h3>
        <p className="small">{L('proto_lead')}</p>
        <Switch label={L('proto_h')} value={lvl} options={d.democracy.protocols.map((p) => ({ id: p.id, label: p.level }))} onChange={setLvl} />
        {pr ? (
          <div aria-live="polite">
            <p>{pr.text}</p>
            <Q q={pr.quote} />
          </div>
        ) : null}
        <Src s={d.democracy.src} />
      </div>
    </Section>
  );
}

export function Guide({ g, L, onStep }: { g: KingdomGuide; L: Lab; onStep?: (i: number) => void }) {
  const [i, setI] = useState(-1);
  const total = g.steps.length;
  const go = (n: number) => {
    const c = clampStep(n, total);
    setI(c);
    onStep?.(c >= 0 && c < total ? c : -1);
  };
  const done = i >= total;
  return (
    <div className="card kg-guide">
      <h3>
        <span aria-hidden="true">{g.emoji} </span>
        {g.name}
      </h3>
      <p className="small">{g.lead}</p>
      <ol className="kg-dots" aria-hidden="true">
        {g.steps.map((s, k) => (
          <li key={s} className={done || k < i ? 'is-done' : k === i ? 'is-now' : ''} />
        ))}
      </ol>
      {i < 0 ? (
        <div className="row row-center">
          <button className="primary" type="button" onClick={() => go(0)}>
            {L('begin')}
          </button>
        </div>
      ) : done ? (
        <div aria-live="polite">
          <p>{L('guide_done')}</p>
          {g.note ? <p className="small">{g.note}</p> : null}
          <button className="ghost" type="button" onClick={() => go(-1)}>
            {L('again')}
          </button>
        </div>
      ) : (
        <div aria-live="polite">
          <p className="kicker">{L('step_n', { n: i + 1, total })}</p>
          <p className="kg-step">{g.steps[i]}</p>
          {i === g.stay && g.minutes > 0 ? <StayTimer minutes={g.minutes} start={L('start')} pause={L('pause')} /> : null}
          <div className="row row-center">
            <button className="ghost" type="button" onClick={() => go(i - 1)}>
              {L('back')}
            </button>
            <button className="primary" type="button" onClick={() => go(i + 1)}>
              {i === total - 1 ? L('finish') : L('next')}
            </button>
          </div>
        </div>
      )}
      <Src s={g.src} />
    </div>
  );
}

export function Guides({ d, L }: P) {
  const ids = d.guides.map((g) => g.id);
  const [gid, setGid] = useStoredState('m:kingdom:guide', (r) => oneOf(r, ids, ids[0] ?? ''));
  const g = d.guides.find((x) => x.id === gid) ?? d.guides[0];
  return (
    <Section heading={L('guides_h')} lead={L('guides_lead')}>
      <Switch label={L('guides_h')} value={g?.id ?? ''} options={d.guides.map((x) => ({ id: x.id, label: x.name }))} onChange={(v) => setGid(v)} />
      {g ? <Guide key={g.id} g={g} L={L} /> : null}
    </Section>
  );
}
