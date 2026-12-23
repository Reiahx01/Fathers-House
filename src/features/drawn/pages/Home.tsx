/**
 * Picture book, home: a path up the hill to the Father's house, edged with stones in the four
 * sons' colours, the seven lights above the door. "Walk home" walks the child (now in a robe
 * and small crown) up the path, and the door opens in golden light.
 */

import { useRef, useState } from 'react';
import { CRAYON, Drawing, GOLD, Kid, SOFT } from '../art';
import { mix, quadPoint, SPIRIT_COLOURS, type Point } from '../drawnStore';
import { useTween } from '../motion';
import { label, PageFrame, Status, type PageProps } from '../PageFrame';

const A: Point = [120, 450];
const B: Point = [260, 370];
const C: Point = [420, 312];
const D: Point = [540, 266];
const E: Point = [618, 226];
/** A point on the path home at t in 0 … 1 (two curves, half the time each). */
const onPath = (t: number): [number, number] => (t < 0.5 ? quadPoint(A, B, C, t * 2) : quadPoint(C, D, E, (t - 0.5) * 2));
const SON_STONES = ['#4cb35a', '#3d7fd6', '#e0393e', '#f4f6fb'];

/** Where the child stands at t (0 … 1) along the path, as an SVG transform. */
const placeAt = (t: number): string => {
  const [x, y] = onPath(t);
  return `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${mix(1.3, 0.4, t).toFixed(3)})`;
};
const START = placeAt(0);

export function HomePage({ page }: PageProps) {
  const [walking, setWalking] = useState(false);
  const [home, setHome] = useState(false);
  const run = useTween();
  // The walk moves one group each frame by writing its transform; the page itself doesn't re-render.
  const kid = useRef<SVGGElement>(null);
  const walk = () => {
    setWalking(true);
    run(5000, (e) => kid.current?.setAttribute('transform', placeAt(e)), () => setHome(true));
  };
  const stones = Array.from({ length: 12 }, (_, i) => ({ p: onPath((i + 0.5) / 12), c: SON_STONES[Math.floor(i / 3)] ?? GOLD }));
  const art = (
    <Drawing label={page.label}>
      <g filter={CRAYON}>
        <rect width="800" height="480" fill="#2a2f5a" />
        <path d="M0 160 Q400 110 800 160 L800 220 L0 220Z" fill="#c4584f" opacity=".45" />
        <path d="M0 230 Q400 180 800 230" stroke={GOLD} strokeWidth="12" fill="none" opacity=".55" />
        <path d="M-10 480 L-10 300 Q300 200 520 210 Q680 220 810 260 L810 480Z" fill="#3f7a45" />
        <rect x="520" y="110" width="200" height="120" fill="#ecd7aa" />
        <path d="M505 116 L620 50 L735 116Z" fill="#7a3b36" />
        <rect x="545" y="135" width="30" height="28" fill={GOLD} />
        <rect x="665" y="135" width="30" height="28" fill={GOLD} />
        <rect x="545" y="180" width="30" height="28" fill={GOLD} />
        <rect x="665" y="180" width="30" height="28" fill={GOLD} />
        <rect x="600" y="170" width="40" height="60" fill="#6b4a2f" />
        <path d="M120 470 Q260 380 420 320 Q540 270 620 232" stroke="#d9c49a" strokeWidth="34" fill="none" strokeLinecap="round" />
      </g>
      <g filter={CRAYON}>
        {stones.map(({ p, c }, i) => (
          <g key={i}>
            <circle cx={(p[0] - 26).toFixed(0)} cy={(p[1] + 8).toFixed(0)} r="6" fill={c} />
            <circle cx={(p[0] + 20).toFixed(0)} cy={(p[1] + 14).toFixed(0)} r="6" fill={c} />
          </g>
        ))}
      </g>
      {SPIRIT_COLOURS.map((c, k) => (
        <circle key={c} cx={584 + k * 12} cy="160" r="5" fill={c} />
      ))}
      <path className="dr-slow" d="M600 230 L640 230 L760 480 L480 480Z" fill="#f7e3a1" filter={SOFT} style={{ opacity: home ? 0.7 : 0 }} />
      <rect x="600" y="170" width="40" height="60" fill="#fff3c4" opacity={home ? 1 : 0} />
      <g ref={kid} transform={START}>
        <g filter={CRAYON}>
          <g transform="translate(0 -98)">
            <Kid shirt="#9b5bd1" crown />
          </g>
        </g>
      </g>
    </Drawing>
  );
  return (
    <PageFrame page={page} art={art}>
      <div className="row">
        <button className="primary" type="button" disabled={walking} onClick={walk}>
          {label(page, 'walk')}
        </button>
      </div>
      <Status>{home ? label(page, 'done') : ''}</Status>
    </PageFrame>
  );
}
