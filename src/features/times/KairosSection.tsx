/** Times page: chronos and kairos. The clock ticks along; switch to kairos and time stills into one bright, appointed moment. */

import { useEffect, useState, type CSSProperties } from 'react';
import { useStage } from '../../pages/StageContext';
import { Section } from '../../components/Section';
import { ToggleButton } from '../../components/ToggleButton';
import { QuoteBlock } from '../../components/QuoteBlock';

export function KairosSection() {
  const cfg = useStage().page.sections.kairos;
  const [kairos, setKairos] = useState(false);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (kairos) return;
    const id = window.setInterval(() => setTick((x) => (x + 1) % 60), 1000);
    return () => window.clearInterval(id);
  }, [kairos]);
  if (!cfg) return null;
  return (
    <Section heading={cfg.heading} lead={cfg.lead}>
      <div className="card tk-card">
        <div className={`tk-face${kairos ? ' kairos' : ''}`} aria-hidden="true">
          <span className="tk-hand" style={{ '--a': `${tick * 6}deg` } as CSSProperties} />
          <span className="tk-burst" />
        </div>
        <div className="seg" role="group" aria-label={cfg.pick}>
          <ToggleButton pressed={!kairos} onClick={() => setKairos(false)}>
            ⏱️ {cfg.chronos_label}
          </ToggleButton>
          <ToggleButton pressed={kairos} onClick={() => setKairos(true)}>
            ✨ {cfg.kairos_label}
          </ToggleButton>
        </div>
        <p aria-live="polite">{kairos ? cfg.kairos_text : cfg.chronos_text}</p>
        <QuoteBlock quote={cfg.quote} size="sm" />
      </div>
    </Section>
  );
}
