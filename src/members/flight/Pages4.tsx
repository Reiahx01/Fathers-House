/**
 * Flight storybook, pages 13–15: raw gravity (a pane of glass cracks and falls away: filters
 * breaking), Spalding's line (a feather rises from the open book; his words, not Nelson's) and the
 * ending, governed from within (the child floats in calm light and stays there).
 */

import { useState } from 'react';
import { CRAYON, CREAM, Drawing, GOLD, PALE, SitKid, SOFT } from '../../features/drawn/art';
import { useLater } from '../../features/drawn/motion';
import { FlightFrame, Line, word, type FlightPageProps } from './Frame';

const CRACKS = ['M400 240 L330 150 L300 100', 'M400 240 L500 170 L560 120', 'M400 240 L470 330 L520 390', 'M400 240 L300 320 L240 360', 'M400 240 L250 230', 'M400 240 L560 250'];
const SHARDS: { d: string; dx: number; rot: number }[] = [
  { d: 'M200 80 L400 240 L300 100Z M200 80 L300 100 L400 80Z', dx: -60, rot: -24 },
  { d: 'M400 80 L300 100 L400 240 L560 120 L600 80Z', dx: 20, rot: 14 },
  { d: 'M600 80 L560 120 L400 240 L560 250 L600 250Z', dx: 70, rot: 28 },
  { d: 'M600 250 L560 250 L400 240 L520 390 L600 400Z', dx: 50, rot: 18 },
  { d: 'M600 400 L520 390 L400 240 L240 360 L200 400Z', dx: -20, rot: -12 },
  { d: 'M200 400 L240 360 L400 240 L250 230 L200 230Z M200 230 L250 230 L400 240 L200 80Z', dx: -70, rot: -30 },
];

export function RawPage({ page }: FlightPageProps) {
  const [stage, setStage] = useState<0 | 1 | 2>(0);
  const later = useLater();
  const shatter = () => {
    if (stage) {
      setStage(0);
      return;
    }
    setStage(1);
    later(1200, () => setStage((s) => (s === 1 ? 2 : s)));
  };
  const art = (
    <Drawing label={page.label}>
      <g filter={CRAYON}>
        <rect width="800" height="480" fill="#9cc7e6" />
        <circle cx="400" cy="170" r="60" fill={GOLD} />
        <path d="M0 400 Q400 370 800 400 L800 480 L0 480Z" fill="#7fae6a" />
        <rect x="186" y="66" width="428" height="348" fill="none" stroke="#6b4a2f" strokeWidth="14" />
      </g>
      {SHARDS.map((s, i) => (
        <path
          key={i}
          d={s.d}
          className="dr-fall"
          fill="#c9ced6"
          stroke="#eef2f7"
          strokeWidth="2"
          style={{ opacity: stage === 2 ? 0 : 0.86, transform: stage === 2 ? `translate(${s.dx}px, 380px) rotate(${s.rot}deg)` : 'none', transitionDelay: `${i * 70}ms` }}
        />
      ))}
      {CRACKS.map((d) => (
        <path key={d} d={d} pathLength={1} className="dr-draw" fill="none" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" style={{ strokeDasharray: 1, strokeDashoffset: stage === 1 ? 0 : 1, opacity: stage === 2 ? 0 : 1 }} />
      ))}
      <g filter={CRAYON} transform="translate(400 330) scale(.7)">
        <SitKid eyes={stage === 2 ? 'up' : 'closed'} />
      </g>
    </Drawing>
  );
  return (
    <FlightFrame page={page} art={art}>
      <div className="row">
        <button className="primary" type="button" disabled={stage === 1} onClick={shatter}>
          {stage === 2 ? word(page, 'again') : word(page, 'shatter')}
        </button>
      </div>
      <Line>{stage === 2 ? word(page, 'clear') : stage === 1 ? word(page, 'cracking') : ''}</Line>
    </FlightFrame>
  );
}

export function SpaldingPage({ page }: FlightPageProps) {
  const [read, setRead] = useState(false);
  const art = (
    <Drawing label={page.label}>
      <g filter={CRAYON}>
        <rect width="800" height="480" fill="#3b2f2a" />
        <rect x="80" y="60" width="140" height="180" fill="#2a2f5a" />
        <circle cx="180" cy="110" r="16" fill="#f7e3a1" />
        <rect y="360" width="800" height="120" fill="#6b4a2f" />
        <path d="M250 360 L400 380 L550 360 L550 330 L400 350 L250 330Z" fill="#ecd7aa" />
        <path d="M400 350 V380" stroke="#8a6a3a" strokeWidth="3" />
        <path d="M280 342 h90 M280 352 h80 M430 342 h90 M440 352 h80" stroke="#b9a27a" strokeWidth="3" />
      </g>
      <circle className="dr-slow" cx="400" cy="200" r="120" fill={PALE} filter={SOFT} style={{ opacity: read ? 0.45 : 0 }} />
      <g className="dr-walk-slow" style={{ transformBox: 'fill-box', transformOrigin: 'center', transform: read ? 'translate(60px, -230px) rotate(-24deg)' : 'none' }}>
        <g filter={CRAYON}>
          <path d="M380 340 C360 300 378 260 420 236 C412 276 424 306 380 340Z" fill={CREAM} />
          <path d="M380 340 L414 246" stroke="#b9a27a" strokeWidth="2" />
        </g>
      </g>
    </Drawing>
  );
  return (
    <FlightFrame page={page} art={art}>
      <div className="row">
        <button className="primary" type="button" aria-pressed={read} onClick={() => setRead(!read)}>
          {read ? word(page, 'close') : word(page, 'read')}
        </button>
      </div>
      <Line>{read ? word(page, 'rising') : ''}</Line>
    </FlightFrame>
  );
}

export function HomePage({ page }: FlightPageProps) {
  const [up, setUp] = useState(false);
  const art = (
    <Drawing label={page.label}>
      <g filter={CRAYON}>
        <rect width="800" height="480" fill="#f3e3c4" />
        <path d="M0 330 Q400 280 800 330 L800 480 L0 480Z" fill="#cfe0b0" />
        <path d="M0 400 Q400 370 800 400 L800 480 L0 480Z" fill="#9bb86a" />
      </g>
      <circle className="dr-slower" cx="400" cy="230" r="190" fill={GOLD} filter={SOFT} style={{ opacity: up ? 0.45 : 0.12 }} />
      <ellipse className="dr-slow" cx="400" cy="402" rx="110" ry="14" fill="#6b8a45" style={{ opacity: up ? 0.25 : 0.6 }} />
      <g className="dr-lift" style={{ transform: `translateY(${up ? -70 : 0}px)` }}>
        <g filter={CRAYON} transform="translate(400 230)">
          <SitKid eyes="closed" shirt="#9b5bd1" />
        </g>
      </g>
      <g className="dr-slower" fill="none" stroke={PALE} strokeWidth="3" style={{ opacity: up ? 0.8 : 0 }}>
        <circle cx="400" cy="250" r="120" />
        <circle cx="400" cy="250" r="160" opacity=".6" />
        <circle cx="400" cy="250" r="200" opacity=".35" />
      </g>
    </Drawing>
  );
  return (
    <FlightFrame page={page} art={art}>
      <div className="row">
        <button className="primary" type="button" aria-pressed={up} onClick={() => setUp(!up)}>
          {up ? word(page, 'rest') : word(page, 'float')}
        </button>
      </div>
      <Line>{up ? word(page, 'floating') : ''}</Line>
    </FlightFrame>
  );
}
