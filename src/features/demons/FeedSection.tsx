/**
 * Demons & Nephilim page: "Feed it or starve it." Tick what's going on in you today; the shadow grows on
 * what feeds it and shrinks on what starves it. Nothing is saved.
 */

import { useState, type CSSProperties } from 'react';
import { useStage } from '../../pages/StageContext';
import { Section } from '../../components/Section';
import { ToggleButton } from '../../components/ToggleButton';
import { QuoteBlock } from '../../components/QuoteBlock';
import { shadowSize } from './feedMeter';

export function FeedSection() {
  const cfg = useStage().page.sections.feed;
  const [on, setOn] = useState<Record<string, boolean>>({});
  if (!cfg) return null;
  const fed = cfg.states.filter((s) => s.feeds && on[s.id]).length;
  const starved = cfg.states.filter((s) => !s.feeds && on[s.id]).length;
  const size = shadowSize(fed, starved);
  const msg = fed === 0 && starved === 0 ? cfg.idle : size > 1 ? cfg.fed : size < 1 ? cfg.starving : cfg.even;
  const group = (feeds: boolean) => (
    <div className="dn-col">
      <h3>{feeds ? cfg.feeds_label : cfg.starves_label}</h3>
      <div className="chips" role="group" aria-label={feeds ? cfg.feeds_label : cfg.starves_label}>
        {cfg.states
          .filter((s) => s.feeds === feeds)
          .map((s) => (
            <ToggleButton key={s.id} className={`chip ${feeds ? 'dn-feeds' : 'dn-starves'}`} pressed={on[s.id] === true} onClick={() => setOn({ ...on, [s.id]: !on[s.id] })}>
              {s.label}
            </ToggleButton>
          ))}
      </div>
    </div>
  );
  return (
    <Section heading={cfg.heading} lead={cfg.lead}>
      <div className="card dn-feed">
        <div className="dn-stage" aria-hidden="true">
          <span className="dn-shadow" style={{ '--s': size } as CSSProperties} />
          <span className="dn-light" style={{ '--l': Math.min(1, starved / 4) } as CSSProperties} />
        </div>
        <p className="w-door-count" role="status">
          {msg}
        </p>
        <div className="dn-cols">
          {group(true)}
          {group(false)}
        </div>
        <div className="row">
          <button className="ghost" type="button" onClick={() => setOn({})}>
            {cfg.reset}
          </button>
          <span className="small">{cfg.note}</span>
        </div>
        <QuoteBlock quote={cfg.quote} size="sm" />
      </div>
    </Section>
  );
}
