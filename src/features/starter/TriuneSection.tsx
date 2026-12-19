/**
 * Starter Pack: the triune exercise. Five timed steps (land in your body, notice your soul, turn
 * toward your spirit, all three at once, come back), then a check-in saved to the triune log on
 * this device. Written for the site from his public teachings; not his course steps.
 */

import { useId, useState } from 'react';
import { useStage } from '../../pages/StageContext';
import { Section } from '../../components/Section';
import { QuoteBlock } from '../../components/QuoteBlock';
import { useStoredState } from '../../hooks/useStoredState';
import { template } from '../../core/format';
import { WalkTimer } from '../economy/WalkTimer';
import { addTriune, parseTriune, TRIUNE_KEY } from './starterStore';
import { TriuneLog } from './TriuneLog';

let counter = 0;
const newId = () => `${Date.now().toString(36)}-${(counter++).toString(36)}`;

export function TriuneSection() {
  const cfg = useStage().page.sections.triune;
  const noteId = useId();
  const [i, setI] = useState(0);
  const [round, setRound] = useState(0);
  const [ticked, setTicked] = useState<string[]>([]);
  const [note, setNote] = useState('');
  const [saved, setSaved] = useState(false);
  const [log, setLog] = useStoredState(TRIUNE_KEY, parseTriune);
  if (!cfg) return null;
  const steps = cfg.steps;
  const step = steps[i];
  if (!step) return null;
  const last = i === steps.length - 1;
  const timerLabels = { start: cfg.start, pause: cfg.pause, resume: cfg.resume, timer_label: cfg.timer_label, done: cfg.done };

  const tick = (id: string) => {
    if (saved) return;
    if (id === 'none') setTicked(ticked.includes('none') ? [] : ['none']);
    else setTicked(ticked.includes(id) ? ticked.filter((x) => x !== id) : [...ticked.filter((x) => x !== 'none'), id]);
  };
  const save = () => {
    if (saved || !ticked.length) return;
    setLog(addTriune(log, ticked, note, new Date(), newId));
    setSaved(true);
  };
  const again = () => {
    setI(0);
    setTicked([]);
    setNote('');
    setSaved(false);
    setRound(round + 1);
  };

  return (
    <Section heading={cfg.heading} lead={cfg.lead}>
      <div className="card sp-triune">
        <p className="sp-banner">✦ {cfg.banner}</p>
        <div className={`sp-tri s-${step.id}`} aria-hidden="true">
          <span className="sp-tri-glow" />
          <span className="sp-tri-node n-body">🧍🏾</span>
          <span className="sp-tri-node n-soul">💭</span>
          <span className="sp-tri-node n-spirit">✨</span>
          <span className="sp-tri-edge e-1" />
          <span className="sp-tri-edge e-2" />
          <span className="sp-tri-edge e-3" />
        </div>

        <ol className="ew-dots" aria-hidden="true">
          {steps.map((s, k) => (
            <li key={s.id} className={k === i ? 'now' : k < i ? 'past' : undefined}>
              {s.icon}
            </li>
          ))}
        </ol>

        <div className="ew-step" aria-live="polite">
          <p className="small">{template(cfg.step, { i: i + 1, n: steps.length })}</p>
          <h3>
            <span aria-hidden="true">{step.icon} </span>
            {step.title}
          </h3>
          <p>{step.text}</p>
        </div>
        <div className="ew-timer">
          <WalkTimer key={`${round}-${step.id}`} seconds={step.timer} labels={timerLabels} />
        </div>
        {step.quote ? <QuoteBlock quote={step.quote} size="sm" /> : null}

        {last ? (
          <div className="sp-checkin">
            <h3>{cfg.checkin_heading}</h3>
            <p className="small">{cfg.checkin_lead}</p>
            <div className="chips" role="group" aria-label={cfg.checkin_heading}>
              {cfg.options.map((o) => (
                <button key={o.id} type="button" className="chip" aria-pressed={ticked.includes(o.id)} disabled={saved} onClick={() => tick(o.id)}>
                  {o.label}
                </button>
              ))}
            </div>
            <label htmlFor={noteId} className="small">
              {cfg.note_label}
            </label>
            <input id={noteId} type="text" maxLength={300} value={note} placeholder={cfg.note_placeholder} disabled={saved} onChange={(e) => setNote(e.target.value)} />
            <div className="row row-center">
              <button className="primary" type="button" disabled={saved || !ticked.length} onClick={save}>
                {cfg.save}
              </button>
            </div>
            <p className="small sp-center" role="status">
              {saved ? cfg.saved : ''}
            </p>
          </div>
        ) : null}

        <div className="row row-center ew-nav">
          {i > 0 ? (
            <button className="ghost" type="button" onClick={() => setI(i - 1)}>
              ← {cfg.back}
            </button>
          ) : null}
          {last ? (
            <button className="ghost" type="button" onClick={again}>
              {cfg.again}
            </button>
          ) : (
            <button className="primary" type="button" onClick={() => setI(i + 1)}>
              {cfg.next} →
            </button>
          )}
        </div>
        <p className="small muted">{cfg.not_his}</p>
        <p className="sp-care small">{cfg.care}</p>
        <QuoteBlock quote={cfg.quote} size="sm" />
      </div>
      <TriuneLog log={log} setLog={setLog} />
    </Section>
  );
}
