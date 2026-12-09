/** Building blocks shared by the healing pages. */

import { useId, useState } from 'react';
import { ToggleButton } from '../components/ToggleButton';
import { formatClock } from '../core/format';
import { useChimeTimer } from '../hooks/useChimeTimer';
import { useWakeLock } from '../hooks/useWakeLock';
import { Rich } from '../members/Rich';
import { useHealing, useHealVault, useHL } from './HealingContext';
import { healingHref } from './route';
import type { Block, Rich as RichT, SrcRef } from './types';

export function HealNav({ current }: { current?: string }) {
  const t = useHL();
  const { lock } = useHealing();
  return (
    <nav className="m-nav" aria-label={t('nav')}>
      <ol>
        <li>{current ? <a href={healingHref()}>🌿 {t('home')}</a> : <span aria-current="page">🌿 {t('home')}</span>}</li>
        {current ? (
          <li>
            <span aria-current="page">{current}</span>
          </li>
        ) : null}
      </ol>
      <button className="ghost ghost-sm" type="button" onClick={lock}>
        🔒 {t('lock')}
      </button>
    </nav>
  );
}

export function Sources({ src }: { src: SrcRef[] }) {
  const t = useHL();
  if (!src.length) return null;
  return (
    <p className="m-src">
      <span className="sr-only">{t('sources')}: </span>→ {src.map((s) => s.l).join(' · ')}
    </p>
  );
}

/** The one-line care note shown at the top of every healing page. */
export function CareLine() {
  const { care } = useHealVault();
  return (
    <p className="h-care small">
      <Rich nodes={care} />
    </p>
  );
}

/** Teaching blocks as an accordion of native <details>. */
export function Blocks({ blocks, openFirst = false }: { blocks: Block[]; openFirst?: boolean }) {
  return (
    <div className="m-acc">
      {blocks.map((b, i) => (
        <details key={i} className="card m-detail" open={openFirst && i === 0}>
          <summary>
            <Rich nodes={b.h} />
          </summary>
          {b.p.map((p, j) => (
            <p key={j}>
              <Rich nodes={p} />
            </p>
          ))}
          <Sources src={b.src} />
        </details>
      ))}
    </div>
  );
}

export function RichList({ items }: { items: RichT[] }) {
  return (
    <ul className="m-list">
      {items.map((x, i) => (
        <li key={i}>
          <Rich nodes={x} />
        </li>
      ))}
    </ul>
  );
}

export function PartHeader({ emoji, title, lead }: { emoji: string; title: string; lead?: string }) {
  return (
    <header className="hero m-hero">
      <div className="m-emoji" aria-hidden="true">
        {emoji}
      </div>
      <h1 tabIndex={-1}>{title}</h1>
      {lead ? <p className="m-key">{lead}</p> : null}
    </header>
  );
}

function Clock({ minutes }: { minutes: number }) {
  const t = useHL();
  const [done, setDone] = useState(false);
  const { remaining, running, started, toggle } = useChimeTimer(minutes * 60, () => setDone(true));
  useWakeLock(running);
  return (
    <>
      <div className="row row-center m-work-timer">
        <span className="clock" role="timer" aria-label={t('timer_label')}>
          {formatClock(remaining)}
        </span>
        <button className="ghost" type="button" onClick={toggle}>
          {running ? t('pause') : started ? t('resume') : t('start')}
        </button>
      </div>
      <p className="small h-timer-msg" role="status">
        {done ? t('timer_done') : ''}
      </p>
    </>
  );
}

/** A chiming timer with a choice of lengths. */
export function HTimer({ options }: { options: number[] }) {
  const t = useHL();
  const [min, setMin] = useState(options[0] ?? 5);
  const [round, setRound] = useState(0);
  return (
    <div className="h-timer">
      <div className="seg" role="group" aria-label={t('timer_label')}>
        {options.map((n) => (
          <ToggleButton key={n} pressed={n === min} onClick={() => setMin(n)}>
            {t('minutes', { n })}
          </ToggleButton>
        ))}
      </div>
      <Clock key={`${min}-${round}`} minutes={min} />
      <button className="linkish small" type="button" onClick={() => setRound(round + 1)}>
        {t('reset')}
      </button>
    </div>
  );
}

export function Flags() {
  const { flags } = useHealVault();
  const t = useHL();
  return (
    <details className="card m-flags">
      <summary>⚠️ {t('flags')}</summary>
      <p className="small">{t('flags_note')}</p>
      <RichList items={flags} />
    </details>
  );
}

/** A labelled checkbox. */
export function Tick({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  const id = useId();
  return (
    <div className="m-tried">
      <input id={id} type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <label htmlFor={id}>{label}</label>
    </div>
  );
}

/** Links to the other rooms, shown at the foot of each part. */
export function OtherParts({ current }: { current: string }) {
  const { parts } = useHealVault();
  return (
    <ul className="m-quick h-others">
      {parts
        .filter((p) => p.id !== current)
        .map((p) => (
          <li key={p.id}>
            <a className="chip" href={healingHref(p.id)}>
              <span aria-hidden="true">{p.emoji} </span>
              {p.title}
            </a>
          </li>
        ))}
    </ul>
  );
}
