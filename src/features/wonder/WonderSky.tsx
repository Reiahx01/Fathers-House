/**
 * The welcome's art, drawn in SVG (no image file): a vast night sky with a band of the Milky Way,
 * twinkling stars and a shooting star, and the silhouette of a child on a hill, head tipped back,
 * pointing up. `strip` is the thin version used behind the bottom bar. Decorative only.
 */

import { useMemo, type CSSProperties } from 'react';
import { starField } from './wonderStore';

/** The child, standing at (0,0) = between the feet, about 112 units tall, facing right and looking up. */
function Child() {
  return (
    <g className="wd-child">
      {/* legs and shoes */}
      <path d="M-9 0 L-7 -34 L-1 -34 L-2 0 Z" />
      <path d="M2 0 L1 -34 L7 -34 L9 0 Z" />
      <ellipse cx="-6" cy="-1" rx="6.5" ry="3" />
      <ellipse cx="7" cy="-1" rx="6.5" ry="3" />
      {/* coat */}
      <path d="M-15 -34 C-14 -52 -12 -66 -8 -72 L9 -72 C13 -66 15 -52 16 -34 Z" />
      {/* the arm at the side, and the arm pointing up at the sky */}
      <path d="M-8 -68 L-15 -44" className="wd-limb" />
      <path d="M7 -68 Q19 -76 21 -88 Q22 -96 25 -104" className="wd-limb" />
      <circle cx="25.5" cy="-106" r="3.8" />
      <path d="M24 -108 L26 -114" className="wd-finger" />
      {/* neck and head, tipped back to look up */}
      <path d="M-3 -72 L4 -72 L5 -79 L-2 -80 Z" />
      <g transform="translate(1 -91) rotate(-40)">
        <ellipse cx="0" cy="0" rx="11" ry="12.5" />
        <path d="M9 -4 L16 -1 L9 3 Z" />
        <path d="M-10 -4 C-14 -10 -8 -16 -2 -13 Z" />
      </g>
    </g>
  );
}

export function WonderSky({ variant = 'full' }: { variant?: 'full' | 'strip' }) {
  const strip = variant === 'strip';
  const w = 800;
  const h = strip ? 64 : 320;
  const stars = useMemo(() => starField(strip ? 60 : 150, strip ? 11 : 7), [strip]);
  const ground = strip ? 'M0 64 L0 56 C120 50 220 58 380 56 C560 54 680 50 800 55 L800 64 Z' : 'M0 320 L0 292 C140 276 300 300 470 286 C560 278 610 270 660 276 C720 282 760 290 800 288 L800 320 Z';
  return (
    <svg className={`wd-sky${strip ? ' is-strip' : ''}`} viewBox={`0 0 ${w} ${h}`} preserveAspectRatio={strip ? 'xMinYMax slice' : 'xMidYMax slice'} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`wd-night-${variant}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#03050d" />
          <stop offset="0.55" stopColor="#0d1538" />
          <stop offset="1" stopColor="#2b2456" />
        </linearGradient>
        <radialGradient id={`wd-band-${variant}`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#c3a6ff" stopOpacity="0.32" />
          <stop offset="0.5" stopColor="#6aa8ff" stopOpacity="0.12" />
          <stop offset="1" stopColor="#6aa8ff" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`wd-glow-${variant}`} cx="0.5" cy="1" r="0.6">
          <stop offset="0" stopColor="#f2d38a" stopOpacity="0.22" />
          <stop offset="1" stopColor="#f2d38a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width={w} height={h} fill={`url(#wd-night-${variant})`} />
      <ellipse cx={w * 0.58} cy={h * 0.32} rx={w * 0.62} ry={h * (strip ? 0.5 : 0.17)} transform={`rotate(-18 ${w * 0.58} ${h * 0.32})`} fill={`url(#wd-band-${variant})`} />
      <rect y={h * 0.55} width={w} height={h * 0.45} fill={`url(#wd-glow-${variant})`} />
      <g className="wd-stars">
        {stars.map((s, k) => (
          <circle
            key={k}
            cx={(s.x * w).toFixed(1)}
            cy={(s.y * h * 0.86).toFixed(1)}
            r={s.r}
            className={s.twinkle ? 'tw' : undefined}
            style={s.twinkle ? ({ animationDelay: `${s.delay}ms` } as CSSProperties) : undefined}
          />
        ))}
      </g>
      {strip ? null : (
        <>
          <circle className="wd-bright" cx="642" cy="62" r="3.2" />
          <line className="wd-shoot" x1="0" y1="0" x2="70" y2="0" />
        </>
      )}
      <path className="wd-ground" d={ground} />
      <g transform={strip ? 'translate(46 57) scale(0.42)' : 'translate(560 280)'}>
        <Child />
      </g>
    </svg>
  );
}
