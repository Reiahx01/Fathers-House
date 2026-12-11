/**
 * The being workshop: design a created being, check it against his principles, walk the making
 * steps, and keep a roster of your beings with their status and fruit. Saved on this device only.
 */

import { useId, useState } from 'react';
import { ToggleButton } from '../components/ToggleButton';
import { useStoredState } from '../hooks/useStoredState';
import { template } from '../core/format';
import { addBeing, addLog, parseBeings, readiness, removeBeing, setStatus, type Being } from './beingsStore';
import type { BuilderData, BuilderTemplate } from './types';

const EMPTY = { name: '', job: '', realms: [] as string[], form: '', ball: false, personality: '', abilities: '' };

function Roster({ data, beings, save }: { data: BuilderData; beings: Being[]; save: (b: Being[]) => boolean }) {
  const L = (k: string) => data.labels[k] ?? '';
  const [notes, setNotes] = useState<Record<string, string>>({});
  const realmName = (id: string) => data.realms.find((r) => r.id === id)?.name ?? id;
  if (!beings.length) return <p className="small">{L('roster_empty')}</p>;
  return (
    <ul className="bw-roster">
      {beings.map((b) => (
        <li key={b.id} className="card bw-being">
          <div className="bw-being-head">
            <h4>
              {b.ball ? '🔆 ' : '🪽 '}
              {b.name}
            </h4>
            <span className="small">{template(L('made_on'), { date: b.created.slice(0, 10) })}</span>
          </div>
          <p>
            <b>{L('f_job')}:</b> {b.job}
          </p>
          <p className="small">
            {b.realms.map(realmName).join(' · ')}
            {b.form ? ` · ${b.form}` : ''}
          </p>
          {b.personality ? (
            <p className="small">
              <b>{L('f_personality')}:</b> {b.personality}
            </p>
          ) : null}
          {b.abilities ? (
            <p className="small">
              <b>{L('f_abilities')}:</b> {b.abilities}
            </p>
          ) : null}
          <div className="chips" role="group" aria-label={template(L('status_of'), { name: b.name })}>
            {data.statuses.map((s) => (
              <ToggleButton key={s.id} className="chip" pressed={b.status === s.id} onClick={() => save(setStatus(beings, b.id, s.id))}>
                {s.label}
              </ToggleButton>
            ))}
          </div>
          <form
            className="row bw-log-add"
            onSubmit={(e) => {
              e.preventDefault();
              save(addLog(beings, b.id, notes[b.id] ?? '', new Date()));
              setNotes({ ...notes, [b.id]: '' });
            }}
          >
            <label className="sr-only" htmlFor={`bw-log-${b.id}`}>
              {L('log_label')}
            </label>
            <input id={`bw-log-${b.id}`} type="text" maxLength={1000} placeholder={L('log_placeholder')} value={notes[b.id] ?? ''} onChange={(e) => setNotes({ ...notes, [b.id]: e.target.value })} />
            <button className="ghost" type="submit" disabled={!(notes[b.id] ?? '').trim()}>
              {L('log_add')}
            </button>
          </form>
          {b.log.length ? (
            <ul className="bw-log">
              {b.log.map((e) => (
                <li key={e.at}>
                  <b>{e.at.slice(0, 10)}</b> {e.text}
                </li>
              ))}
            </ul>
          ) : null}
          <button
            className="ghost bw-delete"
            type="button"
            onClick={() => {
              if (globalThis.confirm?.(template(L('delete_q'), { name: b.name }))) save(removeBeing(beings, b.id));
            }}
          >
            {L('delete')}
          </button>
        </li>
      ))}
    </ul>
  );
}

export function BeingWorkshop({ data }: { data: BuilderData }) {
  const L = (k: string) => data.labels[k] ?? '';
  const base = useId();
  const realmIds = data.realms.map((r) => r.id);
  const statusIds = data.statuses.map((s) => s.id);
  const [beings, setBeings] = useStoredState('m:beings', (r) => parseBeings(r, realmIds, statusIds));
  const [d, setD] = useState({ ...EMPTY });
  const [checks, setChecks] = useState({ ceiling: false, budget: false, calm: false });
  const [ver, setVer] = useState(data.versions[0]?.id ?? '');
  const [done, setDone] = useState<Record<number, boolean>>({});
  const [msg, setMsg] = useState('');
  const astral = d.realms.includes('astral');
  const missing = readiness(d, checks, astral);
  const steps = data.versions.find((v) => v.id === ver)?.steps ?? [];
  const allSteps = steps.length > 0 && steps.every((_, i) => done[i]);
  const put = (k: keyof typeof EMPTY, val: string | boolean | string[]) => setD({ ...d, [k]: val });
  const fillFrom = (t: BuilderTemplate) => {
    setD({ name: '', job: t.job, realms: t.realms.filter((r) => realmIds.includes(r)), form: t.form, ball: t.ball, personality: t.personality, abilities: t.abilities });
    setMsg(template(L('tpl_used'), { from: t.from }));
  };
  const text = (k: 'name' | 'form' | 'personality' | 'abilities', multi = false) => (
    <div className="m-prompt">
      <label htmlFor={`${base}-${k}`}>{L(`f_${k}`)}</label>
      {multi ? (
        <textarea id={`${base}-${k}`} maxLength={1000} value={d[k]} onChange={(e) => put(k, e.target.value)} />
      ) : (
        <input id={`${base}-${k}`} type="text" maxLength={k === 'name' ? 80 : 1000} value={d[k]} onChange={(e) => put(k, e.target.value)} />
      )}
    </div>
  );
  const make = () => {
    const b: Being = { ...d, name: d.name.trim(), id: `b${Date.now().toString(36)}`, created: new Date().toISOString(), status: statusIds[0] ?? '', log: [] };
    setBeings(addBeing(beings, b));
    setD({ ...EMPTY });
    setChecks({ ceiling: false, budget: false, calm: false });
    setDone({});
    setMsg(template(L('made'), { name: b.name }));
  };
  return (
    <section className="card bw" aria-labelledby="bw-h">
      <h2 id="bw-h">{data.heading}</h2>
      <p className="small">{data.lead}</p>

      <h3>{L('tpl_heading')}</h3>
      <p className="small">{L('tpl_lead')}</p>
      <div className="chips" role="group" aria-label={L('tpl_heading')}>
        {data.templates.map((t) => (
          <button key={t.name} type="button" className="chip" onClick={() => fillFrom(t)}>
            {t.name}
          </button>
        ))}
      </div>

      <h3>{L('design_heading')}</h3>
      <div className="m-prompt">
        <label htmlFor={`${base}-job`}>{L('f_job')}</label>
        <input id={`${base}-job`} type="text" list={`${base}-jobs`} maxLength={1000} value={d.job} onChange={(e) => put('job', e.target.value)} />
        <datalist id={`${base}-jobs`}>
          {data.jobs.map((j) => (
            <option key={j} value={j} />
          ))}
        </datalist>
      </div>
      {text('name')}
      <p className="bw-q">{L('realm_q')}</p>
      <div className="bw-realms">
        {data.realms.map((r) => {
          const on = d.realms.includes(r.id);
          return (
            <ToggleButton key={r.id} className={`bw-realm${on ? ' on' : ''}`} pressed={on} onClick={() => put('realms', on ? d.realms.filter((x) => x !== r.id) : [...d.realms, r.id])}>
              <span className="bw-realm-name">{r.name}</span>
              <span className="small">{r.energy}</span>
              <span className="small bw-caution">{r.caution}</span>
            </ToggleButton>
          );
        })}
      </div>
      <p className="small">{L('single_world')}</p>
      <div className="m-tried">
        <input id={`${base}-ball`} type="checkbox" checked={d.ball} onChange={(e) => put('ball', e.target.checked)} />
        <label htmlFor={`${base}-ball`}>{L('f_ball')}</label>
      </div>
      {d.ball ? null : text('form', true)}
      {text('personality')}
      {text('abilities', true)}

      <h3>{L('checks_heading')}</h3>
      {(['ceiling', 'budget', ...(astral ? ['calm'] : [])] as ('ceiling' | 'budget' | 'calm')[]).map((k) => (
        <div className="m-tried" key={k}>
          <input id={`${base}-c-${k}`} type="checkbox" checked={checks[k]} onChange={(e) => setChecks({ ...checks, [k]: e.target.checked })} />
          <label htmlFor={`${base}-c-${k}`}>{L(`check_${k}`)}</label>
        </div>
      ))}

      <h3>{L('steps_heading')}</h3>
      <div className="seg" role="group" aria-label={L('steps_heading')}>
        {data.versions.map((v) => (
          <ToggleButton
            key={v.id}
            pressed={ver === v.id}
            onClick={() => {
              setVer(v.id);
              setDone({});
            }}
          >
            {v.label}
          </ToggleButton>
        ))}
      </div>
      <ol className="bw-steps">
        {steps.map((s, i) => (
          <li key={s} className={done[i] ? 'done' : undefined}>
            <input id={`${base}-s-${i}`} type="checkbox" checked={Boolean(done[i])} onChange={(e) => setDone({ ...done, [i]: e.target.checked })} />
            <label htmlFor={`${base}-s-${i}`}>{s}</label>
          </li>
        ))}
      </ol>
      {missing.length ? <p className="small bw-missing">{template(L('missing'), { list: missing.map((m) => L(`need_${m}`)).join(', ') })}</p> : null}
      <div className="row">
        <button className="primary" type="button" disabled={missing.length > 0 || !allSteps} onClick={make}>
          ✨ {L('make')}
        </button>
        {!allSteps && !missing.length ? <span className="small">{L('tick_steps')}</span> : null}
      </div>
      <p className="small" role="status">
        {msg}
      </p>
      <p className="small">{L('mother_note')}</p>

      <h3>
        {L('roster_heading')} ({beings.length})
      </h3>
      <Roster data={data} beings={beings} save={setBeings} />
      <p className="small">{L('saved')}</p>
    </section>
  );
}
