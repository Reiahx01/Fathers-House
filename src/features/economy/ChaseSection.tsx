/** Economy of El: chasing or resting. Chase and the coins run off; rest and they drift back round you. */

import { useId, useState, type CSSProperties } from 'react';
import { useStage } from '../../pages/StageContext';
import { Section } from '../../components/Section';
import { QuoteBlock } from '../../components/QuoteBlock';

/** Where each coin sits when you're chasing (scattered away) and at rest (gathered round). A drawing choice. */
const COINS = Array.from({ length: 9 }, (_, k) => {
  const a = (k / 9) * Math.PI * 2;
  return {
    k,
    style: {
      '--x0': `${78 + ((k * 7) % 18)}%`,
      '--y0': `${12 + ((k * 23) % 70)}%`,
      '--x1': `${30 + Math.cos(a) * 16}%`,
      '--y1': `${52 + Math.sin(a) * 26}%`,
      '--d': `${k * 60}ms`,
    } as CSSProperties,
  };
});

export function ChaseSection() {
  const cfg = useStage().page.sections.chase;
  const id = useId();
  const [v, setV] = useState(10);
  if (!cfg) return null;
  const stop = cfg.stops.reduce((best, s) => (Math.abs(s.at - v) < Math.abs(best.at - v) ? s : best), cfg.stops[0] ?? { at: 0, label: '', text: '' });
  return (
    <Section heading={cfg.heading} lead={cfg.lead}>
      <div className="card ec-card">
        <div className={`ec-scene${v >= 60 ? ' rest' : ''}`} style={{ '--v': v / 100 } as CSSProperties} aria-hidden="true">
          <span className="ec-glow" />
          <span className="ec-me">{v >= 60 ? '🧘🏾' : '🏃🏾'}</span>
          {COINS.map((c) => (
            <span key={c.k} className="ec-coin" style={c.style} />
          ))}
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
