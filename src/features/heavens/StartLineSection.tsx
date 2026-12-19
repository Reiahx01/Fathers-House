/** Heavens page: finish line or starting line? Flip the track: heaven moves from the end of the road to its start. */

import { useState } from 'react';
import { useStage } from '../../pages/StageContext';
import { Section } from '../../components/Section';
import { ToggleButton } from '../../components/ToggleButton';
import { QuoteBlock } from '../../components/QuoteBlock';

export function StartLineSection() {
  const cfg = useStage().page.sections.startline;
  const [his, setHis] = useState(false);
  if (!cfg) return null;
  return (
    <Section heading={cfg.heading} lead={cfg.lead}>
      <div className="card hs-card">
        <div className={`hs-track${his ? ' his' : ''}`} aria-hidden="true">
          <span className="hs-gate">✨</span>
          <span className="hs-road" />
          <span className="hs-runner">🏃🏾</span>
          <span className="hs-earth">🌍</span>
        </div>
        <div className="seg" role="group" aria-label={cfg.pick}>
          <ToggleButton pressed={!his} onClick={() => setHis(false)}>
            🏁 {cfg.old_label}
          </ToggleButton>
          <ToggleButton pressed={his} onClick={() => setHis(true)}>
            🚀 {cfg.his_label}
          </ToggleButton>
        </div>
        <p aria-live="polite">{his ? cfg.his_text : cfg.old_text}</p>
        <QuoteBlock quote={cfg.quote} size="sm" />
      </div>
    </Section>
  );
}
