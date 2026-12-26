/**
 * Flight storybook, pages 9–12: three levitating saints (Joseph of Cupertino's praise break, Teresa
 * lifted while the nuns hold her down, Catherine climbing the stairs without touching a step) and
 * laghima, weightlessness through a gentle 30-second breath (in 4, out 6, never held).
 */

import { useState } from 'react';
import { CRAYON, CREAM, Drawing, GOLD, Kid, SitKid, SOFT } from '../../features/drawn/art';
import { breathPhase, secondsLeft } from '../flightStore';
import { useFlightTimer } from './timer';
import { fill, FlightFrame, Line, word, type FlightPageProps } from './Frame';

const CHAPEL = (
  <g filter={CRAYON}>
    <rect width="800" height="480" fill="#efe3cf" />
    <path d="M120 420 V170 Q200 70 280 170 V420 M520 420 V170 Q600 70 680 170 V420" fill="none" stroke="#c9b48a" strokeWidth="14" />
    <rect y="410" width="800" height="70" fill="#b98a5e" />
  </g>
);

const PEOPLE: { x: number; shirt: string; skin: string }[] = [
  { x: 230, shirt: '#3d7fd6', skin: '#8a5a3c' },
  { x: 400, shirt: '#6b4a2f', skin: '#e2b48c' },
  { x: 570, shirt: '#4cb35a', skin: '#5e3b26' },
];

export function JosephPage({ page }: FlightPageProps) {
  const [up, setUp] = useState(false);
  const art = (
    <Drawing label={page.label}>
      {CHAPEL}
      <circle className="dr-slow" cx="400" cy="200" r="170" fill={GOLD} filter={SOFT} style={{ opacity: up ? 0.35 : 0 }} />
      <g filter={CRAYON}>
        {PEOPLE.map((p, i) => (
          <g key={p.x} className="dr-lift" style={{ transform: `translateY(${up ? -110 - (i === 1 ? 30 : 0) : 0}px)`, transitionDelay: `${i * 140}ms` }}>
            <g transform={`translate(${p.x} 300) scale(1.05)`}>
              <Kid arms={up ? 'up' : 'down'} face={up ? 'smile' : 'look'} shirt={p.shirt} skin={p.skin} />
            </g>
          </g>
        ))}
      </g>
    </Drawing>
  );
  return (
    <FlightFrame page={page} art={art}>
      <div className="row">
        <button className="primary" type="button" aria-pressed={up} onClick={() => setUp(!up)}>
          {up ? word(page, 'land') : word(page, 'praise')}
        </button>
      </div>
      <Line>{up ? word(page, 'dancing') : ''}</Line>
    </FlightFrame>
  );
}

const NUN = '#2b2a33';
const NUN_SPOTS: [number, number][] = [[-70, 20], [70, 20], [0, 70]];

export function TeresaPage({ page }: FlightPageProps) {
  const [nuns, setNuns] = useState(0);
  const [up, setUp] = useState(false);
  const toggle = () => {
    if (up) {
      setUp(false);
      setNuns(0);
    } else setUp(true);
  };
  const art = (
    <Drawing label={page.label}>
      {CHAPEL}
      <g filter={CRAYON}>
        <rect x="340" y="250" width="120" height="60" fill="#e9c46a" />
        <rect x="390" y="200" width="20" height="50" fill="#c9a24a" />
      </g>
      <g className="dr-lift" style={{ transform: `translateY(${up ? -64 : 0}px)` }}>
        <g filter={CRAYON} transform="translate(400 300)">
          <Kid arms={up ? 'up' : 'down'} face={up ? 'closed' : 'smile'} shirt="#7a5a3a" />
          {NUN_SPOTS.slice(0, nuns).map(([x, y]) => (
            <g key={`${x},${y}`} transform={`translate(${x} ${y}) scale(.85)`}>
              <Kid arms="out" face="flat" shirt={NUN} />
              <path d="M-21 -2 Q-22 -26 0 -26 Q22 -26 21 -2 L24 22 L-24 22Z" fill={NUN} opacity=".9" />
              <path d="M-14 -16 Q0 -22 14 -16" stroke={CREAM} strokeWidth="5" fill="none" />
            </g>
          ))}
        </g>
      </g>
    </Drawing>
  );
  return (
    <FlightFrame page={page} art={art}>
      <div className="row">
        <button className="ghost" type="button" disabled={nuns >= NUN_SPOTS.length || up} onClick={() => setNuns(nuns + 1)}>
          {word(page, 'hold')}
        </button>
        <button className="primary" type="button" onClick={toggle}>
          {up ? word(page, 'again') : word(page, 'rapture')}
        </button>
      </div>
      <Line>{up ? fill(word(page, nuns ? 'lifted_with' : 'lifted'), { n: nuns }) : nuns ? fill(word(page, 'holding'), { n: nuns }) : ''}</Line>
    </FlightFrame>
  );
}

const STEPS = 6;
const stepX = (i: number) => 200 + i * 66;
const stepTop = (i: number) => 420 - i * 44;

export function CatherinePage({ page }: FlightPageProps) {
  const [at, setAt] = useState(0);
  const top = at >= STEPS - 1;
  const x = stepX(at) + 33;
  const y = stepTop(at) - 76 - 16;
  const art = (
    <Drawing label={page.label}>
      <g filter={CRAYON}>
        <rect width="800" height="480" fill="#e7d6b8" />
        <rect x="620" y="60" width="110" height="140" fill="#9cc7e6" />
        <path d="M675 60 V200 M620 130 H730" stroke={CREAM} strokeWidth="6" />
        {Array.from({ length: STEPS }, (_, i) => (
          <rect key={i} x={stepX(i)} y={stepTop(i)} width={800 - stepX(i)} height={480 - stepTop(i)} fill={i % 2 ? '#a7835a' : '#b8946a'} />
        ))}
      </g>
      <ellipse className="dr-walk" cx="0" cy="0" rx="20" ry="5" fill="#6b4a2f" opacity=".35" style={{ transform: `translate(${x}px, ${stepTop(at) - 2}px)` }} />
      <g className="dr-walk" style={{ transform: `translate(${x}px, ${y}px)` }}>
        <g filter={CRAYON} transform="scale(.78)">
          <Kid arms="out" face="closed" shirt="#f4f1ea" />
        </g>
      </g>
    </Drawing>
  );
  return (
    <FlightFrame page={page} art={art}>
      <div className="row">
        <button className="primary" type="button" onClick={() => setAt(top ? 0 : at + 1)}>
          {top ? word(page, 'again') : word(page, 'climb')}
        </button>
      </div>
      <Line>{top ? word(page, 'top') : at ? fill(word(page, 'step'), { n: at, total: STEPS - 1 }) : ''}</Line>
    </FlightFrame>
  );
}

export function LaghimaPage({ page }: FlightPageProps) {
  const D = 30000;
  const t = useFlightTimer(D);
  const b = breathPhase(t.elapsed);
  const scale = t.running ? 0.8 + 0.5 * b.k : 0.8;
  const art = (
    <Drawing label={page.label}>
      <g filter={CRAYON}>
        <rect width="800" height="480" fill="#d6e6f4" />
        <rect y="400" width="800" height="80" fill="#9bb86a" />
      </g>
      <g className="fl-breath" style={{ transform: `scale(${scale.toFixed(3)})` }}>
        <circle cx="400" cy="260" r="170" fill="none" stroke={GOLD} strokeWidth="10" opacity=".7" />
        <circle cx="400" cy="260" r="150" fill={GOLD} opacity=".15" />
      </g>
      <g filter={CRAYON} transform="translate(400 210) scale(1.1)">
        <SitKid eyes="closed" shirt="#3d7fd6" />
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
