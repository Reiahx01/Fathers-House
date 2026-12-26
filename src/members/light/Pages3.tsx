/**
 * Light storybook, pages 11–15: Khepra the scarab rolling the sun up at dawn, Heru and changing into
 * light (his account), the neteru as ways the light shows (light each tile to see his line), the
 * Seven Spirits' colours joining as white light, and Enoch walking up into light (3 Enoch, labelled).
 * Drawings only: every word comes from the page's content.
 */

import { useState } from 'react';
import { CRAYON, CREAM, Drawing, Flame, GOLD, Kid, NIGHT, PALE, SOFT, Tap } from '../../features/drawn/art';
import { useLater } from '../../features/drawn/motion';
import { countOn, lightOne } from '../lightStore';
import { fill, FlightFrame, Line, Quote, word } from '../flight/Frame';
import type { LightPageProps } from './kinds';

export function KhepraPage({ page }: LightPageProps) {
  const [up, setUp] = useState(false);
  const [risen, setRisen] = useState(false);
  const later = useLater();
  const roll = () => {
    if (up) {
      setUp(false);
      setRisen(false);
      return;
    }
    setUp(true);
    later(2200, () => setRisen(true));
  };
  const art = (
    <Drawing label={page.label}>
      <g filter={CRAYON}>
        <rect width="800" height="480" fill="#3a3160" />
      </g>
      <rect className="dr-slower" width="800" height="480" fill="#f2a65a" style={{ opacity: up ? 0.8 : 0 }} />
      <g className="dr-sun" style={{ transform: `translateY(${up ? 0 : 150}px)` }}>
        <circle cx="430" cy="200" r="110" fill={GOLD} filter={SOFT} opacity=".5" />
        <g filter={CRAYON}>
          <circle cx="430" cy="200" r="62" fill={GOLD} />
          <g transform="translate(430 290)">
            <ellipse cx="0" cy="0" rx="40" ry="28" fill="#2f6b6b" />
            <path d="M0 -28 V28" stroke="#1b3f3f" strokeWidth="4" />
            <circle cx="0" cy="-34" r="14" fill="#264f4f" />
            <path d="M-30 -36 l-14 -12 M30 -36 l14 -12 M-38 6 l-20 6 M38 6 l20 6" stroke="#1b3f3f" strokeWidth="5" strokeLinecap="round" />
          </g>
        </g>
      </g>
      <g filter={CRAYON}>
        <path d="M0 330 Q400 300 800 330 L800 480 L0 480Z" fill="#4f6b3f" />
        <g transform="translate(150 340) scale(1.1)">
          <Kid face="look" arms={risen ? 'up' : 'down'} />
        </g>
      </g>
    </Drawing>
  );
  return (
    <FlightFrame page={page} art={art}>
      <div className="row">
        <button className="primary" type="button" onClick={roll}>
          {up ? word(page, 'again') : word(page, 'roll')}
        </button>
      </div>
      <Line>{risen ? word(page, 'risen') : up ? word(page, 'rising') : ''}</Line>
    </FlightFrame>
  );
}

export function HeruPage({ page }: LightPageProps) {
  const [light, setLight] = useState(false);
  const art = (
    <Drawing label={page.label}>
      <g filter={CRAYON}>
        <rect width="800" height="480" fill="#7fa8cf" />
        <path d="M0 400 Q400 370 800 400 L800 480 L0 480Z" fill="#9bb86a" />
        <g transform="translate(400 90)">
          <path d="M0 0 C-60 -30 -120 -10 -160 20 C-110 10 -60 16 -20 30 Z M0 0 C60 -30 120 -10 160 20 C110 10 60 16 20 30 Z" fill="#6b4a2f" />
          <ellipse cx="0" cy="20" rx="20" ry="30" fill="#8a6a45" />
          <circle cx="0" cy="-8" r="14" fill="#8a6a45" />
          <path d="M10 -8 l14 6 l-14 4z" fill={GOLD} />
        </g>
      </g>
      <circle className="dr-slow" cx="400" cy="300" r="170" fill={PALE} filter={SOFT} style={{ opacity: light ? 0.8 : 0 }} />
      <g filter={CRAYON}>
        <g className="dr-fade" style={{ opacity: light ? 0 : 1 }} transform="translate(400 250) scale(1.6)">
          <Kid face="closed" shirt="#c4584f" />
        </g>
        <g className="dr-fade" style={{ opacity: light ? 1 : 0 }} transform="translate(400 250) scale(1.6)">
          <Kid face="closed" arms="out" shirt={PALE} skin="#fff8e6" />
        </g>
      </g>
    </Drawing>
  );
  return (
    <FlightFrame page={page} art={art}>
      <div className="row">
        <button className="primary" type="button" aria-pressed={light} onClick={() => setLight(!light)}>
          {light ? word(page, 'again') : word(page, 'change')}
        </button>
      </div>
      <Line>{light ? word(page, 'light') : ''}</Line>
    </FlightFrame>
  );
}

const TILE_XY: [number, number][] = [[200, 130], [400, 130], [600, 130], [200, 290], [400, 290], [600, 290]];

export function GridPage({ page }: LightPageProps) {
  const tiles = page.tiles ?? [];
  const [lit, setLit] = useState<boolean[]>(() => TILE_XY.map(() => false));
  const [picked, setPicked] = useState<number | null>(null);
  const n = countOn(lit);
  const tap = (i: number) => {
    setLit((l) => lightOne(l, i));
    setPicked(i);
  };
  const chosen = picked === null ? undefined : tiles[picked];
  const art = (
    <Drawing label={page.label} interactive>
      <g filter={CRAYON}>
        <rect width="800" height="480" fill="#2a2f5a" />
        <rect y="420" width="800" height="60" fill="#3a3260" />
      </g>
      {TILE_XY.map(([x, y], i) => (
        <circle key={`g${i}`} className="dr-slow" cx={x} cy={y} r="80" fill={GOLD} filter={SOFT} style={{ opacity: lit[i] ? 0.45 : 0 }} />
      ))}
      <g filter={CRAYON}>
        {TILE_XY.map(([x, y], i) => (
          <Tap key={i} label={fill(word(page, 'light'), { name: tiles[i]?.name ?? '' })} onTap={() => tap(i)}>
            <circle cx={x} cy={y} r="58" fill={lit[i] ? GOLD : '#4a4f74'} stroke={picked === i ? CREAM : 'none'} strokeWidth="5" />
            <text className="dr-hand" x={x} y={y + 8} textAnchor="middle" fontSize="24" fill={lit[i] ? '#2b2a33' : CREAM}>
              {tiles[i]?.name ?? ''}
            </text>
          </Tap>
        ))}
      </g>
    </Drawing>
  );
  return (
    <FlightFrame page={page} art={art}>
      {chosen ? (
        <div className="lt-tile">
          <p className="dr-part">{chosen.name}</p>
          <Quote q={chosen.quote} />
        </div>
      ) : null}
      <Line>{n === TILE_XY.length ? word(page, 'all') : n ? fill(word(page, 'count'), { n, total: TILE_XY.length }) : word(page, 'pick')}</Line>
    </FlightFrame>
  );
}

const SPIRIT_COLOURS = ['#e0393e', '#f28a2e', '#f5cf3a', '#4cb35a', '#3d7fd6', '#5a4bb0', '#9b5bd1'];

export function SpiritsPage({ page }: LightPageProps) {
  const names = page.items ?? [];
  const [on, setOn] = useState<boolean[]>(() => SPIRIT_COLOURS.map(() => false));
  const n = countOn(on);
  const white = n === SPIRIT_COLOURS.length;
  const art = (
    <Drawing label={page.label}>
      <g filter={CRAYON}>
        <rect width="800" height="480" fill={NIGHT} />
        <path d="M0 410 Q400 330 800 410 L800 480 L0 480Z" fill="#3a3260" />
      </g>
      {SPIRIT_COLOURS.map((c, i) => {
        const a = (-160 + i * (140 / 6)) * (Math.PI / 180);
        return (
          <path key={c} className="dr-fade" d={`M400 250 L${(400 + Math.cos(a) * 360).toFixed(0)} ${(250 + Math.sin(a) * 360).toFixed(0)}`} stroke={c} strokeWidth="18" strokeLinecap="round" style={{ opacity: on[i] && !white ? 0.85 : 0 }} />
        );
      })}
      <circle className="dr-slower" cx="400" cy="250" r="230" fill="#fffdf6" filter={SOFT} style={{ opacity: white ? 0.85 : 0 }} />
      <g filter={CRAYON} transform="translate(400 250) scale(1.5)">
        <Kid face="closed" arms={white ? 'up' : 'down'} shirt={white ? CREAM : '#6a8fc2'} />
      </g>
    </Drawing>
  );
  return (
    <FlightFrame page={page} art={art}>
      <div className="dr-chips" role="group" aria-label={word(page, 'group')}>
        {SPIRIT_COLOURS.map((c, i) => (
          <button key={c} className="dr-chip" type="button" aria-pressed={on[i]} onClick={() => setOn((l) => lightOne(l, i))}>
            <span className="dr-dot" style={{ background: c }} aria-hidden="true" />
            {fill(word(page, 'shine'), { name: names[i] ?? '' })}
          </button>
        ))}
      </div>
      <Line>{white ? word(page, 'white') : n ? fill(word(page, 'count'), { n }) : ''}</Line>
    </FlightFrame>
  );
}

export function EnochPage({ page }: LightPageProps) {
  const [up, setUp] = useState(false);
  const art = (
    <Drawing label={page.label}>
      <g filter={CRAYON}>
        <rect width="800" height="480" fill="#1c1d45" />
        <path d="M0 430 Q400 410 800 430 L800 480 L0 480Z" fill="#2e2f63" />
      </g>
      <path d="M260 450 Q380 330 420 200 Q450 110 520 60" stroke={GOLD} strokeWidth="26" fill="none" strokeLinecap="round" opacity=".35" />
      <circle className="dr-slower" cx="520" cy="80" r="120" fill={PALE} filter={SOFT} style={{ opacity: up ? 0.8 : 0 }} />
      <g className="dr-walk-slow" style={{ transform: `translate(${up ? 250 : 0}px, ${up ? -340 : 0}px)` }}>
        <g className="dr-fade" style={{ opacity: up ? 0 : 1 }}>
          <g filter={CRAYON} transform="translate(270 360) scale(.9)">
            <Kid face="look" shirt="#8a6a45" />
          </g>
        </g>
        <g className="dr-slow" style={{ opacity: up ? 1 : 0 }}>
          <Flame x={270} y={440} colour={GOLD} sc={1.6} />
          <Flame x={250} y={444} colour="#f28a2e" sc={1} />
          <Flame x={292} y={444} colour="#f28a2e" sc={1} />
        </g>
      </g>
    </Drawing>
  );
  return (
    <FlightFrame page={page} art={art}>
      <div className="row">
        <button className="primary" type="button" aria-pressed={up} onClick={() => setUp(!up)}>
          {up ? word(page, 'again') : word(page, 'rise')}
        </button>
      </div>
      <Line>{up ? word(page, 'light') : ''}</Line>
    </FlightFrame>
  );
}
