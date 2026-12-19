/**
 * The teaching cards as a path of glowing stones: tap a stone (or step along) to open that card.
 * Stones you've opened stay lit on this device. "Show all" lists every card as before.
 */

import { useState, type CSSProperties } from 'react';
import { useStage } from '../../pages/StageContext';
import { Section } from '../../components/Section';
import { QuoteBlock } from '../../components/QuoteBlock';
import { RichText } from '../glossary/GlossaryContext';
import { useStoredState } from '../../hooks/useStoredState';
import { booleanRecord } from '../../core/guards';
import { template } from '../../core/format';
import type { CardsCopy } from '../../content/types';

export function CardPath({ cfg }: { cfg: CardsCopy }) {
  const stage = useStage();
  const cards = stage.cards;
  const [cur, setCur] = useState(0);
  const [all, setAll] = useState(false);
  const [seen, setSeen] = useStoredState(`cards:${stage.slug}`, booleanRecord);
  const open = (i: number) => {
    setCur(i);
    const t = cards[i]?.title;
    if (t && !seen[t]) setSeen({ ...seen, [t]: true });
  };
  const c = cards[cur];
  const n = cards.filter((x, i) => seen[x.title] || i === cur).length;
  return (
    <Section heading={cfg.heading} lead={cfg.lead}>
      <div className="row cp-top">
        <p className="small" role="status">
          {template(cfg.progress ?? '{n} / {total}', { n, total: cards.length })}
        </p>
        <button className="linkish small" type="button" onClick={() => setAll(!all)}>
          {all ? cfg.one ?? 'One at a time' : cfg.all ?? 'Show all'}
        </button>
      </div>
      {all ? (
        cards.map((x) => (
          <article className="card" key={x.title}>
            <h3>{x.title}</h3>
            <p>
              <RichText text={x.summary} />
            </p>
            <QuoteBlock quote={x.quote} size="sm" />
          </article>
        ))
      ) : (
        <>
          <ol className="cp-path" aria-label={cfg.path_label ?? cfg.heading}>
            {cards.map((x, i) => (
              <li key={x.title} style={{ '--dy': `${Math.round(Math.sin(i * 1.1) * 10)}px` } as CSSProperties}>
                <button
                  type="button"
                  className={`cp-stone${i === cur ? ' on' : ''}${seen[x.title] || i === cur ? ' seen' : ''}`}
                  aria-current={i === cur ? 'step' : undefined}
                  aria-label={`${i + 1}. ${x.title}`}
                  onClick={() => open(i)}
                >
                  <span aria-hidden="true">{i + 1}</span>
                </button>
                <span className="cp-name" aria-hidden="true">
                  {x.title}
                </span>
              </li>
            ))}
          </ol>
          {c ? (
            <article className="card cp-card" key={c.title} aria-live="polite">
              <p className="small">{template(cfg.step ?? '{i} of {n}', { i: cur + 1, n: cards.length })}</p>
              <h3>{c.title}</h3>
              <p>
                <RichText text={c.summary} />
              </p>
              <QuoteBlock quote={c.quote} size="sm" />
              <div className="row row-center">
                <button className="ghost" type="button" disabled={cur === 0} onClick={() => open(cur - 1)}>
                  ← {cfg.prev ?? 'Back'}
                </button>
                <button className="primary" type="button" disabled={cur >= cards.length - 1} onClick={() => open(cur + 1)}>
                  {cfg.next ?? 'Next'} →
                </button>
              </div>
            </article>
          ) : null}
        </>
      )}
    </Section>
  );
}
