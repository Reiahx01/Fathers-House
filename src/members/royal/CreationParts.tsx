/** Members Royal page sections: Creation, Tree. */

import { useState, type ReactNode } from 'react';
import { Section } from '../../components/Section';
import { ToggleButton } from '../../components/ToggleButton';
import { useStoredState } from '../../hooks/useStoredState';
import { booleanRecord } from '../../core/guards';
import { template } from '../../core/format';
import { Switch } from '../parts';
import { membersHref } from '../route';
import { MAX_DEPTH, childrenOf, clampStep, progress, rootsOf, wifeOf } from '../royalStore';
import type { RoyalData, RoyalMember } from '../types';
import { type Lab } from './shared';

export function Creation({ d, L }: { d: RoyalData; L: Lab }) {
  const [i, setI] = useState(0);
  const [read, setRead] = useState<'a' | 'b'>('a');
  const steps = d.creation.steps;
  const at = clampStep(i, steps.length);
  const s = steps[at];
  const art = ['is-split', 'is-son', 'is-worlds', 'is-adam', 'is-forgot'].filter((_, k) => at > k).join(' ');
  return (
    <Section heading={L('creation_h')} lead={L('creation_lead')}>
      <div className="card ry-creation">
        <div className={`ry-genesis ${art}`} aria-hidden="true">
          <span className="ry-ring ry-ring-3" />
          <span className="ry-ring ry-ring-2" />
          <span className="ry-ring ry-ring-1" />
          <span className="ry-g ry-g-all" />
          <span className="ry-g ry-g-f" />
          <span className="ry-g ry-g-m" />
          <span className="ry-g ry-g-s" />
          <span className="ry-adam">
            <span />
            <span />
          </span>
        </div>
        <ol className="ry-dots" aria-hidden="true">
          {steps.map((x, k) => (
            <li key={x.id} className={k < at ? 'is-done' : k === at ? 'is-here' : ''} />
          ))}
        </ol>
        {s ? (
          <div aria-live="polite">
            <p className="kicker">{template(L('step_n'), { n: at + 1, total: steps.length })}</p>
            <h3>{s.title}</h3>
            <p>{s.text}</p>
            {s.quote ? <p className="m-quote">“{s.quote}”</p> : null}
            {s.alt ? <p className="small">{s.alt}</p> : null}
          </div>
        ) : null}
        <div className="row row-center">
          <button className="ghost" type="button" disabled={at === 0} onClick={() => setI(at - 1)}>
            {L('back')}
          </button>
          {at < steps.length - 1 ? (
            <button className="primary" type="button" onClick={() => setI(at + 1)}>
              {L('next')}
            </button>
          ) : (
            <button className="ghost" type="button" onClick={() => setI(0)}>
              {L('again')}
            </button>
          )}
        </div>
      </div>
      <div className="card ry-worlds">
        <h3>{L('worlds_h')}</h3>
        <Switch label={L('worlds_h')} value={read} options={[{ id: 'a', label: L('reading_a') }, { id: 'b', label: L('reading_b') }]} onChange={setRead} />
        <dl className="ry-dl" aria-live="polite">
          {d.creation.worlds.map((w) => (
            <div key={w.id} className={`ry-world ry-wd-${w.id}`}>
              <dt>{w.name}</dt>
              <dd>{read === 'a' ? w.a : w.b}</dd>
            </div>
          ))}
        </dl>
      </div>
    </Section>
  );
}

export function Tree({ d, L }: { d: RoyalData; L: Lab }) {
  const all = d.family.members;
  const [sel, setSel] = useState(all[0]?.id ?? '');
  const [known, setKnown] = useStoredState('m:royal:known', booleanRecord);
  const m = all.find((x) => x.id === sel);
  const p = progress(known, all.map((x) => x.id));
  const node = (x: RoyalMember) => (
    <ToggleButton className={`ry-node ry-n-${x.id}${known[x.id] ? ' is-known' : ''}${x.first ? ' is-first' : ''}`} pressed={sel === x.id} onClick={() => setSel(x.id)}>
      <span className="ry-medal" aria-hidden="true">
        {x.emoji}
      </span>
      <span className="ry-node-n">
        {known[x.id] ? '✓ ' : ''}
        {x.name}
      </span>
      <span className="ry-node-r">{x.role}</span>
    </ToggleButton>
  );
  const branch = (x: RoyalMember, depth: number): ReactNode => {
    const w = wifeOf(all, x.id);
    const kids = depth < MAX_DEPTH ? childrenOf(all, x.id) : [];
    return (
      <li key={x.id}>
        <div className="ry-couple">
          {node(x)}
          {w ? (
            <>
              <span className="ry-wed" aria-hidden="true">
                ⚭
              </span>
              {node(w)}
            </>
          ) : null}
        </div>
        {kids.length ? <ul>{kids.map((k) => branch(k, depth + 1))}</ul> : null}
      </li>
    );
  };
  return (
    <Section heading={L('tree_h')} lead={L('tree_lead')}>
      <div className="ry-tree-wrap" role="region" aria-label={L('tree_h')}>
        <ul className="ry-tree">{rootsOf(all).map((x) => branch(x, 0))}</ul>
      </div>
      <p className="small ry-legend">
        <span className="ry-key-first" aria-hidden="true" /> {L('first_key')}
      </p>
      {m ? (
        <article className={`card ry-member ry-n-${m.id}`} aria-live="polite">
          <p className="kicker">{m.role}</p>
          <h3>
            <span aria-hidden="true">{m.emoji} </span>
            {m.name}
          </h3>
          {m.aka ? <p className="small">{template(L('aka'), { names: m.aka })}</p> : null}
          <p>{m.text}</p>
          {m.quotes.map((q) => (
            <p key={q} className="m-quote">
              “{q}”
            </p>
          ))}
          {m.elsewhere ? (
            <p className="small ry-else">
              <strong>{L('elsewhere')}</strong> {m.elsewhere}
            </p>
          ) : null}
          <div className="row">
            <ToggleButton className="chip" pressed={known[m.id] === true} onClick={() => setKnown({ ...known, [m.id]: !known[m.id] })}>
              {known[m.id] ? `✓ ${L('known')}` : L('mark_known')}
            </ToggleButton>
          </div>
        </article>
      ) : null}
      <p className="small" aria-live="polite">
        {p.n === p.total && p.total ? L('known_all') : template(L('known_n'), { n: p.n, total: p.total })}
      </p>
      <a className="card ry-cultures" href={membersHref('family')}>
        <span aria-hidden="true">🌍 </span>
        <span>
          <strong>{L('cultures_h')}</strong>
          <span className="small"> {L('cultures_lead')}</span>
        </span>
        <span aria-hidden="true"> →</span>
      </a>
    </Section>
  );
}
