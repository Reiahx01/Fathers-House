/**
 * Picture book, the beginning (pages 5–8): sitting in presence (a 30-second breathing glow),
 * ask then listen (one minute), the dark place with a sleeping mask, and lighting a candle.
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import { template } from '../../../core/format';
import { CRAYON, CREAM, Drawing, GOLD, INK, MOON, NIGHT, PALE, SitKid, SOFT } from '../art';
import { secondsLeft, seeded } from '../drawnStore';
import { useLater, useTween } from '../motion';
import { label, PageFrame, Status, type PageProps } from '../PageFrame';

/** A real-time countdown (a timer, so it runs even with reduced motion). */
function useBookTimer(ms: number): { running: boolean; elapsed: number; start: () => void; done: boolean } {
  const [state, setState] = useState({ running: false, elapsed: 0, done: false });
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  useEffect(() => () => {
    if (timer.current) clearInterval(timer.current);
  }, []);
  const start = () => {
    if (timer.current) clearInterval(timer.current);
    const t0 = Date.now();
    setState({ running: true, elapsed: 0, done: false });
    timer.current = setInterval(() => {
      const el = Date.now() - t0;
      if (el >= ms) {
        if (timer.current) clearInterval(timer.current);
        timer.current = null;
        setState({ running: false, elapsed: ms, done: true });
      } else setState({ running: true, elapsed: el, done: false });
    }, 250);
  };
  return { ...state, start };
}

const ROOM_FLOOR = (
  <>
    <rect y="360" width="800" height="120" fill="#b98a5e" />
  </>
);

export function PresencePage({ page }: PageProps) {
  const D = 30000;
  const t = useBookTimer(D);
  const inhale = t.elapsed % 10000 < 5000;
  const line = t.running ? template(label(page, 'left'), { phase: label(page, inhale ? 'in' : 'out'), s: secondsLeft(D, t.elapsed) }) : t.done ? label(page, 'done') : '';
  const art = (
    <Drawing label={page.label}>
      <g filter={CRAYON}>
        <rect width="800" height="480" fill="#e9dcc0" />
        {ROOM_FLOOR}
        <ellipse cx="400" cy="410" rx="190" ry="44" fill="#c4584f" />
        <ellipse cx="400" cy="410" rx="140" ry="28" fill="none" stroke={GOLD} strokeWidth="6" strokeDasharray="14 10" />
      </g>
      <circle className={t.running ? 'dr-breathe is-on' : 'dr-breathe'} cx="400" cy="300" r="140" fill={GOLD} filter={SOFT} />
      <g filter={CRAYON}>
        <g transform="translate(400 250)">
          <SitKid eyes="closed" />
        </g>
      </g>
    </Drawing>
  );
  return (
    <PageFrame page={page} art={art}>
      <div className="row">
        <button className="primary" type="button" disabled={t.running} onClick={t.start}>
          {t.done ? label(page, 'again') : label(page, 'start')}
        </button>
      </div>
      <Status>{line}</Status>
    </PageFrame>
  );
}

export function ListenPage({ page }: PageProps) {
  const D = 60000;
  const t = useBookTimer(D);
  const [asked, setAsked] = useState(false);
  const listening = t.running;
  const stage = listening ? 'listen' : asked ? 'asked' : t.done ? 'done' : 'idle';
  const line = stage === 'listen' ? template(label(page, 'listening'), { s: secondsLeft(D, t.elapsed) }) : stage === 'asked' ? label(page, 'asked') : stage === 'done' ? label(page, 'done') : '';
  const onAsk = () => {
    if (!asked) {
      setAsked(true);
      return;
    }
    setAsked(false);
    t.start();
  };
  const angle = listening ? (t.elapsed / D) * 360 : t.done ? 360 : 0;
  const art = (
    <Drawing label={page.label}>
      <g filter={CRAYON}>
        <rect width="800" height="480" fill="#33406e" />
        <path d="M-10 480 L-10 360 Q400 320 810 360 L810 480Z" fill="#3f7a45" />
        <path d="M170 380 L180 200" stroke="#6b4a2f" strokeWidth="26" strokeLinecap="round" />
        <circle cx="150" cy="180" r="80" fill="#2f6b3c" />
        <circle cx="230" cy="150" r="70" fill="#3a7d46" />
        <circle cx="190" cy="220" r="60" fill="#2f6b3c" />
        <g transform="translate(330 280) scale(.75)">
          <SitKid eyes="up" />
        </g>
        <circle cx="640" cy="110" r="58" fill={CREAM} />
        <circle cx="640" cy="110" r="58" fill="none" stroke={INK} strokeWidth="5" />
        <path d="M640 58 v10 M640 152 v10 M588 110 h10 M682 110 h10" stroke={INK} strokeWidth="4" strokeLinecap="round" />
      </g>
      <path className={listening ? 'dr-hand-turn' : undefined} d="M640 110 V66" stroke="#c4584f" strokeWidth="5" strokeLinecap="round" style={{ transform: `rotate(${angle.toFixed(1)}deg)`, transformOrigin: '640px 110px' }} />
      <circle cx="640" cy="110" r="5" fill={INK} />
      <g filter={CRAYON} className="dr-fade" style={{ opacity: asked ? 1 : listening || t.done ? 0.25 : 0 }}>
        <path d="M380 150 Q380 100 450 100 L520 100 Q570 100 570 150 Q570 195 520 195 L430 195 L400 225 L410 192 Q380 185 380 150Z" fill={CREAM} />
        <text x="475" y="168" textAnchor="middle" className="dr-hand" fontSize="54" fill={INK}>
          {label(page, 'mark')}
        </text>
      </g>
      <g className={listening ? 'dr-waves is-on' : 'dr-waves'} fill="none" stroke={MOON} strokeWidth="4" strokeLinecap="round">
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M${560 - i * 40} ${180 + i * 28} q-26 30 0 60`} />
        ))}
      </g>
    </Drawing>
  );
  const button = listening ? label(page, 'listen') : asked ? label(page, 'listen') : t.done ? label(page, 'another') : label(page, 'ask');
  return (
    <PageFrame page={page} art={art}>
      <div className="row">
        <button className="primary" type="button" disabled={listening} onClick={onAsk}>
          {button}
        </button>
      </div>
      <Status>{line}</Status>
    </PageFrame>
  );
}

export function DarkPage({ page }: PageProps) {
  const [off, setOff] = useState(false);
  const [shown, setShown] = useState(0);
  const later = useLater();
  const dots = useMemo(() => {
    const rnd = seeded(7);
    return Array.from({ length: 14 }, () => {
      const a = rnd() * Math.PI * 2;
      const r = 46 + rnd() * 60;
      return { cx: 400 + Math.cos(a) * r, cy: 240 + Math.sin(a) * r * 0.8, r: 2 + rnd() * 3.5 };
    });
  }, []);
  const toggle = () => {
    const next = !off;
    setOff(next);
    setShown(0);
    if (next) dots.forEach((_, k) => later(1200 + k * 450, () => setShown((s) => Math.max(s, k + 1))));
  };
  const art = (
    <Drawing label={page.label}>
      <g filter={CRAYON}>
        <rect width="800" height="480" fill="#f1e2c6" />
        {ROOM_FLOOR}
        <rect x="70" y="70" width="170" height="150" fill={NIGHT} />
        <path d="M155 70 V220 M70 145 H240" stroke={CREAM} strokeWidth="8" />
        <path d="M190 100 a14 14 0 1 0 12 22 a11 11 0 1 1 -12 -22z" fill={MOON} />
        <path d="M60 60 Q90 150 70 240 L50 240 L50 60Z M250 60 Q220 150 240 240 L262 240 L262 60Z" fill="#c4584f" />
        <path d="M640 360 V250" stroke={INK} strokeWidth="7" />
        <path d="M600 250 L680 250 L660 200 L620 200Z" fill={off ? '#6d6a75' : GOLD} />
        <ellipse cx="640" cy="362" rx="30" ry="8" fill={INK} />
        <ellipse cx="400" cy="410" rx="190" ry="44" fill="#6a8fc2" />
        <ellipse cx="400" cy="410" rx="140" ry="28" fill="none" stroke={GOLD} strokeWidth="6" strokeDasharray="14 10" />
        <g transform="translate(400 250)">
          <SitKid eyes="mask" />
        </g>
      </g>
      <rect className="dr-slow" width="800" height="480" fill="#0d1028" style={{ opacity: off ? 0.82 : 0 }} />
      <circle className="dr-slow" cx="400" cy="250" r="90" fill={GOLD} filter={SOFT} style={{ opacity: off ? 0.35 : 0 }} />
      <g filter={CRAYON}>
        {dots.map((s, k) => (
          <circle key={k} className="dr-slow" cx={s.cx.toFixed(1)} cy={s.cy.toFixed(1)} r={s.r.toFixed(1)} fill={PALE} style={{ opacity: off && k < shown ? 1 : 0 }} />
        ))}
      </g>
    </Drawing>
  );
  return (
    <PageFrame page={page} art={art}>
      <div className="row">
        <button className="primary" type="button" aria-pressed={off} onClick={toggle}>
          {off ? label(page, 'on') : label(page, 'off')}
        </button>
      </div>
    </PageFrame>
  );
}

/** The candle's light, as a transform on a circle of radius 700 (from a 20 px glow to the whole room). */
const lightAt = (e: number): string => `translate(540 350) scale(${(e === 0 ? 0 : (20 + 680 * e) / 700).toFixed(4)})`;

export function CandlePage({ page }: PageProps) {
  const [lit, setLit] = useState(false);
  const [done, setDone] = useState(false);
  const run = useTween();
  // Each frame scales one mask circle; the page doesn't re-render while the light spreads.
  const glow = useRef<SVGCircleElement>(null);
  const light = () => {
    if (lit) return;
    setLit(true);
    run(3200, (e) => glow.current?.setAttribute('transform', lightAt(e)), () => setDone(true));
  };
  const art = (
    <Drawing label={page.label}>
      <defs>
        <mask id="dr-lightmask">
          <rect width="800" height="480" fill="white" />
          <circle ref={glow} cx="0" cy="0" r="700" transform={lightAt(0)} fill="black" filter={SOFT} />
        </mask>
      </defs>
      <g filter={CRAYON}>
        <rect width="800" height="480" fill="#f1e2c6" />
        {ROOM_FLOOR}
        <rect x="70" y="70" width="170" height="150" fill={NIGHT} />
        <path d="M155 70 V220 M70 145 H240" stroke={CREAM} strokeWidth="8" />
        <path d="M60 60 Q90 150 70 240 L50 240 L50 60Z M250 60 Q220 150 240 240 L262 240 L262 60Z" fill="#c4584f" />
        <ellipse cx="400" cy="410" rx="190" ry="44" fill="#6a8fc2" />
        <g transform="translate(400 250)">
          <SitKid eyes="closed" />
        </g>
        <rect x="528" y="330" width="24" height="48" rx="3" fill={CREAM} />
        <ellipse cx="540" cy="380" rx="26" ry="7" fill="#c4584f" />
      </g>
      <rect width="800" height="480" fill="#080a1c" mask="url(#dr-lightmask)" />
      <path d="M540 330 C528 316 534 300 540 288 C546 300 552 316 540 330Z" fill="#ffb52e" opacity={lit ? 1 : 0} filter={CRAYON} />
      <path d="M540 330 v-6" stroke={INK} strokeWidth="2" />
    </Drawing>
  );
  return (
    <PageFrame page={page} art={art}>
      <div className="row">
        <button className="primary" type="button" disabled={lit} onClick={light}>
          {label(page, 'light')}
        </button>
      </div>
      <Status>{done ? label(page, 'done') : ''}</Status>
    </PageFrame>
  );
}
