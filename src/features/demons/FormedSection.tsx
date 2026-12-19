/** Demons page: "some are made by us." More people thinking the same fear gives it form; change the thought and it fades. */

import { useId, useState, type CSSProperties } from 'react';
import { useStage } from '../../pages/StageContext';
import { Section } from '../../components/Section';
import { QuoteBlock } from '../../components/QuoteBlock';

const MINDS = Array.from({ length: 16 }, (_, i) => i);

export function FormedSection() {
  const cfg = useStage().page.sections.formed;
  const id = useId();
  const [n, setN] = useState(3);
  const [turned, setTurned] = useState(false);
  if (!cfg) return null;
  const shape = turned ? 0 : n / MINDS.length;
  const msg = turned ? cfg.turned : n <= 3 ? cfg.few : n <= 10 ? cfg.some : cfg.many;
  return (
    <Section heading={cfg.heading} lead={cfg.lead}>
      <div className="card df-card">
        <div className={`df-scene${turned ? ' turned' : ''}`} style={{ '--f': shape } as CSSProperties} aria-hidden="true">
          <span className="df-form" />
          {MINDS.map((i) => (
            <span
              key={i}
              className={`df-mind${i < n ? ' on' : ''}`}
              style={{ left: `${6 + (i % 8) * 12.5}%`, top: i < 8 ? '8%' : '80%' } as CSSProperties}
            />
          ))}
        </div>
        <label htmlFor={id} className="small">
          {cfg.slider_label}
        </label>
        <input
          id={id}
          className="pl-range"
          type="range"
          min={1}
          max={MINDS.length}
          value={n}
          onChange={(e) => {
            setN(Number(e.target.value));
            setTurned(false);
          }}
        />
        <div className="row row-center">
          <button className="primary" type="button" aria-pressed={turned} onClick={() => setTurned(!turned)}>
            {turned ? cfg.again : cfg.turn}
          </button>
        </div>
        <p aria-live="polite">{msg}</p>
        <QuoteBlock quote={cfg.quote} size="sm" />
      </div>
    </Section>
  );
}
