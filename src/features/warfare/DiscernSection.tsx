/** Discernment flip cards: read the situation, make a call, flip to see how he teaches it. */

import { useState } from 'react';
import { useStage } from '../../pages/StageContext';
import { Section } from '../../components/Section';
import { QuoteBlock } from '../../components/QuoteBlock';
import { RichText } from '../glossary/GlossaryContext';
import { useStoredState } from '../../hooks/useStoredState';
import { stringRecord } from '../../core/guards';
import { template } from '../../core/format';
import { scoreOf } from './warfareStore';

export function DiscernSection() {
  const stage = useStage();
  const cfg = stage.page.sections.discern;
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [i, setI] = useState(0);
  const [best, setBest] = useStoredState('w:discern:best', stringRecord);
  if (!cfg || !cfg.cards.length) return null;
  const key = Object.fromEntries(cfg.cards.map((c) => [c.id, c.answer]));
  const { done, right } = scoreOf(answers, key);
  const finished = i >= cfg.cards.length;
  const card = cfg.cards[Math.min(i, cfg.cards.length - 1)]!;
  const pick = answers[card.id];
  const flipped = pick !== undefined;
  const bestRight = Number(best.right ?? '0');
  const choose = (opt: string) => {
    if (flipped) return;
    const next = { ...answers, [card.id]: opt };
    setAnswers(next);
    const s = scoreOf(next, key);
    if (s.done === cfg.cards.length && s.right > bestRight) setBest({ right: String(s.right) });
  };
  const restart = () => {
    setAnswers({});
    setI(0);
  };
  return (
    <Section heading={cfg.heading} lead={cfg.lead}>
      <p className="w-score" aria-live="polite">
        {template(cfg.score, { right, done })}
        {bestRight ? ` · ${template(cfg.best, { n: bestRight, total: cfg.cards.length })}` : ''}
      </p>
      {finished ? (
        <div className="card w-flip-done">
          <p className="w-big">{template(cfg.done, { right, total: cfg.cards.length })}</p>
          <button className="primary" type="button" onClick={restart}>
            {cfg.again}
          </button>
        </div>
      ) : (
        <div className={`w-flip${flipped ? ' is-flipped' : ''}`}>
          <div className="w-flip-inner">
            <div className="card w-face w-front" aria-hidden={flipped}>
              <p className="small">{template(cfg.card_count, { i: i + 1, n: cfg.cards.length })}</p>
              <p className="w-prompt">
                <RichText text={card.prompt} />
              </p>
              <div className="row row-center">
                {card.options.map((o) => (
                  <button key={o.id} className="ghost w-opt" type="button" disabled={flipped} onClick={() => choose(o.id)}>
                    {o.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="card w-face w-back" aria-hidden={!flipped} aria-live="polite">
              {flipped ? (
                <>
                  <p className={`w-verdict ${pick === card.answer ? 'ok' : 'no'}`}>{pick === card.answer ? cfg.right : cfg.wrong}</p>
                  <p>
                    <RichText text={card.why} />
                  </p>
                  {card.quote ? <QuoteBlock quote={card.quote} size="sm" /> : null}
                  <div className="row row-center">
                    <button className="primary" type="button" onClick={() => setI(i + 1)}>
                      {cfg.next}
                    </button>
                  </div>
                </>
              ) : null}
            </div>
          </div>
        </div>
      )}
    </Section>
  );
}
