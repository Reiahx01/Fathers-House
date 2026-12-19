/** Seeing page: how it grew for him, as a path that lights up step by step. */

import { useState } from 'react';
import { useStage } from '../../pages/StageContext';
import { Section } from '../../components/Section';
import { QuoteBlock } from '../../components/QuoteBlock';
import { template } from '../../core/format';

export function GrowthSection() {
  const cfg = useStage().page.sections.growth;
  const [i, setI] = useState(0);
  if (!cfg) return null;
  const s = cfg.steps[i];
  return (
    <Section heading={cfg.heading} lead={cfg.lead}>
      <div className="card sg-card">
        <ol className="sg-line" aria-hidden="true">
          {cfg.steps.map((x, j) => (
            <li key={x.label} className={j === i ? 'now' : j < i ? 'past' : undefined}>
              <span className="sg-dot">{x.icon}</span>
              <span className="sg-label">{x.label}</span>
            </li>
          ))}
        </ol>
        {s ? (
          <div aria-live="polite" key={i}>
            <p className="small">{template(cfg.step, { i: i + 1, n: cfg.steps.length })}</p>
            <h3>
              <span aria-hidden="true">{s.icon} </span>
              {s.label}
            </h3>
            <p>{s.text}</p>
          </div>
        ) : null}
        <div className="row row-center">
          <button className="ghost" type="button" disabled={i === 0} onClick={() => setI(i - 1)}>
            ← {cfg.back}
          </button>
          {i < cfg.steps.length - 1 ? (
            <button className="primary" type="button" onClick={() => setI(i + 1)}>
              {cfg.next} →
            </button>
          ) : (
            <button className="primary" type="button" onClick={() => setI(0)}>
              {cfg.again}
            </button>
          )}
        </div>
        <QuoteBlock quote={cfg.quote} size="sm" />
      </div>
    </Section>
  );
}
