/**
 * Picture book, the four sons (3–4): Duamutef, creativity wakes up and you start to see (paint
 * light, then look: the wall thins and those already there show through), and Qebehsenuef,
 * living there instead of visiting (Visit bobs up and back; Dwell stays, and a little house appears).
 */

import { useState } from 'react';
import { QuoteBlock } from '../../../components/QuoteBlock';
import { CRAYON, CREAM, Drawing, GOLD, Kid, SOFT } from '../art';
import { useLater } from '../motion';
import { label, PageFrame, Status, type PageProps } from '../PageFrame';

const STROKES = ['M200 330 C260 200 360 360 430 220', 'M260 160 C340 120 420 200 520 130', 'M450 330 C520 260 600 340 700 250', 'M150 220 C200 140 260 240 320 170'];

export function DuamutefPage({ page }: PageProps) {
  const [painted, setPainted] = useState(0);
  const [busy, setBusy] = useState(false);
  const [looked, setLooked] = useState(false);
  const [seen, setSeen] = useState(false);
  const later = useLater();
  const all = painted >= STROKES.length;
  const act = () => {
    if (!all) {
      setPainted(painted + 1);
      setBusy(true);
      later(1100, () => setBusy(false));
      return;
    }
    setLooked(true);
    later(3000, () => setSeen(true));
  };
  const art = (
    <Drawing label={page.label}>
      <rect width="800" height="480" fill="#2b1a2e" />
      <g className="dr-slower" filter={SOFT} style={{ opacity: looked ? 0.75 : 0 }}>
        <ellipse cx="200" cy="200" rx="40" ry="90" fill="#fff3c4" />
        <circle cx="200" cy="110" r="26" fill="#fff3c4" />
        <ellipse cx="610" cy="190" rx="44" ry="96" fill="#ffe0b0" />
        <circle cx="610" cy="95" r="28" fill="#ffe0b0" />
        <ellipse cx="420" cy="140" rx="30" ry="64" fill="#fff8e6" />
        <circle cx="420" cy="76" r="20" fill="#fff8e6" />
      </g>
      <rect className="dr-slower" width="800" height="400" fill="#3a2440" style={{ opacity: looked ? 0.3 : 1 }} />
      <g filter={CRAYON}>
        <path d="M0 400 L800 400 L800 480 L0 480Z" fill="#5a2a2a" />
      </g>
      <g fill="none" strokeLinecap="round" filter={CRAYON}>
        {STROKES.map((d, i) => (
          <path key={d} className="dr-draw" d={d} pathLength={1} strokeDasharray="1 1" stroke={i % 2 ? GOLD : '#e0393e'} strokeWidth="14" opacity=".95" style={{ strokeDashoffset: i < painted ? 0 : 1 }} />
        ))}
      </g>
      <g filter={CRAYON} transform="translate(110 330)">
        <Kid shirt="#e0393e" />
        <path d="M24 62 L70 -10" stroke="#8b6a45" strokeWidth="7" strokeLinecap="round" />
        <path d="M66 -4 L78 -22 L84 -14Z" fill={GOLD} />
      </g>
    </Drawing>
  );
  const line = seen ? label(page, 'done') : all ? label(page, 'ready') : painted > 0 ? label(page, 'keep') : '';
  return (
    <PageFrame page={page} art={art}>
      <div className="row">
        <button className="primary" type="button" disabled={busy || looked} onClick={act}>
          {all ? label(page, 'look') : label(page, 'paint')}
        </button>
      </div>
      <Status>{line}</Status>
    </PageFrame>
  );
}

export function QebehsenuefPage({ page }: PageProps) {
  const [mode, setMode] = useState<'none' | 'visit' | 'dwell'>('none');
  const [bob, setBob] = useState(0);
  const [busy, setBusy] = useState(false);
  const later = useLater();
  const visit = () => {
    if (busy) return;
    setMode('visit');
    setBob(bob + 1);
    setBusy(true);
    later(2000, () => setBusy(false));
  };
  const art = (
    <Drawing label={page.label}>
      <g filter={CRAYON}>
        <rect width="800" height="480" fill="#cfe3f2" />
        <circle cx="650" cy="90" r="48" fill="#fffaf0" />
        <path d="M120 110 q30 -26 60 0 q30 -26 60 0" stroke={CREAM} strokeWidth="7" fill="none" strokeLinecap="round" />
        <ellipse cx="400" cy="440" rx="520" ry="80" fill={CREAM} />
        <ellipse cx="150" cy="420" rx="200" ry="50" fill="#fffdf7" />
        <ellipse cx="680" cy="420" rx="220" ry="54" fill="#fffdf7" />
        <ellipse cx="420" cy="350" rx="230" ry="40" fill="#e9eef2" />
        <ellipse cx="470" cy="352" rx="110" ry="18" fill="#9cc7e6" />
        <path d="M400 352 q30 -5 60 0 M480 356 q30 -5 50 0" stroke={CREAM} strokeWidth="3" fill="none" />
      </g>
      <g className="dr-fade" filter={CRAYON} style={{ opacity: mode === 'dwell' ? 1 : 0 }}>
        <rect x="250" y="270" width="70" height="60" fill={CREAM} stroke="#8a6a3a" strokeWidth="3" />
        <path d="M240 274 L285 236 L330 274Z" fill={GOLD} />
        <rect x="276" y="298" width="18" height="32" fill="#8a6a3a" />
        <rect x="300" y="284" width="12" height="12" fill={GOLD} />
      </g>
      <g key={bob} className={mode === 'visit' && bob > 0 ? 'dr-bob' : undefined}>
        <g filter={CRAYON} transform="translate(360 248) scale(.9)">
          <Kid shirt={CREAM} outline="#b9c3cc" />
        </g>
      </g>
    </Drawing>
  );
  return (
    <PageFrame page={page} art={art}>
      <div className="row">
        <button className="dr-chip" type="button" aria-pressed={mode === 'visit'} disabled={busy} onClick={visit}>
          {label(page, 'visit')}
        </button>
        <button className="dr-chip" type="button" aria-pressed={mode === 'dwell'} disabled={busy} onClick={() => setMode('dwell')}>
          {label(page, 'dwell')}
        </button>
      </div>
      <Status>{mode === 'visit' && !busy ? label(page, 'visited') : ''}</Status>
      {mode === 'dwell' && page.after ? <QuoteBlock quote={page.after} size="sm" /> : null}
    </PageFrame>
  );
}
