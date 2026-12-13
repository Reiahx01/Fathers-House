/**
 * The heaven-access artwork: a night sky rising through seven luminous heavens to the throne, a gate
 * at the foot, the ram's stair on one side and the eagle's flight on the other. Purely decorative
 * (aria-hidden); the page says in words whatever the art shows.
 */

const W = 400;
const H = 560;

/** Deterministic star field (no randomness, so the server and browser draw the same sky). */
const STARS = Array.from({ length: 70 }, (_, i) => {
  const a = (i * 9301 + 49297) % 233280;
  const b = (i * 4877 + 12345) % 233280;
  return { x: (a / 233280) * W, y: (b / 233280) * (H - 60), r: i % 7 === 0 ? 1.6 : i % 3 === 0 ? 1.1 : 0.7, d: (i % 5) * 0.8 };
});

/** y of the band for heaven n (1 = lowest, 7 = highest). */
export const bandY = (n: number): number => 452 - (n - 1) * 56;

/** The ram's stair: a riser up to each heaven, then a tread along it. */
const stairPoints = (): string => {
  const pts: string[] = ['48,528'];
  let x = 48;
  for (let n = 1; n <= 7; n++) {
    const y = bandY(n) + 14;
    pts.push(`${x},${y}`);
    x += 16;
    pts.push(`${x},${y}`);
  }
  return pts.join(' ');
};

export interface ArtProps {
  way: string;
  /** Ram way: the heaven you're in now (0 = not started). */
  level: number;
  /** Gates way: how far along the path you are (0 = gate, then walkway, buildings, middle). */
  stage: number;
}

export function HeavenArt({ way, level, stage }: ArtProps) {
  const gates = way === 'gates';
  return (
    <svg className={`hv-art way-${way || 'none'}`} viewBox={`0 0 ${W} ${H}`} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="hv-sky" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#05070f" />
          <stop offset="0.55" stopColor="#141c3d" />
          <stop offset="0.9" stopColor="#3a2f5c" />
          <stop offset="1" stopColor="#6b5a3a" />
        </linearGradient>
        <radialGradient id="hv-throne" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#fff6d6" stopOpacity="0.95" />
          <stop offset="0.4" stopColor="#f5c76b" stopOpacity="0.45" />
          <stop offset="1" stopColor="#f5c76b" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width={W} height={H} rx="22" fill="url(#hv-sky)" />
      <g className="hv-stars">
        {STARS.map((s, i) => (
          <circle key={i} cx={s.x} cy={s.y} r={s.r} className={`hv-star d${Math.round(s.d)}`} />
        ))}
      </g>
      <circle className="hv-throne" cx={W / 2} cy={44} r={70} fill="url(#hv-throne)" />
      {[1, 2, 3, 4, 5, 6, 7].map((n) => {
        const y = bandY(n);
        const reached = way === 'ram' && level >= n;
        return (
          <g key={n} className={`hv-band${reached ? ' reached' : ''}${way === 'ram' && level === n ? ' on' : ''}`}>
            <path d={`M 24 ${y + 18} Q ${W / 2} ${y - 22} ${W - 24} ${y + 18}`} />
            <text x={W - 30} y={y + 12} textAnchor="end">
              {n}
            </text>
          </g>
        );
      })}
      <polyline className={`hv-stair${way === 'ram' ? ' on' : ''}`} points={stairPoints()} />
      <path className={`hv-flight${way === 'eagle' ? ' on' : ''}`} d="M 300 505 C 380 400, 250 300, 330 200 S 260 80, 205 52" />
      <g className={`hv-eagle${way === 'eagle' ? ' on' : ''}`} transform="translate(318 214)">
        <path d="M -14 0 Q -6 -8 0 0 Q 6 -8 14 0" />
      </g>
      <g className={`hv-stepin${way === 'step' ? ' on' : ''}`}>
        <ellipse cx={W / 2} cy={540} rx={46} ry={8} />
      </g>
      <g className={`hv-gate${gates ? ' on' : ''}${gates && stage >= 1 ? ' open' : ''}`}>
        <rect x={160} y={470} width={14} height={62} rx="3" />
        <rect x={226} y={470} width={14} height={62} rx="3" />
        <path d="M 160 472 Q 200 432 240 472" />
        <path className="hv-gate-l" d="M 175 532 L 175 474 Q 187 462 199 458 L 199 532 Z" />
        <path className="hv-gate-r" d="M 225 532 L 225 474 Q 213 462 201 458 L 201 532 Z" />
      </g>
      {gates ? (
        <g className="hv-beyond">
          <path className={`hv-walk${stage >= 2 ? ' on' : ''}`} d="M 200 458 C 190 420, 215 395, 200 360" />
          {[-48, 0, 48].map((dx, i) => (
            <g key={dx} className={`hv-house${stage >= 3 ? ' on' : ''}${i === 1 && stage >= 4 ? ' mid' : ''}`} transform={`translate(${200 + dx} 338)`}>
              <rect x={-14} y={-18} width={28} height={22} rx="2" />
              <path d="M -17 -18 L 0 -32 L 17 -18 Z" />
            </g>
          ))}
        </g>
      ) : null}
    </svg>
  );
}
