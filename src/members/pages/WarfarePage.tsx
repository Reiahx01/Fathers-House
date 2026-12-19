/**
 * Spiritual Warfare (members, interactive): the three worlds by magnitude, the rank ladder with "where I
 * operate from", the five powers and the fears that block them, a guided deliverance with a private log,
 * cast out → invite in → shield for the home, the tribes' ways of warfare, the Empire of Darkness,
 * the seminar exercises with timers, a discernment quiz, and a map of the full teaching pages.
 * All words come from the members content; everything saved stays on this device.
 */

import { useEffect, useId, useState, type CSSProperties } from 'react';
import { Section } from '../../components/Section';
import { ToggleButton } from '../../components/ToggleButton';
import { useStoredState } from '../../hooks/useStoredState';
import { booleanRecord, stringRecord } from '../../core/guards';
import { template } from '../../core/format';
import { StayTimer } from '../HeavenJourney';
import { useVault } from '../MembersContext';
import { Disagree, Flags, Journal, MemberNav, Sources } from '../parts';
import { membersHref } from '../route';
import { WorkPanel } from '../work/WorkPanel';
import { score } from '../christStore';
import { addWarLog, blockedPowers, parseWarLog, removeWarLog } from '../warStore';
import type { WarData } from '../types';

type Lab = (k: string, v?: Record<string, string | number>) => string;

let seq = 0;
const newId = () => `w${Date.now().toString(36)}${(seq++).toString(36)}`;

function Worlds({ d, L }: { d: WarData; L: Lab }) {
  const [sel, setSel] = useState(d.worlds[0]?.id ?? '');
  const w = d.worlds.find((x) => x.id === sel);
  return (
    <Section heading={L('worlds_h')} lead={d.worldsLead}>
      <div className="wr-worlds">
        <div className="wr-stack" role="group" aria-label={L('worlds_h')}>
          {d.worlds.map((x, i) => (
            <ToggleButton key={x.id} className={`wr-world wr-w${i}`} pressed={sel === x.id} onClick={() => setSel(x.id)}>
              <span className="wr-wname">{x.name}</span>
              <span className="small">{x.body}</span>
            </ToggleButton>
          ))}
        </div>
        {w ? (
          <div className="card" aria-live="polite">
            <h3>{w.name}</h3>
            <dl className="wr-dl">
              <dt>{L('body_label')}</dt>
              <dd>{w.body}</dd>
              <dt>{L('what_label')}</dt>
              <dd>{w.what}</dd>
              <dt>{L('ruled_label')}</dt>
              <dd>{w.ruled}</dd>
            </dl>
            <p>{w.note}</p>
          </div>
        ) : null}
      </div>
    </Section>
  );
}

function Rank({ d, L }: { d: WarData; L: Lab }) {
  const [mine, setMine] = useStoredState('m:war:tier', (r) => (typeof r === 'string' && d.tiers.some((t) => t.id === r) ? r : ''));
  const [sel, setSel] = useState('');
  const t = d.tiers.find((x) => x.id === (sel || mine)) ?? d.tiers[0];
  return (
    <Section heading={L('rank_h')} lead={L('rank_lead')}>
      <div className="wr-rank">
        <ol className="wr-ladder" aria-label={L('rank_h')}>
          {[...d.tiers].reverse().map((x) => (
            <li key={x.id}>
              <ToggleButton className={`wr-tier wr-${x.color}${mine === x.id ? ' is-mine' : ''}`} pressed={t?.id === x.id} onClick={() => setSel(x.id)}>
                {mine === x.id ? '★ ' : ''}
                {x.ranks}
              </ToggleButton>
            </li>
          ))}
        </ol>
        {t ? (
          <div className="card" aria-live="polite">
            <p className="kicker">{t.tier}</p>
            <h3>{t.ranks}</h3>
            <p>{t.does}</p>
            <div className="row">
              {mine === t.id ? (
                <button className="ghost" type="button" onClick={() => setMine('')}>
                  {L('unset_mine')}
                </button>
              ) : (
                <button className="ghost" type="button" onClick={() => setMine(t.id)}>
                  {L('set_mine')}
                </button>
              )}
            </div>
            <p className="small">{L('rank_note')}</p>
          </div>
        ) : null}
      </div>
    </Section>
  );
}

function Powers({ d, L }: { d: WarData; L: Lab }) {
  const [fears, setFears] = useStoredState('m:war:fears', booleanRecord);
  const blocked = blockedPowers(d.powers, fears);
  return (
    <Section heading={L('powers_h')} lead={L('powers_lead')}>
      <div className="m-grid">
        {d.powers.map((p) => {
          const off = blocked.includes(p.id);
          return (
            <article key={p.id} className={`card wr-power${off ? ' is-blocked' : ''}`}>
              <p className="kicker">{p.greek}</p>
              <h3>{p.is}</h3>
              <p className="small">
                {L('grows_label')}: {p.grows}
              </p>
              <ToggleButton className="chip" pressed={off} onClick={() => setFears({ ...fears, [p.id]: !fears[p.id] })}>
                {off ? '🔒 ' : ''}
                {template(L('fear_chip'), { fear: p.blocked })}
              </ToggleButton>
            </article>
          );
        })}
      </div>
      <p className="small" aria-live="polite">
        {blocked.length ? template(L('blocked_n'), { n: blocked.length }) : L('blocked_none')}
      </p>
    </Section>
  );
}

function Deliver({ d, L }: { d: WarData; L: Lab }) {
  const base = useId();
  const [i, setI] = useState(-1);
  const [notes, setNotes] = useState<string[]>([]);
  const [saved, setSaved] = useState(false);
  const [rawLog, setRawLog] = useStoredState('m:war:log', (r) => r);
  const log = parseWarLog(rawLog);
  const steps = d.deliver;
  const step = steps[i];
  const restart = () => {
    setI(-1);
    setNotes([]);
    setSaved(false);
  };
  const save = () => {
    setRawLog(addWarLog(log, { id: newId(), at: new Date().toISOString(), kind: 'deliver', notes: steps.map((s, k) => (notes[k]?.trim() ? `${s.title}: ${notes[k]!.trim()}` : '')) }));
    setSaved(true);
  };
  return (
    <Section heading={L('deliver_h')} lead={L('deliver_lead')}>
      <div className="card wr-deliver">
        <ol className="wr-dots" aria-hidden="true">
          {steps.map((s, k) => (
            <li key={s.id} className={k < i ? 'is-done' : k === i ? 'is-here' : ''} />
          ))}
        </ol>
        {i < 0 ? (
          <>
            <p>{L('deliver_intro')}</p>
            <div className="row row-center">
              <button className="primary" type="button" onClick={() => setI(0)}>
                {L('begin')}
              </button>
            </div>
          </>
        ) : step ? (
          <div aria-live="polite">
            <p className="kicker">{template(L('step_n'), { n: i + 1, total: steps.length })}</p>
            <h3>{step.title}</h3>
            <p>{step.text}</p>
            <div className="m-prompt">
              <label htmlFor={`${base}-${i}`}>{step.ask}</label>
              <textarea id={`${base}-${i}`} maxLength={4000} value={notes[i] ?? ''} onChange={(e) => setNotes(Object.assign([...notes], { [i]: e.target.value }))} />
            </div>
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
            <h3>{L('deliver_done_h')}</h3>
            <p>{L('deliver_done')}</p>
            <div className="row row-center">
              <button className="primary" type="button" disabled={saved || !notes.some((n) => n?.trim())} onClick={save}>
                {saved ? L('saved') : L('save_log')}
              </button>
              <button className="ghost" type="button" onClick={restart}>
                {L('again')}
              </button>
            </div>
          </div>
        )}
      </div>
      <h3>{L('log_h')}</h3>
      {log.length ? (
        <ul className="wr-log">
          {log.map((e) => (
            <li key={e.id} className="card">
              <p className="kicker">{new Date(e.at).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}</p>
              {e.notes.filter(Boolean).map((n, k) => (
                <p key={k}>{n}</p>
              ))}
              <button className="ghost ghost-sm" type="button" onClick={() => setRawLog(removeWarLog(log, e.id))}>
                {L('delete')}
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="small">{L('log_empty')}</p>
      )}
      <p className="small">{L('device_only')}</p>
    </Section>
  );
}

function Protocol({ d, L }: { d: WarData; L: Lab }) {
  const [done, setDone] = useStoredState('m:war:home', booleanRecord);
  const n = d.protocol.filter((p) => done[p.id]).length;
  return (
    <Section heading={L('protocol_h')} lead={L('protocol_lead')}>
      <ol className="wr-protocol">
        {d.protocol.map((p, k) => {
          const locked = k > 0 && !done[d.protocol[k - 1]!.id];
          return (
            <li key={p.id} className={`card${done[p.id] ? ' is-done' : ''}`}>
              <p className="kicker">{template(L('step_n'), { n: k + 1, total: d.protocol.length })}</p>
              <h3>{p.title}</h3>
              <p>{p.text}</p>
              <p className="m-quote">“{p.quote}”</p>
              <ToggleButton className="chip" pressed={done[p.id] === true} disabled={locked && !done[p.id]} onClick={() => setDone({ ...done, [p.id]: !done[p.id] })}>
                {done[p.id] ? `✓ ${L('did_it')}` : locked ? L('first_prev') : L('do_it')}
              </ToggleButton>
            </li>
          );
        })}
      </ol>
      <div className="row">
        <span className="small" aria-live="polite">
          {n === d.protocol.length ? L('protocol_done') : template(L('protocol_n'), { n, total: d.protocol.length })}
        </span>
        <button className="ghost" type="button" onClick={() => setDone({})}>
          {L('again')}
        </button>
      </div>
    </Section>
  );
}

function Tribes({ d, L }: { d: WarData; L: Lab }) {
  const [mine, setMine] = useStoredState('m:war:tribe', (r) => (typeof r === 'string' && d.tribes.some((t) => t.id === r) ? r : ''));
  const [sel, setSel] = useState(d.tribes[0]?.id ?? '');
  const t = d.tribes.find((x) => x.id === sel);
  return (
    <Section heading={L('tribes_h')} lead={L('tribes_lead')}>
      <div className="chips" role="group" aria-label={L('tribes_h')}>
        {d.tribes.map((x) => (
          <ToggleButton key={x.id} className="chip" pressed={sel === x.id} onClick={() => setSel(x.id)}>
            <span aria-hidden="true">{x.emoji} </span>
            {mine === x.id ? '★ ' : ''}
            {x.name}
          </ToggleButton>
        ))}
      </div>
      {t ? (
        <div className="card wr-tribe" aria-live="polite">
          <p className="kicker">{t.animal}</p>
          <h3>
            <span aria-hidden="true">{t.emoji} </span>
            {t.name}
          </h3>
          <p>{t.method}</p>
          <p className="small">{t.ref}</p>
          <div className="row">
            {mine === t.id ? (
              <button className="ghost" type="button" onClick={() => setMine('')}>
                {L('unset_tribe')}
              </button>
            ) : (
              <button className="ghost" type="button" onClick={() => setMine(t.id)}>
                {L('set_tribe')}
              </button>
            )}
          </div>
        </div>
      ) : null}
      <p className="small">{L('tribes_note')}</p>
    </Section>
  );
}

function Empire({ d, L }: { d: WarData; L: Lab }) {
  return (
    <Section heading={L('empire_h')} lead={L('empire_lead')}>
      <div className="wr-pyramid">
        {d.empire.map((e, k) => (
          <div key={e.rank} className="wr-tierbox" style={{ '--w': `${46 + k * 18}%` } as CSSProperties}>
            <p className="kicker">{e.rank}</p>
            <h3>{e.name}</h3>
            <p className="small">{e.note}</p>
          </div>
        ))}
      </div>
      <ul className="hv-before">
        {d.empireRules.map((r) => (
          <li key={r}>{r}</li>
        ))}
      </ul>
    </Section>
  );
}

function Exercises({ d, L }: { d: WarData; L: Lab }) {
  const base = useId();
  const [open, setOpen] = useState('');
  const [rec, setRec] = useStoredState('m:war:rec', stringRecord);
  const [tried, setTried] = useStoredState('m:war:tried', booleanRecord);
  return (
    <Section heading={L('ex_h')} lead={L('ex_lead')}>
      <div className="m-grid">
        {d.exercises.map((x) => {
          const on = open === x.id;
          return (
            <article key={x.id} className={`card wr-ex${on ? ' is-open' : ''}`}>
              <h3>
                <span aria-hidden="true">{x.emoji} </span>
                {x.name}
              </h3>
              <p className="small">{x.src}</p>
              <ToggleButton className="chip" pressed={on} onClick={() => setOpen(on ? '' : x.id)}>
                {on ? L('close') : L('open_ex')}
              </ToggleButton>
              {on ? (
                <>
                  <ol>
                    {x.steps.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ol>
                  {x.note ? <p className="small">{x.note}</p> : null}
                  <StayTimer minutes={x.minutes} start={L('start')} pause={L('pause')} />
                  {x.record ? (
                    <div className="m-prompt">
                      <label htmlFor={`${base}-${x.id}`}>{x.record}</label>
                      <textarea id={`${base}-${x.id}`} maxLength={2000} value={rec[x.id] ?? ''} onChange={(e) => setRec({ ...rec, [x.id]: e.target.value })} />
                    </div>
                  ) : null}
                  <ToggleButton className="chip" pressed={tried[x.id] === true} onClick={() => setTried({ ...tried, [x.id]: !tried[x.id] })}>
                    {tried[x.id] ? `✓ ${L('tried')}` : L('mark_tried')}
                  </ToggleButton>
                </>
              ) : tried[x.id] ? (
                <p className="small">✓ {L('tried')}</p>
              ) : null}
            </article>
          );
        })}
      </div>
      <p className="small">{L('ex_safety')}</p>
    </Section>
  );
}

function Quiz({ d, L }: { d: WarData; L: Lab }) {
  const [answers, setAnswers] = useStoredState('m:war:quiz', stringRecord);
  const answered = Object.keys(answers).filter((k) => Number(k) < d.quiz.length).length;
  const right = score(answers, d.quiz.map((q) => q.answer));
  return (
    <Section heading={L('quiz_h')} lead={L('quiz_lead')}>
      <p className="small" aria-live="polite">
        {template(L('quiz_score'), { n: right, done: answered, total: d.quiz.length })}
      </p>
      <ol className="ch-quiz">
        {d.quiz.map((q, i) => {
          const mine = answers[String(i)];
          return (
            <li key={q.q} className="card">
              <p className="ch-q">{q.q}</p>
              <div className="chips" role="group" aria-label={q.q}>
                {q.options.map((o, j) => {
                  const chosen = mine === String(j);
                  const cls = mine === undefined ? 'chip' : j === q.answer ? 'chip is-right' : chosen ? 'chip is-wrong' : 'chip';
                  return (
                    <ToggleButton key={o} className={cls} pressed={chosen} disabled={mine !== undefined} onClick={() => setAnswers({ ...answers, [String(i)]: String(j) })}>
                      {o}
                    </ToggleButton>
                  );
                })}
              </div>
              {mine !== undefined ? (
                <p className="small">
                  {mine === String(q.answer) ? '✓ ' : '✗ '}
                  {q.why}
                </p>
              ) : null}
            </li>
          );
        })}
      </ol>
      {answered ? (
        <div className="row row-center">
          <button type="button" className="ghost" onClick={() => setAnswers({})}>
            {L('quiz_reset')}
          </button>
        </div>
      ) : null}
    </Section>
  );
}

export function WarfarePage() {
  const v = useVault();
  const d = v.war!;
  const wing = v.wings.warfare;
  const L: Lab = (k, vars) => (vars ? template(d.labels[k] ?? k, vars) : (d.labels[k] ?? k));
  useEffect(() => {
    document.title = `${d.title} · Father's House`;
  }, [d.title]);
  return (
    <div className="m-page wr-page" style={{ '--accent': '#f2b347' } as CSSProperties}>
      <MemberNav trail={[{ label: d.title }]} />
      <header className="hero m-hero">
        <p className="kicker">{d.kicker}</p>
        <h1 tabIndex={-1}>{d.title}</h1>
        <p className="m-key">{d.lead}</p>
        <p className="m-quote">“{d.quote}”</p>
      </header>
      <div className="card hv-care" role="note">
        <p>🩺 {d.care}</p>
      </div>
      <Worlds d={d} L={L} />
      <Rank d={d} L={L} />
      <Powers d={d} L={L} />
      <Deliver d={d} L={L} />
      <Protocol d={d} L={L} />
      <Tribes d={d} L={L} />
      <Empire d={d} L={L} />
      <Exercises d={d} L={L} />
      <Quiz d={d} L={L} />
      {wing?.starts.length ? (
        <WorkPanel
          ctx={['wing:warfare']}
          starts={wing.starts.map((s) => ({ req: { ctx: 'wing:warfare', label: s.label, intent: s.intent, aim: s.aim || undefined }, label: s.label }))}
        />
      ) : null}
      <Journal pageId="warfare" title={[L('journal_h')]} intro={[L('journal_lead')]} prompts={d.prompts.map((p) => [p])} />
      <Section heading={L('map_h')} lead={L('map_lead')}>
        <ul className="mf-map">
          {d.teaching.map((p) => (
            <li key={p.n}>
              <a className="card" href={membersHref(`warfare/${p.n}`)}>
                <span aria-hidden="true">{p.emoji} </span>
                {p.title}
              </a>
            </li>
          ))}
        </ul>
      </Section>
      <Disagree rows={d.disagree.map(([a, b, c]): [string[], string[], string[]] => [[a], [b], [c]])} />
      <Flags flags={d.flags.map((f) => [f])} />
      <Sources src={d.src} />
    </div>
  );
}
