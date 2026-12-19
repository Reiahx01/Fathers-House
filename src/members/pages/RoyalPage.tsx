/**
 * The Royal Family & the Empire (members, interactive): the creation story as an animated split (the All →
 * Father and Mother → the Supreme Son → the worlds → Adam → the forgetting), a tappable CSS family tree,
 * flip cards for Yeshua vs. "Jesus", El vs. Yahweh, Abel vs. Cain and the two kingdoms, the Empire of El
 * tier by tier, the lake of fire as metallurgy, your forgotten seat in the council, his impartation with a
 * timer, practices, a quiz, and a map of the full teaching. Everything saved stays on this device.
 */

import { useEffect, useId, useMemo, useState, type CSSProperties, type ReactNode } from 'react';
import { Section } from '../../components/Section';
import { ToggleButton } from '../../components/ToggleButton';
import { useStoredState } from '../../hooks/useStoredState';
import { booleanRecord, stringRecord } from '../../core/guards';
import { template } from '../../core/format';
import { StayTimer } from '../HeavenJourney';
import { useLabel, useVault } from '../MembersContext';
import { Disagree, Flags, Journal, MemberNav, Sources, Switch } from '../parts';
import { TeachingMap } from '../TeachingMap';
import { splitPages } from '../paging';
import { membersHref } from '../route';
import { WorkPanel } from '../work/WorkPanel';
import { MAX_DEPTH, answeredCount, childrenOf, clampStep, litSeats, parseMinutes, parseNote, progress, rootsOf, score, wifeOf } from '../royalStore';
import type { RoyalData, RoyalMember } from '../types';

type Lab = (k: string, v?: Record<string, string | number>) => string;

const SEATS = 70;

function Creation({ d, L }: { d: RoyalData; L: Lab }) {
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

function Tree({ d, L }: { d: RoyalData; L: Lab }) {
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
      <div className="ry-tree-wrap" role="region" aria-label={L('tree_h')} tabIndex={0}>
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

function Compare({ d, L }: { d: RoyalData; L: Lab }) {
  const [pid, setPid] = useState(d.compare[0]?.id ?? '');
  const [side, setSide] = useState<'a' | 'b'>('a');
  const [both, setBoth] = useState(false);
  const p = d.compare.find((x) => x.id === pid) ?? d.compare[0];
  if (!p) return null;
  const face = side === 'a' ? p.a : p.b;
  const other = side === 'a' ? p.b : p.a;
  return (
    <Section heading={L('compare_h')} lead={L('compare_lead')}>
      <div className="chips" role="group" aria-label={L('compare_h')}>
        {d.compare.map((x) => (
          <ToggleButton
            key={x.id}
            className="chip"
            pressed={x.id === p.id}
            onClick={() => {
              setPid(x.id);
              setSide('a');
            }}
          >
            {x.label}
          </ToggleButton>
        ))}
      </div>
      <div className="row">
        <ToggleButton className="chip" pressed={both} onClick={() => setBoth(!both)}>
          {L('side_by_side')}
        </ToggleButton>
      </div>
      {both ? (
        <div className="tw">
          <table className="m-table ry-cmp-table">
            <caption className="sr-only">{p.label}</caption>
            <thead>
              <tr>
                <th scope="col">{L('point')}</th>
                <th scope="col">{p.a.name}</th>
                <th scope="col">{p.b.name}</th>
              </tr>
            </thead>
            <tbody>
              {p.rows.map((r) => (
                <tr key={r.k}>
                  <th scope="row">{r.k}</th>
                  <td>{r.a}</td>
                  <td>{r.b}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div key={`${p.id}-${side}`} className={`card ry-face ry-face-${side}`} aria-live="polite">
          <div className="ry-face-art" aria-hidden="true">
            {face.emoji}
          </div>
          <p className="kicker">{face.tag}</p>
          <h3>{face.name}</h3>
          <dl className="ry-dl">
            {p.rows.map((r) => (
              <div key={r.k}>
                <dt>{r.k}</dt>
                <dd>{side === 'a' ? r.a : r.b}</dd>
              </div>
            ))}
          </dl>
          <button className="primary" type="button" onClick={() => setSide(side === 'a' ? 'b' : 'a')}>
            {template(L('flip_to'), { name: other.name })}
          </button>
        </div>
      )}
      {p.list ? (
        <details className="card">
          <summary>{p.list.h}</summary>
          <dl className="ry-dl">
            {p.list.rows.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </details>
      ) : null}
      <ul className="ry-notes">
        {p.notes.map((n) => (
          <li key={n}>{n}</li>
        ))}
      </ul>
    </Section>
  );
}

function Empire({ d, L }: { d: RoyalData; L: Lab }) {
  const base = useId();
  const [open, setOpen] = useState(d.empire.tiers[0]?.id ?? '');
  return (
    <Section heading={L('empire_h')} lead={L('empire_lead')}>
      <ol className="ry-pyramid">
        {d.empire.tiers.map((x, k) => {
          const on = open === x.id;
          return (
            <li key={x.id} className={`ry-tier ry-t-${x.id}${on ? ' is-open' : ''}`} style={{ '--i': k } as CSSProperties}>
              <button className="ry-tier-btn" type="button" aria-expanded={on} aria-controls={`${base}-${x.id}`} onClick={() => setOpen(on ? '' : x.id)}>
                <span className="kicker">{x.rank}</span>
                <span className="ry-tier-name">{x.name}</span>
              </button>
              <div id={`${base}-${x.id}`} className="ry-tier-body" hidden={!on}>
                <p>{x.text}</p>
                {x.points.length ? (
                  <ul>
                    {x.points.map((pt) => (
                      <li key={pt}>{pt}</li>
                    ))}
                  </ul>
                ) : null}
              </div>
            </li>
          );
        })}
      </ol>
      <p className="card ry-why">{d.empire.why}</p>
      <div className="tw">
        <table className="m-table">
          <caption className="sr-only">{L('vs_caption')}</caption>
          <thead>
            <tr>
              <th scope="col">{L('point')}</th>
              <th scope="col">{L('vs_kingdom')}</th>
              <th scope="col">{L('vs_empire')}</th>
            </tr>
          </thead>
          <tbody>
            {d.empire.vs.map(([a, b, c]) => (
              <tr key={a}>
                <th scope="row">{a}</th>
                <td>{b}</td>
                <td>{c}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Section>
  );
}

function Refine({ d, L }: { d: RoyalData; L: Lab }) {
  const [i, setI] = useState(0);
  const steps = d.refine.steps;
  const at = clampStep(i, steps.length);
  const s = steps[at];
  const art = ['is-salt', 'is-test', 'is-pure'].filter((_, k) => at > k).join(' ');
  return (
    <Section heading={L('refine_h')} lead={L('refine_lead')}>
      <div className="card ry-refine">
        <div className={`ry-crucible ${art}`} aria-hidden="true">
          <span className="ry-pot">
            <span className="ry-gold" />
          </span>
          <span className="ry-grain ry-gr1" />
          <span className="ry-grain ry-gr2" />
          <span className="ry-grain ry-gr3" />
          <span className="ry-flames">
            <span />
            <span />
            <span />
          </span>
          <span className="ry-stone">
            <span className="ry-streak" />
          </span>
        </div>
        {s ? (
          <div aria-live="polite">
            <p className="kicker">{template(L('step_n'), { n: at + 1, total: steps.length })}</p>
            <h3>{s.title}</h3>
            <p>{s.text}</p>
            {s.quote ? <p className="m-quote">“{s.quote}”</p> : null}
          </div>
        ) : null}
        <div className="row row-center">
          <button className="ghost" type="button" disabled={at === 0} onClick={() => setI(at - 1)}>
            {L('back')}
          </button>
          {at < steps.length - 1 ? (
            <button className="primary" type="button" onClick={() => setI(at + 1)}>
              {L('refine_next')}
            </button>
          ) : (
            <button className="ghost" type="button" onClick={() => setI(0)}>
              {L('again')}
            </button>
          )}
        </div>
      </div>
      <div className="ry-sort">
        <div className="card ry-restore">
          <h3>{L('restore_h')}</h3>
          <ul>
            {d.refine.restore.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </div>
        <div className="card ry-remove">
          <h3>{L('remove_h')}</h3>
          <ul>
            {d.refine.remove.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </div>
      </div>
      {d.refine.quotes.map((q) => (
        <p key={q} className="m-quote">
          “{q}”
        </p>
      ))}
    </Section>
  );
}

function Seat({ d, L }: { d: RoyalData; L: Lab }) {
  const base = useId();
  const [done, setDone] = useStoredState('m:royal:seat', booleanRecord);
  const [ans, setAns] = useStoredState('m:royal:aspect', stringRecord);
  const p = progress(done, d.seat.steps.map((s) => s.id));
  const lit = litSeats(p.n, p.total, SEATS);
  const found = p.total > 0 && p.n === p.total;
  return (
    <Section heading={L('seat_h')} lead={L('seat_lead')}>
      <div className="card ry-seat">
        <div className={`ry-council${found ? ' is-found' : ''}`} aria-hidden="true">
          {Array.from({ length: SEATS }, (_, k) => (
            <span key={k} style={{ '--k': k } as CSSProperties} className={k < lit ? 'is-lit' : ''} />
          ))}
          <span className="ry-seat-me">{found ? '👑' : '✦'}</span>
        </div>
        <p className="w-door-count" aria-live="polite">
          {found ? L('seat_found') : template(L('seat_n'), { n: p.n, total: p.total })}
        </p>
        <ol className="ry-seat-steps">
          {d.seat.steps.map((s) => (
            <li key={s.id}>
              <ToggleButton className="chip" pressed={done[s.id] === true} onClick={() => setDone({ ...done, [s.id]: !done[s.id] })}>
                {done[s.id] ? '✓ ' : ''}
                {s.title}
              </ToggleButton>
              <p className="small">{s.text}</p>
            </li>
          ))}
        </ol>
        <h3>{L('aspect_h')}</h3>
        {d.seat.ask.map((q, k) => (
          <div className="m-prompt" key={q}>
            <label htmlFor={`${base}-${k}`}>{q}</label>
            <textarea id={`${base}-${k}`} maxLength={4000} value={ans[String(k)] ?? ''} onChange={(e) => setAns({ ...ans, [String(k)]: e.target.value })} />
          </div>
        ))}
        <p className="small">{L('device_only')}</p>
        {p.n ? (
          <button className="ghost" type="button" onClick={() => setDone({})}>
            {L('seat_reset')}
          </button>
        ) : null}
      </div>
    </Section>
  );
}

function Impart({ d, L }: { d: RoyalData; L: Lab }) {
  const base = useId();
  const [i, setI] = useState(-1);
  const [mins, setMins] = useStoredState('m:royal:mins', (r) => parseMinutes(r, d.impart.minutes));
  const [note, setNote] = useStoredState('m:royal:impart', (r) => parseNote(r, 4000));
  const steps = d.impart.steps;
  const done = i >= steps.length;
  const glow = i < 0 ? 0 : Math.min(1, (i + 1) / Math.max(1, steps.length));
  return (
    <Section heading={L('impart_h')} lead={L('impart_lead')}>
      <div className="card ry-impart">
        <div className="ry-imp-art" style={{ '--p': glow } as CSSProperties} aria-hidden="true">
          <span className="ry-win ry-win-3" />
          <span className="ry-win ry-win-2" />
          <span className="ry-win ry-win-1" />
          <span className="ry-fog" />
          <span className="ry-imp-c">{done ? '👑' : '✦'}</span>
        </div>
        {i < 0 ? (
          <>
            <p>{L('impart_intro')}</p>
            <div className="chips" role="group" aria-label={L('minutes_h')}>
              {d.impart.minutes.map((n) => (
                <ToggleButton key={n} className="chip" pressed={mins === n} onClick={() => setMins(n)}>
                  {template(L('minutes'), { n })}
                </ToggleButton>
              ))}
            </div>
            <p className="small">{L('minutes_note')}</p>
            <div className="row row-center">
              <button className="primary" type="button" onClick={() => setI(0)}>
                {L('begin')}
              </button>
            </div>
          </>
        ) : done ? (
          <div className="m-prompt">
            <p className="m-quote">“{d.impart.close}”</p>
            <label htmlFor={`${base}-n`}>{L('impart_note')}</label>
            <textarea id={`${base}-n`} maxLength={4000} value={note} onChange={(e) => setNote(e.target.value)} />
            <p className="small">{L('device_only')}</p>
            <button className="ghost" type="button" onClick={() => setI(-1)}>
              {L('again')}
            </button>
          </div>
        ) : (
          <div aria-live="polite">
            <p className="kicker">{template(L('step_n'), { n: i + 1, total: steps.length })}</p>
            <p className="ry-imp-step">{steps[i]}</p>
            {i === d.impart.stay && mins > 0 ? <StayTimer key={mins} minutes={mins} start={L('start')} pause={L('pause')} /> : null}
            <div className="row row-center">
              <button className="ghost" type="button" onClick={() => setI(i - 1)}>
                {L('back')}
              </button>
              <button className="primary" type="button" onClick={() => setI(i + 1)}>
                {i === steps.length - 1 ? L('finish') : L('next')}
              </button>
            </div>
          </div>
        )}
      </div>
    </Section>
  );
}

function Practices({ d, L }: { d: RoyalData; L: Lab }) {
  const [tried, setTried] = useStoredState('m:royal:tried', booleanRecord);
  return (
    <Section heading={L('practices_h')} lead={L('practices_lead')}>
      <div className="m-grid">
        {d.practices.map((x) => (
          <article key={x.id} className={`card${tried[x.id] ? ' ry-tried' : ''}`}>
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

function Quiz({ d, L }: { d: RoyalData; L: Lab }) {
  const [answers, setAnswers] = useStoredState('m:royal:quiz', stringRecord);
  const answered = answeredCount(answers, d.quiz.length);
  const right = score(answers, d.quiz.map((q) => q.answer));
  return (
    <Section heading={L('quiz_h')} lead={L('quiz_lead')}>
      <p className="small" aria-live="polite">
        {template(L('quiz_score'), { n: right, done: answered, total: d.quiz.length })}
      </p>
      <ol className="ry-quiz">
        {d.quiz.map((q, i) => {
          const mine = answers[String(i)];
          return (
            <li key={q.q} className="card">
              <p className="ry-q">{q.q}</p>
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

export function RoyalPage() {
  const v = useVault();
  const t = useLabel();
  const d = v.royal!;
  const wing = v.wings['royal-family'];
  const L: Lab = (k, vars) => (vars ? template(d.labels[k] ?? k, vars) : (d.labels[k] ?? k));
  const pages = useMemo(() => (wing ? splitPages(wing.body, t('pg_overview')) : []), [wing, t]);
  useEffect(() => {
    document.title = `${d.title} · Father's House`;
  }, [d.title]);
  return (
    <div className="m-page ry-page" style={{ '--accent': '#f2d38a' } as CSSProperties}>
      <MemberNav trail={[{ label: d.title }]} />
      <header className="hero m-hero ry-hero">
        <div className="ry-crown" aria-hidden="true">
          <span className="ry-orb ry-o-f" />
          <span className="ry-orb ry-o-m" />
          <span className="ry-orb ry-o-s" />
        </div>
        <p className="kicker">{d.kicker}</p>
        <h1 tabIndex={-1}>{d.title}</h1>
        <p className="m-key">{d.lead}</p>
        <p className="m-quote">“{d.quote}”</p>
        <p className="small ry-hero-note">{L('hero_note')}</p>
      </header>
      <Creation d={d} L={L} />
      <Tree d={d} L={L} />
      <Compare d={d} L={L} />
      <Empire d={d} L={L} />
      <Refine d={d} L={L} />
      <Seat d={d} L={L} />
      <Impart d={d} L={L} />
      <Practices d={d} L={L} />
      <Quiz d={d} L={L} />
      {wing?.starts.length ? (
        <WorkPanel
          ctx={['wing:royal-family']}
          starts={wing.starts.map((s) => ({ req: { ctx: 'wing:royal-family', label: s.label, intent: s.intent, aim: s.aim || undefined }, label: s.label }))}
        />
      ) : null}
      <Journal pageId="royal-family" title={[L('journal_h')]} intro={[L('journal_lead')]} prompts={d.prompts.map((p) => [p])} />
      <Section heading={L('map_h')} lead={L('map_lead')}>
        <TeachingMap wing="royal-family" label={L('map_h')} items={pages.map((p, i) => ({ n: i + 1, title: p.title.replace(/^[^\p{L}\p{N}]+/u, '') }))} />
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
