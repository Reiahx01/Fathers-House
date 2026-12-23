/**
 * Picture book, "the way in": the child sits with eyes closed; a small temple is drawn inside
 * the child's chest. Each "Step in" zooms further inside: through the gate (outer court, body),
 * into the inner court (soul), where the seven lamps are already lit. Reduced motion: no zoom.
 */

import { useState, type CSSProperties } from 'react';
import { CRAYON, Drawing, FINE, GOLD, INK, NIGHT, SKIN, SHIRT, SOFT, SOFT_SM } from '../art';
import { SPIRIT_COLOURS } from '../drawnStore';
import { label, PageFrame, type PageProps } from '../PageFrame';
import { template } from '../../../core/format';

/** The view for each step: [x, y, width] of the 800 × 480 picture to fill the frame with (height = width × 0.6).
 *  Each view keeps that step's walker fully in frame; at the last step it stands beside the lampstand. */
const VIEWS: [number, number, number][] = [[0, 0, 800], [255, 236, 290], [340, 280, 120], [360, 284, 80]];
/** Where the tiny walker stands at each step (null = not shown yet). */
const WALK: ([number, number] | null)[] = [null, [400, 400], [400, 346], [414, 327]];

export function WayInPage({ page }: PageProps) {
  const steps = page.steps ?? [];
  const [cur, setCur] = useState(0);
  const step = steps[cur];
  const [vx, vy, vw] = VIEWS[cur] ?? [0, 0, 800];
  const s = 800 / vw;
  const zoom: CSSProperties = { transform: `scale(${s.toFixed(3)}) translate(${-vx}px, ${-vy}px)`, transformOrigin: '0 0' };
  const walk = WALK[cur] ?? null;
  const lamps = cur >= 3 ? 1 : 0.35;
  const label3 = { fontFamily: 'var(--hand)' };
  const art = (
    <Drawing label={page.label}>
      <g className="dr-zoom" style={zoom}>
        <g filter={CRAYON}>
          <rect x="-400" y="-300" width="1600" height="1100" fill={NIGHT} />
          <path d="M40 70 Q300 30 760 100 M20 160 Q380 110 790 190" stroke="#2c3463" strokeWidth="26" fill="none" strokeLinecap="round" />
          <path
            d="M90 60 l4 9 10 1 -8 6 3 10 -9 -6 -9 6 3 -10 -8 -6 10 -1z M690 80 l3 7 8 1 -6 5 2 8 -7 -5 -7 5 2 -8 -6 -5 8 -1z M150 300 l3 7 8 1 -6 5 2 8 -7 -5 -7 5 2 -8 -6 -5 8 -1z M660 330 l3 7 8 1 -6 5 2 8 -7 -5 -7 5 2 -8 -6 -5 8 -1z"
            fill={GOLD}
          />
          <path d="M250 470 Q320 405 400 440 Q480 405 550 470 Q470 492 400 478 Q330 492 250 470Z" fill="#3c5a8a" />
          <path d="M318 196 Q400 170 482 196 L500 440 Q400 462 300 440Z" fill={SHIRT} />
          <path d="M322 214 Q268 330 318 420 M478 214 Q532 330 482 420" stroke={SHIRT} strokeWidth="26" fill="none" strokeLinecap="round" />
          <circle cx="322" cy="424" r="15" fill={SKIN} />
          <circle cx="478" cy="424" r="15" fill={SKIN} />
          <circle cx="400" cy="118" r="60" fill={SKIN} />
          <path d="M340 108 Q352 50 402 54 Q452 56 460 108 Q432 78 400 82 Q366 82 340 108Z" fill={INK} />
          <path d="M372 122 q8 6 16 0 M412 122 q8 6 16 0" stroke={INK} strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d="M388 146 q12 8 24 0" stroke={INK} strokeWidth="4" fill="none" strokeLinecap="round" />
        </g>
        <g className="dr-fade" style={{ opacity: cur === 0 ? 0.45 : 1 }} filter={FINE}>
          <circle cx="400" cy="300" r="95" fill={GOLD} opacity="0.18" filter={SOFT} />
          <rect x="335" y="232" width="130" height="160" rx="3" fill="#ecd7aa" stroke="#8a6a3a" strokeWidth="2.5" />
          <rect x="388" y="384" width="24" height="10" fill="#8a6a3a" />
          <text x="341" y="386" style={label3} fontSize="9" fill="#8a6a3a">
            {label(page, 'outer')}
          </text>
          <rect x="356" y="262" width="88" height="86" rx="2" fill="#262d58" stroke="#8a6a3a" strokeWidth="2" />
          <rect x="393" y="343" width="14" height="7" fill="#ecd7aa" />
          <text x="360" y="344" style={label3} fontSize="6.5" fill="#f7e3a1">
            {label(page, 'inner')}
          </text>
          <rect x="383" y="240" width="34" height="18" rx="2" fill={GOLD} stroke="#8a6a3a" strokeWidth="1.5" />
          <text x="386" y="252" style={label3} fontSize="5.5" fill={INK}>
            {label(page, 'innermost')}
          </text>
          <g stroke={GOLD} strokeWidth="1.4" fill="none" strokeLinecap="round">
            <path d="M400 300 V326" />
            <path d="M394 300 A6 6 0 0 0 406 300" />
            <path d="M388 300 A12 12 0 0 0 412 300" />
            <path d="M382 300 A18 18 0 0 0 418 300" />
          </g>
          <path d="M394 328 Q400 323 406 328Z" fill={GOLD} />
          {SPIRIT_COLOURS.map((c, k) => {
            const x = 382 + 6 * k;
            return (
              <g key={c}>
                <circle className="dr-fade" cx={x} cy="297" r="4.5" fill={c} filter={SOFT_SM} style={{ opacity: cur >= 3 ? 0.9 : 0, transitionDelay: `${k * 180}ms` }} />
                <path d={`M${x} 300 C${x - 2} 298 ${x - 1.2} 295 ${x} 292.5 C${x + 1.2} 295 ${x + 2} 298 ${x} 300Z`} fill={c} opacity={lamps} />
              </g>
            );
          })}
          {walk ? (
            <>
              <path d="M400 400 L400 346 L414 327" fill="none" stroke="#fbf6ec" strokeWidth="1" strokeDasharray="2 3" opacity="0.7" />
              <g className="dr-walk" style={{ transform: `translate(${walk[0]}px, ${walk[1]}px)` }}>
                <circle cx="0" cy="-5.5" r="2.4" fill={SKIN} />
                <path d="M-2.4 -3 Q0 -3.6 2.4 -3 L3 2.5 Q0 3 -3 2.5Z" fill={SHIRT} />
              </g>
            </>
          ) : null}
        </g>
      </g>
    </Drawing>
  );
  if (!step) return <PageFrame page={page} art={art} />;
  const shown = { ...page, heading: step.heading, quotes: step.quote ? [step.quote] : [], note: step.note, try: step.try };
  const summary = step.summary ? (
    <>
      <p className="dr-summary">{step.summary}</p>
      {step.summary_src ? <p className="cite">{step.summary_src}</p> : null}
    </>
  ) : undefined;
  const last = cur >= steps.length - 1;
  return (
    <PageFrame page={shown} art={art} quotes={summary}>
      <div className="row">
        {!last ? (
          <button className="primary" type="button" onClick={() => setCur(cur + 1)}>
            {label(page, 'step')}
          </button>
        ) : null}
        {cur > 0 ? (
          <button className="ghost" type="button" onClick={() => setCur(0)}>
            {label(page, 'again')}
          </button>
        ) : null}
      </div>
      <p className="small dr-line" aria-live="polite">
        {template(label(page, 'step_of'), { i: cur + 1, n: steps.length })}
      </p>
    </PageFrame>
  );
}
