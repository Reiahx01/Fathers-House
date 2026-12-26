/**
 * Tongues storybook, pages 1–5: the gift of languages, receiving the Spirit first (the temple fills
 * and overflows), the first sounds (babble is fine), your spirit taking the controller, and tongues
 * stirring what's already within. Drawings only: every word comes from the page's content.
 */

import { useState } from 'react';
import { CRAYON, CREAM, Drawing, GOLD, Kid, NIGHT, PALE, SitKid, SOFT } from '../../features/drawn/art';
import { FILL_STEPS } from '../tbookStore';
import { share } from '../lightStore';
import { fill, FlightFrame, Line, word } from '../flight/Frame';
import type { TBookPageProps } from './kinds';

const BUBBLES: [number, number, string][] = [[150, 120, '#e07a5f'], [270, 70, '#4cb35a'], [530, 70, '#3d7fd6'], [650, 130, '#9b5bd1'], [120, 250, '#f5cf3a'], [680, 260, '#f28a2e']];

export function WhatPage({ page }: TBookPageProps) {
  const [on, setOn] = useState(false);
  const art = (
    <Drawing label={page.label}>
      <g filter={CRAYON}>
        <rect width="800" height="480" fill="#cfe0e8" />
        <path d="M0 400 Q400 370 800 400 L800 480 L0 480Z" fill="#9bb86a" />
        <g transform="translate(400 290) scale(1.4)">
          <Kid face={on ? 'smile' : 'flat'} arms={on ? 'out' : 'down'} shirt="#e07a5f" />
        </g>
        <path d="M600 380 q14 -22 34 -8 q10 -18 24 -4 l-6 22z" fill="#c4584f" />
        <path d="M170 392 q-6 -26 22 -30 l20 -16 l4 16 q14 10 0 30z" fill="#e8823a" />
      </g>
      {BUBBLES.map(([x, y, c], i) => (
        <g key={i} className="dr-burst tb-pop" style={{ transform: on ? 'none' : `translate(${(400 - x) * 0.8}px, ${(300 - y) * 0.8}px) scale(0.2)`, opacity: on ? 1 : 0 }}>
          <g filter={CRAYON}>
            <path d={`M${x - 46} ${y} q0 -30 46 -30 q46 0 46 30 q0 30 -46 30 l-20 16 l4 -18 q-30 -6 -30 -28z`} fill={CREAM} stroke={c} strokeWidth="4" />
            <path d={`M${x - 26} ${y - 4} q8 -10 14 0 t14 0 t14 0 M${x - 22} ${y + 8} h12 m8 0 h18`} stroke={c} strokeWidth="4" fill="none" strokeLinecap="round" />
          </g>
        </g>
      ))}
    </Drawing>
  );
  return (
    <FlightFrame page={page} art={art}>
      <div className="row">
        <button className="primary" type="button" aria-pressed={on} onClick={() => setOn(!on)}>
          {on ? word(page, 'hush') : word(page, 'hear')}
        </button>
      </div>
      <Line>{on ? word(page, 'many') : ''}</Line>
    </FlightFrame>
  );
}

export function ReceivePage({ page }: TBookPageProps) {
  const [n, setN] = useState(0);
  const full = n >= FILL_STEPS;
  const k = share(n, FILL_STEPS);
  const art = (
    <Drawing label={page.label}>
      <defs>
        <clipPath id="tb-temple">
          <path d="M300 130 L400 70 L500 130 L500 400 L300 400Z" />
        </clipPath>
      </defs>
      <g filter={CRAYON}>
        <rect width="800" height="480" fill="#2a2f5a" />
        <rect y="410" width="800" height="70" fill="#3a3260" />
        <path d="M300 130 L400 70 L500 130 L500 400 L300 400Z" fill="#3c4f86" />
      </g>
      <g clipPath="url(#tb-temple)">
        <g className="lt-pour" style={{ transform: `scaleY(${(0.02 + 0.98 * k).toFixed(3)})`, transformOrigin: '50% 0%' }}>
          <rect x="300" y="70" width="200" height="330" fill={GOLD} opacity=".7" />
        </g>
      </g>
      <g className="dr-slow" style={{ opacity: full ? 1 : 0 }}>
        <circle cx="400" cy="250" r="190" fill={GOLD} filter={SOFT} opacity=".45" />
        <path d="M300 400 q-30 20 -80 20 M500 400 q30 20 80 20" stroke={GOLD} strokeWidth="10" fill="none" strokeLinecap="round" />
      </g>
      <g filter={CRAYON} transform="translate(400 230) scale(1.6)">
        <Kid face="closed" arms={full ? 'up' : 'down'} shirt={CREAM} />
      </g>
    </Drawing>
  );
  return (
    <FlightFrame page={page} art={art}>
      <div className="row">
        <button className="primary" type="button" onClick={() => setN(full ? 0 : n + 1)}>
          {full ? word(page, 'again') : word(page, 'ask')}
        </button>
      </div>
      <Line>{full ? word(page, 'full') : n ? fill(word(page, 'level'), { n }) : ''}</Line>
    </FlightFrame>
  );
}

export function BabblePage({ page }: TBookPageProps) {
  const [n, setN] = useState(0);
  const art = (
    <Drawing label={page.label}>
      <g filter={CRAYON}>
        <rect width="800" height="480" fill="#f1e2c6" />
        <rect y="380" width="800" height="100" fill="#b98a5e" />
        <ellipse cx="400" cy="420" rx="200" ry="40" fill="#6a8fc2" />
      </g>
      <g filter={CRAYON} transform="translate(400 250) scale(1.1)">
        <SitKid eyes="up" shirt="#f5cf3a" />
      </g>
      {Array.from({ length: Math.min(n, 8) }, (_, i) => {
        const x = 300 + ((i * 53) % 200);
        const r = 8 + i * 4;
        return (
          <g key={`${n}-${i}`} className="tb-rise">
            <circle cx={x} cy={200 - i * 12} r={r} fill="none" stroke="#e07a5f" strokeWidth="4" />
          </g>
        );
      })}
    </Drawing>
  );
  return (
    <FlightFrame page={page} art={art}>
      <div className="row">
        <button className="primary" type="button" onClick={() => setN(n >= 8 ? 0 : n + 1)}>
          {n >= 8 ? word(page, 'again') : word(page, 'sound')}
        </button>
      </div>
      <Line>{n ? word(page, 'line') : ''}</Line>
    </FlightFrame>
  );
}

export function SpiritPage({ page }: TBookPageProps) {
  const [passed, setPassed] = useState(false);
  const art = (
    <Drawing label={page.label}>
      <g filter={CRAYON}>
        <rect width="800" height="480" fill={NIGHT} />
        <rect y="400" width="800" height="80" fill="#3a3260" />
      </g>
      <circle className="dr-slow" cx="520" cy="230" r="150" fill={PALE} filter={SOFT} style={{ opacity: passed ? 0.7 : 0.3 }} />
      <g filter={CRAYON}>
        <g transform="translate(520 210) scale(2.1)">
          <Kid face="smile" arms="out" shirt={PALE} skin="#fff3d6" />
        </g>
        <g transform="translate(280 300) scale(1.2)">
          <Kid face="smile" arms="out" shirt="#3d7fd6" />
        </g>
      </g>
      <g className="dr-walk" style={{ transform: passed ? 'translate(200px, -60px)' : 'none' }}>
        <g filter={CRAYON}>
          <rect x="310" y="340" width="54" height="30" rx="12" fill="#2b2a33" />
          <circle cx="326" cy="355" r="5" fill={GOLD} />
          <circle cx="348" cy="355" r="5" fill="#e07a5f" />
        </g>
      </g>
    </Drawing>
  );
  return (
    <FlightFrame page={page} art={art}>
      <div className="row">
        <button className="primary" type="button" aria-pressed={passed} onClick={() => setPassed(!passed)}>
          {passed ? word(page, 'again') : word(page, 'pass')}
        </button>
      </div>
      <Line>{passed ? word(page, 'line') : ''}</Line>
    </FlightFrame>
  );
}

const SWIRL: [number, number][] = [[-60, -120], [40, -150], [90, -90], [-100, -60], [0, -190], [70, -200]];

export function WithinPage({ page }: TBookPageProps) {
  const [stir, setStir] = useState(false);
  const art = (
    <Drawing label={page.label}>
      <g filter={CRAYON}>
        <rect width="800" height="480" fill="#2b2140" />
        <rect y="410" width="800" height="70" fill="#4a3f6b" />
      </g>
      <g filter={CRAYON} transform="translate(400 190) scale(1.3)">
        <SitKid eyes="closed" shirt="#9b5bd1" />
      </g>
      <ellipse cx="400" cy="320" rx="60" ry="18" fill={GOLD} opacity=".7" />
      <ellipse className="dr-slow" cx="400" cy="320" rx="90" ry="40" fill={GOLD} filter={SOFT} style={{ opacity: stir ? 0.7 : 0.2 }} />
      {SWIRL.map(([dx, dy], i) => (
        <g key={i} className="dr-walk" style={{ transform: stir ? `translate(${dx}px, ${dy}px)` : 'none', opacity: stir ? 1 : 0 }}>
          <g className={stir ? 'lt-float is-on' : 'lt-float'} style={{ animationDelay: `${(i % 3) * 0.5}s` }}>
            <circle cx="400" cy="320" r="8" fill={PALE} />
          </g>
        </g>
      ))}
    </Drawing>
  );
  return (
    <FlightFrame page={page} art={art}>
      <div className="row">
        <button className="primary" type="button" aria-pressed={stir} onClick={() => setStir(!stir)}>
          {stir ? word(page, 'again') : word(page, 'stir')}
        </button>
      </div>
      <Line>{stir ? word(page, 'line') : ''}</Line>
    </FlightFrame>
  );
}
