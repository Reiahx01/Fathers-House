/**
 * Starter Pack: "The temple you are." The three courts drawn as nested rooms (outer = body,
 * inner = soul, innermost = spirit). The rooms are sibling buttons layered on top of each other.
 */

import { useState } from 'react';
import { useStage } from '../../pages/StageContext';
import { Section } from '../../components/Section';
import { QuoteBlock } from '../../components/QuoteBlock';

export function TempleSection() {
  const cfg = useStage().page.sections.temple;
  const [cur, setCur] = useState(2);
  if (!cfg) return null;
  const c = cfg.courts[cur];
  return (
    <Section heading={cfg.heading} lead={cfg.lead}>
      <div className="card sp-temple">
        <div className="sp-tmap" role="group" aria-label={cfg.pick}>
          {cfg.courts.map((x, i) => (
            <button key={x.id} type="button" className={`sp-court sp-court-${x.id}`} aria-pressed={i === cur} onClick={() => setCur(i)}>
              <span className="sp-court-label">
                <span aria-hidden="true">{x.icon} </span>
                {x.label}
                <span className="sp-court-part"> · {x.part}</span>
              </span>
            </button>
          ))}
        </div>
        {c ? (
          <div className="sp-text" aria-live="polite">
            <h3>
              <span aria-hidden="true">{c.icon} </span>
              {c.label} · {c.part}
            </h3>
            <p>{c.text}</p>
          </div>
        ) : null}
        <QuoteBlock quote={c?.quote ?? cfg.quote} size="sm" />
        <p className="small sp-flag">{cfg.flag}</p>
      </div>
    </Section>
  );
}
