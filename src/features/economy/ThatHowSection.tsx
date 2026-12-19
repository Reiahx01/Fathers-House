/** Economy of El: that, not how. Pick what you're trusting for; let go and the "how" cards fly off with the ravens. */

import { useState } from 'react';
import { useStage } from '../../pages/StageContext';
import { Section } from '../../components/Section';
import { QuoteBlock } from '../../components/QuoteBlock';
import { ToggleButton } from '../../components/ToggleButton';

export function ThatHowSection() {
  const cfg = useStage().page.sections.thathow;
  const [pick, setPick] = useState<string | null>(null);
  const [released, setReleased] = useState(false);
  if (!cfg) return null;
  const msg = !pick ? cfg.idle : released ? cfg.released : cfg.held;
  return (
    <Section heading={cfg.heading} lead={cfg.lead}>
      <div className="card eh-card">
        <div className="chips" role="group" aria-label={cfg.pick}>
          {cfg.outcomes.map((o) => (
            <ToggleButton
              key={o}
              className="chip"
              pressed={pick === o}
              onClick={() => {
                setPick(o);
                setReleased(false);
              }}
            >
              {o}
            </ToggleButton>
          ))}
        </div>
        <div className={`eh-scene${released ? ' released' : ''}${pick ? ' picked' : ''}`} aria-hidden="true">
          <span className="eh-that">{pick ?? '…'}</span>
          <ul className="eh-hows">
            {cfg.hows.map((h, i) => (
              <li key={h} style={{ animationDelay: `${i * 120}ms` }}>
                <span className="eh-raven">🐦</span> {h}
              </li>
            ))}
          </ul>
        </div>
        <p className="small sr-only">
          {cfg.hows_label}: {cfg.hows.join(', ')}
        </p>
        <div className="row row-center">
          {released ? (
            <button className="ghost" type="button" onClick={() => { setPick(null); setReleased(false); }}>
              {cfg.again}
            </button>
          ) : (
            <button className="primary" type="button" disabled={!pick} onClick={() => setReleased(true)}>
              🕊️ {cfg.let_go}
            </button>
          )}
        </div>
        <p aria-live="polite">{msg}</p>
        <p className="small ee-flag">{cfg.flag}</p>
        <QuoteBlock quote={cfg.quote} size="sm" />
      </div>
    </Section>
  );
}
