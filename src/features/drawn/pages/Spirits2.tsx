/**
 * Picture book, the school of the Seven Spirits (part 2): Counsel & Might (follow the sign,
 * then the boulder rolls away), Knowledge & the Fear of the Lord (a field trip, then the glow
 * you bring back), unlearning (take off customs, culture and carnal stuff) and "class is in you".
 */

import { useMemo, useRef, useState, type CSSProperties } from 'react';
import { CRAYON, Drawing, Flame, GOLD, Kid, PALE, SOFT, Tap } from '../art';
import { alongPoints, seeded, SPIRIT_COLOURS, starPath, type Point } from '../drawnStore';
import { useLater, useTween } from '../motion';
import { template } from '../../../core/format';
import { label, PageFrame, Status, type PageProps } from '../PageFrame';

const colour = (k: number): string => SPIRIT_COLOURS[k] ?? GOLD;

export function CounselPage({ page }: PageProps) {
  const [stage, setStage] = useState(0);
  const [busy, setBusy] = useState(false);
  const later = useLater();
  const green = colour(3);
  const blue = colour(4);
  const next = () => {
    if (stage >= 3) return;
    setStage(stage + 1);
    if (stage >= 1) {
      setBusy(true);
      later(stage === 1 ? 2400 : 1600, () => setBusy(false));
    }
  };
  const walked = stage >= 2;
  const art = (
    <Drawing label={page.label}>
      <g filter={CRAYON}>
        <rect width="800" height="480" fill="#cfe0e8" />
        <path d="M0 330 Q400 300 800 330 L800 480 L0 480Z" fill="#9bb86a" />
        <path d="M60 440 Q300 400 560 380 L800 370" stroke="#d9c49a" strokeWidth="40" fill="none" strokeLinecap="round" />
        <g fill="#e0393e">
          <circle cx="700" cy="330" r="10" />
          <circle cx="740" cy="345" r="9" />
        </g>
        <g fill="#f5cf3a">
          <circle cx="680" cy="355" r="8" />
          <circle cx="760" cy="320" r="9" />
        </g>
        <path d="M200 420 V330" stroke="#6b4a2f" strokeWidth="8" />
      </g>
      <path d="M200 320 L280 320 L300 340 L280 360 L200 360Z" fill={stage >= 1 ? green : '#8c8c8c'} filter={CRAYON} />
      <text className="dr-hand" x="245" y="347" textAnchor="middle" fontSize="20" fill="#fbf6ec" opacity={stage >= 1 ? 1 : 0}>
        {label(page, 'sign')}
      </text>
      <circle className="dr-grow" cx="600" cy="340" r="10" fill={blue} filter={SOFT} style={{ opacity: stage >= 3 ? 0.32 : 0, transform: stage >= 3 ? 'scale(18)' : 'none' }} />
      <g className="dr-roll" filter={CRAYON} style={{ transform: stage >= 3 ? 'translate(300px, 0) rotate(160deg)' : 'none' }}>
        <ellipse cx="640" cy="335" rx="95" ry="70" fill="#7d766b" />
        <path d="M590 310 q30 -20 70 -6" stroke="#5f594f" strokeWidth="6" fill="none" />
      </g>
      <g className="dr-walk-slow" filter={CRAYON} style={{ transform: walked ? 'translate(420px, 300px)' : 'translate(110px, 340px)' }}>
        <g transform="scale(.9)">
          <Kid />
        </g>
      </g>
    </Drawing>
  );
  const button = stage === 0 ? label(page, 'ask') : stage === 1 ? label(page, 'follow') : label(page, 'might');
  const line = stage === 1 ? label(page, 'asked') : stage === 2 && !busy ? label(page, 'followed') : stage === 3 && !busy ? label(page, 'done') : '';
  return (
    <PageFrame page={page} art={art}>
      <div className="row">
        <button className="primary" type="button" disabled={busy || stage >= 3} onClick={next}>
          {button}
        </button>
      </div>
      <Status>{line}</Status>
    </PageFrame>
  );
}

const TRIP: Point[] = [[120, 330], [260, 250], [420, 180], [580, 210], [690, 330]];

const DIM_STAR = '#4a4f74';
const LIT_STAR = '#7d72d6';
const START_POINT = alongPoints(TRIP, 0);
const WALKER_START = `translate(${START_POINT[0].toFixed(1)} ${START_POINT[1].toFixed(1)}) scale(.9)`;
const HALO_START = `translate(${START_POINT[0].toFixed(1)} ${(START_POINT[1] + 10).toFixed(1)})`;

export function KnowledgePage({ page }: PageProps) {
  const [phase, setPhase] = useState<'home' | 'out' | 'there' | 'back' | 'done'>('home');
  const run = useTween();
  const rnd = useMemo(() => seeded(13), []);
  // The trip moves the walker and its glow by writing their transforms each frame, lights the stars
  // it passes and drops sparks into an empty group: the page itself doesn't re-render while it moves.
  const walker = useRef<SVGGElement>(null);
  const halo = useRef<SVGCircleElement>(null);
  const stars = useRef<(SVGPathElement | null)[]>([]);
  const sparks = useRef<SVGGElement>(null);
  const place = (k: number) => {
    const [x, y] = alongPoints(TRIP, k);
    walker.current?.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(.9)`);
    halo.current?.setAttribute('transform', `translate(${x.toFixed(1)} ${(y + 10).toFixed(1)})`);
    return [x, y] as const;
  };
  const spark = (x: number, y: number) => {
    const g = sparks.current;
    if (!g) return;
    const c = document.createElementNS(g.namespaceURI, 'circle'); // the SVG namespace, taken from the group
    c.setAttribute('cx', (x + (rnd() - 0.5) * 40).toFixed(0));
    c.setAttribute('cy', (y + (rnd() - 0.5) * 60).toFixed(0));
    c.setAttribute('r', (2 + rnd() * 3).toFixed(1));
    c.setAttribute('fill', rnd() < 0.5 ? '#d9b8ff' : PALE);
    g.appendChild(c);
    if (g.childNodes.length > 60 && g.firstChild) g.removeChild(g.firstChild);
  };
  const go = () => {
    if (phase === 'home') {
      setPhase('out');
      run(4200, (_e, k) => {
        place(k);
        stars.current.forEach((s, i) => {
          if (s && k >= i / (TRIP.length - 1) - 0.01) s.setAttribute('fill', LIT_STAR);
        });
      }, () => setPhase('there'));
    } else if (phase === 'there') {
      setPhase('back');
      run(3000, (_e, k) => {
        const [x, y] = place(1 - k);
        if (rnd() < 0.35) spark(x, y);
      }, () => setPhase('done'));
    }
  };
  const glowing = phase === 'back' || phase === 'done';
  const art = (
    <Drawing label={page.label}>
      <g filter={CRAYON}>
        <rect width="800" height="480" fill="#1c1d45" />
        <circle cx="660" cy="110" r="44" fill="#f7e3a1" />
        <circle cx="470" cy="80" r="22" fill="#e8823a" />
        <ellipse cx="470" cy="80" rx="38" ry="8" fill="none" stroke={GOLD} strokeWidth="4" />
        <circle cx="250" cy="120" r="16" fill="#6a8fc2" />
        <path d="M0 420 Q400 395 800 420 L800 480 L0 480Z" fill="#2e2f63" />
      </g>
      {TRIP.map(([px, py], i) => (
        <path
          key={px}
          ref={(el) => {
            stars.current[i] = el;
          }}
          d={starPath(px, py - 60, 9, seeded(20 + i))}
          fill={phase === 'home' || phase === 'out' ? DIM_STAR : LIT_STAR}
        />
      ))}
      <circle ref={halo} cx="0" cy="0" r="80" transform={HALO_START} fill={colour(6)} filter={SOFT} opacity={glowing ? 0.7 : 0} />
      <g ref={sparks} />
      <g ref={walker} transform={WALKER_START}>
        <g filter={CRAYON}>
          <Flame x={46} y={-40} colour={colour(5)} sc={0.8} />
          <Kid />
        </g>
      </g>
    </Drawing>
  );
  const button = phase === 'home' || phase === 'out' ? label(page, 'go') : label(page, 'back');
  const line = phase === 'there' || phase === 'back' ? label(page, 'went') : phase === 'done' ? label(page, 'done') : '';
  return (
    <PageFrame page={page} art={art}>
      <div className="row">
        <button className="primary" type="button" disabled={phase === 'out' || phase === 'back' || phase === 'done'} onClick={go}>
          {button}
        </button>
      </div>
      <Status>{line}</Status>
    </PageFrame>
  );
}

/** Pieces: path, where it sits (x, y at scale 1.6), colour, where it lands, label y, label size. */
const PIECES: [string, number, number, string, [number, number], number, number][] = [
  ['M-40 -40 L40 -40 L30 -10 L-30 -10Z', 400, 198.8, '#6d6a75', [-260, -60], -20, 12],
  ['M-45 -30 Q0 -44 45 -30 L52 60 Q0 72 -52 60Z', 400, 314, '#7a6a5a', [260, 40], 20, 12],
  ['M-40 0 L-10 0 L-10 40 L-46 40Z M10 0 L40 0 L46 40 L10 40Z', 400, 394, '#4e4a44', [-240, 80], 26, 9],
];

export function UnlearnPage({ page }: PageProps) {
  const names = page.items ?? [];
  const [off, setOff] = useState<boolean[]>(() => PIECES.map(() => false));
  const n = off.filter(Boolean).length;
  const line = n === PIECES.length ? label(page, 'done') : template(label(page, n === 0 ? 'first' : 'left'), { n: PIECES.length - n });
  const art = (
    <Drawing label={page.label} interactive>
      <g filter={CRAYON}>
        <rect width="800" height="480" fill="#efe3cf" />
        <rect y="390" width="800" height="90" fill="#b98a5e" />
        {SPIRIT_COLOURS.map((c, k) => (
          <Flame key={c} x={k < 3 ? 90 + k * 45 : 560 + (k - 3) * 45} y={150 + (k % 3) * 70} colour={c} sc={0.5} />
        ))}
        <g transform="translate(400 250) scale(1.6)">
          <Kid shirt="#9b5bd1" crown>
            <path d="M-22 22 Q0 12 22 22 L30 70 Q0 78 -30 70Z" fill="#9b5bd1" />
            <path d="M-6 22 L0 70 L6 22" stroke={GOLD} strokeWidth="3" fill="none" />
          </Kid>
        </g>
      </g>
      <g filter={CRAYON}>
        {PIECES.map(([d, px, py, fill, [dx, dy], ty, fs], k) => {
          const name = names[k] ?? '';
          const gone = off[k] === true;
          const style: CSSProperties = { transform: gone ? `translate(${dx}px, ${dy + 120}px)` : 'none', opacity: gone ? 0.3 : 1 };
          return (
            <Tap key={d} label={template(label(page, 'piece'), { name })} onTap={() => setOff((o) => o.map((v, i) => v || i === k))}>
              <g className="dr-fall" style={style}>
                <g transform={`translate(${px} ${py}) scale(1.6)`}>
                  <path d={d} fill={fill} />
                  <text className="dr-hand" x="0" y={ty} textAnchor="middle" fontSize={fs} fill="#fbf6ec">
                    {name}
                  </text>
                </g>
              </g>
            </Tap>
          );
        })}
      </g>
    </Drawing>
  );
  return (
    <PageFrame page={page} art={art}>
      <Status>{line}</Status>
    </PageFrame>
  );
}

export function ClassInPage({ page }: PageProps) {
  const [together, setTogether] = useState(false);
  const [done, setDone] = useState(false);
  const later = useLater();
  const ring = SPIRIT_COLOURS.map((c, k) => {
    const a = -Math.PI / 2 + (k * 2 * Math.PI) / 7;
    return { c, x: 400 + Math.cos(a) * 190, y: 260 + Math.sin(a) * 150 };
  });
  const bring = () => {
    setTogether(true);
    later(2600, () => setDone(true));
  };
  const art = (
    <Drawing label={page.label}>
      <rect width="800" height="480" fill="#141634" />
      <rect className="dr-room" width="800" height="480" fill="rgb(245, 240, 230)" style={{ opacity: together ? 1 : 0 }} />
      <circle className="dr-grow" cx="400" cy="290" r="40" fill="#fffaf0" filter={SOFT} style={{ opacity: together ? 0.95 : 0, transform: together ? 'scale(11.5)' : 'none' }} />
      {ring.map((d) => (
        <g key={d.c} className="dr-gather" style={{ transform: together ? `translate(${(400 - d.x).toFixed(1)}px, ${(290 - d.y).toFixed(1)}px)` : 'none', opacity: together ? 0.1 : 1 }}>
          <circle cx={d.x.toFixed(0)} cy={d.y.toFixed(0)} r="34" fill={d.c} opacity=".45" filter={SOFT} />
          <g filter={CRAYON}>
            <Flame x={d.x} y={d.y + 22} colour={d.c} sc={1} />
          </g>
        </g>
      ))}
      <g filter={CRAYON}>
        <g transform="translate(400 300) scale(1.4)">
          <Kid face="closed" />
        </g>
      </g>
    </Drawing>
  );
  return (
    <PageFrame page={page} art={art}>
      <div className="row">
        <button className="primary" type="button" disabled={together} onClick={bring}>
          {label(page, 'bring')}
        </button>
      </div>
      <Status>{done ? label(page, 'done') : ''}</Status>
    </PageFrame>
  );
}
