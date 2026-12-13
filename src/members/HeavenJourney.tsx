/**
 * One guided journey into the heavens, in the way you chose: step in by faith, the eagle way,
 * the ram way (climb heaven by heaven) or the gates (gate, walkway, buildings, the middle one).
 * Ends with "what came?", saved on this device.
 */

import { useId, useState } from 'react';
import { ToggleButton } from '../components/ToggleButton';
import { useChimeTimer } from '../hooks/useChimeTimer';
import { formatClock, template } from '../core/format';
import type { HeavenData, HeavenWay } from './types';

export function StayTimer({ minutes, start, pause }: { minutes: number; start: string; pause: string }) {
  const { remaining, running, toggle } = useChimeTimer(minutes * 60);
  return (
    <div className="row row-center hv-timer">
      <button className="ghost" type="button" onClick={toggle}>
        {running ? pause : start}
      </button>
      <span className="clock m-clock" role="timer" aria-live="off">
        {formatClock(remaining)}
      </span>
    </div>
  );
}

interface Props {
  data: HeavenData;
  way: HeavenWay;
  dest: string;
  level: number;
  stage: number;
  setLevel: (n: number) => void;
  setStage: (n: number) => void;
  onSave: (text: string, level: number) => void;
}

export function HeavenJourney({ data, way, dest, level, stage, setLevel, setStage, onSave }: Props) {
  const L = (k: string, v?: Record<string, string | number>) => (v ? template(data.labels[k] ?? k, v) : (data.labels[k] ?? k));
  const base = useId();
  const [i, setI] = useState(-1);
  const [notes, setNotes] = useState<Record<number, string>>({});
  const [text, setText] = useState('');
  const [saved, setSaved] = useState(false);
  const done = i >= 99;
  const restart = () => {
    setI(-1);
    setLevel(0);
    setStage(0);
    setNotes({});
    setText('');
    setSaved(false);
  };
  const finish = () => {
    const parts = data.gate.map((g, k) => (notes[k]?.trim() ? `${g.name}: ${notes[k]!.trim()}` : '')).filter(Boolean);
    if (way.id === 'gates' && parts.length && !text) setText(parts.join('\n'));
    setI(99);
  };
  const timer = <StayTimer minutes={way.minutes} start={L('stay')} pause={L('pause')} />;

  let body;
  if (done) {
    body = (
      <>
        <h3>{L('came_h')}</h3>
        <p className="small">{L('came_lead')}</p>
        <div className="m-prompt">
          <label htmlFor={`${base}-came`}>{L('came_label')}</label>
          <textarea id={`${base}-came`} maxLength={4000} value={text} onChange={(e) => setText(e.target.value)} />
        </div>
        <div className="row row-center">
          <button
            className="primary"
            type="button"
            disabled={!text.trim() || saved}
            onClick={() => {
              onSave(text, way.id === 'ram' ? level : 0);
              setSaved(true);
            }}
          >
            {saved ? L('saved') : L('save')}
          </button>
          <button className="ghost" type="button" onClick={restart}>
            {L('again')}
          </button>
        </div>
      </>
    );
  } else if (i < 0) {
    body = (
      <>
        <p className="hv-way-kicker">
          {way.emoji} {way.name}
        </p>
        <p>{way.text}</p>
        <p className="hv-dest">{dest ? L('going_to', { dest }) : L('no_dest')}</p>
        <button className="primary" type="button" onClick={() => setI(0)}>
          {L('begin')}
        </button>
      </>
    );
  } else if (way.id === 'ram') {
    const h = data.heavens.find((x) => x.n === level);
    body = (
      <>
        <p className="hv-way-kicker">{L('ram_kicker')}</p>
        <ol className="hv-ladder" aria-label={L('ram_ladder')}>
          {[...data.heavens].reverse().map((x) => (
            <li key={x.n}>
              <ToggleButton
                pressed={level === x.n}
                className={`hv-rung${level >= x.n ? ' reached' : ''}`}
                disabled={x.n > level + 1}
                onClick={() => setLevel(x.n)}
              >
                <span className="hv-rung-n">{x.n}</span> {x.name}
              </ToggleButton>
            </li>
          ))}
        </ol>
        {h ? (
          <div className="hv-here" aria-live="polite">
            <h3>{L('in_heaven', { n: h.n, name: h.name })}</h3>
            <p className="small">{h.meaning}</p>
            <p>{h.line}</p>
            {timer}
          </div>
        ) : (
          <p>{way.steps[0]}</p>
        )}
        <div className="row row-center">
          {level < 7 ? (
            <button className="primary" type="button" onClick={() => setLevel(level + 1)}>
              {level ? L('climb', { n: level + 1 }) : L('rise')}
            </button>
          ) : null}
          <button className="ghost" type="button" disabled={!level} onClick={finish}>
            {L('done_climbing')}
          </button>
        </div>
      </>
    );
  } else if (way.id === 'gates') {
    const g = data.gate[stage];
    const last = stage === data.gate.length - 1;
    body = g ? (
      <>
        <p className="hv-way-kicker">{L('step_n', { n: stage + 1, total: data.gate.length })}</p>
        <h3>{g.name}</h3>
        <p>{g.prompt}</p>
        <div className="m-prompt">
          <label htmlFor={`${base}-g${stage}`}>{L('describe')}</label>
          <textarea id={`${base}-g${stage}`} maxLength={2000} value={notes[stage] ?? ''} onChange={(e) => setNotes({ ...notes, [stage]: e.target.value })} />
        </div>
        {last ? timer : null}
        <div className="row row-center">
          <button className="ghost" type="button" disabled={stage === 0} onClick={() => setStage(stage - 1)}>
            ‹ {L('back')}
          </button>
          {last ? (
            <button className="primary" type="button" onClick={finish}>
              {L('finish')}
            </button>
          ) : (
            <button className="primary" type="button" onClick={() => setStage(stage + 1)}>
              {L('next')} ›
            </button>
          )}
        </div>
      </>
    ) : null;
  } else {
    const last = i === way.steps.length - 1;
    body = (
      <>
        <p className="hv-way-kicker">{L('step_n', { n: i + 1, total: way.steps.length })}</p>
        <p className="hv-step">{way.steps[i]}</p>
        {last ? timer : null}
        <div className="row row-center">
          <button className="ghost" type="button" disabled={i === 0} onClick={() => setI(i - 1)}>
            ‹ {L('back')}
          </button>
          {last ? (
            <button className="primary" type="button" onClick={finish}>
              {L('finish')}
            </button>
          ) : (
            <button className="primary" type="button" onClick={() => setI(i + 1)}>
              {L('next')} ›
            </button>
          )}
        </div>
      </>
    );
  }
  return (
    <div className="card hv-journey" aria-live="polite">
      {body}
    </div>
  );
}
