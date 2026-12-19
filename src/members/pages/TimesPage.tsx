/**
 * Times, Seasons & Prayer (members, interactive): where time sits in the three worlds, closing a gap of
 * time (kairos meets chronos), the eight watches on an illustrated dial fitted to your day, the Mazzaroth
 * wheel, under → with → above the principalities, Scorpio → Aquila, meeting the twelve, the stages of
 * prayer as a stair, triunion, practices, and a map of the teaching. Everything saved stays on this device.
 */

import { useEffect, useId, useMemo, useState, type CSSProperties } from 'react';
import { Section } from '../../components/Section';
import { ToggleButton } from '../../components/ToggleButton';
import { useStoredState } from '../../hooks/useStoredState';
import { booleanRecord } from '../../core/guards';
import { template } from '../../core/format';
import { StayTimer } from '../HeavenJourney';
import { MazzarothWheel } from '../MazzarothWheel';
import { useLabel, useVault } from '../MembersContext';
import { Disagree, Flags, Journal, MemberNav, Sources } from '../parts';
import { membersHref } from '../route';
import { splitPages } from '../paging';
import { WorkPanel } from '../work/WorkPanel';
import { WatchDial } from '../times/WatchDial';
import { PrayerStair, Triunion } from '../times/PrayerParts';
import type { TimesData } from '../types';

type Lab = (k: string, v?: Record<string, string | number>) => string;

function Worlds({ d, L }: { d: TimesData; L: Lab }) {
  const [sel, setSel] = useState(d.worlds[0]?.id ?? '');
  const w = d.worlds.find((x) => x.id === sel);
  return (
    <Section heading={L('worlds_h')} lead={L('worlds_lead')}>
      <div className="tm-worlds">
        {d.worlds.map((x) => (
          <ToggleButton key={x.id} className={`tm-world tm-w-${x.id}`} pressed={sel === x.id} onClick={() => setSel(x.id)}>
            <span className="tm-world-name">{x.name}</span>
            <span className={`tm-pos tm-${x.where}`} aria-hidden="true">
              <span className="tm-clock">⏳</span>
              <span className="tm-me">✦</span>
            </span>
            <span className="small">{x.rel}</span>
          </ToggleButton>
        ))}
      </div>
      {w ? (
        <p className="card" aria-live="polite">
          {w.text}
        </p>
      ) : null}
    </Section>
  );
}

function Gap({ d, L }: { d: TimesData; L: Lab }) {
  const [done, setDone] = useStoredState('m:times:gap', booleanRecord);
  const n = d.gap.steps.filter((s) => done[s.id]).length;
  const p = d.gap.steps.length ? n / d.gap.steps.length : 0;
  const met = p >= 1;
  return (
    <Section heading={L('gap_h')} lead={L('gap_lead')}>
      <div className={`card tm-gap${met ? ' is-met' : ''}`}>
        <div className="tm-bars" aria-hidden="true">
          <div className="tm-bar">
            <span className="tm-bar-l">{L('kairos')}</span>
            <span className="tm-fill tm-kairos" style={{ width: '100%' }} />
          </div>
          <div className="tm-bar">
            <span className="tm-bar-l">{L('chronos')}</span>
            <span className="tm-fill tm-chronos" style={{ width: `${20 + 80 * p}%` }} />
          </div>
        </div>
        <p className="w-door-count" aria-live="polite">
          {met ? L('gap_met') : template(L('gap_n'), { n, total: d.gap.steps.length })}
        </p>
        <ol className="tm-gap-steps">
          {d.gap.steps.map((s) => (
            <li key={s.id}>
              <ToggleButton className="chip" pressed={done[s.id] === true} onClick={() => setDone({ ...done, [s.id]: !done[s.id] })}>
                {done[s.id] ? '✓ ' : ''}
                {s.title}
              </ToggleButton>
              <p className="small">{s.text}</p>
            </li>
          ))}
        </ol>
        <p className="m-quote">“{d.gap.quote}”</p>
        {n ? (
          <button className="ghost" type="button" onClick={() => setDone({})}>
            {L('gap_reset')}
          </button>
        ) : null}
      </div>
    </Section>
  );
}

function Govern({ d, L }: { d: TimesData; L: Lab }) {
  const [sel, setSel] = useState(d.positions[0]?.id ?? '');
  const [eagle, setEagle] = useState(false);
  const pos = d.positions.find((x) => x.id === sel);
  return (
    <Section heading={L('govern_h')} lead={L('govern_lead')}>
      <div className="tm-govern">
        <ol className="tm-positions">
          {d.positions.map((x, i) => (
            <li key={x.id} style={{ '--i': i } as CSSProperties}>
              <ToggleButton className="tm-position" pressed={sel === x.id} onClick={() => setSel(x.id)}>
                {x.title}
              </ToggleButton>
            </li>
          ))}
        </ol>
        {pos ? (
          <p className="card" aria-live="polite">
            {pos.text}
          </p>
        ) : null}
      </div>
      <div className={`card tm-aquila${eagle ? ' is-eagle' : ''}`}>
        <div className="tm-swap" aria-hidden="true">
          <span className="tm-scorp">♏</span>
          <span className="tm-eagle">🦅</span>
        </div>
        <div aria-live="polite">
          <h3>{eagle ? L('aquila_h') : L('scorpio_h')}</h3>
          <p>{eagle ? d.aquila.aquila : d.aquila.scorpio}</p>
          {eagle ? <p className="m-quote">“{d.aquila.quote}”</p> : null}
          <button className="primary" type="button" onClick={() => setEagle(!eagle)}>
            {eagle ? L('aquila_back') : L('aquila_go')}
          </button>
        </div>
      </div>
    </Section>
  );
}

function Meet({ d, L }: { d: TimesData; L: Lab }) {
  const base = useId();
  const [i, setI] = useState(-1);
  const [note, setNote] = useStoredState('m:times:met', (r) => (typeof r === 'string' ? r.slice(0, 4000) : ''));
  const steps = d.journey.steps;
  const done = i >= steps.length;
  return (
    <Section heading={L('meet_h')} lead={L('meet_lead')}>
      <div className="card tm-meet">
        <div className="tm-twelve" aria-hidden="true">
          {Array.from({ length: 12 }, (_, k) => (
            <span key={k} style={{ '--k': k } as CSSProperties} className={i >= 4 ? 'is-lit' : ''} />
          ))}
          <span className="tm-twelve-c">{i >= steps.length - 1 ? '👑' : '✦'}</span>
        </div>
        {i < 0 ? (
          <div className="row row-center">
            <button className="primary" type="button" onClick={() => setI(0)}>
              {L('begin')}
            </button>
          </div>
        ) : done ? (
          <div className="m-prompt">
            <label htmlFor={`${base}-n`}>{L('meet_note')}</label>
            <textarea id={`${base}-n`} maxLength={4000} value={note} onChange={(e) => setNote(e.target.value)} />
            <p className="small">{L('device_only')}</p>
            <button className="ghost" type="button" onClick={() => setI(-1)}>
              {L('again')}
            </button>
          </div>
        ) : (
          <div aria-live="polite">
            <p className="kicker">{template(L('step_n'), { n: i + 1, total: steps.length })}</p>
            <p className="tm-meet-step">{steps[i]}</p>
            {i === d.journey.stay ? <StayTimer minutes={d.journey.minutes} start={L('start')} pause={L('pause')} /> : null}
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

function Practices({ d, L }: { d: TimesData; L: Lab }) {
  const [tried, setTried] = useStoredState('m:times:tried', booleanRecord);
  return (
    <Section heading={L('practices_h')} lead={L('practices_lead')}>
      <div className="m-grid">
        {d.practices.map((x) => (
          <article key={x.id} className={`card${tried[x.id] ? ' tm-tried' : ''}`}>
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

export function TimesPage() {
  const v = useVault();
  const t = useLabel();
  const d = v.times!;
  const wing = v.wings['times-seasons'];
  const L: Lab = (k, vars) => (vars ? template(d.labels[k] ?? k, vars) : (d.labels[k] ?? k));
  const pages = useMemo(() => (wing ? splitPages(wing.body, t('pg_overview')) : []), [wing, t]);
  useEffect(() => {
    document.title = `${d.title} · Father's House`;
  }, [d.title]);
  return (
    <div className="m-page tm-page" style={{ '--accent': '#9ad1ff' } as CSSProperties}>
      <MemberNav trail={[{ label: d.title }]} />
      <header className="hero m-hero tm-hero">
        <div className="tm-orbit" aria-hidden="true">
          <span className="tm-sun" />
          <span className="tm-moon" />
        </div>
        <p className="kicker">{d.kicker}</p>
        <h1 tabIndex={-1}>{d.title}</h1>
        <p className="m-key">{d.lead}</p>
        <p className="m-quote">“{d.quote}”</p>
      </header>
      <Worlds d={d} L={L} />
      <Gap d={d} L={L} />
      {wing?.clock ? (
        <Section heading={L('watches_h')} lead={L('watches_lead')}>
          <WatchDial clock={wing.clock} d={d} L={L} />
        </Section>
      ) : null}
      {wing?.wheel ? <MazzarothWheel data={wing.wheel} /> : null}
      <Govern d={d} L={L} />
      <Meet d={d} L={L} />
      <Section heading={L('stages_h')} lead={L('stages_lead')}>
        <PrayerStair d={d} L={L} />
      </Section>
      <Section heading={L('tri_h')} lead={L('tri_lead')}>
        <Triunion d={d} L={L} />
      </Section>
      <Practices d={d} L={L} />
      {wing?.starts.length ? (
        <WorkPanel
          ctx={['wing:times-seasons']}
          starts={wing.starts.map((s) => ({ req: { ctx: 'wing:times-seasons', label: s.label, intent: s.intent, aim: s.aim || undefined }, label: s.label }))}
        />
      ) : null}
      <Journal pageId="times-seasons" title={[L('journal_h')]} intro={[L('journal_lead')]} prompts={d.prompts.map((p) => [p])} />
      <Section heading={L('map_h')} lead={L('map_lead')}>
        <ul className="mf-map">
          {pages.map((p, i) => (
            <li key={`${i}-${p.title}`}>
              <a className="card" href={membersHref(`times-seasons/${i + 1}`)}>
                {p.title}
              </a>
            </li>
          ))}
        </ul>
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
