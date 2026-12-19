/**
 * The Seven Spirits (members, interactive): a spirit vs a gift, where they come from, a tap-a-lamp menorah
 * (who each one is), the prism (what each governs, the seven eyes, the white prismic state, your aura),
 * the school (adoption, Yeshua's path, questions), your encounter tracker with a first-week plan, a guided
 * walk to the menorah with a timer, run the seven (baptisms, tongues, cloaks), practices, other sevens,
 * and a map of the full teaching. Everything saved stays on this device.
 */

import { useEffect, useId, useMemo, useState, type CSSProperties } from 'react';
import { Section } from '../../components/Section';
import { ToggleButton } from '../../components/ToggleButton';
import { useStoredState } from '../../hooks/useStoredState';
import { booleanRecord } from '../../core/guards';
import { template } from '../../core/format';
import { StayTimer } from '../HeavenJourney';
import { useLabel, useVault } from '../MembersContext';
import { Disagree, Flags, Journal, MemberNav, Sources, Switch } from '../parts';
import { TeachingMap } from '../TeachingMap';
import { splitPages } from '../paging';
import { WorkPanel } from '../work/WorkPanel';
import {
  auraGradient,
  countWhere,
  entryOf,
  isEngaged,
  isWhite,
  litThrough,
  markMet,
  nextToMeet,
  parseChoice,
  parseMinutes,
  parseSpiritLog,
  runSteps,
  teamOf,
  updateEntry,
  weekPlan,
  type PlanMode,
  type SpiritLog,
} from '../spiritsStore';
import type { SpiritInfo, SpiritsData } from '../types';

type Lab = (k: string, v?: Record<string, string | number>) => string;
interface P {
  d: SpiritsData;
  L: Lab;
}
interface LogP extends P {
  log: SpiritLog;
  setLog: (next: SpiritLog) => boolean;
}

const tint = (c: string) => ({ '--c': c }) as CSSProperties;

/** A small CSS-drawn lamp (decorative). */
function Flame({ c, lit }: { c: string; lit: boolean }) {
  return (
    <span className={`ss-lamp${lit ? ' is-lit' : ''}`} style={tint(c)} aria-hidden="true">
      <span className="ss-flame" />
      <span className="ss-cup" />
    </span>
  );
}

function Basics({ d, L }: P) {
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

function SpiritCard({ s, total, L }: { s: SpiritInfo; total: number; L: Lab }) {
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

function Menorah({ d, L, log }: P & { log: SpiritLog }) {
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

function Prism({ d, L, log }: P & { log: SpiritLog }) {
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

function School({ d, L }: P) {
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

function Tracker({ d, L, log, setLog }: LogP) {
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

function Meet({ d, L, log, setLog }: LogP) {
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

function Runs({ d, L }: P) {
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

function Practices({ d, L }: P) {
  const [tried, setTried] = useStoredState('m:spirits:tried', booleanRecord);
  return (
    <Section heading={L('practices_h')} lead={L('practices_lead')}>
      <div className="m-grid">
        {d.practices.map((x) => (
          <article key={x.id} className={`card${tried[x.id] ? ' ss-tried' : ''}`}>
            <h3>
              <span aria-hidden="true">{x.emoji} </span>
              {x.name}
            </h3>
            <p>{x.text}</p>
            <p className="small">{x.src}</p>
            <ToggleButton className="chip" pressed={tried[x.id] === true} onClick={() => setTried({ ...tried, [x.id]: !tried[x.id] })}>
              {tried[x.id] ? `✓ ${L('tried')}` : L('mark_tried')}
            </ToggleButton>
          </article>
        ))}
      </div>
    </Section>
  );
}

function Others({ d, L }: P) {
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

export function SpiritsPage() {
  const v = useVault();
  const t = useLabel();
  const d = v.spirits!;
  const wing = v.wings['seven-spirits'];
  const L: Lab = (k, vars) => (vars ? template(d.labels[k] ?? k, vars) : (d.labels[k] ?? k));
  const pages = useMemo(() => (wing ? splitPages(wing.body, t('pg_overview')) : []), [wing, t]);
  const ids = useMemo(() => d.spirits.map((x) => x.id), [d.spirits]);
  const [log, setLog] = useStoredState<SpiritLog>('m:spirits:log', (r) => parseSpiritLog(r, ids));
  useEffect(() => {
    document.title = `${d.title} · Father's House`;
  }, [d.title]);
  return (
    <div className="m-page ss-page" style={{ '--accent': '#f2b347' } as CSSProperties}>
      <MemberNav trail={[{ label: d.title }]} />
      <header className="hero m-hero ss-hero">
        <div className="ss-hero-row" aria-hidden="true">
          {d.spirits.map((x, i) => (
            <span key={x.id} className="ss-hero-lamp" style={{ '--c': x.color, '--i': i } as CSSProperties}>
              <Flame c={x.color} lit />
            </span>
          ))}
        </div>
        <p className="kicker">{d.kicker}</p>
        <h1 tabIndex={-1}>{d.title}</h1>
        <p className="m-key">{d.lead}</p>
        <p className="m-quote">“{d.quote}”</p>
      </header>
      <Basics d={d} L={L} />
      <Menorah d={d} L={L} log={log} />
      <Prism d={d} L={L} log={log} />
      <School d={d} L={L} />
      <Tracker d={d} L={L} log={log} setLog={setLog} />
      <Meet d={d} L={L} log={log} setLog={setLog} />
      <Runs d={d} L={L} />
      <Practices d={d} L={L} />
      <Others d={d} L={L} />
      {wing?.starts.length ? (
        <WorkPanel
          ctx={['wing:seven-spirits']}
          starts={wing.starts.map((s) => ({ req: { ctx: 'wing:seven-spirits', label: s.label, intent: s.intent, aim: s.aim || undefined }, label: s.label }))}
        />
      ) : null}
      <Journal pageId="seven-spirits" title={[L('journal_h')]} intro={[L('journal_lead')]} prompts={d.prompts.map((p) => [p])} />
      <Section heading={L('map_h')} lead={L('map_lead')}>
        <TeachingMap wing="seven-spirits" label={L('map_h')} items={pages.map((p, i) => ({ n: i + 1, title: p.title.replace(/^[^\p{L}\p{N}]+/u, '') }))} />
      </Section>
      <Disagree rows={d.disagree.map(([a, b, c]): [string[], string[], string[]] => [[a], [b], [c]])} />
      <div className="card hv-care" role="note">
        <p>🩺 {d.care}</p>
      </div>
      <Flags flags={d.flags.map((f) => [f])} />
      <Sources src={d.src} />
    </div>
  );
}
