/** Economy of El: this or that. The wealth of the wicked, or the wealth of his righteousness. */

import { useState } from 'react';
import { useStage } from '../../pages/StageContext';
import { Section } from '../../components/Section';
import { QuoteBlock } from '../../components/QuoteBlock';

type Pick = 'wicked' | 'righteous';

export function ChooseSection() {
  const cfg = useStage().page.sections.choose;
  const [pick, setPick] = useState<Pick | null>(null);
  if (!cfg) return null;
  const opt = (k: Pick, icon: string) => (
    <button type="button" className={`eo-door eo-${k}${pick === k ? ' on' : ''}${pick && pick !== k ? ' off' : ''}`} aria-pressed={pick === k} onClick={() => setPick(k)}>
      <span className="eo-icon" aria-hidden="true">
        {icon}
      </span>
      <span className="eo-label">{cfg[k].label}</span>
    </button>
  );
  return (
    <Section heading={cfg.heading} lead={cfg.lead}>
      <div className="card eo-card">
        <div className="eo-doors" role="group" aria-label={cfg.pick}>
          {opt('wicked', '🪙')}
          {opt('righteous', '👑')}
        </div>
        <p aria-live="polite">{pick ? cfg[pick].text : cfg.idle}</p>
        <p className="small ee-flag">{cfg.flag}</p>
        <QuoteBlock quote={cfg.quote} size="sm" />
      </div>
    </Section>
  );
}
