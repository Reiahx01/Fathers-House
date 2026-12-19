/**
 * Seeing page: the ways seeing shows up, each with a small moving picture. Tap a way to read it, and
 * mark the ones that already work for you (saved on this device), because he teaches to honor those first.
 */

import { useState } from 'react';
import { useStage } from '../../pages/StageContext';
import { Section } from '../../components/Section';
import { QuoteBlock } from '../../components/QuoteBlock';
import { ToggleButton } from '../../components/ToggleButton';
import { useStoredState } from '../../hooks/useStoredState';
import { booleanRecord } from '../../core/guards';
import { template } from '../../core/format';

export function WaysSection() {
  const cfg = useStage().page.sections.ways;
  const [cur, setCur] = useState(0);
  const [works, setWorks] = useStoredState('seeing:works', booleanRecord);
  if (!cfg) return null;
  const w = cfg.ways[cur];
  const n = cfg.ways.filter((x) => works[x.id]).length;
  return (
    <Section heading={cfg.heading} lead={cfg.lead}>
      <ul className="sw-grid">
        {cfg.ways.map((x, i) => (
          <li key={x.id}>
            <button type="button" className={`sw-tile${i === cur ? ' on' : ''}${works[x.id] ? ' works' : ''}`} aria-pressed={i === cur} onClick={() => setCur(i)}>
              <span className={`sw-art sw-art-${x.art}`} aria-hidden="true">
                <span />
                <span />
                <span />
              </span>
              <span className="sw-name">{x.label}</span>
              {works[x.id] ? <span className="sw-mark">✓ {cfg.works_tag}</span> : null}
            </button>
          </li>
        ))}
      </ul>
      {w ? (
        <div className="card sw-card" aria-live="polite" key={w.id}>
          <h3>{w.label}</h3>
          <p>{w.text}</p>
          <ToggleButton className="chip" pressed={Boolean(works[w.id])} onClick={() => setWorks({ ...works, [w.id]: !works[w.id] })}>
            {works[w.id] ? `✓ ${cfg.works_on}` : cfg.works_off}
          </ToggleButton>
          {w.quote ? <QuoteBlock quote={w.quote} size="sm" /> : null}
        </div>
      ) : null}
      <p className="small sw-count" role="status">
        {n ? template(cfg.count, { n }) : cfg.none}
      </p>
    </Section>
  );
}
