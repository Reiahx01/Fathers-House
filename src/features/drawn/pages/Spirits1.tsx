/**
 * Picture book, the school of the Seven Spirits (part 1): the adoption (the old parchment wiped
 * clean, seven flames gather), the Spirit of the Lord (the chains break) and Wisdom &
 * Understanding (the fog clears, then what you see gets its name).
 */

import { useMemo, useState, type CSSProperties } from 'react';
import { CRAYON, Drawing, Flame, Kid, SOFT } from '../art';
import { seeded, SPIRIT_COLOURS } from '../drawnStore';
import { useLater } from '../motion';
import { label, PageFrame, Status, type PageProps } from '../PageFrame';

const delay = (ms: number): CSSProperties => ({ transitionDelay: `${ms}ms` });

export function AdoptionPage({ page }: PageProps) {
  const [signed, setSigned] = useState(false);
  const [done, setDone] = useState(false);
  const later = useLater();
  const sign = () => {
    setSigned(true);
    later(4100, () => setDone(true));
  };
  const art = (
    <Drawing label={page.label}>
      <g filter={CRAYON}>
        <rect width="800" height="480" fill="#2a2f5a" />
        <path d="M0 400 Q400 380 800 400 L800 480 L0 480Z" fill="#4a3f6b" />
        <path d="M90 160 Q100 140 130 150 L330 150 Q350 150 345 175 L335 380 Q330 400 305 398 L110 398 Q85 396 90 370Z" fill="#ecd7aa" />
        <path d="M95 158 q-20 -4 -18 16 q2 14 18 10" fill="#d8bf8a" />
      </g>
      <g className="dr-ink" stroke="#5b4630" strokeWidth="3.5" fill="none" strokeLinecap="round" filter={CRAYON} style={{ opacity: signed ? 0 : 1 }}>
        <path d="M130 190 q20 -8 40 0 t40 0 t40 0 t40 0" />
        <path d="M130 220 q20 -8 40 0 t40 0 t40 0" />
        <path d="M130 250 q20 -8 40 0 t40 0 t40 0 t40 0" />
        <path d="M130 280 q20 -8 40 0 t40 0" />
        <path d="M130 310 q20 -8 40 0 t40 0 t40 0 t40 0" />
        <path d="M130 340 q20 -8 40 0 t40 0 t40 0" />
      </g>
      <text className="dr-hand dr-fade" x="215" y="280" textAnchor="middle" fontSize="30" fill="#5b4630" style={{ opacity: signed ? 1 : 0, ...delay(1500) }}>
        {label(page, 'name')}
      </text>
      <g filter={CRAYON}>
        <g transform="translate(560 290) scale(1.5)">
          <Kid />
        </g>
      </g>
      {SPIRIT_COLOURS.map((c, k) => {
        const a = 3.6 + k * 0.37;
        return (
          <g key={c} className="dr-fade" style={{ opacity: signed ? 1 : 0, ...delay(1900 + k * 300) }} filter={CRAYON}>
            <Flame x={560 + 150 * Math.cos(a)} y={250 + 130 * Math.sin(a) + 40} colour={c} sc={0.7} />
          </g>
        );
      })}
    </Drawing>
  );
  return (
    <PageFrame page={page} art={art}>
      <div className="row">
        <button className="primary" type="button" disabled={signed} onClick={sign}>
          {label(page, 'sign')}
        </button>
      </div>
      <Status>{done ? label(page, 'done') : ''}</Status>
    </PageFrame>
  );
}

export function LordPage({ page }: PageProps) {
  const [rest, setRest] = useState(false);
  const red = SPIRIT_COLOURS[0] ?? '#e0393e';
  const links = useMemo(() => {
    const rnd = seeded(5);
    const out: { cx: number; cy: number; rx: number; ry: number; dx: number; dy: number }[] = [];
    for (let i = 0; i < 14; i++) out.push({ cx: 345 + i * 8.2, cy: 330 + Math.sin(i * 0.9) * 6, rx: 9, ry: 6, dx: 0, dy: 0 });
    for (let j = 0; j < 8; j++) out.push({ cx: 360 + j * 10, cy: 296 + j * 4, rx: 8, ry: 5, dx: 0, dy: 0 });
    return out.map((l) => {
      const a = rnd() * Math.PI * 2;
      return { ...l, dx: Math.cos(a) * (200 + rnd() * 200), dy: Math.sin(a) * (150 + rnd() * 150) };
    });
  }, []);
  const art = (
    <Drawing label={page.label}>
      <g filter={CRAYON}>
        <rect width="800" height="480" fill="#2b2140" />
        <path d="M0 410 Q400 385 800 410 L800 480 L0 480Z" fill="#5a3a3a" />
      </g>
      <circle className="dr-slow" cx="400" cy="230" r="170" fill={red} filter={SOFT} style={{ opacity: rest ? 0.45 : 0 }} />
      <g filter={CRAYON}>
        <g className="dr-fade" style={{ opacity: rest ? 1 : 0.35 }}>
          <Flame x={400} y={120} colour={red} sc={1.1} />
        </g>
        <g className="dr-fade" style={{ opacity: rest ? 0 : 1, ...delay(1900) }}>
          <g transform="translate(400 260) scale(1.6)">
            <Kid face="flat" />
          </g>
        </g>
        <g className="dr-fade" style={{ opacity: rest ? 1 : 0, ...delay(1900) }}>
          <g transform="translate(400 260) scale(1.6)">
            <Kid arms="up" />
          </g>
        </g>
      </g>
      <g filter={CRAYON}>
        {links.map((l, k) => (
          <ellipse
            key={k}
            className="dr-burst"
            cx={l.cx.toFixed(1)}
            cy={l.cy.toFixed(1)}
            rx={l.rx}
            ry={l.ry}
            fill="none"
            stroke="#9a9a9a"
            strokeWidth="5"
            style={{ transform: rest ? `translate(${l.dx.toFixed(0)}px, ${l.dy.toFixed(0)}px)` : 'none', opacity: rest ? 0 : 1, ...delay(700) }}
          />
        ))}
      </g>
    </Drawing>
  );
  return (
    <PageFrame page={page} art={art}>
      <div className="row">
        <button className="primary" type="button" disabled={rest} onClick={() => setRest(true)}>
          {label(page, 'rest')}
        </button>
      </div>
    </PageFrame>
  );
}

const LABELS: [number, number, number][] = [[440, 244, 110], [270, 236, 120], [300, 404, 100], [600, 400, 120]];

export function WisdomPage({ page }: PageProps) {
  const [clear, setClear] = useState(false);
  const [ready, setReady] = useState(false);
  const [named, setNamed] = useState(false);
  const later = useLater();
  const [orange, yellow] = [SPIRIT_COLOURS[1] ?? '#f28a2e', SPIRIT_COLOURS[2] ?? '#f5cf3a'];
  const names = page.items ?? [];
  const art = (
    <Drawing label={page.label}>
      <g filter={CRAYON}>
        <rect width="800" height="480" fill="#f1e2c6" />
        <circle className="dr-sun" cx="640" cy="200" r="50" fill={orange} style={{ opacity: clear ? 1 : 0.3, transform: clear ? 'translateY(-110px)' : 'none' }} />
        <path d="M0 260 Q200 210 400 250 Q600 290 800 240 L800 480 L0 480Z" fill="#9bb86a" />
        <path d="M150 480 Q260 380 420 360 Q560 340 800 330" stroke="#6a8fc2" strokeWidth="22" fill="none" strokeLinecap="round" />
        <rect x="470" y="300" width="40" height="32" fill="#c4584f" />
        <path d="M464 302 L490 280 L516 302Z" fill="#7a3b36" />
        <rect x="540" y="285" width="34" height="28" fill="#e8823a" />
        <path d="M535 287 L557 268 L579 287Z" fill="#7a3b36" />
        <circle cx="330" cy="300" r="26" fill="#3f7a45" />
        <path d="M330 300 v30" stroke="#6b4a2f" strokeWidth="6" />
        <path d="M610 380 q8 -40 30 0 M650 390 q10 -50 34 0" fill="#3f7a45" />
        <path d="M-10 480 L-10 300 Q80 250 170 300 L240 480Z" fill="#5f8a45" />
        <g transform="translate(100 220) scale(.9)">
          <Kid />
        </g>
      </g>
      <g className="dr-fog" filter={SOFT} style={{ opacity: clear ? 0 : 1 }}>
        <ellipse cx="400" cy="320" rx="260" ry="70" fill="#fbf6ec" opacity=".95" />
        <ellipse cx="600" cy="300" rx="230" ry="80" fill="#fbf6ec" opacity=".95" />
        <ellipse cx="450" cy="400" rx="330" ry="70" fill="#fbf6ec" opacity=".95" />
        <ellipse cx="300" cy="380" rx="140" ry="60" fill="#fbf6ec" opacity=".9" />
      </g>
      <g className="dr-fade" style={{ opacity: named ? 1 : 0 }} fontSize="20" textAnchor="middle">
        {LABELS.map(([x, y, w], k) => (
          <g key={x}>
            <rect x={x} y={y} width={w} height="28" rx="12" fill={yellow} />
            <text className="dr-hand" x={x + w / 2} y={y + 20} fill="#2b2a33">
              {names[k] ?? ''}
            </text>
          </g>
        ))}
      </g>
    </Drawing>
  );
  return (
    <PageFrame page={page} art={art}>
      <div className="row">
        <button
          className={clear ? 'dr-chip is-lit' : 'dr-chip'}
          type="button"
          style={{ borderColor: orange }}
          disabled={clear}
          onClick={() => {
            setClear(true);
            later(2200, () => setReady(true));
          }}
        >
          <span className="dr-dot" aria-hidden="true" style={{ background: clear ? orange : 'transparent', borderColor: orange }} />
          {label(page, 'wis')}
        </button>
        <button className={named ? 'dr-chip is-lit' : 'dr-chip'} type="button" style={{ borderColor: yellow }} disabled={!ready || named} onClick={() => setNamed(true)}>
          <span className="dr-dot" aria-hidden="true" style={{ background: named ? yellow : 'transparent', borderColor: yellow }} />
          {label(page, 'und')}
        </button>
      </div>
    </PageFrame>
  );
}
