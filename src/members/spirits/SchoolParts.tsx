/** Members Spirits page sections: School, Tracker. */

import { useId, useState } from 'react';
import { Section } from '../../components/Section';
import { ToggleButton } from '../../components/ToggleButton';
import { useStoredState } from '../../hooks/useStoredState';
import { Sources, Switch } from '../parts';
import { countWhere, entryOf, nextToMeet, parseChoice, updateEntry, weekPlan, type PlanMode } from '../spiritsStore';
import { tint, Flame, type P, type LogP } from './shared';

export function School({ d, L }: P) {
  const [i, setI] = useState(0);
  const [stop, setStop] = useState(d.school.path[0]?.id ?? '');
  const steps = d.school.adoption;
  const st = d.school.path.find((x) => x.id === stop);
  return (
    <Section heading={L('school_h')} lead={L('school_lead')}>
      <div className={`card ss-adopt is-s${i}`}>
        <div className="ss-scrolls" aria-hidden="true">
          <span className="ss-crown">👑</span>
          <span className="ss-scroll ss-old" />
          <span className="ss-scroll ss-new">
            <span className="ss-sigs">
              {d.spirits.map((x) => (
                <i key={x.id} style={tint(x.color)} />
              ))}
            </span>
          </span>
        </div>
        <div aria-live="polite">
          <p className="kicker">{L('step_n', { n: i + 1, total: steps.length })}</p>
          <p className="ss-big">{steps[i]}</p>
        </div>
        <div className="row row-center">
          <button className="ghost" type="button" disabled={i === 0} onClick={() => setI(i - 1)}>
            {L('back')}
          </button>
          <button className="primary" type="button" disabled={i >= steps.length - 1} onClick={() => setI(i + 1)}>
            {L('next')}
          </button>
        </div>
        <p className="small">{d.school.credit}</p>
      </div>
      <h3>{L('path_h')}</h3>
      <ol className="ss-path">
        {d.school.path.map((x, k) => (
          <li key={x.id}>
            <ToggleButton className={`ss-stop${k === d.school.path.length - 1 ? ' is-grad' : ''}`} pressed={stop === x.id} onClick={() => setStop(x.id)}>
              {x.title}
            </ToggleButton>
          </li>
        ))}
      </ol>
      {st ? (
        <p className="card" aria-live="polite">
          {st.text}
        </p>
      ) : null}
      <h3>{L('faq_h')}</h3>
      <div className="ss-facts">
        {d.school.faq.map((f) => (
          <details key={f.q} className="card ss-fact">
            <summary>{f.q}</summary>
            <p>{f.a}</p>
          </details>
        ))}
      </div>
      <Sources src={d.school.src} />
    </Section>
  );
}

export function Tracker({ d, L, log, setLog }: LogP) {
  const base = useId();
  const ids = d.spirits.map((x) => x.id);
  const [mode, setMode] = useStoredState<PlanMode>('m:spirits:plan', (r) => parseChoice<PlanMode>(r, ['one', 'pairs'], 'one'));
  const [sure, setSure] = useState(false);
  const met = countWhere(log, ids, 'met');
  const bap = countWhere(log, ids, 'baptized');
  const next = nextToMeet(log, ids);
  const byId = (id: string) => d.spirits.find((x) => x.id === id);
  return (
    <Section heading={L('track_h')} lead={L('track_lead')}>
      <p className="w-door-count" aria-live="polite">
        {L('track_n', { met, bap, total: ids.length })}
        {next ? ` · ${L('track_next', { name: byId(next)?.short ?? '' })}` : ''}
      </p>
      <ul className="ss-track">
        {d.spirits.map((x) => {
          const e = entryOf(log, x.id);
          return (
            <li key={x.id} className="card ss-row" style={tint(x.color)}>
              <div className="ss-row-h">
                <Flame c={x.color} lit={e.met || e.baptized} />
                <h3>{x.name}</h3>
              </div>
              <div className="row">
                <ToggleButton className="chip" pressed={e.met} onClick={() => setLog(updateEntry(log, x.id, { met: !e.met }))}>
                  {e.met ? `✓ ${L('met')}` : L('mark_met')}
                </ToggleButton>
                <ToggleButton className="chip" pressed={e.baptized} onClick={() => setLog(updateEntry(log, x.id, { baptized: !e.baptized }))}>
                  {e.baptized ? `✓ ${L('baptized')}` : L('mark_baptized')}
                </ToggleButton>
              </div>
              <label className="small" htmlFor={`${base}-${x.id}`}>
                {L('note_label')}
              </label>
              <textarea id={`${base}-${x.id}`} maxLength={2000} value={e.note} onChange={(ev) => setLog(updateEntry(log, x.id, { note: ev.target.value }))} />
            </li>
          );
        })}
      </ul>
      <p className="small">{L('device_only')}</p>
      {met || bap || Object.values(log).some((e) => e.note) ? (
        <button
          className="ghost"
          type="button"
          onClick={() => {
            if (sure) {
              setLog({});
              setSure(false);
            } else setSure(true);
          }}
        >
          {sure ? L('track_reset_sure') : L('track_reset')}
        </button>
      ) : null}
      <h3>{L('plan_h')}</h3>
      <Switch label={L('plan_h')} value={mode} options={[{ id: 'one', label: L('plan_one') }, { id: 'pairs', label: L('plan_pairs') }]} onChange={setMode} />
      <ol className="ss-plan">
        {weekPlan(d.teams, mode).map((day, k) => (
          <li key={k} className={day.every((id) => entryOf(log, id).met) ? 'is-done' : ''}>
            <span className="ss-day">{L('day_n', { n: k + 1 })}</span>
            {day.map((id) => (
              <span key={id} className="ss-tag" style={tint(byId(id)?.color ?? '#ffffff')}>
                {byId(id)?.short ?? id}
              </span>
            ))}
          </li>
        ))}
      </ol>
      <p className="small">{mode === 'one' ? L('plan_one_note') : L('plan_pairs_note')}</p>
      <p className="small">{L('weekly_note')}</p>
    </Section>
  );
}
