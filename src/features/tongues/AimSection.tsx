/**
 * Tongues page: aim it. Without a focus the sparks drift and pile up; give it a goal (typed here, never
 * saved) and they stream to it.
 */

import { useId, useState, type CSSProperties } from 'react';
import { useStage } from '../../pages/StageContext';
import { Section } from '../../components/Section';
import { QuoteBlock } from '../../components/QuoteBlock';
import { ToggleButton } from '../../components/ToggleButton';

/** Loose spots across the lower field, and spots bunched at the target on the right. */
const SPARKS = Array.from({ length: 12 }, (_, k) => ({
  k,
  style: { '--k': k, '--x0': `${8 + ((k * 37) % 84)}%`, '--y0': `${55 + ((k * 23) % 40)}%`, '--x1': `${84 - (k % 3) * 3}%`, '--y1': `${42 + (k % 4) * 3}%` } as CSSProperties,
}));

export function AimSection() {
  const cfg = useStage().page.sections.aim;
  const id = useId();
  const [aimed, setAimed] = useState(false);
  const [goal, setGoal] = useState('');
  if (!cfg) return null;
  return (
    <Section heading={cfg.heading} lead={cfg.lead}>
      <div className="card ta-card">
        <div className={`ta-field${aimed ? ' aimed' : ''}`} aria-hidden="true">
          {SPARKS.map((p) => (
            <span key={p.k} className="ta-spark" style={p.style} />
          ))}
          <span className="ta-target">{aimed ? goal.trim() || cfg.goal_default : ''}</span>
        </div>
        <div className="seg" role="group" aria-label={cfg.pick}>
          <ToggleButton pressed={!aimed} onClick={() => setAimed(false)}>
            {cfg.loose}
          </ToggleButton>
          <ToggleButton pressed={aimed} onClick={() => setAimed(true)}>
            {cfg.focused}
          </ToggleButton>
        </div>
        <label htmlFor={id} className="small">
          {cfg.goal_label}
        </label>
        <input id={id} className="ta-goal" type="text" maxLength={60} value={goal} placeholder={cfg.goal_placeholder} onChange={(e) => setGoal(e.target.value)} />
        <p aria-live="polite">{aimed ? cfg.focused_text : cfg.loose_text}</p>
        <p className="small">{cfg.note}</p>
        <QuoteBlock quote={cfg.quote} size="sm" />
      </div>
    </Section>
  );
}
