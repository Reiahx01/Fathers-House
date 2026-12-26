/**
 * Light storybook, pages 16–18: small lights dancing out to the people nearby, an optional "my words"
 * box kept only on this device, and a closing page where the child shines. Drawings only: every word
 * comes from the page's content.
 */

import { useId, useState } from 'react';
import { CRAYON, CREAM, Drawing, GOLD, Kid, PALE, SOFT } from '../../features/drawn/art';
import { useStoredState } from '../../hooks/useStoredState';
import { LIGHT_WORDS_KEY, parseWords, WORDS_MAX } from '../lightStore';
import { fill, FlightFrame, Line, word } from '../flight/Frame';
import type { LightPageProps } from './kinds';

const FRIENDS: { x: number; y: number; shirt: string; skin: string }[] = [
  { x: 150, y: 300, shirt: '#4cb35a', skin: '#8a5a3c' },
  { x: 650, y: 300, shirt: '#3d7fd6', skin: '#e2b48c' },
  { x: 560, y: 360, shirt: '#9b5bd1', skin: '#5e3b26' },
];
const SPARKS: [number, number][] = [[-210, -40], [220, -60], [150, 30], [-120, -150], [60, -170], [-60, 60], [250, 40], [-250, 20]];

export function PlayPage({ page }: LightPageProps) {
  const [out, setOut] = useState(false);
  const art = (
    <Drawing label={page.label}>
      <g filter={CRAYON}>
        <rect width="800" height="480" fill="#cfe0e8" />
        <path d="M0 400 Q400 370 800 400 L800 480 L0 480Z" fill="#9bb86a" />
      </g>
      <circle className="dr-slow" cx="400" cy="300" r="150" fill={GOLD} filter={SOFT} style={{ opacity: out ? 0.6 : 0.2 }} />
      {FRIENDS.map((f) => (
        <circle key={f.x} className="dr-slower" cx={f.x} cy={f.y + 30} r="70" fill={PALE} filter={SOFT} style={{ opacity: out ? 0.7 : 0 }} />
      ))}
      <g filter={CRAYON}>
        {FRIENDS.map((f) => (
          <g key={f.x} transform={`translate(${f.x} ${f.y}) scale(1.05)`}>
            <Kid face={out ? 'smile' : 'flat'} shirt={f.shirt} skin={f.skin} />
          </g>
        ))}
        <g transform="translate(400 280) scale(1.4)">
          <Kid face="smile" arms={out ? 'up' : 'down'} shirt={GOLD} />
        </g>
      </g>
      {SPARKS.map(([dx, dy], i) => (
        <g key={i} className="dr-walk" style={{ transform: out ? `translate(${dx}px, ${dy}px)` : 'none', opacity: out ? 1 : 0 }}>
          <g className={out ? 'lt-float is-on' : 'lt-float'} style={{ animationDelay: `${(i % 4) * 0.4}s` }}>
            <circle cx="400" cy="320" r="9" fill={PALE} />
          </g>
        </g>
      ))}
    </Drawing>
  );
  return (
    <FlightFrame page={page} art={art}>
      <div className="row">
        <button className="primary" type="button" aria-pressed={out} onClick={() => setOut(!out)}>
          {out ? word(page, 'again') : word(page, 'out')}
        </button>
      </div>
      <Line>{out ? word(page, 'playing') : ''}</Line>
    </FlightFrame>
  );
}

export function WordsPage({ page }: LightPageProps) {
  const id = useId();
  const hintId = `${id}-hint`;
  const [saved, save] = useStoredState(LIGHT_WORDS_KEY, parseWords);
  const [draft, setDraft] = useState(saved);
  const [status, setStatus] = useState('');
  const art = (
    <Drawing label={page.label}>
      <g filter={CRAYON}>
        <rect width="800" height="480" fill="#2a2f5a" />
        <rect y="410" width="800" height="70" fill="#3a3260" />
        <g transform="translate(400 270) scale(1.5)">
          <Kid face="smile" arms="point" />
        </g>
        <rect x="462" y="210" width="26" height="44" rx="6" fill="#2b2a33" stroke={CREAM} strokeWidth="3" />
      </g>
      <g className={saved ? 'lt-orbit is-on' : 'lt-orbit'}>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <circle key={i} cx={400 + Math.cos((i * Math.PI) / 3) * 150} cy={250 + Math.sin((i * Math.PI) / 3) * 110} r="8" fill={GOLD} opacity=".85" />
        ))}
      </g>
    </Drawing>
  );
  return (
    <FlightFrame page={page} art={art}>
      <div className="lt-words">
        <label htmlFor={id}>{word(page, 'label')}</label>
        <p className="small" id={hintId}>
          {word(page, 'hint')}
        </p>
        <textarea id={id} aria-describedby={hintId} rows={4} maxLength={WORDS_MAX} value={draft} onChange={(e) => setDraft(parseWords(e.target.value))} />
        <p className="small">{fill(word(page, 'count'), { n: draft.length })}</p>
        <div className="row">
          <button className="primary" type="button" onClick={() => setStatus(save(parseWords(draft)) ? word(page, 'saved') : '')}>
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

export function BecomePage({ page }: LightPageProps) {
  const [lit, setLit] = useState(false);
  const art = (
    <Drawing label={page.label}>
      <g filter={CRAYON}>
        <rect width="800" height="480" fill="#3a3160" />
      </g>
      <rect className="dr-slower" width="800" height="480" fill="#f6c58a" style={{ opacity: lit ? 0.85 : 0.25 }} />
      <g className="dr-slow" style={{ opacity: lit ? 1 : 0 }}>
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i * Math.PI) / 6;
          return <path key={i} d={`M${400 + Math.cos(a) * 90} ${250 + Math.sin(a) * 90} L${400 + Math.cos(a) * 260} ${250 + Math.sin(a) * 200}`} stroke={PALE} strokeWidth="8" strokeLinecap="round" opacity=".8" />;
        })}
      </g>
      <circle className="dr-slow" cx="400" cy="270" r="150" fill={PALE} filter={SOFT} style={{ opacity: lit ? 0.9 : 0.2 }} />
      <g filter={CRAYON}>
        <path d="M0 400 Q400 330 800 400 L800 480 L0 480Z" fill="#5f8a45" />
        <g transform="translate(400 250) scale(1.5)">
          <Kid face={lit ? 'smile' : 'closed'} arms={lit ? 'out' : 'down'} shirt={lit ? PALE : '#6a8fc2'} />
        </g>
      </g>
    </Drawing>
  );
  return (
    <FlightFrame page={page} art={art}>
      <div className="row">
        <button className="primary" type="button" aria-pressed={lit} onClick={() => setLit(!lit)}>
          {lit ? word(page, 'rest') : word(page, 'become')}
        </button>
      </div>
      <Line>{lit ? word(page, 'line') : ''}</Line>
    </FlightFrame>
  );
}
