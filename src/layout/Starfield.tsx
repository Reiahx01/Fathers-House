/** Decorative night sky. Purely visual: hidden from assistive tech. */

import { memo, useState } from 'react';
import { makeStars } from './stars';

export const Starfield = memo(function Starfield() {
  const [{ w, h, stars }] = useState(() => {
    const w = Math.max(320, window.innerWidth || 0);
    const h = Math.max(480, window.innerHeight || 0) + 80;
    return { w, h, stars: makeStars(w, h) };
  });
  return (
    <svg className="sky" viewBox={`0 0 ${w} ${h}`} aria-hidden="true" focusable="false">
      <g className="drift">
        {stars.map((s, i) => (
          <circle
            key={i}
            cx={s.cx.toFixed(1)}
            cy={s.cy.toFixed(1)}
            r={s.r.toFixed(2)}
            fill={s.fill}
            className={s.twinkle ? 'twinkle' : undefined}
            style={{ opacity: s.opacity, animationDelay: `-${s.delay.toFixed(1)}s` }}
          />
        ))}
      </g>
    </svg>
  );
});
