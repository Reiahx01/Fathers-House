/**
 * The seven heavens as a stack you can climb: tap a heaven to open it, or pick what you need and it
 * takes you to the right one. "I've been here" marks build a personal familiarity map (device only).
 */

import { useState, type CSSProperties } from 'react';
import { useStage } from '../../pages/StageContext';
import { Section } from '../../components/Section';
import { ToggleButton } from '../../components/ToggleButton';
import { QuoteBlock } from '../../components/QuoteBlock';
import { RichText } from '../glossary/GlossaryContext';
import { useStoredState } from '../../hooks/useStoredState';
import { booleanRecord } from '../../core/guards';
import { template } from '../../core/format';

export function HeavensSection() {
  const stage = useStage();
  const cfg = stage.page.sections.heavens;
  const [cur, setCur] = useState(1);
  const [seen, setSeen] = useStoredState('h7:visited', booleanRecord);
  if (!cfg) return null;
  const h = cfg.heavens.find((x) => x.n === cur) ?? cfg.heavens[0];
  if (!h) return null;
  const count = cfg.heavens.filter((x) => seen[x.n]).length;
  return (
    <Section heading={cfg.heading} lead={cfg.lead}>
      <div className="chips h7-needs" role="group" aria-label={cfg.need_label}>
        {cfg.needs.map((n) => (
          <ToggleButton key={n.id} className="chip" pressed={cur === n.heaven} onClick={() => setCur(n.heaven)}>
            {n.label}
          </ToggleButton>
        ))}
      </div>
      <div className="h7">
        <ol className="h7-stack" aria-label={cfg.stack_label}>
          {[...cfg.heavens].reverse().map((x) => (
            <li key={x.n} style={{ '--lvl': x.n } as CSSProperties}>
              <ToggleButton className={`h7-band${seen[x.n] ? ' seen' : ''}`} pressed={cur === x.n} onClick={() => setCur(x.n)}>
                <span className="h7-num">{x.n}</span>
                <span className="h7-name">{x.name}</span>
                <span className="h7-label">{x.label}</span>
                {seen[x.n] ? <span aria-hidden="true"> ✨</span> : null}
              </ToggleButton>
            </li>
          ))}
        </ol>
        <div className="card h7-detail" aria-live="polite" style={{ '--lvl': h.n } as CSSProperties}>
          <p className="kicker">{template(cfg.pick_label, { n: h.n })}</p>
          <h3>
            {h.name} · {h.label}
          </h3>
          <dl className="h7-dl">
            <dt>{cfg.meaning_label}</dt>
            <dd>{h.meaning}</dd>
            <dt>{cfg.what_label}</dt>
            <dd>
              <RichText text={h.what} />
            </dd>
            <dt>{cfg.for_label}</dt>
            <dd>
              <RichText text={h.for} />
            </dd>
          </dl>
          {h.quote ? <QuoteBlock quote={h.quote} size="sm" /> : null}
          <div className="m-tried">
            <input id={`h7-seen-${h.n}`} type="checkbox" checked={Boolean(seen[h.n])} onChange={(e) => setSeen({ ...seen, [h.n]: e.target.checked })} />
            <label htmlFor={`h7-seen-${h.n}`}>{cfg.visited}</label>
          </div>
        </div>
      </div>
      <p className="small">
        {template(cfg.visited_count, { n: count, total: cfg.heavens.length })} {cfg.visited_note}
      </p>
    </Section>
  );
}
