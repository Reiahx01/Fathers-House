/**
 * The Energies (members, interactive): the three energies as three rising flows (water, fire, smoke) you tap
 * to explore, how they fit together, a card to the "Gathering the energies" page, a frequency dial with a
 * "my day" check, one Solfeggio tone at a time, his exercises as guided practices with a timer, a mastery
 * meter for the three worlds, and a map of the full teaching. Everything saved stays on this device.
 */

import { useEffect, useId, useMemo, useState, type CSSProperties } from 'react';
import { Section } from '../../components/Section';
import { ToggleButton } from '../../components/ToggleButton';
import { useStoredState } from '../../hooks/useStoredState';
import { booleanRecord, stringRecord } from '../../core/guards';
import { localDateKey, template } from '../../core/format';
import { StayTimer } from '../HeavenJourney';
import { useLabel, useVault } from '../MembersContext';
import { Disagree, Flags, Journal, MemberNav, Sources } from '../parts';
import { membersHref } from '../route';
import { TeachingMap } from '../TeachingMap';
import { splitPages } from '../paging';
import { WorkPanel } from '../work/WorkPanel';
import { WORLDS, dialLevel, filterExercises, mastery, needleDeg, parseDay, parseTone, share, toggleDay, waveSeconds, zoneOf, type ExFilter, type ExWorld } from '../energiesStore';
import type { EnergiesData } from '../types';

type Lab = (k: string, v?: Record<string, string | number>) => string;
type Tried = Record<string, boolean>;
const DROPS = [0, 1, 2, 3, 4];

function Flows({ d, L }: { d: EnergiesData; L: Lab }) {
  const [sel, setSel] = useState<string>(d.flows[0]?.id ?? '');
  const f = d.flows.find((x) => x.id === sel);
  return (
    <Section heading={L('flows_h')} lead={L('flows_lead')}>
      <div className="eg-flows" role="group" aria-label={L('flows_h')}>
        {d.flows.map((x, i) => (
          <ToggleButton key={x.id} className={`eg-flow eg-${x.id}`} style={{ '--i': i } as CSSProperties} pressed={sel === x.id} onClick={() => setSel(x.id)}>
            <span className="eg-stream" aria-hidden="true">
              {DROPS.map((k) => (
                <span key={k} />
              ))}
            </span>
            <span className="eg-flow-name">{x.name}</span>
            <span className="small eg-flow-sym">{x.symbol}</span>
          </ToggleButton>
        ))}
      </div>
      {f ? (
        <div className={`card eg-detail eg-${f.id}`} aria-live="polite">
          <h3>
            <span aria-hidden="true">{f.emoji} </span>
            {f.name}
          </h3>
          <p className="m-quote">“{f.quote}”</p>
          <dl className="eg-dl">
            {f.rows.map((r) => (
              <div key={r.k}>
                <dt>{r.k}</dt>
                <dd>{r.v}</dd>
              </div>
            ))}
          </dl>
          <ul className="eg-points">
            {f.points.map((p) => (
              <li key={p.text}>
                {p.text} <span className="small">· {p.src}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      <h3>{L('fit_h')}</h3>
      <div className="m-grid">
        {d.relations.map((r) => (
          <article key={r.title} className="card eg-fit">
            <h3>{r.title}</h3>
            <p>{r.text}</p>
            <p className="small">{r.src}</p>
          </article>
        ))}
      </div>
    </Section>
  );
}

function Dial({ d, L }: { d: EnergiesData; L: Lab }) {
  const today = localDateKey();
  const [raw, setRaw] = useStoredState('m:energies:day', (r) => r);
  const [law, setLaw] = useState(d.freq.laws[0]?.id ?? '');
  const done = parseDay(raw, today);
  const level = dialLevel(d.freq.items, done);
  const zi = zoneOf(level, d.freq.zones.length);
  const zone = d.freq.zones[zi];
  const lw = d.freq.laws.find((x) => x.id === law);
  const n = (dir: 'up' | 'down') => d.freq.items.filter((x) => x.dir === dir && done[x.id]).length;
  const ticks = (dir: 'up' | 'down') => (
    <div className={`eg-ticks eg-${dir}`}>
      <h3>{dir === 'up' ? L('raise_h') : L('lower_h')}</h3>
      <ul>
        {d.freq.items
          .filter((x) => x.dir === dir)
          .map((x) => (
            <li key={x.id}>
              <ToggleButton className="chip eg-tick" pressed={done[x.id] === true} onClick={() => setRaw(toggleDay(done, today, x.id))}>
                <span aria-hidden="true">{done[x.id] ? '✓ ' : dir === 'up' ? '↑ ' : '↓ '}</span>
                {x.text}
              </ToggleButton>
              <span className="small eg-tick-src">{x.src}</span>
            </li>
          ))}
      </ul>
    </div>
  );
  return (
    <Section heading={L('dial_h')} lead={L('dial_lead')}>
      <div className="chips" role="group" aria-label={L('laws_label')}>
        {d.freq.laws.map((x) => (
          <ToggleButton key={x.id} className="chip" pressed={law === x.id} onClick={() => setLaw(x.id)}>
            {x.title}
          </ToggleButton>
        ))}
      </div>
      {lw ? (
        <div className="card eg-law" aria-live="polite">
          <h3>{lw.title}</h3>
          <p>{lw.text}</p>
          <p className="small">{lw.src}</p>
        </div>
      ) : null}
      <div className="card eg-dialcard">
        <div className="eg-dial" aria-hidden="true">
          <span className="eg-arc" />
          <span className="eg-needle" style={{ '--deg': `${needleDeg(level)}deg` } as CSSProperties} />
          <span className="eg-hub" />
          <span className="eg-end eg-lo">{L('dial_low')}</span>
          <span className="eg-end eg-hi">{L('dial_high')}</span>
        </div>
        <p className="eg-now" aria-live="polite">
          {zone ? L('dial_now', { zone: zone.label }) : ''}
        </p>
        <ol className="eg-zones">
          {d.freq.zones.map((z, k) => (
            <li key={z.id} className={k === zi ? 'is-here' : ''}>
              <b>{z.label}</b> <span className="small">{z.text}</span>
            </li>
          ))}
        </ol>
        <p className="small">{L('day_n', { up: n('up'), down: n('down') })}</p>
        <div className="eg-day">
          {ticks('up')}
          {ticks('down')}
        </div>
        <div className="row">
          <button className="ghost" type="button" disabled={!Object.keys(done).length} onClick={() => setRaw({ day: today, done: {} })}>
            {L('reset_day')}
          </button>
        </div>
        <p className="small">{L('dial_note')}</p>
      </div>
    </Section>
  );
}

function Tones({ d, L }: { d: EnergiesData; L: Lab }) {
  const allowed = d.tones.list.map((x) => x.hz);
  const [mine, setMine] = useStoredState('m:energies:tone', (r) => parseTone(r, allowed));
  const [sel, setSel] = useState(mine || (d.tones.list[0]?.hz ?? 0));
  const tone = d.tones.list.find((x) => x.hz === sel);
  return (
    <Section heading={L('tones_h')} lead={L('tones_lead')}>
      <div className="card eg-tones">
        <div className="eg-strip" role="group" aria-label={L('tones_label')}>
          {d.tones.list.map((x) => (
            <ToggleButton key={x.hz} className={`eg-tone${x.word ? ' is-word' : ''}${mine === x.hz ? ' is-mine' : ''}`} pressed={sel === x.hz} onClick={() => setSel(x.hz)}>
              {mine === x.hz ? '★ ' : ''}
              {x.hz}
            </ToggleButton>
          ))}
        </div>
        {tone ? (
          <>
            <div className="eg-wave" aria-hidden="true" style={{ '--s': `${waveSeconds(tone.hz)}s` } as CSSProperties}>
              {Array.from({ length: 16 }, (_, k) => (
                <span key={k} style={{ '--k': k } as CSSProperties} />
              ))}
            </div>
            <div aria-live="polite">
              <h3>
                {L('hz', { hz: tone.hz })}
                {tone.word ? ` · ${L('word_tag')}` : ''}
              </h3>
              <p>{tone.meaning}</p>
            </div>
            <div className="row row-center">
              {mine === tone.hz ? (
                <button className="ghost" type="button" onClick={() => setMine(0)}>
                  {L('tone_unset')}
                </button>
              ) : (
                <button className="primary" type="button" onClick={() => setMine(tone.hz)}>
                  {L('tone_set')}
                </button>
              )}
            </div>
          </>
        ) : null}
        <p className="small" aria-live="polite">
          {mine ? L('tone_mine', { hz: mine }) : L('tone_none')}
        </p>
      </div>
      <ul className="eg-notes">
        {d.tones.notes.map((x) => (
          <li key={x}>{x}</li>
        ))}
      </ul>
      <Sources src={d.tones.src} />
    </Section>
  );
}

function Exercises({ d, L, tried, setTried }: { d: EnergiesData; L: Lab; tried: Tried; setTried: (n: Tried) => boolean }) {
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

function Mastery({ d, L, tried }: { d: EnergiesData; L: Lab; tried: Tried }) {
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

export function EnergiesPage() {
  const v = useVault();
  const t = useLabel();
  const d = v.energies!;
  const wing = v.wings['energies'];
  const L: Lab = (k, vars) => (vars ? template(d.labels[k] ?? k, vars) : (d.labels[k] ?? k));
  const pages = useMemo(() => (wing ? splitPages(wing.body, t('pg_overview')) : []), [wing, t]);
  const [tried, setTried] = useStoredState('m:energies:tried', booleanRecord);
  useEffect(() => {
    document.title = `${d.title} · Father's House`;
  }, [d.title]);
  return (
    <div className="m-page eg-page" style={{ '--accent': '#7fd6c2' } as CSSProperties}>
      <MemberNav trail={[{ label: d.title }]} />
      <header className="hero m-hero eg-hero">
        <div className="eg-hero-art" aria-hidden="true">
          {WORLDS.map((w) => (
            <span key={w} className={`eg-col eg-${w}`}>
              {DROPS.slice(0, 3).map((k) => (
                <span key={k} />
              ))}
            </span>
          ))}
        </div>
        <p className="kicker">{d.kicker}</p>
        <h1 tabIndex={-1}>{d.title}</h1>
        <p className="m-key">{d.lead}</p>
        <p className="m-quote">“{d.quote}”</p>
      </header>
      <Flows d={d} L={L} />
      <Section heading={L('gather_h')} lead={L('gather_lead')}>
        <a className="card eg-link" href={membersHref('energy')}>
          <span className="eg-link-art" aria-hidden="true">
            {WORLDS.map((w) => (
              <span key={w} className={`eg-${w}`} />
            ))}
          </span>
          <span className="eg-link-t">
            <b>{L('gather_title')}</b>
            <span className="small">{L('gather_text')}</span>
          </span>
          <span aria-hidden="true">→</span>
        </a>
      </Section>
      <Dial d={d} L={L} />
      <Tones d={d} L={L} />
      <Exercises d={d} L={L} tried={tried} setTried={setTried} />
      <Mastery d={d} L={L} tried={tried} />
      {wing?.starts.length ? (
        <WorkPanel
          ctx={['wing:energies']}
          starts={wing.starts.map((s) => ({ req: { ctx: 'wing:energies', label: s.label, intent: s.intent, aim: s.aim || undefined }, label: s.label }))}
        />
      ) : null}
      <Journal pageId="energies" title={[L('journal_h')]} intro={[L('journal_lead')]} prompts={d.prompts.map((p) => [p])} />
      <Section heading={L('map_h')} lead={L('map_lead')}>
        <TeachingMap wing="energies" label={L('map_h')} items={pages.map((p, i) => ({ n: i + 1, title: p.title.replace(/^[^\p{L}\p{N}]+/u, '') }))} />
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
