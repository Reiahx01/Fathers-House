/** Members Spirits page sections: Meet, Runs, Others. */

import { useId, useMemo, useState, type CSSProperties } from 'react';
import { Section } from '../../components/Section';
import { ToggleButton } from '../../components/ToggleButton';
import { useStoredState } from '../../hooks/useStoredState';
import { template } from '../../core/format';
import { StayTimer } from '../HeavenJourney';
import { Sources } from '../parts';
import { entryOf, litThrough, markMet, parseMinutes, runSteps, teamOf, updateEntry } from '../spiritsStore';
import type { SpiritsData } from '../types';
import { tint, Flame, type P, type LogP } from './shared';

export function Meet({ d, L, log, setLog }: LogP) {
  const base = useId();
  const [who, setWho] = useState(d.spirits[0]?.id ?? '');
  const [pair, setPair] = useState(false);
  const [mins, setMins] = useStoredState('m:spirits:mins', (r) => parseMinutes(r, d.meet.minutes, 10));
  const [i, setI] = useState(-1);
  const s = d.spirits.find((x) => x.id === who);
  const team = pair ? teamOf(d.teams, who) : [who];
  const names = team.map((id) => d.spirits.find((x) => x.id === id)?.call ?? id).join(', ');
  const steps = d.meet.steps;
  const done = i >= steps.length;
  const e = entryOf(log, who);
  const p = steps.length ? Math.min(1, Math.max(0, i + 1) / steps.length) : 0;
  return (
    <Section heading={L('meet_h')} lead={L('meet_lead')}>
      <div className="card ss-meet" style={{ '--c': s?.color ?? '#ffffff', '--p': p } as CSSProperties}>
        <div className="ss-walk" aria-hidden="true">
          <span className="ss-curtain" />
          <span className="ss-big-flame" />
        </div>
        {i < 0 ? (
          <>
            <p>{L('meet_pick')}</p>
            <div className="ss-origins" role="group" aria-label={L('meet_pick')}>
              {d.spirits.map((x) => (
                <ToggleButton key={x.id} className="chip" style={tint(x.color)} pressed={who === x.id} onClick={() => setWho(x.id)}>
                  {x.short}
                </ToggleButton>
              ))}
            </div>
            {teamOf(d.teams, who).length > 1 ? (
              <ToggleButton className="chip" pressed={pair} onClick={() => setPair(!pair)}>
                {pair ? `✓ ${L('with_pair')}` : L('with_pair')}
              </ToggleButton>
            ) : null}
            <p className="small">{L('minutes_label')}</p>
            <div className="ss-origins" role="group" aria-label={L('minutes_label')}>
              {d.meet.minutes.map((m) => (
                <ToggleButton key={m} className="chip" pressed={mins === m} onClick={() => setMins(m)}>
                  {L('min_n', { n: m })}
                </ToggleButton>
              ))}
            </div>
            <div className="row row-center">
              <button className="primary" type="button" onClick={() => setI(0)}>
                {L('begin')}
              </button>
            </div>
          </>
        ) : done ? (
          <div className="m-prompt">
            <p aria-live="polite">{L('meet_done', { name: names })}</p>
            <label htmlFor={`${base}-n`}>{L('meet_note')}</label>
            <textarea id={`${base}-n`} maxLength={2000} value={e.note} onChange={(ev) => setLog(updateEntry(log, who, { note: ev.target.value }))} />
            <p className="small">{L('device_only')}</p>
            <button className="ghost" type="button" onClick={() => setI(-1)}>
              {L('again')}
            </button>
          </div>
        ) : (
          <div aria-live="polite">
            <p className="kicker">{L('step_n', { n: i + 1, total: steps.length })}</p>
            <p className="ss-big">{template(steps[i] ?? '', { name: names })}</p>
            {i === d.meet.stay ? <StayTimer key={`${who}-${mins}`} minutes={mins} start={L('start')} pause={L('pause')} /> : null}
            <div className="row row-center">
              <button className="ghost" type="button" onClick={() => setI(i - 1)}>
                {L('back')}
              </button>
              <button
                className="primary"
                type="button"
                onClick={() => {
                  if (i === steps.length - 1) setLog(markMet(log, team));
                  setI(i + 1);
                }}
              >
                {i === steps.length - 1 ? L('finish') : L('next')}
              </button>
            </div>
          </div>
        )}
      </div>
      <details className="card ss-more">
        <summary>{L('where_h')}</summary>
        <ul className="ss-points">
          {d.meet.points.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
        <Sources src={d.meet.src} />
      </details>
    </Section>
  );
}

export function Runs({ d, L }: P) {
  const [rid, setRid] = useState(d.runs[0]?.id ?? '');
  const [i, setI] = useState(-1);
  const [mins, setMins] = useState(d.runMinutes[0] ?? 1);
  const run = d.runs.find((x) => x.id === rid);
  const steps = useMemo(() => (run ? runSteps(run, d.spirits) : []), [run, d.spirits]);
  const step = steps[i];
  const lit = i >= steps.length ? d.spirits.map((x) => x.id) : litThrough(steps, i);
  const sp = step?.id ? d.spirits.find((x) => x.id === step.id) : undefined;
  const pick = (id: string) => {
    setRid(id);
    setI(-1);
  };
  return (
    <Section heading={L('runs_h')} lead={L('runs_lead')}>
      <div className="ss-origins" role="group" aria-label={L('runs_h')}>
        {d.runs.map((x) => (
          <ToggleButton key={x.id} className="chip" pressed={rid === x.id} onClick={() => pick(x.id)}>
            <span aria-hidden="true">{x.emoji} </span>
            {x.name}
          </ToggleButton>
        ))}
      </div>
      {run ? (
        <div className={`card ss-run${i >= steps.length ? ' is-white' : ''}`}>
          <div className="ss-runrow" aria-hidden="true">
            {d.spirits.map((x) => (
              <Flame key={x.id} c={x.color} lit={lit.includes(x.id)} />
            ))}
          </div>
          {i < 0 ? (
            <>
              <p>{run.intro}</p>
              <p className="small">{L('minutes_label')}</p>
              <div className="ss-origins" role="group" aria-label={L('minutes_label')}>
                {d.runMinutes.map((m) => (
                  <ToggleButton key={m} className="chip" pressed={mins === m} onClick={() => setMins(m)}>
                    {L('min_n', { n: m })}
                  </ToggleButton>
                ))}
              </div>
              <p className="small">→ {run.src}</p>
              <div className="row row-center">
                <button className="primary" type="button" onClick={() => setI(0)}>
                  {L('begin')}
                </button>
              </div>
            </>
          ) : step ? (
            <div aria-live="polite">
              <p className="kicker">{L('step_n', { n: i + 1, total: steps.length })}</p>
              <p className="ss-big">{step.text}</p>
              {run.showNotes && sp?.tongues ? <p className="small">{sp.tongues}</p> : null}
              {step.id ? <StayTimer key={`${rid}-${i}-${mins}`} minutes={mins} start={L('start')} pause={L('pause')} /> : null}
              <div className="row row-center">
                <button className="ghost" type="button" onClick={() => setI(i - 1)}>
                  {L('back')}
                </button>
                <button className="primary" type="button" onClick={() => setI(i + 1)}>
                  {i === steps.length - 1 ? L('finish') : L('next')}
                </button>
              </div>
            </div>
          ) : (
            <div aria-live="polite">
              <p className="ss-big">{L('run_done')}</p>
              <button className="ghost" type="button" onClick={() => setI(-1)}>
                {L('again')}
              </button>
            </div>
          )}
        </div>
      ) : null}
      <details className="card ss-more">
        <summary>{L('baptism_h')}</summary>
        <ul className="ss-points">
          {d.baptism.points.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
        <Sources src={d.baptism.src} />
      </details>
    </Section>
  );
}

export function Others({ d, L }: P) {
  const list = (items: SpiritsData['others']) => (
    <div className="m-grid">
      {items.map((x) => (
        <article key={x.name} className="card ss-other">
          <h3>
            <span className="ss-star" aria-hidden="true" />
            {x.name}
          </h3>
          <p>{x.text}</p>
          <p className="small">→ {x.src}</p>
        </article>
      ))}
    </div>
  );
  return (
    <Section heading={L('others_h')} lead={L('others_lead')}>
      {list(d.others)}
      <h3>{L('texts_h')}</h3>
      <p className="small">{L('texts_lead')}</p>
      {list(d.texts)}
    </Section>
  );
}
