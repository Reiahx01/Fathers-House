/** Warfare page: volume or authority? Turning up the volume does nothing; speaking with authority sends it off. */

import { useId, useState, type CSSProperties } from 'react';
import { useStage } from '../../pages/StageContext';
import { Section } from '../../components/Section';
import { QuoteBlock } from '../../components/QuoteBlock';

export function VolumeSection() {
  const cfg = useStage().page.sections.volume;
  const id = useId();
  const [vol, setVol] = useState(20);
  const [gone, setGone] = useState(false);
  if (!cfg) return null;
  return (
    <Section heading={cfg.heading} lead={cfg.lead}>
      <div className="card wv-card">
        <div className={`wv-scene${gone ? ' gone' : ''}`} style={{ '--v': vol / 100 } as CSSProperties} aria-hidden="true">
          <span className="wv-me">🧍🏾</span>
          <span className="wv-waves">
            <span />
            <span />
            <span />
          </span>
          <span className="wv-shadow" />
        </div>
        <label htmlFor={id} className="small">
          {cfg.slider_label}
        </label>
        <input
          id={id}
          className="pl-range"
          type="range"
          min={0}
          max={100}
          value={vol}
          onChange={(e) => {
            setVol(Number(e.target.value));
            setGone(false);
          }}
        />
        <div className="row row-center">
          <button className="primary" type="button" onClick={() => setGone(!gone)}>
            {gone ? cfg.again : `👑 ${cfg.speak}`}
          </button>
        </div>
        <p aria-live="polite">{gone ? cfg.gone_text : vol > 60 ? cfg.loud_text : cfg.idle_text}</p>
        <QuoteBlock quote={cfg.quote} size="sm" />
      </div>
    </Section>
  );
}
