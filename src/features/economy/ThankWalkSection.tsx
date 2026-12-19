/**
 * Economy of El, the practical illustration: "Walk in, look around, thank him." His five steps as a walk
 * through an animated scene (quiet, into the palace, look around, thank as given, release the how, rest),
 * ending in a thank-you log kept on this device. A way to practise, not a promise.
 */

import { useId, useState, type FormEvent } from 'react';
import { useStage } from '../../pages/StageContext';
import { Section } from '../../components/Section';
import { QuoteBlock } from '../../components/QuoteBlock';
import { useStoredState } from '../../hooks/useStoredState';
import { template } from '../../core/format';
import { addLine, addThanks, parseThanks, THANKS_KEY } from './thanksLog';
import { ThanksLog } from './ThanksLog';
import { WalkTimer } from './WalkTimer';

let counter = 0;
const newId = () => `${Date.now().toString(36)}-${(counter++).toString(36)}`;

export function ThankWalkSection() {
  const cfg = useStage().page.sections.thankwalk;
  const inputId = useId();
  const [i, setI] = useState(0);
  const [lines, setLines] = useState<string[]>([]);
  const [said, setSaid] = useState<number[]>([]);
  const [draft, setDraft] = useState('');
  const [released, setReleased] = useState(false);
  const [saved, setSaved] = useState(false);
  const [round, setRound] = useState(0);
  const [log, setLog] = useStoredState(THANKS_KEY, parseThanks);
  if (!cfg) return null;
  const steps = cfg.steps;
  const step = steps[i];
  if (!step) return null;
  const last = i === steps.length - 1;

  const add = (e?: FormEvent) => {
    e?.preventDefault();
    setLines(addLine(lines, draft));
    setDraft('');
  };
  const save = () => {
    if (saved || !lines.length) return;
    setLog(addThanks(log, lines, new Date(), newId));
    setSaved(true);
  };
  const go = (to: number) => {
    // Leaving the thank step: every line counts as thanked and goes into the log once.
    if (step.id === 'thank' && to > i) {
      setSaid(lines.map((_, k) => k));
      save();
    }
    setI(to);
  };
  const again = () => {
    setI(0);
    setLines([]);
    setSaid([]);
    setReleased(false);
    setSaved(false);
    setRound(round + 1);
  };
  const timerLabels = { start: cfg.start, pause: cfg.pause, resume: cfg.resume, timer_label: cfg.timer_label, done: cfg.done };
  const showRising = step.id === 'thank' || step.id === 'release' || step.id === 'rest';

  return (
    <Section heading={cfg.heading} lead={cfg.lead}>
      <div className="card ew-card">
        <div className={`ew-scene s-${step.id}${released ? ' released' : ''}`} aria-hidden="true">
          <span className="ew-glow" />
          <span className="ew-saints">
            <span />
            <span />
            <span />
          </span>
          <span className="ew-palace">
            <span className="ew-arch" />
            <span className="ew-door ew-door-l" />
            <span className="ew-door ew-door-r" />
          </span>
          <span className="ew-floor" />
          <span className="ew-throne">
            <span className="ew-father" />
          </span>
          {showRising ? (
            <ul className="ew-rising">
              {lines.map((l, k) => (
                <li key={l} className={said.includes(k) ? 'up' : undefined} style={{ left: `${10 + ((k * 23) % 70)}%` }}>
                  ✨ {l}
                </li>
              ))}
            </ul>
          ) : null}
          {step.id === 'release' || step.id === 'rest' ? (
            <ul className="ew-balloons">
              {cfg.how_cards.map((h, k) => (
                <li key={h} style={{ left: `${8 + k * 18}%`, animationDelay: `${k * 150}ms` }}>
                  🎈<span>{h}</span>
                </li>
              ))}
            </ul>
          ) : null}
          <span className="ew-me">{step.id === 'rest' ? '🧘🏾' : '🧍🏾'}</span>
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
          <p className="small ew-principle">✦ {step.principle}</p>
        </div>

        <div className="ew-timer">{step.timer ? <WalkTimer key={`${round}-${step.id}`} seconds={step.timer} labels={timerLabels} /> : null}</div>

        {step.id === 'look' ? (
          <div className="ew-look">
            <form className="row ew-add" onSubmit={add}>
              <label htmlFor={inputId} className="sr-only">
                {cfg.add_label}
              </label>
              <input id={inputId} type="text" maxLength={200} value={draft} placeholder={cfg.add_placeholder} onChange={(e) => setDraft(e.target.value)} />
              <button className="primary" type="submit" disabled={!draft.trim()}>
                {cfg.add}
              </button>
            </form>
            <div className="chips" role="group" aria-label={cfg.add_label}>
              {cfg.ideas.map((x) => (
                <button key={x} type="button" className="chip" aria-pressed={lines.includes(x)} onClick={() => setLines(lines.includes(x) ? lines.filter((y) => y !== x) : addLine(lines, x))}>
                  {x}
                </button>
              ))}
            </div>
            {lines.length ? (
              <ul className="ew-list">
                {lines.map((l) => (
                  <li key={l}>
                    👀 {l}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="small muted">{cfg.none_yet}</p>
            )}
          </div>
        ) : null}

        {step.id === 'thank' ? (
          <ul className="ew-thanks">
            {lines.length ? (
              lines.map((l, k) => (
                <li key={l}>
                  <button type="button" className={`ew-say${said.includes(k) ? ' said' : ''}`} aria-pressed={said.includes(k)} onClick={() => setSaid(said.includes(k) ? said : [...said, k])}>
                    {cfg.thank_prefix} {l}.<span className="small"> {said.includes(k) ? `✓ ${cfg.thanked}` : cfg.say}</span>
                  </button>
                </li>
              ))
            ) : (
              <li className="small muted">{cfg.none_yet}</li>
            )}
          </ul>
        ) : null}

        {step.id === 'release' ? (
          <div className="row row-center">
            {released ? (
              <p className="small" role="status">
                {cfg.let_go_done}
              </p>
            ) : (
              <button className="primary" type="button" onClick={() => setReleased(true)}>
                🎈 {cfg.let_go}
              </button>
            )}
          </div>
        ) : null}

        <div className="row row-center ew-nav">
          {i > 0 ? (
            <button className="ghost" type="button" onClick={() => go(i - 1)}>
              ← {cfg.back}
            </button>
          ) : null}
          {last ? (
            <button className="primary" type="button" onClick={again}>
              {cfg.again}
            </button>
          ) : (
            <button className="primary" type="button" onClick={() => go(i + 1)}>
              {cfg.next} →
            </button>
          )}
        </div>
        <p className="h-care small">{cfg.care}</p>
        <QuoteBlock quote={cfg.quote} size="sm" />
      </div>
      <ThanksLog log={log} setLog={setLog} />
    </Section>
  );
}
