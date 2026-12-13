/**
 * The nine parts of the self: a wheel of the nine (tap a part: Egyptology, the Book of the Dead,
 * Nelson, a practice), his move-awareness practice with a timer and a log, the Book of the Dead
 * spells to speak line by line, and flip cards comparing the Norse parts. Saved on this device only.
 */

import { useEffect, useId, useState, type CSSProperties } from 'react';
import { Section } from '../../components/Section';
import { ToggleButton } from '../../components/ToggleButton';
import { useStoredState } from '../../hooks/useStoredState';
import { template } from '../../core/format';
import { ringPos } from '../mazzaroth';
import { StayTimer } from '../HeavenJourney';
import { addAware, parseAware, partCounts, removeAware, togglePick } from '../nineStore';
import { useVault } from '../MembersContext';
import { MemberNav, Sources } from '../parts';
import type { NineData, NinePart } from '../types';

type Lab = (k: string, v?: Record<string, string | number>) => string;
const labeller = (d: NineData): Lab => (k, v) => (v ? template(d.labels[k] ?? k, v) : (d.labels[k] ?? k));

function Wheel({ d, sel, setSel, counts, onPlace }: { d: NineData; sel: string; setSel: (s: string) => void; counts: Record<string, number>; onPlace: (id: string) => void }) {
  const L = labeller(d);
  const p = d.parts.find((x) => x.id === sel);
  return (
    <section className="card np-wheel" aria-labelledby="np-wheel-h">
      <h2 id="np-wheel-h">{L('wheel_h')}</h2>
      <p className="small">{L('wheel_lead')}</p>
      <div className="mz-wrap">
        <div className="mz-ring np-ring" role="group" aria-label={L('wheel_h')}>
          <span className="mz-circle np-circle" aria-hidden="true" />
          {d.parts.map((x, i) => {
            const [l, t] = ringPos(i, d.parts.length);
            return (
              <ToggleButton
                key={x.id}
                className={`mz-house np-part w-${x.world}`}
                pressed={sel === x.id}
                onClick={() => setSel(x.id)}
                style={{ left: `${l}%`, top: `${t}%` } as CSSProperties}
                aria-label={`${x.name}, ${x.short}${counts[x.id] ? `, ${L('times', { n: counts[x.id]! })}` : ''}`}
              >
                <span className="mz-glyph" aria-hidden="true">
                  {x.glyph}
                </span>
                <span className="mz-name" aria-hidden="true">
                  {x.name}
                </span>
              </ToggleButton>
            );
          })}
          <ToggleButton className="mz-center np-center" pressed={sel === 'center'} onClick={() => setSel('center')} aria-label={d.center.name}>
            <span className="mz-glyph" aria-hidden="true">
              {d.center.glyph}
            </span>
            <span className="mz-name" aria-hidden="true">
              {d.center.name}
            </span>
          </ToggleButton>
        </div>
        <div className="mz-detail np-detail" aria-live="polite">
          {sel === 'center' || !p ? (
            <>
              <p className="kicker">{L('center_kicker')}</p>
              <h3>
                {d.center.glyph} {d.center.name}
              </h3>
              {d.center.text.map((x) => (
                <p key={x}>{x}</p>
              ))}
            </>
          ) : (
            <PartDetail d={d} p={p} onPlace={onPlace} />
          )}
        </div>
      </div>
      <ul className="np-legend" aria-label={L('legend')}>
        {(['body', 'soul', 'spirit'] as const).map((w) => (
          <li key={w} className={`w-${w}`}>
            {L(`world_${w}`)}
          </li>
        ))}
      </ul>
    </section>
  );
}

function PartDetail({ d, p, onPlace }: { d: NineData; p: NinePart; onPlace: (id: string) => void }) {
  const L = labeller(d);
  return (
    <>
      <p className="kicker">
        {p.translit} · {L(`world_${p.world}`)}
      </p>
      <h3>
        {p.glyph} {p.name} · {p.short}
      </h3>
      <dl className="mz-dl np-dl">
        <dt>{L('egypt')}</dt>
        <dd>{p.egypt}</dd>
        <dt>{L('bod')}</dt>
        <dd>{p.bod}</dd>
        <dt>{L('nelson')}</dt>
        <dd>{p.nelson}</dd>
        <dt>{L('practice')}</dt>
        <dd>{p.practice}</dd>
      </dl>
      {p.flag ? <p className="small mz-note">⚠️ {p.flag}</p> : null}
      <button className="ghost" type="button" onClick={() => onPlace(p.id)}>
        {L('place_btn', { name: p.name })}
      </button>
    </>
  );
}

function Awareness({ d, pick, setPick, log, setLog }: { d: NineData; pick: string[]; setPick: (p: string[]) => void; log: ReturnType<typeof parseAware>; setLog: (l: ReturnType<typeof parseAware>) => boolean }) {
  const L = labeller(d);
  const base = useId();
  const [i, setI] = useState(-1);
  const [text, setText] = useState('');
  const [saved, setSaved] = useState(false);
  const names = pick.map((id) => d.parts.find((x) => x.id === id)?.name ?? id);
  const steps = d.practice.steps.map((s) => template(s, { parts: names.join(L('and')) || L('a_part') }));
  const done = i >= steps.length;
  return (
    <Section heading={L('aware_h')} lead={d.practice.lead}>
      <div className="card np-aware" aria-live="polite">
        <p className="m-worklabel">{L('pick')}</p>
        <div className="chips" role="group" aria-label={L('pick')}>
          {d.parts.map((x) => (
            <ToggleButton key={x.id} className={`chip w-${x.world}`} pressed={pick.includes(x.id)} onClick={() => setPick(togglePick(pick, x.id))}>
              {x.glyph} {x.name}
            </ToggleButton>
          ))}
        </div>
        <p className="small">{pick.length ? L('picked', { parts: names.join(L('and')) }) : L('pick_none')}</p>
        {i < 0 ? (
          <button className="primary" type="button" disabled={!pick.length} onClick={() => setI(0)}>
            {L('begin')}
          </button>
        ) : done ? (
          <>
            <div className="m-prompt">
              <label htmlFor={`${base}-n`}>{L('noticed')}</label>
              <textarea id={`${base}-n`} maxLength={4000} value={text} onChange={(e) => setText(e.target.value)} />
            </div>
            <div className="row row-center">
              <button
                className="primary"
                type="button"
                disabled={!text.trim() || saved}
                onClick={() => {
                  setLog(addAware(log, pick, text, new Date()));
                  setSaved(true);
                }}
              >
                {saved ? L('saved') : L('save')}
              </button>
              <button
                className="ghost"
                type="button"
                onClick={() => {
                  setI(-1);
                  setText('');
                  setSaved(false);
                }}
              >
                {L('again')}
              </button>
            </div>
          </>
        ) : (
          <>
            <p className="small">{L('step_n', { n: i + 1, total: steps.length })}</p>
            <p className="np-step">{steps[i]}</p>
            {i === steps.length - 1 ? <StayTimer minutes={d.practice.minutes} start={L('stay')} pause={L('pause')} /> : null}
            <div className="row row-center">
              <button className="ghost" type="button" disabled={i === 0} onClick={() => setI(i - 1)}>
                ‹ {L('back')}
              </button>
              <button className="primary" type="button" onClick={() => setI(i + 1)}>
                {i === steps.length - 1 ? L('finish') : `${L('next')} ›`}
              </button>
            </div>
          </>
        )}
      </div>
      <h3>{L('log_h')}</h3>
      {log.length ? (
        <ul className="hv-log">
          {log.map((e) => (
            <li key={e.at} className="card">
              <p className="small">
                <b>{e.at.slice(0, 10)}</b> · {e.parts.map((id) => d.parts.find((x) => x.id === id)?.name ?? id).join(L('and'))}
              </p>
              <p className="hv-log-text">{e.text}</p>
              <button type="button" className="linkish" onClick={() => setLog(removeAware(log, e.at))}>
                {L('delete')}
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="small">{L('log_none')}</p>
      )}
    </Section>
  );
}

function Spells({ d }: { d: NineData }) {
  const L = labeller(d);
  const [sid, setSid] = useState(d.spells[0]?.id ?? '');
  const [line, setLine] = useState(0);
  const s = d.spells.find((x) => x.id === sid);
  return (
    <Section heading={L('spells_h')} lead={L('spells_lead')}>
      <div className="seg np-spellpick" role="group" aria-label={L('spells_h')}>
        {d.spells.map((x) => (
          <ToggleButton
            key={x.id}
            pressed={x.id === sid}
            onClick={() => {
              setSid(x.id);
              setLine(0);
            }}
          >
            {x.num} · {x.part}
          </ToggleButton>
        ))}
      </div>
      {s ? (
        <div className="card np-spell" aria-live="polite">
          <p className="kicker">{s.num}</p>
          <h3>{s.title}</h3>
          <p className="small">{s.about}</p>
          <p className="small">{L('line_n', { n: line + 1, total: s.lines.length })}</p>
          <p className="np-line">{s.lines[line]}</p>
          <div className="row row-center">
            <button className="ghost" type="button" disabled={line === 0} onClick={() => setLine(line - 1)}>
              ‹ {L('back')}
            </button>
            <button className="primary" type="button" disabled={line === s.lines.length - 1} onClick={() => setLine(line + 1)}>
              {L('next_line')} ›
            </button>
          </div>
          <p className="small">{s.note}</p>
        </div>
      ) : null}
    </Section>
  );
}

function Norse({ d }: { d: NineData }) {
  const L = labeller(d);
  const [open, setOpen] = useState<Record<string, boolean>>({});
  return (
    <Section heading={L('norse_h')} lead={L('norse_lead')}>
      <div className="np-cards">
        {d.norse.map((c) => (
          <ToggleButton key={c.id} className={`card np-card${open[c.id] ? ' flipped' : ''}`} pressed={Boolean(open[c.id])} onClick={() => setOpen({ ...open, [c.id]: !open[c.id] })}>
            {open[c.id] ? (
              <>
                <span className="np-card-k">{L('egypt_match')}</span>
                <span className="np-card-name">{c.egypt}</span>
                <span className="np-card-t">{c.note}</span>
              </>
            ) : (
              <>
                <span className="np-card-k">{L('norse_word')}</span>
                <span className="np-card-name">{c.name}</span>
                <span className="np-card-t">{c.meaning}</span>
                <span className="np-card-tap">{L('tap_flip')}</span>
              </>
            )}
          </ToggleButton>
        ))}
      </div>
      <p className="small">{L('norse_note')}</p>
    </Section>
  );
}

export function NinePage() {
  const d = useVault().nine!;
  const L = labeller(d);
  const ids = d.parts.map((p) => p.id);
  const [sel, setSel] = useState<string>('center');
  const [pick, setPick] = useState<string[]>([]);
  const [log, setLog] = useStoredState('m:nine:aware', (raw) => parseAware(raw, ids));
  useEffect(() => {
    document.title = `${d.title} · Father's House`;
  }, [d.title]);
  const place = (id: string) => {
    setPick(togglePick(pick.filter((p) => p !== id), id));
    document.getElementById('np-aware')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  return (
    <div className="m-page np-page">
      <MemberNav trail={[{ label: d.title }]} />
      <header className="hero m-hero">
        <div className="m-emoji" aria-hidden="true">
          𓂓
        </div>
        <p className="kicker">{d.kicker}</p>
        <h1 tabIndex={-1}>{d.title}</h1>
        <p className="m-key">{d.lead}</p>
        <p className="m-quote">“{d.quote}”</p>
      </header>
      <Wheel d={d} sel={sel} setSel={setSel} counts={partCounts(log)} onPlace={place} />
      <div id="np-aware">
        <Awareness d={d} pick={pick} setPick={setPick} log={log} setLog={setLog} />
      </div>
      <Spells d={d} />
      <Norse d={d} />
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
