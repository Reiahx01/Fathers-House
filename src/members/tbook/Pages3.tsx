/**
 * Tongues storybook, pages 11–14: how interpretation comes (a ring fills like a loading file, then
 * pictures, a feeling and a knowing float up), write it down and test it (an optional journal kept
 * only on this device), tongues and interpretation together in a gathering, and the ending:
 * speak, listen, understand. Drawings only: every word comes from the page's content.
 */

import { useId, useState } from 'react';
import { CRAYON, CREAM, Drawing, GOLD, Kid, NIGHT, PALE, SitKid, SOFT } from '../../features/drawn/art';
import { useStoredState } from '../../hooks/useStoredState';
import { JOURNAL_MAX, LOAD_STEPS, parseJournal, TBOOK_JOURNAL_KEY } from '../tbookStore';
import { clampStep, share } from '../lightStore';
import { fill, FlightFrame, Line, word } from '../flight/Frame';
import type { TBookPageProps } from './kinds';

const RING = 2 * Math.PI * 70;

export function ImpressPage({ page }: TBookPageProps) {
  const forms = page.items ?? [];
  const [n, setN] = useState(0);
  const [spoken, setSpoken] = useState(false);
  const ready = n >= LOAD_STEPS;
  const art = (
    <Drawing label={page.label}>
      <g filter={CRAYON}>
        <rect width="800" height="480" fill={NIGHT} />
        <rect y="400" width="800" height="80" fill="#3a3260" />
        <g transform="translate(400 230) scale(1.1)">
          <SitKid eyes="closed" shirt="#9b5bd1" />
        </g>
      </g>
      <circle cx="400" cy="110" r="70" fill="none" stroke="#4a4f74" strokeWidth="12" />
      <circle className="lt-turn" cx="400" cy="110" r="70" fill="none" stroke={GOLD} strokeWidth="12" strokeLinecap="round" strokeDasharray={`${(RING * share(n, LOAD_STEPS)).toFixed(1)} ${RING.toFixed(1)}`} transform="rotate(-90 400 110)" />
      <g className="dr-burst tb-pop" style={{ transform: spoken ? 'none' : 'translate(0px, 40px) scale(0.3)', opacity: spoken ? 1 : 0 }}>
        <g filter={CRAYON}>
          <rect x="190" y="70" width="90" height="70" rx="8" fill={CREAM} />
          <path d="M200 130 l24 -30 l18 20 l14 -14 l18 24z" fill="#4cb35a" />
          <circle cx="262" cy="88" r="8" fill={GOLD} />
          <path d="M600 110 c-20 -26 -50 -4 -30 20 l30 30 l30 -30 c20 -24 -10 -46 -30 -20z" fill="#e07a5f" />
          <circle cx="400" cy="110" r="30" fill={PALE} />
        </g>
        <circle cx="400" cy="110" r="70" fill={PALE} filter={SOFT} opacity=".5" />
      </g>
    </Drawing>
  );
  const line = spoken ? fill(word(page, 'came'), { a: forms[0] ?? '', b: forms[1] ?? '', c: forms[2] ?? '' }) : ready ? word(page, 'ready') : n ? fill(word(page, 'loading'), { n }) : '';
  return (
    <FlightFrame page={page} art={art}>
      <div className="row">
        <button className="primary" type="button" disabled={ready} onClick={() => setN(clampStep(n + 1, LOAD_STEPS))}>
          {word(page, 'pray')}
        </button>
        <button className="ghost" type="button" disabled={!ready || spoken} onClick={() => setSpoken(true)}>
          {word(page, 'speak')}
        </button>
        <button
          className="ghost"
          type="button"
          disabled={n === 0}
          onClick={() => {
            setN(0);
            setSpoken(false);
          }}
        >
          {word(page, 'again')}
        </button>
      </div>
      <Line>{line}</Line>
    </FlightFrame>
  );
}

export function WritePage({ page }: TBookPageProps) {
  const id = useId();
  const hintId = `${id}-hint`;
  const [saved, save] = useStoredState(TBOOK_JOURNAL_KEY, parseJournal);
  const [draft, setDraft] = useState(saved);
  const [status, setStatus] = useState('');
  const art = (
    <Drawing label={page.label}>
      <g filter={CRAYON}>
        <rect width="800" height="480" fill="#2a2f5a" />
        <rect x="230" y="320" width="340" height="20" fill="#8a6a45" />
        <path d="M250 340 V440 M550 340 V440" stroke="#6b4a2f" strokeWidth="12" />
        <path d="M500 320 L520 220 L560 220 L580 320Z" fill={GOLD} />
        <g transform="translate(380 220) scale(1.2)">
          <Kid face="look" arms="out" shirt="#e07a5f" />
        </g>
        <rect x="330" y="300" width="110" height="22" fill={CREAM} />
        <path d="M340 308 h40 M340 315 h70" stroke="#6b4a2f" strokeWidth="2" />
      </g>
      <circle cx="540" cy="250" r="90" fill={GOLD} filter={SOFT} opacity=".35" />
    </Drawing>
  );
  return (
    <FlightFrame page={page} art={art}>
      <div className="lt-words">
        <label htmlFor={id}>{word(page, 'label')}</label>
        <p className="small" id={hintId}>
          {word(page, 'hint')}
        </p>
        <textarea id={id} aria-describedby={hintId} rows={5} maxLength={JOURNAL_MAX} value={draft} onChange={(e) => setDraft(parseJournal(e.target.value))} />
        <p className="small">{fill(word(page, 'count'), { n: draft.length })}</p>
        <div className="row">
          <button className="primary" type="button" onClick={() => setStatus(save(parseJournal(draft)) ? word(page, 'saved') : '')}>
            {word(page, 'save')}
          </button>
          <button
            className="ghost"
            type="button"
            disabled={!draft && !saved}
            onClick={() => {
              setDraft('');
              save('');
              setStatus('');
            }}
          >
            {word(page, 'clear')}
          </button>
        </div>
      </div>
      <Line>{status || (saved ? '' : word(page, 'empty'))}</Line>
    </FlightFrame>
  );
}

const CIRCLE: { x: number; y: number; shirt: string; skin: string }[] = [
  { x: 220, y: 300, shirt: '#4cb35a', skin: '#8a5a3c' },
  { x: 330, y: 250, shirt: '#e07a5f', skin: '#c98d62' },
  { x: 470, y: 250, shirt: '#9b5bd1', skin: '#5e3b26' },
  { x: 580, y: 300, shirt: '#3d7fd6', skin: '#e2b48c' },
];

export function EkklesiaPage({ page }: TBookPageProps) {
  const [step, setStep] = useState(0);
  const art = (
    <Drawing label={page.label}>
      <g filter={CRAYON}>
        <rect width="800" height="480" fill="#e9dcc0" />
        <rect y="380" width="800" height="100" fill="#b98a5e" />
      </g>
      <circle className="dr-slower" cx="400" cy="300" r="260" fill={GOLD} filter={SOFT} style={{ opacity: step >= 2 ? 0.45 : 0 }} />
      <g filter={CRAYON}>
        {CIRCLE.map((c, i) => (
          <g key={c.x} transform={`translate(${c.x} ${c.y}) scale(1.1)`}>
            <Kid face={step >= 2 ? 'smile' : 'flat'} arms={i === 1 && step >= 1 ? 'up' : 'down'} shirt={c.shirt} skin={c.skin} />
          </g>
        ))}
      </g>
      <g className="dr-burst tb-pop" style={{ transform: step >= 1 ? 'none' : 'scale(0.3)', opacity: step >= 1 ? 1 : 0 }}>
        <path d="M290 150 q0 -40 50 -40 q50 0 50 40 q0 34 -50 34 l-16 14 l2 -16 q-36 -6 -36 -32z" fill={CREAM} stroke="#e07a5f" strokeWidth="4" />
        <path d="M312 148 q8 -10 14 0 t14 0 t14 0" stroke="#e07a5f" strokeWidth="4" fill="none" strokeLinecap="round" />
      </g>
      <g className="dr-burst tb-pop" style={{ transform: step >= 2 ? 'none' : 'scale(0.3)', opacity: step >= 2 ? 1 : 0 }}>
        <circle cx="470" cy="160" r="26" fill={PALE} />
        <circle cx="470" cy="160" r="60" fill={PALE} filter={SOFT} opacity=".6" />
      </g>
    </Drawing>
  );
  const line = step >= 2 ? word(page, 'shared') : step === 1 ? word(page, 'spoke') : '';
  return (
    <FlightFrame page={page} art={art}>
      <div className="row">
        <button className="primary" type="button" disabled={step !== 0} onClick={() => setStep(1)}>
          {word(page, 'speak')}
        </button>
        <button className="ghost" type="button" disabled={step !== 1} onClick={() => setStep(2)}>
          {word(page, 'interpret')}
        </button>
        <button className="ghost" type="button" disabled={step === 0} onClick={() => setStep(0)}>
          {word(page, 'again')}
        </button>
      </div>
      <Line>{line}</Line>
    </FlightFrame>
  );
}

const STEP_COLOURS = ['#e07a5f', '#3d7fd6', GOLD];

export function EndPage({ page }: TBookPageProps) {
  const names = page.items ?? [];
  const [n, setN] = useState(0);
  const all = n >= STEP_COLOURS.length;
  const art = (
    <Drawing label={page.label}>
      <g filter={CRAYON}>
        <rect width="800" height="480" fill="#3a3160" />
      </g>
      <rect className="dr-slower" width="800" height="480" fill="#f6c58a" style={{ opacity: all ? 0.85 : 0.2 }} />
      {STEP_COLOURS.map((c, i) => (
        <g key={c}>
          <circle className="dr-slow" cx={260 + i * 140} cy="110" r="60" fill={c} filter={SOFT} style={{ opacity: i < n ? 0.7 : 0 }} />
          <circle cx={260 + i * 140} cy="110" r="26" fill={i < n ? c : '#4a4f74'} />
        </g>
      ))}
      <g filter={CRAYON}>
        <path d="M0 400 Q400 330 800 400 L800 480 L0 480Z" fill="#5f8a45" />
        <g transform="translate(400 270) scale(1.4)">
          <Kid face="smile" arms={all ? 'up' : 'down'} shirt="#e07a5f" />
        </g>
      </g>
    </Drawing>
  );
  return (
    <FlightFrame page={page} art={art}>
      <div className="row">
        <button className="primary" type="button" onClick={() => setN(all ? 0 : n + 1)}>
          {all ? word(page, 'again') : fill(word(page, 'next'), { name: names[n] ?? '' })}
        </button>
      </div>
      <Line>{all ? word(page, 'line') : n ? names.slice(0, n).join(' · ') : ''}</Line>
    </FlightFrame>
  );
}
