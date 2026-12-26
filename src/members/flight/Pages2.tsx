/**
 * Flight storybook, pages 5–8: your centre of gravity follows your focus (move the glow down into the
 * kabod), Ma'at (balance the upper and lower self on a scale), the winged neteru (open each pair of
 * wings; Amen, the hidden one, shows last) and the hammock (rest, rise, and sink when you get excited).
 */

import { useState } from 'react';
import { CRAYON, CREAM, Drawing, GOLD, Kid, NIGHT, PALE, SitKid, SOFT, Tap } from '../../features/drawn/art';
import { useLater } from '../../features/drawn/motion';
import { clampFocus, clampWeight, isBalanced, tiltDeg } from '../flightStore';
import { fill, FlightFrame, Line, word, type FlightPageProps } from './Frame';

/** The glow's three stops on the sitting child (drawing units): head, heart, kabod. */
const FOCUS: [number, number][] = [[400, 190], [400, 272], [400, 332]];
const FOCUS_KEYS = ['head', 'heart', 'kabod'] as const;

export function FocusPage({ page }: FlightPageProps) {
  const [at, setAt] = useState(0);
  const here = FOCUS[clampFocus(at)] ?? FOCUS[0]!;
  const inside = at === FOCUS.length - 1;
  const art = (
    <Drawing label={page.label}>
      <g filter={CRAYON}>
        <rect width="800" height="480" fill="#e9dcc0" />
        <rect y="380" width="800" height="100" fill="#b98a5e" />
      </g>
      <ellipse className="dr-fade" cx="400" cy="400" rx="120" ry="16" fill="#8a6a45" style={{ opacity: inside ? 0.35 : 0.7 }} />
      <g className="dr-lift" style={{ transform: `translateY(${inside ? -22 : 0}px)` }}>
        <g filter={CRAYON}>
          <g transform="translate(400 190) scale(1.3)">
            <SitKid eyes="closed" />
          </g>
        </g>
        <g className="dr-walk" style={{ transform: `translate(${here[0]}px, ${here[1]}px)` }}>
          <circle r="34" fill={GOLD} filter={SOFT} opacity=".8" />
          <circle r="11" fill={PALE} />
        </g>
      </g>
      <text className="dr-hand dr-fade" x="560" y="330" fontSize="24" fill="#6b4a2f" style={{ opacity: inside ? 1 : 0 }}>
        {word(page, 'tag')}
      </text>
    </Drawing>
  );
  return (
    <FlightFrame page={page} art={art}>
      <div className="dr-chips" role="group" aria-label={word(page, 'group')}>
        {FOCUS_KEYS.map((k, i) => (
          <button key={k} className="dr-chip" type="button" aria-pressed={at === i} onClick={() => setAt(i)}>
            {word(page, k)}
          </button>
        ))}
      </div>
      <Line>{word(page, `at_${FOCUS_KEYS[clampFocus(at)]}`)}</Line>
    </FlightFrame>
  );
}

const ARM = 170;

export function MaatPage({ page }: FlightPageProps) {
  const [w, setW] = useState({ upper: 3, lower: 1 });
  const deg = tiltDeg(w.upper, w.lower);
  const even = isBalanced(w.upper, w.lower);
  const dy = ARM * Math.sin((deg * Math.PI) / 180);
  const add = (side: 'upper' | 'lower') => setW((v) => ({ ...v, [side]: clampWeight(v[side] + 1) }));
  const pan = (side: 'upper' | 'lower', x: number, y: number, colour: string) => (
    <g className="dr-roll" style={{ transform: `translateY(${y.toFixed(1)}px)` }}>
      <path d={`M${x - 50} 250 L${x} 160 L${x + 50} 250`} stroke="#8a6a3a" strokeWidth="3" fill="none" />
      <path d={`M${x - 64} 250 Q${x} 290 ${x + 64} 250Z`} fill={colour} />
      {Array.from({ length: w[side] }, (_, i) => (
        <circle key={i} cx={x - 36 + i * 18} cy={240} r="9" fill="#5f594f" />
      ))}
      <text className="dr-hand" x={x} y="318" textAnchor="middle" fontSize="20" fill={CREAM}>
        {word(page, side)}
      </text>
    </g>
  );
  const art = (
    <Drawing label={page.label}>
      <g filter={CRAYON}>
        <rect width="800" height="480" fill="#2a2f5a" />
        <path d="M0 420 Q400 400 800 420 L800 480 L0 480Z" fill="#4a3f6b" />
        <rect x="392" y="160" width="16" height="250" fill="#c9a24a" />
        <path d="M360 412 L440 412 L420 392 L380 392Z" fill="#c9a24a" />
      </g>
      <g filter={CRAYON}>
        <g className="dr-roll" style={{ transformOrigin: 'center', transform: `rotate(${deg.toFixed(1)}deg)` }}>
          <rect x={400 - ARM - 10} y="154" width={2 * ARM + 20} height="12" rx="6" fill="#e9c46a" />
        </g>
        {pan('upper', 400 - ARM, -dy, '#9b5bd1')}
        {pan('lower', 400 + ARM, dy, '#4cb35a')}
        <path className="dr-fade" d="M400 120 C380 100 392 70 420 56 C410 80 424 98 400 120Z" fill={PALE} style={{ opacity: even ? 1 : 0 }} />
      </g>
      <g className="dr-lift" style={{ transform: `translateY(${even ? -26 : 0}px)` }}>
        <g filter={CRAYON} transform="translate(400 320) scale(.8)">
          <Kid arms={even ? 'out' : 'down'} face={even ? 'smile' : 'flat'} />
        </g>
      </g>
    </Drawing>
  );
  return (
    <FlightFrame page={page} art={art}>
      <div className="row">
        <button className="ghost" type="button" disabled={w.upper >= 5} onClick={() => add('upper')}>
          {word(page, 'add_upper')}
        </button>
        <button className="ghost" type="button" disabled={w.lower >= 5} onClick={() => add('lower')}>
          {word(page, 'add_lower')}
        </button>
        <button className="ghost" type="button" onClick={() => setW({ upper: 3, lower: 1 })}>
          {word(page, 'reset')}
        </button>
      </div>
      <Line>{even ? word(page, 'balanced') : word(page, w.upper > w.lower ? 'upper_heavy' : 'lower_heavy')}</Line>
    </FlightFrame>
  );
}

const WING_X = [120, 232, 344, 456, 568, 680];

export function WingsPage({ page }: FlightPageProps) {
  const names = page.items ?? [];
  const [open, setOpen] = useState<boolean[]>(() => WING_X.map(() => false));
  const n = open.filter(Boolean).length;
  const all = n === WING_X.length;
  const wing = (x: number) => `M${x} 210 C${x - 30} 170 ${x - 60} 160 ${x - 56} 130 C${x - 40} 150 ${x - 20} 160 ${x} 196 C${x + 20} 160 ${x + 40} 150 ${x + 56} 130 C${x + 60} 160 ${x + 30} 170 ${x} 210Z`;
  const art = (
    <Drawing label={page.label} interactive>
      <g filter={CRAYON}>
        <rect width="800" height="480" fill="#3a2f5e" />
        <path d="M0 300 Q400 250 800 300 L800 480 L0 480Z" fill="#c4584f" opacity=".5" />
        <path d="M0 380 Q400 350 800 380 L800 480 L0 480Z" fill="#4a3f6b" />
      </g>
      <circle className="dr-slower" cx="400" cy="80" r="56" fill="#6fa8ff" filter={SOFT} style={{ opacity: all ? 0.55 : 0 }} />
      <circle cx="400" cy="80" r="30" fill="none" stroke="#9cc0ff" strokeWidth="2" strokeDasharray="4 6" className="dr-slower" style={{ opacity: all ? 0.9 : 0.15 }} />
      <text className="dr-hand dr-slower" x="400" y="140" textAnchor="middle" fontSize="20" fill="#cfe0ff" style={{ opacity: all ? 1 : 0 }}>
        {word(page, 'amen')}
      </text>
      <g filter={CRAYON}>
        {WING_X.map((x, i) => (
          <Tap key={x} label={fill(word(page, 'open'), { name: names[i] ?? '' })} onTap={() => setOpen((o) => o.map((v, k) => (k === i ? true : v)))}>
            <rect x={x - 54} y="120" width="108" height="150" fill="transparent" />
            <g className="dr-grow" style={{ transform: `scaleX(${open[i] ? 1 : 0.22})`, opacity: open[i] ? 1 : 0.65 }}>
              <path d={wing(x)} fill={open[i] ? GOLD : '#8d86b0'} />
            </g>
            <text className="dr-hand" x={x} y="262" textAnchor="middle" fontSize="17" fill={CREAM}>
              {names[i] ?? ''}
            </text>
          </Tap>
        ))}
        <g transform="translate(400 330) scale(.7)">
          <Kid arms={all ? 'up' : 'down'} face="look" />
        </g>
      </g>
    </Drawing>
  );
  return (
    <FlightFrame page={page} art={art}>
      <Line>{all ? word(page, 'all') : fill(word(page, 'count'), { n, total: WING_X.length })}</Line>
    </FlightFrame>
  );
}

export function HammockPage({ page }: FlightPageProps) {
  const [state, setState] = useState<'still' | 'rocking' | 'up' | 'sinking'>('still');
  const later = useLater();
  const rest = () => {
    setState('rocking');
    later(2600, () => setState((s) => (s === 'rocking' ? 'up' : s)));
  };
  const excite = () => {
    setState('sinking');
    later(1800, () => setState((s) => (s === 'sinking' ? 'still' : s)));
  };
  const rocking = state !== 'still';
  const art = (
    <Drawing label={page.label}>
      <g filter={CRAYON}>
        <rect width="800" height="480" fill={NIGHT} />
        <path d="M120 140 Q400 90 680 150" stroke="#2c3463" strokeWidth="40" fill="none" opacity=".7" />
        <rect y="420" width="800" height="60" fill="#3a3260" />
        <path d="M150 430 L160 170 M650 430 L640 170" stroke="#6b4a2f" strokeWidth="22" strokeLinecap="round" />
        <circle cx="140" cy="150" r="60" fill="#2f6b3c" />
        <circle cx="660" cy="150" r="60" fill="#2f6b3c" />
      </g>
      <g className={rocking ? 'fl-rock is-on' : 'fl-rock'} style={{ transformOrigin: '400px 200px' }}>
        <g filter={CRAYON}>
          <path d="M165 250 Q400 360 635 250 L625 262 Q400 380 175 262Z" fill="#c4584f" />
          <path d="M165 250 L150 220 M635 250 L650 220" stroke="#8a6a3a" strokeWidth="4" />
        </g>
        <g className="dr-lift" style={{ transform: `translateY(${state === 'up' ? -78 : 0}px)` }}>
          <g filter={CRAYON} transform="translate(320 300) rotate(-90) scale(1.1)">
            <Kid face="closed" />
          </g>
        </g>
      </g>
    </Drawing>
  );
  return (
    <FlightFrame page={page} art={art}>
      <div className="row">
        <button className="primary" type="button" disabled={state === 'rocking' || state === 'up'} onClick={rest}>
          {word(page, 'rest')}
        </button>
        <button className="ghost" type="button" disabled={state !== 'up'} onClick={excite}>
          {word(page, 'excite')}
        </button>
      </div>
      <Line>{word(page, `line_${state}`)}</Line>
    </FlightFrame>
  );
}
