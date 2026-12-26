/**
 * Flight storybook, pages 1–4: dreaming of flying, why we stay down (put the weights down, let go of
 * the string), the red flame of the Spirit of the Lord with the eagle, and the 2019 pull-ups where
 * the strings snap one by one. Drawings only: every word comes from the page's content.
 */

import { useState } from 'react';
import { CRAYON, CREAM, Drawing, Flame, GOLD, Kid, MOON, NIGHT, PALE, SOFT, Tap } from '../../features/drawn/art';
import { liftFor, STRINGS } from '../flightStore';
import { fill, FlightFrame, Line, word, type FlightPageProps } from './Frame';

const RED = '#e0393e';

export function DreamPage({ page }: FlightPageProps) {
  const [dream, setDream] = useState(false);
  const art = (
    <Drawing label={page.label}>
      <defs>
        <clipPath id="fl-bubble">
          <ellipse cx="540" cy="170" rx="200" ry="120" />
        </clipPath>
      </defs>
      <g filter={CRAYON}>
        <rect width="800" height="480" fill={NIGHT} />
        <rect x="560" y="300" width="160" height="110" fill="#2c3463" />
        <path d="M640 300 V410 M560 355 H720" stroke={CREAM} strokeWidth="6" />
        <path d="M700 320 a14 14 0 1 0 12 22 a11 11 0 1 1 -12 -22z" fill={MOON} />
        <rect y="420" width="800" height="60" fill="#3a3260" />
        <rect x="70" y="330" width="330" height="70" rx="10" fill="#6b4a2f" />
        <rect x="60" y="280" width="24" height="130" rx="6" fill="#5a3d27" />
        <g transform="translate(150 330) rotate(-90)">
          <Kid face="closed" />
        </g>
        <path d="M175 312 Q290 296 395 318 L395 345 Q290 352 175 345Z" fill="#6a8fc2" />
      </g>
      <g className="dr-slow" style={{ opacity: dream ? 1 : 0 }}>
        <circle cx="210" cy="260" r="10" fill={CREAM} opacity=".8" />
        <circle cx="260" cy="225" r="16" fill={CREAM} opacity=".8" />
        <ellipse cx="540" cy="170" rx="206" ry="126" fill={CREAM} opacity=".9" />
        <g clipPath="url(#fl-bubble)">
          <rect x="330" y="40" width="420" height="260" fill="#3c4f86" />
          <g filter={CRAYON}>
            <path d="M330 300 L330 250 L380 220 L430 250 L430 300Z M450 300 L450 240 L510 200 L570 240 L570 300Z M590 300 L590 260 L640 230 L690 260 L690 300Z" fill="#c4584f" />
            <rect x="370" y="262" width="18" height="18" fill={GOLD} />
            <rect x="500" y="252" width="18" height="18" fill={GOLD} />
            <rect x="630" y="268" width="18" height="18" fill={GOLD} />
          </g>
          <g className="dr-walk-slow" style={{ transform: `translate(${dream ? 180 : -60}px, 0)` }}>
            <g transform="translate(420 140) rotate(-70) scale(.5)">
              <Kid arms="up" />
            </g>
          </g>
        </g>
      </g>
    </Drawing>
  );
  return (
    <FlightFrame page={page} art={art}>
      <div className="row">
        <button className="primary" type="button" onClick={() => setDream(!dream)} aria-pressed={dream}>
          {dream ? word(page, 'wake') : word(page, 'dream')}
        </button>
      </div>
      <Line>{dream ? word(page, 'dreaming') : ''}</Line>
    </FlightFrame>
  );
}

const WEIGHTS: [number, number][] = [[318, 304], [482, 304], [322, 246], [478, 246]];

export function AttachPage({ page }: FlightPageProps) {
  const items = page.items ?? [];
  const [down, setDown] = useState<boolean[]>(() => WEIGHTS.map(() => false));
  const [free, setFree] = useState(false);
  const left = down.filter((d) => !d).length;
  const art = (
    <Drawing label={page.label} interactive>
      <g filter={CRAYON}>
        <rect width="800" height="480" fill="#cfe0e8" />
        <circle cx="660" cy="90" r="44" fill={GOLD} />
        <path d="M0 400 Q400 370 800 400 L800 480 L0 480Z" fill="#9bb86a" />
        <path d="M556 424 L566 404 L576 424Z" fill="#6b4a2f" />
        <path className="dr-fade" d="M435 341 Q500 420 566 410" stroke="#8a6a3a" strokeWidth="4" fill="none" style={{ opacity: free ? 0 : 1 }} />
        <g className="dr-lift" style={{ transform: `translateY(${free ? -54 : 0}px)` }}>
          <g transform="translate(400 250) scale(1.4)">
            <rect x="-28" y="14" width="56" height="52" rx="12" fill="#7a5ab8" />
            <Kid arms={free ? 'up' : 'down'} face={free ? 'smile' : 'flat'} />
          </g>
        </g>
      </g>
      <g filter={CRAYON}>
        {WEIGHTS.map(([x, y], i) => (
          <g key={i} className="dr-fall" style={{ transform: down[i] ? `translate(${(i % 2 ? 1 : -1) * (170 + i * 30)}px, ${430 - y}px) rotate(${(i % 2 ? 1 : -1) * 18}deg)` : 'none', opacity: down[i] ? 0.85 : 1 }}>
            <Tap label={fill(word(page, 'drop'), { item: items[i] ?? '' })} onTap={() => setDown((d) => d.map((v, k) => (k === i ? true : v)))}>
              <ellipse cx={x} cy={y} rx="58" ry="25" fill={['#8b8478', '#7d766b', '#968f83', '#857e72'][i]} />
              <text x={x} y={y + 6} textAnchor="middle" className="dr-hand" fontSize="17" fill={CREAM}>
                {items[i] ?? ''}
              </text>
            </Tap>
          </g>
        ))}
      </g>
    </Drawing>
  );
  return (
    <FlightFrame page={page} art={art}>
      <div className="row">
        <button className="primary" type="button" disabled={left > 0 || free} onClick={() => setFree(true)}>
          {word(page, 'letgo')}
        </button>
      </div>
      <Line>{free ? word(page, 'free') : left > 0 ? fill(word(page, 'left'), { n: left }) : word(page, 'ready')}</Line>
    </FlightFrame>
  );
}

export function LordPage({ page }: FlightPageProps) {
  const [lit, setLit] = useState(false);
  const art = (
    <Drawing label={page.label}>
      <g filter={CRAYON}>
        <rect width="800" height="480" fill="#2b2140" />
        <path d="M0 410 Q400 385 800 410 L800 480 L0 480Z" fill="#5a3a3a" />
      </g>
      <circle className="dr-slow" cx="400" cy="130" r="120" fill={RED} filter={SOFT} style={{ opacity: lit ? 0.5 : 0 }} />
      <g filter={CRAYON}>
        <Flame x={400} y={170} colour={lit ? RED : '#4a4f74'} sc={1.3} className={lit ? 'dr-flame is-lit' : 'dr-flame'} />
        <g className="dr-walk-slow" style={{ transform: `translate(${lit ? 820 : 0}px, ${lit ? -40 : 0}px)` }}>
          <path d="M-120 250 q30 -34 60 -6 q30 -28 60 6 q-30 -12 -60 10 q-30 -22 -60 -10z" fill={PALE} />
        </g>
        <g className="dr-lift" style={{ transform: `translateY(${lit ? -36 : 0}px)` }}>
          <g transform="translate(400 300) scale(1.2)">
            <Kid arms={lit ? 'up' : 'down'} face={lit ? 'smile' : 'closed'} shirt={RED} />
          </g>
        </g>
      </g>
    </Drawing>
  );
  return (
    <FlightFrame page={page} art={art}>
      <div className="row">
        <button className="primary" type="button" disabled={lit} onClick={() => setLit(true)}>
          {word(page, 'wait')}
        </button>
      </div>
      <Line>{lit ? word(page, 'lit') : ''}</Line>
    </FlightFrame>
  );
}

const STRING_X = [330, 360, 390, 410, 440, 470];

export function FrequencyPage({ page }: FlightPageProps) {
  const [snapped, setSnapped] = useState(0);
  const lift = liftFor(snapped, STRINGS, 70);
  const done = snapped >= STRINGS;
  const art = (
    <Drawing label={page.label}>
      <g filter={CRAYON}>
        <rect width="800" height="480" fill="#c9c2b4" />
        <rect x="120" y="60" width="560" height="300" fill="#b3aa98" />
        <path d="M160 90 h120 v90 h-120z M520 90 h120 v90 h-120z" fill="#8f877a" />
        <rect y="420" width="800" height="60" fill="#8a6a45" />
        <rect x="230" y="140" width="340" height="18" rx="4" fill="#7a5a3a" />
        <rect x="236" y="150" width="16" height="280" fill="#6b4a2f" />
        <rect x="548" y="150" width="16" height="280" fill="#6b4a2f" />
      </g>
      <g className="dr-lift" style={{ transform: `translateY(${-lift}px)` }}>
        <g filter={CRAYON}>
          <g transform="translate(400 176) scale(1.3)">
            <Kid arms="up" face={done ? 'smile' : 'flat'} />
          </g>
        </g>
      </g>
      {STRING_X.map((x, i) => (
        <path key={x} className="dr-fade" d={`M${x < 400 ? 386 : 414} ${303 - lift} L${x} 422`} stroke={CREAM} strokeWidth="2.5" style={{ opacity: i < snapped ? 0 : 0.9 }} />
      ))}
    </Drawing>
  );
  return (
    <FlightFrame page={page} art={art}>
      <div className="row">
        <button className="primary" type="button" onClick={() => setSnapped(done ? 0 : snapped + 1)}>
          {done ? word(page, 'again') : word(page, 'pull')}
        </button>
      </div>
      <Line>{done ? word(page, 'free') : snapped ? fill(word(page, 'left'), { n: STRINGS - snapped }) : ''}</Line>
    </FlightFrame>
  );
}
