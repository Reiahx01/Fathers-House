/**
 * Starter Pack: "You're three, not one." A figure with three glowing layers (body, soul, spirit).
 * Tap a part for its world, its court in the temple and the door it opens, or see all three.
 * Opening the page also marks the home tile as visited (device only).
 */

import { useEffect, useState } from 'react';
import { useApp } from '../../app/AppContext';
import { useStage } from '../../pages/StageContext';
import { Section } from '../../components/Section';
import { QuoteBlock } from '../../components/QuoteBlock';
import { VISITED_KEY } from './starterStore';

type Pick = 'all' | 'body' | 'soul' | 'spirit';

export function TrioSection() {
  const cfg = useStage().page.sections.trio;
  const { store } = useApp();
  const [cur, setCur] = useState<Pick>('all');
  useEffect(() => {
    store.set(VISITED_KEY, true);
  }, [store]);
  if (!cfg) return null;
  const part = cfg.parts.find((p) => p.id === cur);
  return (
    <Section heading={cfg.heading} lead={cfg.lead}>
      <div className="card sp-trio">
        <div className={`sp-figure is-${cur}`} aria-hidden="true">
          <span className="sp-layer sp-l-body" />
          <span className="sp-layer sp-l-soul" />
          <span className="sp-layer sp-l-spirit" />
          <span className="sp-person">🧍🏾</span>
          {cfg.parts.map((p) => (
            <span key={p.id} className={`sp-tag sp-tag-${p.id}`}>
              {p.label}
            </span>
          ))}
        </div>
        <div className="chips sp-pick" role="group" aria-label={cfg.pick}>
          {cfg.parts.map((p) => (
            <button key={p.id} type="button" className={`chip sp-chip-${p.id}`} aria-pressed={cur === p.id} onClick={() => setCur(p.id)}>
              <span aria-hidden="true">{p.icon} </span>
              {p.label}
            </button>
          ))}
          <button type="button" className="chip" aria-pressed={cur === 'all'} onClick={() => setCur('all')}>
            <span aria-hidden="true">🔺 </span>
            {cfg.all}
          </button>
        </div>
        <div className="sp-text" aria-live="polite">
          {part ? (
            <>
              <h3>
                <span aria-hidden="true">{part.icon} </span>
                {part.label}
              </h3>
              <dl className="sp-facts">
                <div>
                  <dt>{cfg.world_label}</dt>
                  <dd>{part.world}</dd>
                </div>
                <div>
                  <dt>{cfg.court_label}</dt>
                  <dd>{part.court}</dd>
                </div>
                <div>
                  <dt>{cfg.door_label}</dt>
                  <dd>{part.door}</dd>
                </div>
              </dl>
              <p>{part.text}</p>
            </>
          ) : (
            <>
              <h3>
                <span aria-hidden="true">🔺 </span>
                {cfg.all}
              </h3>
              <p>{cfg.all_text}</p>
            </>
          )}
        </div>
        <QuoteBlock quote={part ? part.quote : cfg.all_quote} size="sm" />
        <p className="small sp-flag">{cfg.flag}</p>
      </div>
    </Section>
  );
}
