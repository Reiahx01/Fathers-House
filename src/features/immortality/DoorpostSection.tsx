/** Immortality page: the Passover doorpost. Mark the door, then watch the shadow pass over. */

import { useState } from 'react';
import { useStage } from '../../pages/StageContext';
import { Section } from '../../components/Section';
import { QuoteBlock } from '../../components/QuoteBlock';

export function DoorpostSection() {
  const cfg = useStage().page.sections.doorpost;
  const [covered, setCovered] = useState(false);
  const [run, setRun] = useState(0);
  if (!cfg) return null;
  return (
    <Section heading={cfg.heading} lead={cfg.lead}>
      <div className="card id-card">
        <div className={`id-scene${covered ? ' covered' : ''}${run ? ' passing' : ''}`} key={run} aria-hidden="true">
          <span className="id-shadow" />
          <span className="id-door">
            <span className="id-lintel" />
            <span className="id-light" />
          </span>
        </div>
        <div className="row row-center">
          <button className="ghost" type="button" aria-pressed={covered} onClick={() => setCovered(!covered)}>
            {covered ? `✓ ${cfg.covered_on}` : cfg.covered_off}
          </button>
          <button className="primary" type="button" onClick={() => setRun(run + 1)}>
            {cfg.pass}
          </button>
        </div>
        <p aria-live="polite">{run ? (covered ? cfg.after_covered : cfg.after_open) : cfg.idle}</p>
        <QuoteBlock quote={cfg.quote} size="sm" />
      </div>
    </Section>
  );
}
