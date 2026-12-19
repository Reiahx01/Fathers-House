/** Members Energies page sections: Exercises, Mastery. */

import { useId, useState, type CSSProperties } from 'react';
import { Section } from '../../components/Section';
import { ToggleButton } from '../../components/ToggleButton';
import { useStoredState } from '../../hooks/useStoredState';
import { stringRecord } from '../../core/guards';
import { StayTimer } from '../HeavenJourney';
import { filterExercises, mastery, share, type ExFilter, type ExWorld } from '../energiesStore';
import type { EnergiesData } from '../types';
import { type Lab, type Tried } from './shared';

export function Exercises({ d, L, tried, setTried }: { d: EnergiesData; L: Lab; tried: Tried; setTried: (n: Tried) => boolean }) {
  const base = useId();
  const [filter, setFilter] = useState<ExFilter>('');
  const [open, setOpen] = useState('');
  const [i, setI] = useState(0);
  const [felt, setFelt] = useStoredState('m:energies:felt', stringRecord);
  const shown = filterExercises(d.exercises, filter);
  const ex = d.exercises.find((x) => x.id === open);
  const total = ex?.steps.length ?? 0;
  const tag = (w: ExWorld) => (w === 'any' ? L('world_any') : w === 'all' ? L('world_all') : (d.flows.find((f) => f.id === w)?.name ?? w));
  return (
    <Section heading={L('ex_h')} lead={L('ex_lead')}>
      <div className="chips" role="group" aria-label={L('ex_filter')}>
        <ToggleButton className="chip" pressed={filter === ''} onClick={() => setFilter('')}>
          {L('f_all')}
        </ToggleButton>
        {d.flows.map((f) => (
          <ToggleButton key={f.id} className="chip" pressed={filter === f.id} onClick={() => setFilter(f.id)}>
            <span aria-hidden="true">{f.emoji} </span>
            {f.name}
          </ToggleButton>
        ))}
      </div>
      <ul className="eg-exlist">
        {shown.map((x) => (
          <li key={x.id}>
            <ToggleButton
              className={`card eg-ex eg-${x.world}${tried[x.id] ? ' is-tried' : ''}`}
              pressed={open === x.id}
              onClick={() => {
                setOpen(x.id);
                setI(0);
              }}
            >
              <span className="eg-ex-e" aria-hidden="true">
                {x.emoji}
              </span>
              <span className="eg-ex-n">{x.name}</span>
              <span className="small">
                {tag(x.world)}
                {tried[x.id] ? ` · ✓ ${L('tried')}` : ''}
              </span>
            </ToggleButton>
          </li>
        ))}
      </ul>
      {ex ? (
        <div className={`card eg-player eg-${ex.world}`}>
          <span className="eg-orb" aria-hidden="true" style={{ '--p': share(i, total) } as CSSProperties} />
          <h3>
            <span aria-hidden="true">{ex.emoji} </span>
            {ex.name}
          </h3>
          <div aria-live="polite">
            <p className="kicker">{i < total ? L('step_n', { n: i + 1, total }) : L('stay_h')}</p>
            <p className="eg-step">{i < total ? ex.steps[i] : L('ex_done')}</p>
          </div>
          {ex.note ? <p className="small eg-note">{ex.note}</p> : null}
          {i >= total ? (
            <>
              <StayTimer key={ex.id} minutes={ex.minutes} start={L('start')} pause={L('pause')} />
              <p className="small">{L('timer_note')}</p>
              <div className="m-prompt">
                <label htmlFor={`${base}-felt`}>{L('felt_label')}</label>
                <textarea id={`${base}-felt`} maxLength={2000} value={felt[ex.id] ?? ''} onChange={(e) => setFelt({ ...felt, [ex.id]: e.target.value })} />
              </div>
              <p className="small">{L('device_only')}</p>
            </>
          ) : null}
          <div className="row row-center">
            <button className="ghost" type="button" disabled={i === 0} onClick={() => setI(i - 1)}>
              {L('back')}
            </button>
            {i < total ? (
              <button className="primary" type="button" onClick={() => setI(i + 1)}>
                {i === total - 1 ? L('finish') : L('next')}
              </button>
            ) : (
              <button className="ghost" type="button" onClick={() => setI(0)}>
                {L('again')}
              </button>
            )}
            <ToggleButton className="chip" pressed={tried[ex.id] === true} onClick={() => setTried({ ...tried, [ex.id]: !tried[ex.id] })}>
              {tried[ex.id] ? `✓ ${L('tried')}` : L('mark_tried')}
            </ToggleButton>
            <button className="ghost" type="button" onClick={() => setOpen('')}>
              {L('ex_close')}
            </button>
          </div>
          <p className="small">{ex.src}</p>
        </div>
      ) : null}
      <details className="card eg-feel">
        <summary>{L('feel_h')}</summary>
        {d.feel.map((x) => (
          <div key={x.title}>
            <h3>{x.title}</h3>
            <p>{x.text}</p>
            <p className="small">{x.src}</p>
          </div>
        ))}
      </details>
    </Section>
  );
}

export function Mastery({ d, L, tried }: { d: EnergiesData; L: Lab; tried: Tried }) {
  const m = mastery(d.exercises, tried);
  return (
    <Section heading={L('mastery_h')} lead={L('mastery_lead')}>
      <div className="card eg-mastery">
        <p className="m-quote">“{d.mastery.quote}”</p>
        <ul className="eg-tubes">
          {d.mastery.paths.map((p) => (
            <li key={p.id} className={`eg-${p.id}`}>
              <span className="eg-tube" aria-hidden="true">
                <span style={{ '--p': share(m[p.id].n, m[p.id].total) } as CSSProperties} />
              </span>
              <b>{p.part}</b>
              <span className="small">{p.way}</span>
              <span className="small">{L('mastery_n', { n: m[p.id].n, total: m[p.id].total })}</span>
            </li>
          ))}
        </ul>
      </div>
      <ul className="eg-points">
        {d.mastery.points.map((p) => (
          <li key={p.text}>
            {p.text} <span className="small">· {p.src}</span>
          </li>
        ))}
      </ul>
    </Section>
  );
}
