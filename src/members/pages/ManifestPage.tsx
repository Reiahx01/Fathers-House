/**
 * Manifestation, made interactive: the journey from spirit to body, a step-by-step manifestation
 * studio (decide, behold, capacity, speak, convince the soul, release), "My garden" of what you've
 * planted (seed → sprout → bloom, with what you noticed), a "why isn't it here yet?" finder, a practice
 * deck with timers, and a map of the full teaching. Everything saved stays on this device.
 */

import { useEffect, useId, useState, type CSSProperties } from 'react';
import { Section } from '../../components/Section';
import { ToggleButton } from '../../components/ToggleButton';
import { useStoredState } from '../../hooks/useStoredState';
import { template } from '../../core/format';
import { StayTimer } from '../HeavenJourney';
import { useVault } from '../MembersContext';
import { MemberNav, Sources } from '../parts';
import { membersHref } from '../route';
import { useWork } from '../work/WorkContext';
import { addNote, counts, daysSince, grow, parseGarden, plant, speak, uproot, type Seed, type Stage } from '../manifestStore';
import type { ManifestData, ManifestQuote } from '../types';

type Lab = (k: string, v?: Record<string, string | number>) => string;
const labeller = (d: ManifestData): Lab => (k, v) => (v ? template(d.labels[k] ?? k, v) : (d.labels[k] ?? k));
const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

let seq = 0;
const newId = () => `m${Date.now().toString(36)}${(seq++).toString(36)}`;

function Quote({ q }: { q: ManifestQuote }) {
  return (
    <blockquote className="mf-quote">
      <p>“{q.text}”</p>
      <footer className="small">— {q.src}</footer>
    </blockquote>
  );
}

function Journey({ d }: { d: ManifestData }) {
  const [sel, setSel] = useState(0);
  const w = d.journey.worlds[sel];
  return (
    <Section heading={d.journey.heading} lead={d.journey.lead}>
      <div className="mf-path" style={{ '--i': sel } as CSSProperties}>
        <span className="mf-seed" aria-hidden="true">
          ✦
        </span>
        {d.journey.worlds.map((x, i) => (
          <ToggleButton key={x.id} className={`mf-stone mf-w-${x.id}`} pressed={i === sel} onClick={() => setSel(i)}>
            <span className="mf-stone-glyph" aria-hidden="true">
              {x.glyph}
            </span>
            <span className="mf-stone-name">{x.name}</span>
            <span className="mf-stone-office">{x.office}</span>
          </ToggleButton>
        ))}
      </div>
      {w ? (
        <div className={`card mf-world mf-w-${w.id}`} aria-live="polite">
          <h3>
            {w.glyph} {w.name}
          </h3>
          <dl className="mf-dl">
            <dt>{d.labels.law}</dt>
            <dd>{w.law}</dd>
            <dt>{d.labels.currency}</dt>
            <dd>{w.currency}</dd>
          </dl>
          <p>{w.what}</p>
          <Quote q={w.quote} />
        </div>
      ) : null}
    </Section>
  );
}

function Studio({ d, onPlant }: { d: ManifestData; onPlant: (s: Omit<Seed, 'at' | 'stage' | 'spoken' | 'notes'>) => void }) {
  const L = labeller(d);
  const work = useWork();
  const base = useId();
  const steps = d.studio.steps;
  const [i, setI] = useState(0);
  const [intent, setIntent] = useState('');
  const [kind, setKind] = useState(d.studio.kinds[0]?.id ?? '');
  const [sees, setSees] = useState('');
  const [feels, setFeels] = useState('');
  const [cap, setCap] = useState(6);
  const [decree, setDecree] = useState('');
  const [joy, setJoy] = useState(false);
  const [spoken, setSpoken] = useState(0);
  const [mins, setMins] = useState(d.studio.minutes[0] ?? 3);
  const [planted, setPlanted] = useState(false);
  const step = steps[i];
  const draft = template(d.studio.decree_tpl, { intent: intent.trim().replace(/[.!]+$/, '') });
  const shownDecree = decree || draft;
  const capNote = cap <= 3 ? d.studio.capacity.low : cap <= 7 ? d.studio.capacity.mid : d.studio.capacity.high;
  const blocked = step?.id === 'decide' && !intent.trim();
  const reset = () => {
    setI(0);
    setIntent('');
    setSees('');
    setFeels('');
    setCap(6);
    setDecree('');
    setJoy(false);
    setSpoken(0);
    setPlanted(false);
  };
  const doPlant = () => {
    onPlant({ id: newId(), intent, kind, sees, feels, decree: shownDecree, capacity: cap });
    setPlanted(true);
  };
  return (
    <Section heading={d.studio.heading} lead={d.studio.lead}>
      <div className="card mf-studio">
        <ol className="mf-dots" aria-label={L('progress')}>
          {steps.map((s, k) => (
            <li key={s.id} className={k < i ? 'done' : k === i ? 'now' : ''}>
              <button type="button" disabled={k > i && !intent.trim()} onClick={() => setI(k)} aria-current={k === i ? 'step' : undefined}>
                <span aria-hidden="true">{s.emoji}</span>
                <span className="mf-dot-t">{s.title}</span>
              </button>
            </li>
          ))}
        </ol>
        {step ? (
          <div className="mf-step" key={step.id} aria-live="polite">
            <p className="kicker">{L('step_n', { n: i + 1, total: steps.length })}</p>
            <h3>
              <span aria-hidden="true">{step.emoji} </span>
              {step.title}
              {step.course ? <span className="mf-tag">🎓 {L('course')}</span> : null}
            </h3>
            <p>{step.teach}</p>
            <Quote q={step.quote} />
            {step.id === 'decide' ? (
              <>
                <label className="mf-label" htmlFor={`${base}-intent`}>
                  {L('intent_label')}
                </label>
                <textarea id={`${base}-intent`} className="mf-field" maxLength={1000} placeholder={L('intent_ph')} value={intent} onChange={(e) => setIntent(e.target.value)} />
                <p className="mf-label">{L('kind_label')}</p>
                <div className="chips" role="group" aria-label={L('kind_label')}>
                  {d.studio.kinds.map((k) => (
                    <ToggleButton key={k.id} className="chip" pressed={kind === k.id} onClick={() => setKind(k.id)}>
                      {k.label}
                    </ToggleButton>
                  ))}
                </div>
              </>
            ) : null}
            {step.id === 'behold' ? (
              <>
                <p className="mf-target">✦ {intent}</p>
                <label className="mf-label" htmlFor={`${base}-sees`}>
                  {L('sees_label')}
                </label>
                <textarea id={`${base}-sees`} className="mf-field" maxLength={1000} value={sees} onChange={(e) => setSees(e.target.value)} />
                <label className="mf-label" htmlFor={`${base}-feels`}>
                  {L('feels_label')}
                </label>
                <textarea id={`${base}-feels`} className="mf-field" maxLength={1000} value={feels} onChange={(e) => setFeels(e.target.value)} />
              </>
            ) : null}
            {step.id === 'capacity' ? (
              <div className="mf-cap">
                <label className="mf-label" htmlFor={`${base}-cap`}>
                  {L('cap_label')}
                </label>
                <div className="mf-cap-row">
                  <span aria-hidden="true">🌱</span>
                  <input id={`${base}-cap`} type="range" min={1} max={10} value={cap} onChange={(e) => setCap(Number(e.target.value))} />
                  <span aria-hidden="true">🌳</span>
                  <output className="mf-cap-n" htmlFor={`${base}-cap`}>
                    {cap}
                  </output>
                </div>
                <p className="mf-cap-note">{capNote}</p>
              </div>
            ) : null}
            {step.id === 'speak' ? (
              <>
                <label className="mf-label" htmlFor={`${base}-decree`}>
                  {L('decree_label')}
                </label>
                <textarea id={`${base}-decree`} className="mf-field mf-decree" maxLength={1000} value={shownDecree} onChange={(e) => setDecree(e.target.value)} />
                <label className="mf-check">
                  <input type="checkbox" checked={joy} onChange={(e) => setJoy(e.target.checked)} /> {L('joy_check')}
                </label>
                <div className="row row-center">
                  <button className="primary" type="button" disabled={!joy} onClick={() => setSpoken(spoken + 1)}>
                    🗣️ {L('spoke_btn')}
                  </button>
                  {spoken ? <span className="mf-count">{L('spoke_n', { n: spoken })}</span> : null}
                </div>
                {!joy ? <p className="small">{L('joy_first')}</p> : null}
              </>
            ) : null}
            {step.id === 'soul' ? (
              <>
                <p className="mf-target">✦ {shownDecree}</p>
                <div className="seg" role="group" aria-label={L('minutes')}>
                  {d.studio.minutes.map((m) => (
                    <ToggleButton key={m} pressed={mins === m} onClick={() => setMins(m)}>
                      {L('min_n', { n: m })}
                    </ToggleButton>
                  ))}
                </div>
                <StayTimer key={mins} minutes={mins} start={L('rest_start')} pause={L('pause')} />
              </>
            ) : null}
            {step.id === 'release' ? (
              planted ? (
                <div className="mf-planted" role="status">
                  <p className="mf-big" aria-hidden="true">
                    🌱
                  </p>
                  <p>{L('planted')}</p>
                  <div className="row row-center">
                    <button className="primary" type="button" onClick={() => scrollTo('mf-garden')}>
                      {L('see_garden')}
                    </button>
                    <button className="ghost" type="button" onClick={reset}>
                      {L('again')}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="row row-center">
                  <button className="primary" type="button" onClick={doPlant}>
                    🌱 {L('plant_btn')}
                  </button>
                  <button className="ghost" type="button" onClick={() => work.open({ ctx: 'wing:manifestation', label: L('work_label'), intent: shownDecree, aim: L('work_aim') })}>
                    {L('work_btn')}
                  </button>
                </div>
              )
            ) : null}
            <div className="row row-center mf-nav">
              <button className="ghost" type="button" disabled={i === 0} onClick={() => setI(i - 1)}>
                ‹ {L('back')}
              </button>
              {i < steps.length - 1 ? (
                <button className="primary" type="button" disabled={blocked} onClick={() => setI(i + 1)}>
                  {L('next')} ›
                </button>
              ) : null}
            </div>
            {blocked ? <p className="small">{L('need_intent')}</p> : null}
          </div>
        ) : null}
      </div>
    </Section>
  );
}

function SeedCard({ d, s, now, onGrow, onSpeak, onNote, onUproot }: { d: ManifestData; s: Seed; now: Date; onGrow: () => void; onSpeak: () => void; onNote: (t: string) => void; onUproot: () => void }) {
  const L = labeller(d);
  const base = useId();
  const [note, setNote] = useState('');
  const [sure, setSure] = useState(false);
  const st = d.garden.stages.find((x) => x.id === s.stage);
  const kind = d.studio.kinds.find((k) => k.id === s.kind)?.label ?? '';
  return (
    <li className={`card mf-plant mf-st-${s.stage}`}>
      <div className="mf-plant-top">
        <span className="mf-plant-emoji" aria-hidden="true">
          {st?.emoji}
        </span>
        <div>
          <p className="kicker">
            {st?.label}
            {kind ? ` · ${kind}` : ''} · {L('days', { n: daysSince(s.at, now) })}
          </p>
          <h3 className="mf-plant-title">{s.intent}</h3>
        </div>
      </div>
      {s.decree ? <p className="mf-plant-decree">“{s.decree}”</p> : null}
      {s.sees ? (
        <p className="small">
          <b>{L('sees_short')}</b> {s.sees}
        </p>
      ) : null}
      <p className="small">{st?.hint}</p>
      <div className="row mf-plant-actions">
        <button className="ghost" type="button" onClick={onSpeak}>
          🗣️ {L('spoke_again', { n: s.spoken })}
        </button>
        {s.stage !== 'bloom' ? (
          <button className="primary" type="button" onClick={onGrow}>
            {s.stage === 'seed' ? L('to_sprout') : L('to_bloom')}
          </button>
        ) : (
          <span className="mf-count">{L('bloomed', { n: s.bloomedAt ? s.bloomedAt.slice(0, 10) : '' })}</span>
        )}
      </div>
      <form
        className="row mf-note"
        onSubmit={(e) => {
          e.preventDefault();
          onNote(note);
          setNote('');
        }}
      >
        <label className="sr-only" htmlFor={`${base}-note`}>
          {L('note_label')}
        </label>
        <input id={`${base}-note`} type="text" maxLength={1000} placeholder={L('note_label')} value={note} onChange={(e) => setNote(e.target.value)} />
        <button className="ghost" type="submit" disabled={!note.trim()}>
          {L('note_add')}
        </button>
      </form>
      {s.notes.length ? (
        <ul className="mf-notes">
          {s.notes.map((n) => (
            <li key={n.at}>
              <span className="small">{n.at.slice(0, 10)}</span> {n.text}
            </li>
          ))}
        </ul>
      ) : null}
      {sure ? (
        <div className="row" role="group" aria-label={L('uproot')}>
          <span className="small">{L('uproot_q')}</span>
          <button className="ghost" type="button" onClick={onUproot}>
            {L('uproot_yes')}
          </button>
          <button className="ghost" type="button" onClick={() => setSure(false)}>
            {L('uproot_no')}
          </button>
        </div>
      ) : (
        <button type="button" className="linkish" onClick={() => setSure(true)}>
          {L('uproot')}
        </button>
      )}
    </li>
  );
}

function Garden({ d, garden, setGarden }: { d: ManifestData; garden: Seed[]; setGarden: (g: Seed[]) => boolean }) {
  const L = labeller(d);
  const [filter, setFilter] = useState<Stage | 'all'>('all');
  const now = new Date();
  const c = counts(garden);
  const shown = filter === 'all' ? garden : garden.filter((s) => s.stage === filter);
  return (
    <Section heading={d.garden.heading} lead={d.garden.lead}>
      <div className="chips" role="group" aria-label={L('filter')}>
        <ToggleButton className="chip" pressed={filter === 'all'} onClick={() => setFilter('all')}>
          {L('all_n', { n: garden.length })}
        </ToggleButton>
        {d.garden.stages.map((x) => (
          <ToggleButton key={x.id} className="chip" pressed={filter === x.id} onClick={() => setFilter(x.id as Stage)}>
            {x.emoji} {x.label} · {c[x.id as Stage] ?? 0}
          </ToggleButton>
        ))}
      </div>
      {shown.length ? (
        <ul className="mf-garden">
          {shown.map((s) => (
            <SeedCard
              key={s.id}
              d={d}
              s={s}
              now={now}
              onGrow={() => setGarden(grow(garden, s.id, new Date()))}
              onSpeak={() => setGarden(speak(garden, s.id))}
              onNote={(t) => setGarden(addNote(garden, s.id, t, new Date()))}
              onUproot={() => setGarden(uproot(garden, s.id))}
            />
          ))}
        </ul>
      ) : (
        <div className="card mf-empty">
          <p className="mf-big" aria-hidden="true">
            🪴
          </p>
          <p>{garden.length ? L('none_here') : L('garden_empty')}</p>
          {!garden.length ? (
            <button className="primary" type="button" onClick={() => scrollTo('mf-studio')}>
              {L('open_studio')}
            </button>
          ) : null}
        </div>
      )}
      <p className="small">{L('device_only')}</p>
    </Section>
  );
}

function Why({ d }: { d: ManifestData }) {
  const L = labeller(d);
  const [sel, setSel] = useState('');
  const c = d.why.causes.find((x) => x.id === sel);
  return (
    <Section heading={d.why.heading} lead={d.why.lead}>
      <div className="chips mf-why" role="group" aria-label={d.why.heading}>
        {d.why.causes.map((x) => (
          <ToggleButton key={x.id} className="chip" pressed={sel === x.id} onClick={() => setSel(sel === x.id ? '' : x.id)}>
            {x.label}
          </ToggleButton>
        ))}
      </div>
      <div className="card mf-why-card" aria-live="polite">
        {c ? (
          <>
            <h3>{c.label}</h3>
            <p>
              <b>{L('he_says')}</b> {c.says}
            </p>
            <p className="mf-try">
              <b>{L('try_this')}</b> {c.tryThis}
            </p>
            <p className="small">→ {c.src}</p>
          </>
        ) : (
          <p className="small">{L('why_pick')}</p>
        )}
      </div>
    </Section>
  );
}

function Practices({ d }: { d: ManifestData }) {
  const L = labeller(d);
  const [sel, setSel] = useState('');
  const [i, setI] = useState(0);
  const p = d.practices.items.find((x) => x.id === sel);
  const open = (id: string) => {
    setSel(sel === id ? '' : id);
    setI(0);
    if (sel !== id) setTimeout(() => scrollTo('mf-practice-open'), 50);
  };
  return (
    <Section heading={d.practices.heading} lead={d.practices.lead}>
      <div className="mf-deck">
        {d.practices.items.map((x) => (
          <ToggleButton key={x.id} className={`card mf-pcard mf-who-${x.who}`} pressed={sel === x.id} onClick={() => open(x.id)}>
            <span className="mf-pcard-who">{L(`who_${x.who}`)}</span>
            <span className="mf-pcard-name">{x.name}</span>
            <span className="small">{L('steps_n', { n: x.steps.length })}</span>
          </ToggleButton>
        ))}
      </div>
      <div id="mf-practice-open">
        {p ? (
          <div className="card mf-practice" aria-live="polite">
            <p className="kicker">{L(`who_${p.who}`)}</p>
            <h3>{p.name}</h3>
            <p className="small">{L('step_n', { n: i + 1, total: p.steps.length })}</p>
            <p className="mf-pstep">{p.steps[i]}</p>
            {p.minutes > 0 && i === p.steps.length - 1 ? <StayTimer key={p.id} minutes={p.minutes} start={L('stay')} pause={L('pause')} /> : null}
            <div className="row row-center">
              <button className="ghost" type="button" disabled={i === 0} onClick={() => setI(i - 1)}>
                ‹ {L('back')}
              </button>
              <button className="primary" type="button" disabled={i >= p.steps.length - 1} onClick={() => setI(i + 1)}>
                {L('next')} ›
              </button>
            </div>
            {p.note ? <p className="small mf-pnote">🩺 {p.note}</p> : null}
            <p className="small">→ {p.src}</p>
          </div>
        ) : null}
      </div>
    </Section>
  );
}

function Teaching({ d }: { d: ManifestData }) {
  return (
    <Section heading={d.teaching.heading} lead={d.teaching.lead}>
      <div className="mf-map">
        {d.teaching.pages.map((p) => (
          <a key={p.n} className="card mf-mapcard" href={membersHref(`manifestation/${p.n}`)}>
            <span aria-hidden="true" className="mf-map-emoji">
              {p.emoji}
            </span>
            <span>{p.title}</span>
          </a>
        ))}
      </div>
    </Section>
  );
}

export function ManifestPage() {
  const d = useVault().manifest!;
  const L = labeller(d);
  const [garden, setGarden] = useStoredState('m:manifest:garden', parseGarden);
  useEffect(() => {
    document.title = `${d.title} · Father's House Members`;
  }, [d.title]);
  const jumps: [string, string][] = [
    ['mf-journey', L('jump_journey')],
    ['mf-studio', L('jump_studio')],
    ['mf-garden', L('jump_garden')],
    ['mf-why', L('jump_why')],
    ['mf-practices', L('jump_practices')],
    ['mf-teaching', L('jump_teaching')],
  ];
  return (
    <div className="m-page mf-page" style={{ '--accent': '#f2c14e' } as CSSProperties}>
      <MemberNav trail={[{ label: d.title }]} />
      <header className="hero m-hero mf-hero">
        <div className="mf-orb" aria-hidden="true">
          <span>✨</span>
        </div>
        <p className="kicker">{d.kicker}</p>
        <h1 tabIndex={-1}>{d.title}</h1>
        <p className="m-key">{d.lead}</p>
        <Quote q={d.quote} />
        <nav className="chips mf-jumps" aria-label={L('jump_label')}>
          {jumps.map(([id, label]) => (
            <button key={id} type="button" className="chip" onClick={() => scrollTo(id)}>
              {label}
            </button>
          ))}
        </nav>
      </header>
      <div id="mf-journey">
        <Journey d={d} />
      </div>
      <div id="mf-studio">
        <Studio d={d} onPlant={(s) => setGarden(plant(garden, s, new Date()))} />
      </div>
      <div id="mf-garden">
        <Garden d={d} garden={garden} setGarden={setGarden} />
      </div>
      <div id="mf-why">
        <Why d={d} />
      </div>
      <div id="mf-practices">
        <Practices d={d} />
      </div>
      <div id="mf-teaching">
        <Teaching d={d} />
      </div>
      <div className="card hv-care" role="note">
        <p>🩺 {d.care}</p>
      </div>
      <details className="card m-flags">
        <summary>⚠️ {L('flags_h')}</summary>
        <ul>
          {d.flags.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
      </details>
      <Sources src={d.src} />
    </div>
  );
}
