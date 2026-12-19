/**
 * The Four Sons of Heru (members, interactive): the four canopic jars drawn as a rising path through the
 * four stages of sonship (Nelson's elements, or Khepra Ptah's), Heru the fifth at the top; a saved
 * "where am I on the path?" self-check; a guided walk through one stage ending in timed prayer; the four
 * quarters and the body in the Book of the Dead; organ practices; and the map of the teaching.
 * All words come from the members content; everything saved stays on this device.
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
import { WorkPanel } from '../work/WorkPanel';
import { dirSlot, leaning, parseChoice, parseMinutes, pathPoint, signCounts, triedCount } from '../heruStore';
import type { HeruData, HeruSon } from '../types';

type Lab = (k: string, v?: Record<string, string | number>) => string;
type View = 'nelson' | 'khepra';
const WALK_STEPS = 5;

function JarArt({ s, glyph }: { s: HeruSon; glyph: string }) {
  return (
    <span className="hr-art" aria-hidden="true">
      <span className={`hr-head hr-h-${s.headId}`} />
      <span className="hr-lid" />
      <span className="hr-body">
        <span className="hr-glyph">{glyph}</span>
      </span>
    </span>
  );
}

function SonPanel({ s, view, L }: { s: HeruSon; view: View; L: Lab }) {
  const el = view === 'khepra' ? s.khepra : s;
  const rows: [string, string][] = [
    [L('f_head'), s.head],
    [L('f_organ'), s.organ],
    [L(view === 'khepra' ? 'f_element_k' : 'f_element'), `${el.elEmoji} ${el.element}`],
    [L('f_color'), s.color],
    [L('f_represents'), s.represents],
    [L('f_stage'), `${s.n} · ${s.stage}`],
    [L('f_dir_his'), s.dirHis],
    [L('f_dir_eg'), s.dirEg],
    [L('f_goddess'), s.goddess],
  ];
  return (
    <article className="card hr-panel" style={{ '--c': s.css } as CSSProperties} aria-live="polite">
      <p className="kicker">
        {L('stage_n', { n: s.n })} · {s.tag}
      </p>
      <h3>
        {s.name} <span className="small">({s.also})</span>
      </h3>
      <p className="hr-short">{s.short}</p>
      <dl className="hr-facts">
        {rows.map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      {s.organNote ? <p className="small">⚠️ {s.organNote}</p> : null}
      <h4>{L('asks_h')}</h4>
      {s.asks.map((a) => (
        <p key={a}>{a}</p>
      ))}
      {s.quotes.map((q) => (
        <p key={q} className="m-quote">
          “{q}”
        </p>
      ))}
      {view === 'khepra' ? (
        <div className="hr-khepra">
          <h4>{L('khepra_h')}</h4>
          <p>{s.khepra.meaning}</p>
          <p className="small">
            {L('f_practice')}: {s.khepra.practice}
          </p>
          <p className="small">{L('colors_note')}</p>
        </div>
      ) : null}
      <a className="hr-stage-link" href={s.href}>
        {L('stage_link', { n: s.n })} <span aria-hidden="true">→</span>
      </a>
    </article>
  );
}

function HeruPanel({ d, L }: { d: HeruData; L: Lab }) {
  const h = d.heru;
  return (
    <article className="card hr-panel hr-panel-heru" aria-live="polite">
      <p className="kicker">{L('fifth')}</p>
      <h3>
        <span aria-hidden="true">{h.elEmoji} </span>
        {h.name}
      </h3>
      <p className="hr-short">{h.text}</p>
      <dl className="hr-facts">
        <div>
          <dt>{L('f_head')}</dt>
          <dd>{h.head}</dd>
        </div>
        <div>
          <dt>{L('f_element')}</dt>
          <dd>{h.element}</dd>
        </div>
      </dl>
      <p className="m-quote">“{h.quote}”</p>
      <p>
        <b>{L('proverb_h')}</b> {h.proverb}
      </p>
      <p className="small">⚠️ {h.proverbNote}</p>
    </article>
  );
}

function Path({ d, L, mine }: { d: HeruData; L: Lab; mine: string }) {
  const [sel, setSel] = useState(d.sons[0]?.id ?? 'heru');
  const [view, setView] = useState<View>('nelson');
  const s = d.sons.find((x) => x.id === sel);
  return (
    <Section heading={L('path_h')} lead={L('path_lead')}>
      <Switch label={L('view_label')} value={view} options={[{ id: 'nelson', label: L('view_nelson') }, { id: 'khepra', label: L('view_khepra') }]} onChange={setView} />
      {view === 'khepra' ? (
        <div className="card hr-khepra-note">
          <p>{d.khepra.lead}</p>
          <ul>
            {d.khepra.points.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
          <Sources src={d.khepra.src} />
        </div>
      ) : null}
      <div className="hr-pathwrap">
      <span className="hr-road" aria-hidden="true" />
      <ol className={`hr-jars hr-view-${view}`}>
        {d.sons.map((x, i) => {
          const el = view === 'khepra' ? x.khepra : x;
          return (
            <li key={x.id} style={{ '--i': i, '--c': x.css } as CSSProperties}>
              <ToggleButton className={`hr-jar hr-el-${el.elId}${mine === x.id ? ' is-mine' : ''}`} pressed={sel === x.id} onClick={() => setSel(x.id)}>
                <JarArt s={x} glyph={el.elEmoji} />
                <span className="hr-jar-n">{L('stage_n', { n: x.n })}</span>
                <span className="hr-jar-name">{x.name}</span>
                <span className="small">{el.element}</span>
                {mine === x.id ? <span className="hr-here">✦ {L('you_here')}</span> : null}
              </ToggleButton>
            </li>
          );
        })}
        <li style={{ '--i': d.sons.length } as CSSProperties}>
          <ToggleButton className="hr-jar hr-jar-heru" pressed={sel === 'heru'} onClick={() => setSel('heru')}>
            <span className="hr-art" aria-hidden="true">
              <span className="hr-disk" />
              <span className="hr-head hr-h-falcon" />
            </span>
            <span className="hr-jar-n">{L('fifth_short')}</span>
            <span className="hr-jar-name">{d.heru.name}</span>
            <span className="small">{d.heru.element}</span>
          </ToggleButton>
        </li>
      </ol>
      </div>
      {s ? <SonPanel s={s} view={view} L={L} /> : <HeruPanel d={d} L={L} />}
    </Section>
  );
}

function Check({ d, L, mine, setMine }: { d: HeruData; L: Lab; mine: string; setMine: (id: string) => boolean }) {
  const base = useId();
  const [ticked, setTicked] = useStoredState('m:heru:signs', booleanRecord);
  const counts = signCounts(d.sons, ticked);
  const lean = d.sons.find((x) => x.id === leaning(d.sons, ticked));
  const at = pathPoint(
    d.sons.findIndex((x) => x.id === mine),
    d.sons.length,
  );
  return (
    <Section heading={L('check_h')} lead={L('check_lead')}>
      <p className="m-quote hr-ask">“{d.check.quote}”</p>
      <p className="small">{d.check.note}</p>
      <div className="hr-track" aria-hidden="true">
        {d.sons.map((x) => (
          <span key={x.id} className="hr-dot" style={{ '--c': x.css } as CSSProperties} />
        ))}
        {at !== null ? (
          <span className="hr-marker" style={{ left: `${at}%` }}>
            ✦
          </span>
        ) : null}
      </div>
      <div className="m-grid">
        {d.sons.map((x) => {
          const c = counts[x.id];
          return (
            <fieldset key={x.id} className={`card hr-signs${mine === x.id ? ' is-mine' : ''}`} style={{ '--c': x.css } as CSSProperties}>
              <legend>
                {x.name} · {x.stage}
              </legend>
              <ul>
                {x.signs.map((g) => (
                  <li key={g.id}>
                    <input id={`${base}-${g.id}`} type="checkbox" checked={ticked[g.id] === true} onChange={(e) => setTicked({ ...ticked, [g.id]: e.target.checked })} />
                    <label htmlFor={`${base}-${g.id}`}>{g.text}</label>
                  </li>
                ))}
              </ul>
              <p className="small">{L('signs_n', { n: c?.n ?? 0, total: c?.total ?? x.signs.length })}</p>
              <ToggleButton className="chip" pressed={mine === x.id} onClick={() => setMine(mine === x.id ? '' : x.id)}>
                {mine === x.id ? `✓ ${L('is_mine')}` : L('pick_mine')}
              </ToggleButton>
            </fieldset>
          );
        })}
      </div>
      <p className="card hr-lean" aria-live="polite">
        {lean ? L('lean', { name: lean.name, stage: lean.stage }) : L('lean_none')}
      </p>
      <p className="small">{L('device_only')}</p>
      {Object.values(ticked).some(Boolean) ? (
        <button className="ghost" type="button" onClick={() => setTicked({})}>
          {L('reset')}
        </button>
      ) : null}
    </Section>
  );
}

function Walk({ d, L, mine, mins, setMins }: { d: HeruData; L: Lab; mine: string; mins: number; setMins: (n: number) => boolean }) {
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

function Quarters({ d, L }: { d: HeruData; L: Lab }) {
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

function Who({ d, L }: { d: HeruData; L: Lab }) {
  return (
    <Section heading={L('who_h')} lead={L('who_lead')}>
      <div className="m-grid">
        {d.who.map((w) => (
          <article key={w.title} className="card">
            <h3>{w.title}</h3>
            <p>{w.text}</p>
            {w.quote ? <p className="m-quote">“{w.quote}”</p> : null}
          </article>
        ))}
      </div>
    </Section>
  );
}

function Practices({ d, L, mins }: { d: HeruData; L: Lab; mins: number }) {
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

export function HeruPage() {
  const v = useVault();
  const t = useLabel();
  const d = v.heru!;
  const wing = v.wings['sons-of-heru'];
  const L: Lab = (k, vars) => (vars ? template(d.labels[k] ?? k, vars) : (d.labels[k] ?? k));
  const pages = useMemo(() => (wing ? splitPages(wing.body, t('pg_overview')) : []), [wing, t]);
  const ids = d.sons.map((s) => s.id);
  const [mine, setMine] = useStoredState('m:heru:mine', (r) => parseChoice(r, ids));
  const [mins, setMins] = useStoredState('m:heru:min', (r) => parseMinutes(r, d.walk.minutes, d.walk.minutes[0] ?? 5));
  useEffect(() => {
    document.title = `${d.title} · Father's House`;
  }, [d.title]);
  return (
    <div className="m-page hr-page" style={{ '--accent': '#f2b347' } as CSSProperties}>
      <MemberNav trail={[{ label: d.title }]} />
      <header className="hero m-hero hr-hero">
        <div className="hr-hero-art" aria-hidden="true">
          <span className="hr-sun" />
          <span className="hr-wing hr-l" />
          <span className="hr-wing hr-r" />
          <span className="hr-mini">
            {d.sons.map((s) => (
              <span key={s.id} style={{ '--c': s.css } as CSSProperties} />
            ))}
          </span>
        </div>
        <p className="kicker">{d.kicker}</p>
        <h1 tabIndex={-1}>{d.title}</h1>
        <p className="m-key">{d.lead}</p>
        <p className="m-quote">“{d.quote}”</p>
      </header>
      <Path d={d} L={L} mine={mine} />
      <Check d={d} L={L} mine={mine} setMine={setMine} />
      <Walk d={d} L={L} mine={mine} mins={mins} setMins={setMins} />
      <Who d={d} L={L} />
      <Quarters d={d} L={L} />
      <Practices d={d} L={L} mins={mins} />
      {wing?.starts.length ? (
        <WorkPanel
          ctx={['wing:sons-of-heru']}
          starts={wing.starts.map((s) => ({ req: { ctx: 'wing:sons-of-heru', label: s.label, intent: s.intent, aim: s.aim || undefined }, label: s.label }))}
        />
      ) : null}
      <Journal pageId="sons-of-heru" title={[L('journal_h')]} intro={[L('journal_lead')]} prompts={d.prompts.map((p) => [p])} />
      <Section heading={L('map_h')} lead={L('map_lead')}>
        <TeachingMap wing="sons-of-heru" label={L('map_h')} items={pages.map((p, i) => ({ n: i + 1, title: p.title.replace(/^[^\p{L}\p{N}]+/u, '') }))} />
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
