/**
 * Prayer page: "Pray in this manner." Three rings, innermost first: begin with the Father, who already
 * has what you need, then let it move out to heaven and to earth. Tap a ring, or let it flow outward.
 */

import { useEffect, useState } from 'react';
import { useStage } from '../../pages/StageContext';
import { Section } from '../../components/Section';
import { QuoteBlock } from '../../components/QuoteBlock';

export function BlueprintSection() {
  const cfg = useStage().page.sections.blueprint;
  const [cur, setCur] = useState(0);
  const [flowing, setFlowing] = useState(false);
  const n = cfg?.rings.length ?? 0;
  useEffect(() => {
    if (!flowing) return;
    if (cur >= n - 1) {
      setFlowing(false);
      return;
    }
    const id = window.setTimeout(() => setCur((c) => c + 1), 2600);
    return () => window.clearTimeout(id);
  }, [flowing, cur, n]);
  if (!cfg) return null;
  const r = cfg.rings[cur];
  return (
    <Section heading={cfg.heading} lead={cfg.lead}>
      <div className="card pb-card">
        <div className="pb-rings" role="group" aria-label={cfg.rings_label}>
          {cfg.rings.map((_, i) => i).reverse().map((i) => {
            const x = cfg.rings[i];
            if (!x) return null;
            return (
              <button
                key={x.id}
                type="button"
                className={`pb-ring pb-ring-${i}${i === cur ? ' on' : ''}${i < cur ? ' lit' : ''}`}
                aria-pressed={i === cur}
                onClick={() => {
                  setFlowing(false);
                  setCur(i);
                }}
              >
                <span className="pb-ring-label">
                  <span aria-hidden="true">{x.icon} </span>
                  {x.label}
                </span>
              </button>
            );
          })}
        </div>
        <div className="row row-center">
          <button
            className="primary"
            type="button"
            onClick={() => {
              setCur(0);
              setFlowing(!flowing);
            }}
          >
            {flowing ? cfg.stop : cfg.flow}
          </button>
        </div>
        {r ? (
          <div className="pb-text" aria-live="polite" key={r.id}>
            <h3>
              <span aria-hidden="true">{r.icon} </span>
              {r.label}
            </h3>
            <p>{r.text}</p>
          </div>
        ) : null}
        <QuoteBlock quote={cfg.quote} size="sm" />
      </div>
    </Section>
  );
}
