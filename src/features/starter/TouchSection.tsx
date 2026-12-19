/**
 * Starter Pack: "Three touches." Sort everyday moments into body, soul or spirit, one at a time,
 * after his seminar demonstration. Written for the site; never saved.
 */

import { useState } from 'react';
import { useStage } from '../../pages/StageContext';
import { Section } from '../../components/Section';
import { QuoteBlock } from '../../components/QuoteBlock';
import { template } from '../../core/format';

type Part = 'body' | 'soul' | 'spirit';
const PARTS: readonly Part[] = ['body', 'soul', 'spirit'];

export function TouchSection() {
  const cfg = useStage().page.sections.touch;
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<Part | null>(null);
  const [solved, setSolved] = useState(0);
  if (!cfg) return null;
  const items = cfg.items;
  const done = i >= items.length;
  const item = items[i];
  const right = item !== undefined && picked === item.answer;

  const pick = (p: Part) => {
    if (!item || right) return;
    setPicked(p);
    if (p === item.answer) setSolved(solved + 1);
  };
  const next = () => {
    setI(i + 1);
    setPicked(null);
  };
  const again = () => {
    setI(0);
    setPicked(null);
    setSolved(0);
  };

  return (
    <Section heading={cfg.heading} lead={cfg.lead}>
      <div className="card sp-touch">
        <p className="small muted">{cfg.note}</p>
        <p className="small" role="status">
          {template(cfg.score, { n: solved, total: items.length })}
        </p>
        <ol className="sp-touch-dots" aria-hidden="true">
          {items.map((x, k) => (
            <li key={x.text} className={k < i ? 'past' : k === i ? 'now' : undefined} />
          ))}
        </ol>
        {done ? (
          <div className="sp-text">
            <p>{cfg.done}</p>
            <div className="row row-center">
              <button className="primary" type="button" onClick={again}>
                {cfg.again}
              </button>
            </div>
          </div>
        ) : item ? (
          <>
            <p className="sp-moment">{item.text}</p>
            <div className="row row-center sp-parts" role="group" aria-label={cfg.pick}>
              {PARTS.map((p) => (
                <button key={p} type="button" className={`ghost sp-part sp-part-${p}${picked === p ? (right ? ' is-right' : ' is-wrong') : ''}`} aria-pressed={picked === p} onClick={() => pick(p)}>
                  {cfg.parts[p]}
                </button>
              ))}
            </div>
            <p className="sp-feedback" aria-live="polite">
              {picked === null ? '' : right ? `✓ ${cfg.right}. ${item.why}` : cfg.not_quite}
            </p>
            {right ? (
              <div className="row row-center">
                <button className="primary" type="button" onClick={next}>
                  {cfg.next} →
                </button>
              </div>
            ) : null}
          </>
        ) : null}
        <QuoteBlock quote={cfg.quote} size="sm" />
        <QuoteBlock quote={cfg.quote2} size="sm" />
      </div>
    </Section>
  );
}
