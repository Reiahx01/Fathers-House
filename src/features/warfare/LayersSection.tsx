/**
 * Spiritual warfare page: "Peel the layers." Rings around a figure, outermost first: what shows, what's
 * underneath, the strong man, the open door. Peel one ring at a time, then compare a wounded soul with a demon.
 */

import { useState, type CSSProperties } from 'react';
import { useStage } from '../../pages/StageContext';
import { Section } from '../../components/Section';
import { QuoteBlock } from '../../components/QuoteBlock';
import { RichText } from '../glossary/GlossaryContext';
import { template } from '../../core/format';

export function LayersSection() {
  const cfg = useStage().page.sections.layers;
  const [depth, setDepth] = useState(0);
  if (!cfg) return null;
  const total = cfg.layers.length;
  const layer = cfg.layers[Math.min(depth, total - 1)];
  return (
    <Section heading={cfg.heading} lead={cfg.lead}>
      <div className="card w-layers">
        <div className="w-onion" aria-hidden="true">
          {cfg.layers.map((l, i) => (
            <span
              key={l.id}
              className={`w-ring${i < depth ? ' is-peeled' : ''}${i === depth ? ' is-here' : ''}`}
              style={{ '--i': i, '--n': total } as CSSProperties}
            />
          ))}
          <span className="w-core">✦</span>
        </div>
        {layer ? (
          <div className="w-layer" aria-live="polite">
            <p className="kicker">{template(cfg.step, { n: depth + 1, total })}</p>
            <h3>{layer.label}</h3>
            <p>
              <RichText text={layer.text} />
            </p>
          </div>
        ) : null}
        <div className="row row-center">
          <button className="ghost" type="button" disabled={depth === 0} onClick={() => setDepth(depth - 1)}>
            {cfg.back}
          </button>
          {depth < total - 1 ? (
            <button className="primary" type="button" onClick={() => setDepth(depth + 1)}>
              {cfg.peel}
            </button>
          ) : (
            <button className="ghost" type="button" onClick={() => setDepth(0)}>
              {cfg.start_over}
            </button>
          )}
        </div>
        <h3>{cfg.tells_heading}</h3>
        <div className="w-tells">
          {cfg.tells.map((t) => (
            <div key={t.label} className="w-tell">
              <h4>{t.label}</h4>
              <p>
                <RichText text={t.text} />
              </p>
            </div>
          ))}
        </div>
        <QuoteBlock quote={cfg.quote} size="sm" />
      </div>
    </Section>
  );
}
