/**
 * Tongues storybook, pages 6–10: many kinds (heavenly, earthly, with animals), aim it (a one-minute
 * round where sparks drift with no goal and stream to a star with one), a mystery can be known
 * (loosen the ribbons), ask for interpretation (a second flame joins the first), and talk then
 * listen (one minute of each). Drawings only: every word comes from the page's content.
 */

import { useState, type CSSProperties } from 'react';
import { CRAYON, CREAM, Drawing, Flame, GOLD, Kid, NIGHT, PALE, SitKid, SOFT } from '../../features/drawn/art';
import { secondsLeft } from '../flightStore';
import { LISTEN_MS, RIBBONS, roundPhase, TALK_MS } from '../tbookStore';
import { fill, FlightFrame, Line, word } from '../flight/Frame';
import { useFlightTimer } from '../flight/timer';
import type { TBookPageProps } from './kinds';

export function KindsPage({ page }: TBookPageProps) {
  const names = page.items ?? [];
  const [at, setAt] = useState(0);
  const art = (
    <Drawing label={page.label}>
      <g filter={CRAYON}>
        <rect width="800" height="480" fill={at === 0 ? NIGHT : at === 1 ? '#e9dcc0' : '#cfe0e8'} />
        <path d="M0 400 Q400 370 800 400 L800 480 L0 480Z" fill={at === 0 ? '#3a3260' : '#9bb86a'} />
      </g>
      <g className="dr-fade" style={{ opacity: at === 0 ? 1 : 0 }}>
        {[[140, 80], [260, 140], [560, 90], [680, 160], [420, 60]].map(([x, y]) => (
          <circle key={`${x}`} cx={x} cy={y} r="5" fill={PALE} />
        ))}
      </g>
      <g className="dr-fade" style={{ opacity: at === 1 ? 1 : 0 }}>
        <g filter={CRAYON}>
          <g transform="translate(600 300) scale(1.1)">
            <Kid face="smile" shirt="#4cb35a" skin="#8a5a3c" />
          </g>
        </g>
      </g>
      <g className="dr-fade" style={{ opacity: at === 2 ? 1 : 0 }}>
        <g filter={CRAYON}>
          <path d="M560 170 q30 -30 60 0 q30 -30 60 0 q-30 -10 -60 12 q-30 -22 -60 -12z" fill="#6b4a2f" />
          <path d="M560 400 l20 -60 l40 -10 l30 20 l40 -6 l-10 56z" fill="#8c8c8c" />
          <path d="M640 330 l10 -20 l10 20z" fill="#8c8c8c" />
        </g>
      </g>
      <g filter={CRAYON} transform="translate(320 300) scale(1.3)">
        <Kid face="smile" arms="out" shirt="#e07a5f" />
      </g>
    </Drawing>
  );
  return (
    <FlightFrame page={page} art={art}>
      <div className="dr-chips" role="group" aria-label={word(page, 'group')}>
        {names.map((n, i) => (
          <button key={n} className="dr-chip" type="button" aria-pressed={at === i} onClick={() => setAt(i)}>
            {n}
          </button>
        ))}
      </div>
      <Line>{word(page, `line_${at}`)}</Line>
    </FlightFrame>
  );
}

const SPARKS = 10;

/** Where spark i drifts when there's no goal (page units, relative to where it starts). */
const drift = (i: number, spread = 1): CSSProperties =>
  ({ '--dx': `${Math.round(Math.cos(i * 2.4) * 160 * spread)}px`, '--dy': `${Math.round(-60 - Math.abs(Math.sin(i * 1.7)) * 140 * spread)}px` }) as CSSProperties;

export function DailyPage({ page }: TBookPageProps) {
  const goals = page.items ?? [];
  const [goal, setGoal] = useState(0);
  const t = useFlightTimer(TALK_MS);
  const aimed = goal > 0;
  const art = (
    <Drawing label={page.label}>
      <g filter={CRAYON}>
        <rect width="800" height="480" fill={NIGHT} />
        <rect y="400" width="800" height="80" fill="#3a3260" />
      </g>
      <g className="dr-fade" style={{ opacity: aimed ? 1 : 0.2 }}>
        <circle cx="640" cy="90" r="60" fill={GOLD} filter={SOFT} opacity=".6" />
        <path d="M640 60 l9 20 21 2 -16 14 5 21 -19 -11 -19 11 5 -21 -16 -14 21 -2z" fill={GOLD} />
      </g>
      <g filter={CRAYON} transform="translate(250 220) scale(1.1)">
        <SitKid eyes="closed" shirt="#e07a5f" />
      </g>
      <g className={t.running ? (aimed ? 'tb-sparks is-aimed' : 'tb-sparks is-drift') : 'tb-sparks'}>
        {Array.from({ length: SPARKS }, (_, i) => (
          <circle key={i} className="tb-spark" cx="250" cy="200" r="6" fill={PALE} style={{ ...drift(i), animationDelay: `${(i * 0.3).toFixed(1)}s` }} />
        ))}
      </g>
    </Drawing>
  );
  const line = t.running ? fill(word(page, 'left'), { s: secondsLeft(TALK_MS, t.elapsed) }) : t.done ? word(page, aimed ? 'aimed' : 'drift') : '';
  return (
    <FlightFrame page={page} art={art}>
      <div className="dr-chips" role="group" aria-label={word(page, 'group')}>
        {goals.map((g, i) => (
          <button key={g} className="dr-chip" type="button" aria-pressed={goal === i} disabled={t.running} onClick={() => setGoal(i)}>
            {g}
          </button>
        ))}
      </div>
      <div className="row">
        <button className="primary" type="button" disabled={t.running} onClick={t.start}>
          {t.done ? word(page, 'again') : word(page, 'start')}
        </button>
      </div>
      <Line>{line}</Line>
    </FlightFrame>
  );
}

export function MysteryPage({ page }: TBookPageProps) {
  const [n, setN] = useState(0);
  const open = n >= RIBBONS;
  const art = (
    <Drawing label={page.label}>
      <g filter={CRAYON}>
        <rect width="800" height="480" fill="#2a2f5a" />
        <rect y="400" width="800" height="80" fill="#3a3260" />
      </g>
      <circle className="dr-slow" cx="400" cy="230" r="170" fill={PALE} filter={SOFT} style={{ opacity: open ? 0.85 : 0.12 }} />
      <g filter={CRAYON}>
        <rect x="300" y="250" width="200" height="150" fill="#9b5bd1" />
        <g className="dr-roll" style={{ transform: open ? 'translate(-40px, -70px) rotate(-24deg)' : 'none' }}>
          <rect x="290" y="220" width="220" height="40" fill="#b07ae0" />
        </g>
        {[0, 1, 2].map((i) => (
          <g key={i} className="dr-fade" style={{ opacity: i < n ? 0 : 1 }}>
            <path d={i === 0 ? 'M400 220 V400' : i === 1 ? 'M300 320 H500' : 'M370 214 q30 -40 60 0 q-30 20 -60 0z'} stroke={GOLD} strokeWidth="12" fill={i === 2 ? GOLD : 'none'} />
          </g>
        ))}
      </g>
    </Drawing>
  );
  return (
    <FlightFrame page={page} art={art}>
      <div className="row">
        <button className="primary" type="button" onClick={() => setN(open ? 0 : n + 1)}>
          {open ? word(page, 'again') : word(page, 'open')}
        </button>
      </div>
      <Line>{open ? word(page, 'opened') : n ? fill(word(page, 'left'), { n: RIBBONS - n }) : ''}</Line>
    </FlightFrame>
  );
}

export function AskPage({ page }: TBookPageProps) {
  const [asked, setAsked] = useState(false);
  const art = (
    <Drawing label={page.label}>
      <g filter={CRAYON}>
        <rect width="800" height="480" fill="#2b2140" />
        <rect y="410" width="800" height="70" fill="#4a3f6b" />
        <Flame x={370} y={140} colour="#e07a5f" sc={0.9} />
      </g>
      <g className="dr-walk-slow" style={{ transform: asked ? 'translate(60px, 120px)' : 'none', opacity: asked ? 1 : 0 }}>
        <g filter={CRAYON}>
          <Flame x={370} y={20} colour="#9b5bd1" sc={0.9} />
        </g>
      </g>
      <circle className="dr-slow" cx="400" cy="120" r="110" fill={GOLD} filter={SOFT} style={{ opacity: asked ? 0.5 : 0 }} />
      <g filter={CRAYON} transform="translate(400 260) scale(1.5)">
        <Kid face={asked ? 'smile' : 'look'} arms="up" shirt="#e07a5f" />
      </g>
    </Drawing>
  );
  return (
    <FlightFrame page={page} art={art}>
      <div className="row">
        <button className="primary" type="button" aria-pressed={asked} onClick={() => setAsked(!asked)}>
          {asked ? word(page, 'again') : word(page, 'ask')}
        </button>
      </div>
      <Line>{asked ? word(page, 'line') : ''}</Line>
    </FlightFrame>
  );
}

export function ListenPage({ page }: TBookPageProps) {
  const total = TALK_MS + LISTEN_MS;
  const t = useFlightTimer(total);
  const r = roundPhase(t.elapsed);
  const talking = t.running && r.phase === 'talk';
  const listening = t.running && r.phase === 'listen';
  const art = (
    <Drawing label={page.label}>
      <g filter={CRAYON}>
        <rect width="800" height="480" fill="#33406e" />
        <path d="M-10 480 L-10 360 Q400 320 810 360 L810 480Z" fill="#3f7a45" />
        <path d="M170 380 L180 200" stroke="#6b4a2f" strokeWidth="26" strokeLinecap="round" />
        <circle cx="150" cy="180" r="80" fill="#2f6b3c" />
        <circle cx="230" cy="150" r="70" fill="#3a7d46" />
        <g transform="translate(360 280) scale(.75)">
          <SitKid eyes="closed" shirt="#e07a5f" />
        </g>
      </g>
      <g className={talking ? 'tb-sparks is-drift' : 'tb-sparks'}>
        {Array.from({ length: 6 }, (_, i) => (
          <circle key={i} className="tb-spark" cx="360" cy="270" r="6" fill={PALE} style={{ ...drift(i, 0.7), animationDelay: `${(i * 0.4).toFixed(1)}s` }} />
        ))}
      </g>
      <g className="dr-fade" style={{ opacity: listening ? 1 : 0 }} fill="none" stroke={CREAM} strokeWidth="4" strokeLinecap="round">
        <path d="M560 200 q-26 30 0 60" />
        <path d="M600 180 q-36 50 0 100" />
        <path d="M640 160 q-46 70 0 140" />
      </g>
    </Drawing>
  );
  const line = talking ? fill(word(page, 'talk'), { s: r.left }) : listening ? fill(word(page, 'listen'), { s: r.left }) : t.done ? word(page, 'done') : '';
  return (
    <FlightFrame page={page} art={art}>
      <div className="row">
        <button className="primary" type="button" disabled={t.running} onClick={t.start}>
          {t.done ? word(page, 'again') : word(page, 'start')}
        </button>
      </div>
      <Line>{line}</Line>
    </FlightFrame>
  );
}
