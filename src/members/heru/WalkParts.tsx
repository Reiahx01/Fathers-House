/** Members Heru page sections: Walk, Quarters, Practices. */

import { useId, useState, type CSSProperties, type ReactNode } from 'react';
import { Section } from '../../components/Section';
import { ToggleButton } from '../../components/ToggleButton';
import { useStoredState } from '../../hooks/useStoredState';
import { booleanRecord, stringRecord } from '../../core/guards';
import { StayTimer } from '../HeavenJourney';
import { Sources, Switch } from '../parts';
import { dirSlot, triedCount } from '../heruStore';
import type { HeruData } from '../types';
import { WALK_STEPS, JarArt, type Lab } from './shared';

export function Walk({ d, L, mine, mins, setMins }: { d: HeruData; L: Lab; mine: string; mins: number; setMins: (n: number) => boolean }) {
  const base = useId();
  const [pick, setPick] = useState('');
  const [i, setI] = useState(-1);
  const [notes, setNotes] = useStoredState('m:heru:walk', stringRecord);
  const s = d.sons.find((x) => x.id === (pick || mine)) ?? d.sons[0];
  if (!s) return null;
  const note = (k: string) => notes[`${s.id}:${k}`] ?? '';
  const put = (k: string, v: string) => setNotes({ ...notes, [`${s.id}:${k}`]: v.slice(0, 4000) });
  const steps: ReactNode[] = [
    <div key="meet">
      <p className="hr-short">{s.short}</p>
      <p>{L('walk_0_line', { head: s.head, organ: s.organ, element: `${s.elEmoji} ${s.element}`, color: s.color })}</p>
    </div>,
    s.asks.map((a) => <p key={a}>{a}</p>),
    s.quotes.map((q) => (
      <p key={q} className="m-quote">
        “{q}”
      </p>
    )),
    <div key="intent" className="m-prompt">
      <label htmlFor={`${base}-in`}>
        {L('intent_label')}: <b>{s.intent}</b>
      </label>
      <textarea id={`${base}-in`} maxLength={4000} value={note('intent')} onChange={(e) => put('intent', e.target.value)} />
      <p className="small">{L('intent_note')}</p>
    </div>,
    <div key="pray">
      <p className="hr-short">{s.aim}</p>
      <StayTimer key={`${s.id}-${mins}`} minutes={mins} start={L('start')} pause={L('pause')} />
    </div>,
  ];
  let body: ReactNode;
  if (i < 0) {
    body = (
      <>
        <div className="row row-center" role="group" aria-label={L('walk_pick')}>
          {d.sons.map((x) => (
            <ToggleButton key={x.id} className="chip" pressed={x.id === s.id} onClick={() => setPick(x.id)}>
              {x.n} · {x.name}
            </ToggleButton>
          ))}
        </div>
        <div className="row row-center" role="group" aria-label={L('min_label')}>
          {d.walk.minutes.map((m) => (
            <ToggleButton key={m} className="chip" pressed={m === mins} onClick={() => setMins(m)}>
              {L('min_n', { n: m })}
            </ToggleButton>
          ))}
        </div>
        <p className="small">{L('min_note')}</p>
        <div className="row row-center">
          <button className="primary" type="button" onClick={() => setI(0)}>
            {L('begin')}
          </button>
        </div>
      </>
    );
  } else if (i >= WALK_STEPS) {
    body = (
      <div className="m-prompt">
        <h3>{L('came_h')}</h3>
        <p className="small">{L('came_lead')}</p>
        <label htmlFor={`${base}-came`}>{L('came_label')}</label>
        <textarea id={`${base}-came`} maxLength={4000} value={note('came')} onChange={(e) => put('came', e.target.value)} />
        <button className="ghost" type="button" onClick={() => setI(-1)}>
          {L('again')}
        </button>
      </div>
    );
  } else {
    body = (
      <>
        <p className="kicker">{L('step_n', { n: i + 1, total: WALK_STEPS })}</p>
        <h3>{L(`walk_${i}`)}</h3>
        {steps[i]}
        <div className="row row-center">
          <button className="ghost" type="button" onClick={() => setI(i - 1)}>
            ‹ {L('back')}
          </button>
          <button className="primary" type="button" onClick={() => setI(i + 1)}>
            {i === WALK_STEPS - 1 ? L('finish') : `${L('next')} ›`}
          </button>
        </div>
      </>
    );
  }
  return (
    <Section heading={L('walk_h')} lead={L('walk_lead')}>
      <div className="card hr-walk" style={{ '--c': s.css, '--p': Math.max(0, Math.min(i, WALK_STEPS)) / WALK_STEPS } as CSSProperties}>
        <div className="hr-walk-art">
          <JarArt s={s} glyph={s.elEmoji} />
          <p className="hr-jar-name">{s.name}</p>
        </div>
        <div aria-live="polite">{body}</div>
      </div>
    </Section>
  );
}

export function Quarters({ d, L }: { d: HeruData; L: Lab }) {
  const [view, setView] = useState<'eg' | 'his'>('eg');
  const [limb, setLimb] = useState('');
  const lim = d.botd.body.limbs.find((x) => x.id === limb);
  const names = lim ? lim.sons.map((id) => d.sons.find((s) => s.id === id)?.name ?? id).join(' · ') : '';
  return (
    <Section heading={L('botd_h')} lead={L('botd_lead')}>
      <div className="hr-two">
        <div className="card">
          <h3>{L('quarters_h')}</h3>
          <Switch label={L('dir_label')} value={view} options={[{ id: 'eg', label: L('dir_eg') }, { id: 'his', label: L('dir_his') }]} onChange={setView} />
          <div className="hr-compass" aria-live="polite">
            <span className="hr-rose" aria-hidden="true" />
            {d.sons.map((s) => {
              const dir = view === 'eg' ? s.dirEg : s.dirHis;
              const slot = dirSlot(dir);
              return slot ? (
                <span key={s.id} className={`hr-q hr-q-${slot}`} style={{ '--c': s.css } as CSSProperties}>
                  <b>{dir}</b> {s.name}
                </span>
              ) : null;
            })}
          </div>
          <p className="small">{L(view === 'eg' ? 'dir_eg_note' : 'dir_his_note')}</p>
        </div>
        <div className="card">
          <h3>{L('body_h')}</h3>
          <div className={`hr-fig${lim ? ` is-${lim.id}` : ''}`} aria-hidden="true">
            <span className="hr-fig-head" />
            <span className="hr-fig-torso" />
            <span className="hr-fig-arm hr-l" />
            <span className="hr-fig-arm hr-r" />
            <span className="hr-fig-leg hr-l" />
            <span className="hr-fig-leg hr-r" />
          </div>
          <div className="row row-center">
            {d.botd.body.limbs.map((x) => (
              <ToggleButton key={x.id} className="chip" pressed={limb === x.id} onClick={() => setLimb(limb === x.id ? '' : x.id)}>
                {x.name}
              </ToggleButton>
            ))}
          </div>
          <p aria-live="polite">{lim ? L('limb_line', { limb: lim.name, names }) : d.botd.body.text}</p>
          <p className="m-quote">“{d.botd.body.quote}”</p>
        </div>
      </div>
      <div className="m-grid">
        {d.botd.cards.map((c) => (
          <article key={c.id} className="card">
            <h3>{c.title}</h3>
            <p>{c.text}</p>
            {c.quote ? <p className="m-quote">“{c.quote}”</p> : null}
          </article>
        ))}
      </div>
      <Sources src={d.botd.src} />
    </Section>
  );
}

export function Practices({ d, L, mins }: { d: HeruData; L: Lab; mins: number }) {
  const [tried, setTried] = useStoredState('m:heru:tried', booleanRecord);
  const n = triedCount(
    tried,
    d.practices.map((x) => x.id),
  );
  return (
    <Section heading={L('practices_h')} lead={L('practices_lead')}>
      <p className="small" aria-live="polite">
        {L('tried_n', { n, total: d.practices.length })}
      </p>
      <div className="m-grid">
        {d.practices.map((x) => {
          const son = d.sons.find((s) => s.id === x.son);
          return (
            <article key={x.id} className={`card hr-practice${tried[x.id] ? ' hr-tried' : ''}`} style={{ '--c': son?.css ?? 'var(--accent)' } as CSSProperties}>
              <h3>
                <span aria-hidden="true">{x.emoji} </span>
                {x.name}
              </h3>
              <p>{x.text}</p>
              <p className="small">{x.src}</p>
              {x.timed ? <StayTimer minutes={mins} start={L('start')} pause={L('pause')} /> : null}
              <ToggleButton className="chip" pressed={tried[x.id] === true} onClick={() => setTried({ ...tried, [x.id]: !tried[x.id] })}>
                {tried[x.id] ? `✓ ${L('tried')}` : L('mark_tried')}
              </ToggleButton>
            </article>
          );
        })}
      </div>
    </Section>
  );
}
