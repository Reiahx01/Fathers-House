/** Economy of El: the empire as three tiers (emperor, kings, you). Tap a tier to read it. */

import { useState } from 'react';
import { useStage } from '../../pages/StageContext';
import { Section } from '../../components/Section';
import { QuoteBlock } from '../../components/QuoteBlock';

export function EmpireSection() {
  const cfg = useStage().page.sections.empire;
  const [cur, setCur] = useState(0);
  if (!cfg) return null;
  const t = cfg.tiers[cur];
  return (
    <Section heading={cfg.heading} lead={cfg.lead}>
      <div className="card ee-card">
        <div role="group" aria-label={cfg.pick}>
        <ol className="ee-tiers">
          {cfg.tiers.map((x, i) => (
            <li key={x.id}>
              <button type="button" className={`ee-tier ee-tier-${i}`} aria-pressed={i === cur} onClick={() => setCur(i)}>
                <span className="ee-icon" aria-hidden="true">
                  {x.icon}
                </span>
                <span className="ee-label">{x.label}</span>
                <span className="ee-style">{x.style}</span>
              </button>
            </li>
          ))}
        </ol>
        </div>
        {t ? (
          <div className="ee-text" aria-live="polite" key={t.id}>
            <h3>
              <span aria-hidden="true">{t.icon} </span>
              {t.label}
            </h3>
            <p>{t.text}</p>
          </div>
        ) : null}
        <p className="small ee-flag">{cfg.flag}</p>
        <QuoteBlock quote={cfg.quote} size="sm" />
      </div>
    </Section>
  );
}
