/** The spinning shield: a guided, timed exercise with a ball of light circling you (or your home). Tap to spin faster. */

import { useState, type CSSProperties } from 'react';
import { useStage } from '../../pages/StageContext';
import { Section } from '../../components/Section';
import { ToggleButton } from '../../components/ToggleButton';
import { QuoteBlock } from '../../components/QuoteBlock';
import { RichText } from '../glossary/GlossaryContext';
import { useChimeTimer } from '../../hooks/useChimeTimer';
import { useWakeLock } from '../../hooks/useWakeLock';
import { formatClock, template } from '../../core/format';
import type { ShieldCopy } from '../../content/types';

const MAX_SPEED = 5;

function ShieldRun({ cfg, minutes }: { cfg: ShieldCopy; minutes: number }) {
  const [speed, setSpeed] = useState(1);
  const [home, setHome] = useState(false);
  const [done, setDone] = useState(false);
  const { remaining, progress, running, started, toggle } = useChimeTimer(minutes * 60, () => setDone(true));
  useWakeLock(running);
  const step = Math.min(cfg.steps.length - 1, Math.floor(progress * cfg.steps.length));
  // The ball of light always circles; once running it speeds up with each ⚡ tap.
  const style = { '--spin': `${(6 / speed).toFixed(2)}s`, '--orbit': running ? `${(3 / speed).toFixed(2)}s` : '7s' } as CSSProperties;
  return (
    <>
      <div className={`w-shield${running ? ' is-running' : ''}${home ? ' is-home' : ''}`} style={style} role="img" aria-label={template(cfg.orb_label, { n: speed })}>
        <div className="w-ring" aria-hidden="true" />
        <div className="w-ring w-ring-2" aria-hidden="true" />
        <div className="w-orbit" aria-hidden="true">
          <span className="w-ball" />
        </div>
        <div className="w-orbit w-orbit-2" aria-hidden="true">
          <span className="w-ball w-ball-sm" />
        </div>
        <span className="w-core" aria-hidden="true">
          {home ? '🏠' : '🧍🏾'}
        </span>
      </div>
      <div className="row row-center">
        <span className="clock" role="timer">
          {formatClock(remaining)}
        </span>
        <button className="primary" type="button" onClick={toggle}>
          {running ? cfg.pause : started ? cfg.resume : cfg.start}
        </button>
        <button className="ghost" type="button" disabled={speed >= MAX_SPEED} onClick={() => setSpeed(Math.min(MAX_SPEED, speed + 1))}>
          ⚡ {cfg.faster}
        </button>
      </div>
      <p className="small w-speed" aria-live="polite">
        {template(cfg.speed, { n: speed, max: MAX_SPEED })}
      </p>
      <ol className="w-steps">
        {cfg.steps.map((s, i) => (
          <li key={s} className={started && i === step ? 'now' : started && i < step ? 'past' : undefined}>
            <RichText text={s} />
          </li>
        ))}
      </ol>
      <div className="row row-center">
        <ToggleButton className="chip" pressed={home} onClick={() => setHome(!home)}>
          🏠 {cfg.home}
        </ToggleButton>
      </div>
      <p className="w-done" role="status">
        {done ? cfg.done : ''}
      </p>
    </>
  );
}

export function ShieldSection() {
  const stage = useStage();
  const cfg = stage.page.sections.shield;
  const [minutes, setMinutes] = useState(cfg?.minutes[0] ?? 3);
  if (!cfg) return null;
  return (
    <Section heading={cfg.heading} lead={cfg.lead}>
      <div className="card w-shield-card">
        <div className="seg" role="group" aria-label={cfg.minutes_label}>
          {cfg.minutes.map((m) => (
            <ToggleButton key={m} pressed={m === minutes} onClick={() => setMinutes(m)}>
              {template(cfg.min, { n: m })}
            </ToggleButton>
          ))}
        </div>
        <ShieldRun key={minutes} cfg={cfg} minutes={minutes} />
        <QuoteBlock quote={cfg.quote} size="sm" />
      </div>
    </Section>
  );
}
