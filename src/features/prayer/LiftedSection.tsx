/**
 * Prayer page: reaching up or being picked up. A slider moves a figure from climbing a ladder to being
 * lifted; the words change with it. Nothing is saved.
 */

import { useId, useState, type CSSProperties } from 'react';
import { useStage } from '../../pages/StageContext';
import { Section } from '../../components/Section';
import { QuoteBlock } from '../../components/QuoteBlock';

export function LiftedSection() {
  const cfg = useStage().page.sections.lifted;
  const id = useId();
  const [v, setV] = useState(20);
  if (!cfg) return null;
  const stop = cfg.stops.reduce((best, s) => (Math.abs(s.at - v) < Math.abs(best.at - v) ? s : best), cfg.stops[0] ?? { at: 0, label: '', text: '' });
  return (
    <Section heading={cfg.heading} lead={cfg.lead}>
      <div className="card pl-card">
        <div className="pl-scene" aria-hidden="true" style={{ '--v': v / 100 } as CSSProperties}>
          <span className="pl-light" />
          <span className="pl-ladder" />
          <span className="pl-hand" />
          <span className="pl-me">🧍🏾</span>
        </div>
        <label htmlFor={id} className="small">
          {cfg.slider_label}
        </label>
        <input id={id} className="pl-range" type="range" min={0} max={100} value={v} aria-valuetext={stop.label} onChange={(e) => setV(Number(e.target.value))} />
        <div className="row pl-ends small" aria-hidden="true">
          <span>{cfg.left}</span>
          <span>{cfg.right}</span>
        </div>
        <div className="pl-text" aria-live="polite">
          <h3>{stop.label}</h3>
          <p>{stop.text}</p>
        </div>
        <QuoteBlock quote={cfg.quote} size="sm" />
      </div>
    </Section>
  );
}
