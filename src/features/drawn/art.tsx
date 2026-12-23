/**
 * Shared pieces of the picture book's crayon drawings: the filter defs (drawn once per book),
 * the drawing frame, a tappable SVG part, the child (standing or sitting), and a flame.
 */

import type { KeyboardEvent, ReactNode } from 'react';
import { flamePath } from './drawnStore';

export const INK = '#2b2a33';
export const SKIN = '#c98d62';
export const SHIRT = '#e8823a';
export const NIGHT = '#1f2547';
export const GOLD = '#f4b63c';
export const CREAM = '#fbf6ec';
export const PALE = '#fff3c4';
export const MOON = '#f7e3a1';

/** The crayon filters. Rendered once at the top of the book; every drawing refers to them by id. */
export function CrayonDefs() {
  return (
    <svg className="dr-defs" width="0" height="0" aria-hidden="true" focusable="false">
      <defs>
        <filter id="dr-crayon" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves={2} seed={4} result="wob" />
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={1} seed={9} result="grain" />
          <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -1.5 0 0 0 1.45" result="mask" />
          <feComposite in="SourceGraphic" in2="mask" operator="in" result="waxy" />
          <feDisplacementMap in="waxy" in2="wob" scale={5} xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <filter id="dr-fine" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.4" numOctaves={2} seed={3} result="w" />
          <feDisplacementMap in="SourceGraphic" in2="w" scale={1.1} xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <filter id="dr-soft" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation={10} />
        </filter>
        {/* For tiny glows (the inner-court lamps): a big blur on a small shape gets clipped into a square. */}
        <filter id="dr-soft-sm" x="-150%" y="-150%" width="400%" height="400%">
          <feGaussianBlur stdDeviation={2} />
        </filter>
      </defs>
    </svg>
  );
}

export const CRAYON = 'url(#dr-crayon)';
export const SOFT = 'url(#dr-soft)';
export const SOFT_SM = 'url(#dr-soft-sm)';
export const FINE = 'url(#dr-fine)';

/** One drawing, 800 × 480. Drawings with tappable parts are a labelled group; the rest are images. */
export function Drawing({ label, interactive = false, viewBox = '0 0 800 480', children }: { label: string; interactive?: boolean; viewBox?: string; children: ReactNode }) {
  return (
    <svg className="dr-art" viewBox={viewBox} role={interactive ? 'group' : 'img'} aria-label={label}>
      {children}
    </svg>
  );
}

/** A tappable part of a drawing: focusable, works with Enter and Space. */
export function Tap({ label, onTap, className, children }: { label: string; onTap: () => void; className?: string; children: ReactNode }) {
  const onKey = (e: KeyboardEvent<SVGGElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onTap();
    }
  };
  return (
    <g role="button" tabIndex={0} aria-label={label} className={`dr-tap${className ? ` ${className}` : ''}`} onClick={onTap} onKeyDown={onKey}>
      {children}
    </g>
  );
}

export type Arms = 'down' | 'up' | 'out' | 'point';
export type Face = 'smile' | 'sad' | 'flat' | 'closed' | 'look';

const ARMS: Record<Arms, { d: string; hands: [number, number, number][] }> = {
  down: { d: 'M-16 30 L-24 62 M16 30 L24 62', hands: [[-25, 65, 5.5], [25, 65, 5.5]] },
  up: { d: 'M-14 28 L-34 -16 M14 28 L34 -16', hands: [[-35, -20, 6], [35, -20, 6]] },
  out: { d: 'M-16 30 L-44 44 M16 30 L44 44', hands: [[-47, 46, 5.5], [47, 46, 5.5]] },
  point: { d: 'M14 28 L46 -22 M-14 30 L-30 58', hands: [[48, -26, 6]] },
};

function FaceMarks({ face }: { face: Face }) {
  const line = { stroke: INK, fill: 'none', strokeLinecap: 'round' as const };
  switch (face) {
    case 'sad':
      return (
        <>
          <circle cx="-6" cy="0" r="2.2" fill={INK} />
          <circle cx="7" cy="0" r="2.2" fill={INK} />
          <path d="M-5 11 q5 -4 10 0" strokeWidth="2.5" {...line} />
        </>
      );
    case 'flat':
      return (
        <>
          <path d="M-6 3 q3 2 5 0 M3 3 q3 2 5 0" strokeWidth="2" {...line} />
          <path d="M-4 11 h8" strokeWidth="2.5" {...line} />
        </>
      );
    case 'closed':
      return (
        <>
          <path d="M-9 1 q3 3 6 0 M4 1 q3 3 6 0" strokeWidth="2.2" {...line} />
          <path d="M-5 9 q5 4 10 0" strokeWidth="2.2" {...line} />
        </>
      );
    case 'look':
      return (
        <>
          <path d="M4 1 q3 -3 6 0" strokeWidth="2.5" {...line} />
          <path d="M4 9 q5 5 10 0" strokeWidth="2.5" {...line} />
        </>
      );
    default:
      return (
        <>
          <circle cx="-6" cy="0" r="2.2" fill={INK} />
          <circle cx="7" cy="0" r="2.2" fill={INK} />
          <path d="M-6 8 q6 6 12 0" strokeWidth="2.5" {...line} />
        </>
      );
  }
}

/** The standing child: head centred at (0,0), feet at about y = 98. */
export function Kid({ arms = 'down', face = 'smile', shirt = SHIRT, skin = SKIN, crown = false, outline, children }: { arms?: Arms; face?: Face; shirt?: string; skin?: string; crown?: boolean; outline?: string; children?: ReactNode }) {
  const a = ARMS[arms];
  return (
    <g>
      <path d="M-14 60 L-20 98 M10 60 L16 98" stroke={INK} strokeWidth="7" strokeLinecap="round" />
      <path d="M-18 22 Q0 14 18 22 L24 64 Q0 70 -24 64Z" fill={shirt} stroke={outline} strokeWidth={outline ? 2 : undefined} />
      {children}
      {outline ? <path d={a.d} stroke={outline} strokeWidth="12" strokeLinecap="round" fill="none" /> : null}
      <path d={a.d} stroke={shirt} strokeWidth="9" strokeLinecap="round" fill="none" />
      {a.hands.map(([x, y, r]) => (
        <circle key={`${x},${y}`} cx={x} cy={y} r={r} fill={skin} />
      ))}
      <circle cx="0" cy="0" r="19" fill={skin} />
      <path d="M-19 -4 Q-14 -24 2 -21 Q18 -20 19 -4 Q10 -14 -2 -12 Q-12 -12 -19 -4Z" fill={INK} />
      <FaceMarks face={face} />
      {crown ? <path d="M-12 -18 L-12 -30 L-6 -23 L0 -32 L6 -23 L12 -30 L12 -18Z" fill={GOLD} /> : null}
    </g>
  );
}

export type Eyes = 'closed' | 'up' | 'mask';

/** The sitting child (cross-legged): head centred at (0,0), cushion at about y = 150. */
export function SitKid({ eyes = 'closed', shirt = SHIRT }: { eyes?: Eyes; shirt?: string }) {
  const line = { stroke: INK, fill: 'none', strokeWidth: 3, strokeLinecap: 'round' as const };
  return (
    <g>
      <path d="M-80 150 Q-40 118 0 140 Q40 118 80 150 Q40 168 0 158 Q-40 168 -80 150Z" fill="#3c5a8a" />
      <path d="M-34 40 Q0 28 34 40 L44 140 Q0 152 -44 140Z" fill={shirt} />
      <path d="M-34 52 Q-56 100 -30 128 M34 52 Q56 100 30 128" stroke={shirt} strokeWidth="13" fill="none" strokeLinecap="round" />
      <circle cx="-26" cy="130" r="8" fill={SKIN} />
      <circle cx="26" cy="130" r="8" fill={SKIN} />
      <circle cx="0" cy="0" r="34" fill={SKIN} />
      <path d="M-34 -6 Q-26 -40 2 -38 Q30 -36 34 -6 Q18 -24 -2 -22 Q-20 -22 -34 -6Z" fill={INK} />
      {eyes === 'mask' ? (
        <>
          <path d="M-40 -4 Q0 -14 40 -4 L38 14 Q20 22 0 12 Q-20 22 -38 14Z" fill="#7a5ab8" />
          <path d="M-20 0 a5 5 0 1 0 5 8 a4 4 0 1 1 -5 -8z M22 0 a5 5 0 1 0 5 8 a4 4 0 1 1 -5 -8z" fill={MOON} />
          <path d="M-8 22 q8 5 16 0" {...line} />
        </>
      ) : eyes === 'up' ? (
        <>
          <circle cx="-11" cy="-2" r="3.5" fill={INK} />
          <circle cx="12" cy="-2" r="3.5" fill={INK} />
          <path d="M-9 18 q9 8 18 0" {...line} />
        </>
      ) : (
        <>
          <path d="M-18 4 q6 5 12 0 M6 4 q6 5 12 0" {...line} />
          <path d="M-8 20 q8 6 16 0" {...line} />
        </>
      )}
    </g>
  );
}

/** A flame whose base sits at (x, y). */
export function Flame({ x, y, colour, sc = 1, className }: { x: number; y: number; colour: string; sc?: number; className?: string }) {
  return <path className={className} d={flamePath(x, y, sc)} fill={colour} />;
}
