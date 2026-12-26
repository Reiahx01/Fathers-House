/**
 * Light storybook, pages 6–10: a glow travelling down the body, a belly filling with gold (with sound
 * rings and optional gentle circles), a sunrise window and a glass of water, a four-step exercise shown
 * one step at a time, and warm breath drifting across the page. Drawings only: every word comes from
 * the page's content.
 */

import { useState } from 'react';
import { CRAYON, CREAM, Drawing, GOLD, Kid, PALE, SitKid, SOFT } from '../../features/drawn/art';
import { ATEN_STEPS, CIRCLES, clampStep, PLEXUS_LEVELS, share } from '../lightStore';
import { fill, FlightFrame, Line, word } from '../flight/Frame';
import type { LightPageProps } from './kinds';

/** The glow's stops on the sitting child drawn at translate(400 190) scale(1.3): crown, neck, shoulders, hands. */
const RELAX: { cx: number; cy: number; rx: number; ry: number }[] = [
  { cx: 400, cy: 172, rx: 52, ry: 40 },
  { cx: 400, cy: 232, rx: 34, ry: 26 },
  { cx: 400, cy: 258, rx: 78, ry: 20 },
  { cx: 400, cy: 360, rx: 74, ry: 22 },
];

export function RelaxPage({ page }: LightPageProps) {
  const parts = page.items ?? [];
  const [k, setK] = useState(0);
  const done = k >= RELAX.length;
  const art = (
    <Drawing label={page.label}>
      <g filter={CRAYON}>
        <rect width="800" height="480" fill="#e9dcc0" />
        <rect y="400" width="800" height="80" fill="#b98a5e" />
      </g>
      <g filter={CRAYON} transform="translate(400 190) scale(1.3)">
        <SitKid eyes="closed" shirt="#4cb35a" />
      </g>
      {RELAX.map((r, i) => (
        <ellipse key={i} className="dr-slow" cx={r.cx} cy={r.cy} rx={r.rx} ry={r.ry} fill={GOLD} filter={SOFT} style={{ opacity: i < k ? 0.55 : 0 }} />
      ))}
    </Drawing>
  );
  return (
    <FlightFrame page={page} art={art}>
      <div className="row">
        <button className="primary" type="button" onClick={() => setK(done ? 0 : k + 1)}>
          {done ? word(page, 'again') : fill(word(page, 'next'), { part: parts[k] ?? '' })}
        </button>
      </div>
      <Line>{done ? word(page, 'done') : k ? parts[k - 1] ?? '' : ''}</Line>
    </FlightFrame>
  );
}

export function PlexusPage({ page }: LightPageProps) {
  const [level, setLevel] = useState(0);
  const [said, setSaid] = useState(0);
  const [circles, setCircles] = useState(0);
  const k = share(level, PLEXUS_LEVELS);
  const full = level >= PLEXUS_LEVELS;
  const art = (
    <Drawing label={page.label}>
      <g filter={CRAYON}>
        <rect width="800" height="480" fill="#2a2f5a" />
        <rect y="400" width="800" height="80" fill="#4a3f6b" />
      </g>
      <g filter={CRAYON} transform="translate(400 170) scale(1.3)">
        <SitKid eyes="closed" shirt="#9b5bd1" />
      </g>
      <g className="lt-shrink" style={{ transform: `scale(${(0.25 + 0.75 * k).toFixed(3)})`, opacity: level ? 1 : 0 }}>
        <circle cx="400" cy="300" r="70" fill={GOLD} filter={SOFT} opacity=".75" />
        <circle cx="400" cy="300" r="26" fill={PALE} />
      </g>
      <g key={said} className={said ? 'lt-rings is-on' : 'lt-rings'}>
        {[0, 1, 2].map((i) => (
          <circle key={i} className={`lt-ring lt-ring-${i}`} cx="400" cy="300" r="60" fill="none" stroke={PALE} strokeWidth="4" />
        ))}
      </g>
      <g className="lt-turn" style={{ transform: `rotate(${(-circles * 10) % 360}deg)` }}>
        <path d="M400 236 a64 64 0 1 0 64 64" fill="none" stroke={CREAM} strokeWidth="3" strokeDasharray="6 8" opacity={circles ? 0.8 : 0} />
      </g>
    </Drawing>
  );
  const line = said && !full ? word(page, 'said') : full ? word(page, 'full') : level ? fill(word(page, 'level'), { n: level }) : '';
  return (
    <FlightFrame page={page} art={art}>
      <div className="row">
        <button className="primary" type="button" disabled={full} onClick={() => setLevel(clampStep(level + 1, PLEXUS_LEVELS))}>
          {word(page, 'fill')}
        </button>
        <button className="ghost" type="button" onClick={() => setSaid(said + 1)}>
          {word(page, 'say')}
        </button>
        <button className="ghost" type="button" disabled={circles >= CIRCLES} onClick={() => setCircles(clampStep(circles + 1, CIRCLES))}>
          {word(page, 'circle')}
        </button>
      </div>
      <Line>{line}</Line>
      {circles ? <p className="small">{fill(word(page, 'circles'), { n: circles })}</p> : null}
    </FlightFrame>
  );
}

export function MorningPage({ page }: LightPageProps) {
  const [said, setSaid] = useState(false);
  const [drank, setDrank] = useState(false);
  const art = (
    <Drawing label={page.label}>
      <g filter={CRAYON}>
        <rect width="800" height="480" fill="#e9dcc0" />
        <rect x="430" y="60" width="300" height="250" fill="#6a8fc2" />
      </g>
      <g className="dr-slower" style={{ opacity: said ? 1 : 0.35 }}>
        <rect x="430" y="60" width="300" height="250" fill="#f2a65a" />
      </g>
      <g className="dr-sun" style={{ transform: `translateY(${said ? 0 : 90}px)` }}>
        <circle cx="580" cy="230" r="46" fill={GOLD} />
      </g>
      <g filter={CRAYON}>
        <rect x="430" y="250" width="300" height="60" fill="#5f8a45" />
        <path d="M580 60 V310 M430 185 H730" stroke={CREAM} strokeWidth="10" />
        <rect x="420" y="50" width="320" height="270" fill="none" stroke="#8a6a45" strokeWidth="12" />
        <rect y="380" width="800" height="100" fill="#b98a5e" />
        <g transform="translate(300 290) scale(1.4)">
          <Kid face="closed" arms={said ? 'up' : 'down'} />
        </g>
      </g>
      <g filter={CRAYON}>
        <path d="M150 300 L160 380 L200 380 L210 300Z" fill="none" stroke={CREAM} strokeWidth="5" />
        <g className="lt-pour" style={{ transform: `scaleY(${drank ? 0.12 : 1})` }}>
          <path d="M156 318 L164 376 L196 376 L204 318Z" fill="#9cc7e6" />
        </g>
      </g>
    </Drawing>
  );
  return (
    <FlightFrame page={page} art={art}>
      <div className="row">
        <button className="primary" type="button" aria-pressed={said} onClick={() => setSaid(true)}>
          {word(page, 'say')}
        </button>
        <button className="ghost" type="button" aria-pressed={drank} onClick={() => setDrank(!drank)}>
          {word(page, 'drink')}
        </button>
      </div>
      <Line>{drank ? word(page, 'drank') : said ? word(page, 'said') : ''}</Line>
    </FlightFrame>
  );
}

/** The Aten's rays, each ending in a small open hand (page units). */
const RAYS = [-60, -36, -12, 12, 36, 60].map((deg) => {
  const a = ((90 + deg) * Math.PI) / 180;
  return { x: 400 + Math.cos(a) * 150, y: 70 + Math.sin(a) * 150 };
});

export function AtenPage({ page }: LightPageProps) {
  const steps = page.items ?? [];
  const [step, setStep] = useState(0);
  const done = step > ATEN_STEPS;
  const s = Math.min(step, ATEN_STEPS);
  const art = (
    <Drawing label={page.label}>
      <g filter={CRAYON}>
        <rect width="800" height="480" fill="#2b2140" />
        <rect y="420" width="800" height="60" fill="#4a3f6b" />
        {RAYS.map((r, i) => (
          <g key={i}>
            <path d={`M400 70 L${r.x.toFixed(0)} ${r.y.toFixed(0)}`} stroke={GOLD} strokeWidth="4" />
            <circle cx={r.x} cy={r.y} r="8" fill={GOLD} />
          </g>
        ))}
        <circle cx="400" cy="70" r="46" fill={GOLD} />
      </g>
      <rect className="dr-slow" y="0" width="800" height="480" fill="#0d0b1a" style={{ opacity: s === 1 ? 0.55 : s > 1 ? 0 : 0.2 }} />
      <circle className="dr-slow" cx="400" cy="330" r="150" fill={GOLD} filter={SOFT} style={{ opacity: s >= 2 ? 0.6 : 0 }} />
      <g filter={CRAYON} transform="translate(400 280) scale(1.6)">
        <Kid face="closed" arms={s >= 4 ? 'out' : 'down'}>
          <circle className="dr-fade" cx="0" cy="40" r={s >= 3 ? 16 : 4} fill={PALE} style={{ opacity: s >= 1 ? 1 : 0 }} />
        </Kid>
      </g>
      <g className="dr-slow" style={{ opacity: s >= 3 ? 0.9 : 0 }}>
        {[-70, -40, -10, 10, 40, 70].map((d) => (
          <path key={d} d={`M400 344 L${400 + d * 3} ${344 + (Math.abs(d) - 80) * 1.2}`} stroke={PALE} strokeWidth="3" opacity=".7" />
        ))}
      </g>
      <g className="dr-slow" style={{ opacity: s >= 4 ? 1 : 0 }}>
        {[-1, 1].flatMap((side) =>
          [-30, -15, 0, 15, 30].map((d) => <path key={`${side}${d}`} d={`M${400 + side * 75} 354 l${side * 60} ${d}`} stroke={PALE} strokeWidth="3" strokeLinecap="round" />),
        )}
      </g>
    </Drawing>
  );
  return (
    <FlightFrame page={page} art={art}>
      <ol className="lt-steps">
        {steps.map((t, i) => (
          <li key={i} className={i + 1 === s && !done ? 'on' : i + 1 < s || done ? 'past' : undefined} aria-current={i + 1 === s && !done ? 'step' : undefined}>
            {t}
          </li>
        ))}
      </ol>
      <div className="row">
        <button className="primary" type="button" onClick={() => setStep(done ? 0 : step + 1)}>
          {done ? word(page, 'again') : step === 0 ? word(page, 'start') : word(page, 'next')}
        </button>
      </div>
      <Line>{done ? word(page, 'done') : step ? fill(word(page, 'step'), { n: s }) : ''}</Line>
    </FlightFrame>
  );
}

export function SekhmetPage({ page }: LightPageProps) {
  const [breaths, setBreaths] = useState(0);
  const art = (
    <Drawing label={page.label}>
      <g filter={CRAYON}>
        <rect width="800" height="480" fill="#f1dcb0" />
        <path d="M0 380 Q400 350 800 380 L800 480 L0 480Z" fill="#d9b277" />
        <g transform="translate(200 230)">
          <path d="M-70 -10 q-10 -70 60 -86 q60 -10 86 40 q20 40 -6 80 q-40 50 -100 30 q-36 -16 -40 -64Z" fill="#c98a3a" />
          <circle cx="6" cy="-20" r="46" fill="#e0a652" />
          <circle cx="22" cy="-30" r="5" fill="#2b2a33" />
          <path d="M40 -4 q14 6 22 -2" stroke="#2b2a33" strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d="M-40 60 L-50 180 M40 60 L50 180" stroke="#c4584f" strokeWidth="26" strokeLinecap="round" />
        </g>
        <g transform="translate(600 290) scale(1.4)">
          <Kid face="closed" />
        </g>
      </g>
      <g key={breaths} className={breaths ? 'lt-breath-out is-on' : 'lt-breath-out'}>
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M290 ${200 + i * 26} q60 -18 120 0 t120 0`} stroke={GOLD} strokeWidth="6" fill="none" strokeLinecap="round" opacity=".8" />
        ))}
      </g>
    </Drawing>
  );
  return (
    <FlightFrame page={page} art={art}>
      <div className="row">
        <button className="primary" type="button" onClick={() => setBreaths(breaths + 1)}>
          {breaths ? word(page, 'again') : word(page, 'breathe')}
        </button>
      </div>
      <Line>{breaths ? word(page, 'warm') : ''}</Line>
    </FlightFrame>
  );
}
