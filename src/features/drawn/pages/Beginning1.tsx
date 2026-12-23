/**
 * Picture book, the beginning (pages 1–4): wonder (tap the stars), questions (send them up),
 * letting go (put the rocks down) and being picked up.
 */

import { useMemo, useState, type CSSProperties } from 'react';
import { template } from '../../../core/format';
import { CRAYON, Drawing, GOLD, Kid, MOON, NIGHT, PALE, SitKid, SOFT, Tap } from '../art';
import { seeded, starPath } from '../drawnStore';
import { reducedMotion } from '../motion';
import { label, PageFrame, Status, type PageProps } from '../PageFrame';

const STARS: [number, number][] = [[80, 60], [150, 130], [230, 50], [300, 110], [370, 40], [430, 150], [500, 80], [560, 170], [120, 220], [260, 200], [740, 190], [720, 40], [600, 30], [340, 230], [190, 280]];

export function WonderPage({ page }: PageProps) {
  const paths = useMemo(() => {
    const rnd = seeded(7);
    return STARS.map(([x, y]) => starPath(x, y, 7 + rnd() * 9, rnd));
  }, []);
  const [taps, setTaps] = useState<number[]>(() => STARS.map(() => 0));
  const n = taps.filter((t) => t > 0).length;
  const tap = (i: number) => setTaps((t) => t.map((v, k) => (k === i ? v + 1 : v)));
  const art = (
    <Drawing label={page.label} interactive>
      <g filter={CRAYON}>
        <rect x="0" y="0" width="800" height="480" fill={NIGHT} />
        <path d="M40 60 Q300 20 760 90 M30 120 Q400 70 780 150 M20 200 Q380 150 790 230" stroke="#2c3463" strokeWidth="26" fill="none" strokeLinecap="round" />
        <path d="M650 70 a46 46 0 1 0 40 74 a38 38 0 1 1 -40 -74z" fill={MOON} />
        {paths.map((d, i) => {
          const t = taps[i] ?? 0;
          return (
            <Tap key={d} label={template(label(page, 'star'), { i: i + 1 })} onTap={() => tap(i)} className={t ? `dr-star pop${t % 2}` : 'dr-star'}>
              <path d={d} fill={t ? PALE : GOLD} />
            </Tap>
          );
        })}
        <g className="dr-shoot">
          <path d="M640 60 l-40 18" stroke={GOLD} strokeWidth="4" strokeLinecap="round" />
          <circle cx="640" cy="60" r="5" fill={PALE} />
        </g>
        <path d="M-10 480 L-10 400 Q220 300 470 330 Q640 350 810 300 L810 480Z" fill="#4f8a4b" />
        <path d="M30 430 q10 -14 20 0 M120 445 q8 -12 16 0 M700 400 q9 -13 18 0 M260 420 q8 -10 16 0" stroke="#7bb565" strokeWidth="5" fill="none" strokeLinecap="round" />
        <g transform="translate(520 260)">
          <Kid arms="point" face="look" />
        </g>
      </g>
    </Drawing>
  );
  return (
    <PageFrame page={page} art={art}>
      <Status>{template(label(page, 'count'), { n })}</Status>
    </PageFrame>
  );
}

interface Mark {
  id: number;
  x: number;
  dx: number;
  rise: number;
  size: number;
}

export function QuestionsPage({ page }: PageProps) {
  const [marks, setMarks] = useState<Mark[]>([]);
  const [asked, setAsked] = useState(0);
  const rnd = useMemo(() => seeded(11), []);
  const examples = page.items ?? [];
  const ask = () => {
    const m: Mark = { id: asked, x: 360 + rnd() * 80, dx: (rnd() * 2 - 1) * 260, rise: 150 + rnd() * 60, size: 34 + rnd() * 22 };
    setMarks((list) => [...list, m].slice(-18));
    setAsked(asked + 1);
  };
  const line = asked === 0 ? '' : asked <= examples.length ? `\u201c${examples[asked - 1] ?? ''}\u201d` : asked === examples.length + 1 ? label(page, 'own') : template(label(page, 'count'), { n: marks.length });
  const still = reducedMotion();
  const art = (
    <Drawing label={page.label}>
      <g filter={CRAYON}>
        <rect width="800" height="480" fill="#2a3a66" />
        <path d="M0 250 Q400 200 800 250 L800 300 L0 300Z" fill="#c4584f" opacity=".55" />
        <path d="M0 300 Q400 240 800 300" stroke={GOLD} strokeWidth="10" fill="none" opacity=".6" />
        <path d="M-10 480 L-10 330 Q300 290 520 320 Q680 340 810 310 L810 480Z" fill="#3f7a45" />
        <path d="M60 420 q8 -14 16 0 M180 450 q8 -12 16 0 M640 410 q9 -13 18 0 M720 455 q8 -10 16 0" stroke="#7bb565" strokeWidth="5" fill="none" strokeLinecap="round" />
        <g fill={PALE}>
          <circle cx="130" cy="360" r="4" />
          <circle cx="210" cy="330" r="3" />
          <circle cx="610" cy="350" r="4" />
          <circle cx="690" cy="380" r="3" />
          <circle cx="560" cy="300" r="3" />
        </g>
        <g transform="translate(400 300) scale(.8)">
          <SitKid eyes="up" />
        </g>
      </g>
      <g>
        {marks.map((m) => (
          <text
            key={m.id}
            x={m.x.toFixed(0)}
            y="250"
            className={still ? 'dr-q is-still' : 'dr-q'}
            style={{ '--dx': `${m.dx.toFixed(0)}px`, '--dy': `${(-m.rise).toFixed(0)}px` } as CSSProperties}
            fontSize={m.size.toFixed(0)}
            textAnchor="middle"
          >
            {label(page, 'mark')}
          </text>
        ))}
      </g>
    </Drawing>
  );
  return (
    <PageFrame page={page} art={art}>
      <div className="row">
        <button className="primary" type="button" onClick={ask}>
          {label(page, 'ask')}
        </button>
      </div>
      <Status>{line}</Status>
    </PageFrame>
  );
}

/** Rock: label index, x, y, which way it falls (-1 left, 1 right). */
const ROCKS: [number, number, number][] = [[330, 235, -1], [470, 235, 1], [345, 175, -1], [455, 175, 1]];
const ROCK_FILL = ['#8b8478', '#7d766b', '#968f83', '#857e72'];

export function LetGoPage({ page }: PageProps) {
  const names = page.items ?? [];
  const [down, setDown] = useState<boolean[]>(() => ROCKS.map(() => false));
  const n = down.filter(Boolean).length;
  const free = n === ROCKS.length;
  const left = ROCKS.length - n;
  const line = free ? label(page, 'done') : template(label(page, n === 0 ? 'first' : 'left'), { n: left });
  const art = (
    <Drawing label={page.label} interactive>
      <g filter={CRAYON}>
        <rect width="800" height="480" fill="#f1e2c6" />
        <circle cx="660" cy="100" r="46" fill={GOLD} />
        <path d="M0 400 Q400 370 800 400 L800 480 L0 480Z" fill="#9bb86a" />
        <path d="M90 405 q8 -12 16 0 M700 415 q8 -12 16 0" stroke="#5f8a45" strokeWidth="5" fill="none" strokeLinecap="round" />
        <g className="dr-fade" style={{ opacity: free ? 0 : 1 }}>
          <g transform="translate(400 305) scale(1.6)">
            <rect x="-30" y="12" width="60" height="54" rx="12" fill="#7a5ab8" />
            <Kid arms="down" face="flat">
              <path d="M-12 20 L-14 52 M12 20 L14 52" stroke="#4e3a80" strokeWidth="5" />
            </Kid>
          </g>
        </g>
        <g className="dr-fade" style={{ opacity: free ? 1 : 0 }}>
          <g transform="translate(400 305) scale(1.6)">
            <Kid arms="up" />
          </g>
        </g>
      </g>
      <g filter={CRAYON}>
        {ROCKS.map(([x, y, dir], k) => {
          const name = names[k] ?? '';
          const off = down[k] === true;
          const tx = dir * (170 + k * 35);
          const ty = 430 - y + (k % 2) * 8;
          const style: CSSProperties = { transform: off ? `translate(${tx}px, ${ty}px) rotate(${dir * (10 + k * 6)}deg)` : 'none' };
          return (
            <Tap key={name || k} label={template(label(page, 'rock'), { name })} onTap={() => setDown((d) => d.map((v, i) => v || i === k))}>
              <g className="dr-fall" style={style}>
                <ellipse cx={x} cy={y} rx="66" ry="30" fill={ROCK_FILL[k]} />
                <text x={x} y={y + 6} textAnchor="middle" className="dr-hand" fontSize="17" fill="#fbf6ec">
                  {name}
                </text>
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

export function LiftedPage({ page }: PageProps) {
  const [up, setUp] = useState(false);
  const art = (
    <Drawing label={page.label}>
      <g filter={CRAYON}>
        <rect width="800" height="480" fill="#2a2f5a" />
        <circle cx="400" cy="-20" r="230" fill={GOLD} opacity=".35" />
        <circle cx="400" cy="-20" r="150" fill={MOON} opacity=".5" />
        <path d="M0 420 Q400 395 800 420 L800 480 L0 480Z" fill="#3f7a45" />
        <path d="M250 -20 Q240 90 335 160" stroke={GOLD} strokeWidth="48" fill="none" strokeLinecap="round" />
        <path d="M550 -20 Q560 90 465 160" stroke={GOLD} strokeWidth="48" fill="none" strokeLinecap="round" />
        <ellipse cx="345" cy="172" rx="30" ry="24" fill="#f7c95a" />
        <ellipse cx="455" cy="172" rx="30" ry="24" fill="#f7c95a" />
        <g className="dr-lift" style={{ transform: up ? 'translateY(-125px)' : 'none' }}>
          <g transform="translate(400 330) scale(1.3)">
            <Kid arms="up" />
          </g>
        </g>
      </g>
      <circle className="dr-fade" cx="400" cy="200" r="120" fill={MOON} filter={SOFT} style={{ opacity: up ? 0.6 : 0 }} />
    </Drawing>
  );
  return (
    <PageFrame page={page} art={art}>
      <div className="row">
        <button className="primary" type="button" aria-pressed={up} onClick={() => setUp(!up)}>
          {up ? label(page, 'down') : label(page, 'lift')}
        </button>
      </div>
    </PageFrame>
  );
}
