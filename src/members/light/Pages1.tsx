/**
 * Light storybook, pages 1–5: a small sun inside the child, scattered pieces gathered home, a storm
 * cloud cleared by slow breaths, a noisy cloud of thoughts that shrinks when ignored, and a gentle
 * breathing ring (never held). Drawings only: every word comes from the page's content.
 */

import { useState } from 'react';
import { CRAYON, Drawing, GOLD, Kid, NIGHT, PALE, SitKid, SOFT, Tap } from '../../features/drawn/art';
import { breathPhase, secondsLeft } from '../flightStore';
import { IGNORES, lightOne, countOn, PIECES, share, STORM_BREATHS } from '../lightStore';
import { fill, FlightFrame, Line, word } from '../flight/Frame';
import { useFlightTimer } from '../flight/timer';
import type { LightPageProps } from './kinds';

/** The child's chest in page units when drawn at translate(400 250) scale(1.6). */
const CHEST: [number, number] = [400, 314];

export function HiddenPage({ page }: LightPageProps) {
  const [found, setFound] = useState(false);
  const art = (
    <Drawing label={page.label}>
      <g filter={CRAYON}>
        <rect width="800" height="480" fill="#2c2a44" />
        <rect y="410" width="800" height="70" fill="#4a3f6b" />
        <rect x="80" y="80" width="140" height="120" fill="#1f2547" />
        <path d="M150 80 V200 M80 140 H220" stroke="#4a4f74" strokeWidth="6" />
      </g>
      <circle className="dr-slow" cx={CHEST[0]} cy={CHEST[1]} r="120" fill={GOLD} filter={SOFT} style={{ opacity: found ? 0.55 : 0 }} />
      <g filter={CRAYON} transform="translate(400 250) scale(1.6)">
        <Kid face={found ? 'smile' : 'closed'}>
          <circle className="dr-fade" cx="0" cy="40" r="8" fill={GOLD} style={{ opacity: found ? 1 : 0.35 }} />
        </Kid>
      </g>
    </Drawing>
  );
  return (
    <FlightFrame page={page} art={art}>
      <div className="row">
        <button className="primary" type="button" aria-pressed={found} onClick={() => setFound(!found)}>
          {found ? word(page, 'hide') : word(page, 'find')}
        </button>
      </div>
      <Line>{found ? word(page, 'found') : ''}</Line>
    </FlightFrame>
  );
}

/** Where each scattered piece starts (page units). */
const SPOTS: [number, number][] = [[140, 120], [660, 110], [110, 330], [690, 340], [250, 420], [560, 430]];

export function WholePage({ page }: LightPageProps) {
  const [home, setHome] = useState<boolean[]>(() => SPOTS.map(() => false));
  const n = countOn(home);
  const left = PIECES - n;
  const glow = share(n, PIECES);
  const art = (
    <Drawing label={page.label} interactive>
      <g filter={CRAYON}>
        <rect width="800" height="480" fill="#24304f" />
        <rect y="410" width="800" height="70" fill="#3a3260" />
      </g>
      <circle className="dr-slow" cx={CHEST[0]} cy={CHEST[1]} r="130" fill={GOLD} filter={SOFT} style={{ opacity: glow * 0.6 }} />
      <g filter={CRAYON} transform="translate(400 250) scale(1.6)">
        <Kid face={left === 0 ? 'smile' : 'flat'} arms={left === 0 ? 'out' : 'down'}>
          <circle cx="0" cy="40" r={(5 + glow * 7).toFixed(1)} fill={GOLD} />
        </Kid>
      </g>
      <g filter={CRAYON}>
        {SPOTS.map(([x, y], i) => {
          const shard = <path d={`M${x - 16} ${y + 6} L${x - 4} ${y - 18} L${x + 18} ${y - 6} L${x + 10} ${y + 16}Z`} fill={PALE} />;
          return (
            <g key={i} className="dr-walk" style={{ transform: home[i] ? `translate(${CHEST[0] - x}px, ${CHEST[1] - y}px)` : 'none', opacity: home[i] ? 0 : 1 }}>
              {home[i] ? (
                shard
              ) : (
                <Tap label={fill(word(page, 'bring'), { n: i + 1 })} onTap={() => setHome((h) => lightOne(h, i))}>
                  <circle cx={x} cy={y} r="34" fill="transparent" />
                  {shard}
                </Tap>
              )}
            </g>
          );
        })}
      </g>
    </Drawing>
  );
  return (
    <FlightFrame page={page} art={art}>
      <Line>{left === 0 ? word(page, 'whole') : fill(word(page, 'left'), { n: left })}</Line>
    </FlightFrame>
  );
}

export function StormPage({ page }: LightPageProps) {
  const [breaths, setBreaths] = useState(0);
  const calm = breaths >= STORM_BREATHS;
  const k = share(breaths, STORM_BREATHS);
  const art = (
    <Drawing label={page.label}>
      <g filter={CRAYON}>
        <rect width="800" height="480" fill="#8fa6bf" />
        <path d="M0 400 Q400 370 800 400 L800 480 L0 480Z" fill="#7fae6a" />
      </g>
      <circle className="dr-slower" cx="620" cy="90" r="48" fill={GOLD} style={{ opacity: calm ? 1 : 0 }} />
      <circle className="dr-slower" cx="620" cy="90" r="90" fill={GOLD} filter={SOFT} style={{ opacity: calm ? 0.5 : 0 }} />
      <g className="dr-fade" style={{ opacity: 1 - k * 0.9 }}>
        <g filter={CRAYON}>
          <path d="M260 170 q0 -50 60 -48 q30 -46 90 -20 q60 -16 74 34 q44 8 30 52 Z" fill="#4f5568" />
          <path className="dr-fade" d="M390 196 L370 236 L392 236 L376 276" stroke={GOLD} strokeWidth="6" fill="none" strokeLinecap="round" style={{ opacity: breaths === 0 ? 1 : 0 }} />
        </g>
      </g>
      <g filter={CRAYON} transform="translate(400 290) scale(1.3)">
        <Kid face={calm ? 'smile' : 'flat'} arms={calm ? 'out' : 'down'} />
      </g>
    </Drawing>
  );
  return (
    <FlightFrame page={page} art={art}>
      <div className="row">
        <button className="primary" type="button" onClick={() => setBreaths(calm ? 0 : breaths + 1)}>
          {calm ? word(page, 'again') : word(page, 'breathe')}
        </button>
      </div>
      <Line>{calm ? word(page, 'calm') : breaths ? fill(word(page, 'left'), { n: STORM_BREATHS - breaths }) : ''}</Line>
    </FlightFrame>
  );
}

export function ThoughtsPage({ page }: LightPageProps) {
  const [ignored, setIgnored] = useState(0);
  const quiet = ignored >= IGNORES;
  const size = 1 - share(ignored, IGNORES) * 0.85;
  const art = (
    <Drawing label={page.label}>
      <g filter={CRAYON}>
        <rect width="800" height="480" fill="#e9dcc0" />
        <rect y="390" width="800" height="90" fill="#b98a5e" />
      </g>
      <g filter={CRAYON} transform="translate(400 200) scale(1.25)">
        <SitKid eyes="closed" shirt="#6a8fc2" />
      </g>
      <g className="lt-shrink" style={{ transform: `scale(${size.toFixed(3)})`, opacity: quiet ? 0.25 : 1 }}>
        <g className={quiet ? 'lt-jitter' : 'lt-jitter is-on'}>
          <g filter={CRAYON}>
            <path d="M560 130 q-6 -40 40 -42 q20 -34 66 -12 q44 -4 40 40 q30 24 -4 50 q-10 34 -56 22 q-34 24 -62 -6 q-40 -6 -24 -52Z" fill="#c4584f" />
            <path d="M590 120 l14 14 M640 110 l-10 18 M680 140 l-16 6 M610 160 q20 10 40 0" stroke="#2b2a33" strokeWidth="4" fill="none" strokeLinecap="round" />
          </g>
        </g>
      </g>
    </Drawing>
  );
  const line = quiet ? word(page, 'zero') : ignored ? word(page, 'quieter') : word(page, 'loud');
  return (
    <FlightFrame page={page} art={art}>
      <div className="row">
        <button className="primary" type="button" onClick={() => setIgnored(quiet ? 0 : ignored + 1)}>
          {quiet ? word(page, 'again') : word(page, 'ignore')}
        </button>
      </div>
      <Line>{line}</Line>
    </FlightFrame>
  );
}

export function BreathPage({ page }: LightPageProps) {
  const D = 30000;
  const t = useFlightTimer(D);
  const b = breathPhase(t.elapsed);
  const scale = t.running ? 0.8 + 0.5 * b.k : 0.8;
  const art = (
    <Drawing label={page.label}>
      <g filter={CRAYON}>
        <rect width="800" height="480" fill={NIGHT} />
        <rect y="400" width="800" height="80" fill="#3a3260" />
      </g>
      <g className="fl-breath" style={{ transform: `scale(${scale.toFixed(3)})` }}>
        <circle cx="400" cy="250" r="170" fill="none" stroke={GOLD} strokeWidth="10" opacity=".75" />
        <circle cx="400" cy="250" r="150" fill={GOLD} opacity=".14" />
      </g>
      <g filter={CRAYON} transform="translate(400 200) scale(1.1)">
        <SitKid eyes="closed" shirt="#c4584f" />
      </g>
    </Drawing>
  );
  const line = t.running ? fill(word(page, 'left'), { phase: word(page, b.phase), s: secondsLeft(D, t.elapsed) }) : t.done ? word(page, 'done') : '';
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
