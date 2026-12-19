/** Economy of El: two ways money works. Malachi or Luke 6:38, or both at once (double-minded), with a fact check. */

import { useState } from 'react';
import { useStage } from '../../pages/StageContext';
import { Section } from '../../components/Section';
import { QuoteBlock } from '../../components/QuoteBlock';
import { ToggleButton } from '../../components/ToggleButton';

type Side = 'old' | 'new' | 'both';
const SIDES: readonly Side[] = ['old', 'new', 'both'];

export function TwoWaysSection() {
  const cfg = useStage().page.sections.twoways;
  const [side, setSide] = useState<Side>('old');
  if (!cfg) return null;
  const s = cfg[side];
  return (
    <Section heading={cfg.heading} lead={cfg.lead}>
      <div className="card et-card">
        <div className="seg" role="group" aria-label={cfg.pick}>
          {SIDES.map((k) => (
            <ToggleButton key={k} pressed={side === k} onClick={() => setSide(k)}>
              {cfg[k].label}
            </ToggleButton>
          ))}
        </div>
        <div className={`et-flip et-${side}`} aria-hidden="true">
          <div className="et-face et-face-old">
            <span className="et-big">🌾</span>
            <span>{cfg.old.label}</span>
          </div>
          <div className="et-face et-face-new">
            <span className="et-big">🤲🏾</span>
            <span>{cfg.new.label}</span>
          </div>
        </div>
        <div aria-live="polite" key={side}>
          {'tag' in s && s.tag ? <p className="small et-tag">{s.tag}</p> : null}
          <h3>{s.label}</h3>
          <p>{s.text}</p>
          <QuoteBlock quote={s.quote} size="sm" />
        </div>
        <details className="et-flags">
          <summary>{cfg.flags_heading}</summary>
          <ul className="small">
            {cfg.flags.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </details>
      </div>
    </Section>
  );
}
