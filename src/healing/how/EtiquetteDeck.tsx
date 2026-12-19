/** The healer's etiquette as a deck: one card at a time, with dots to jump, or everything at once. */

import { useState } from 'react';
import { Section } from '../../components/Section';
import { Rich, plain } from '../../members/Rich';
import { useHL } from '../HealingContext';
import { Blocks, Sources } from '../parts';
import type { Block } from '../types';

export function Deck({ heading, blocks }: { heading: string; blocks: Block[] }) {
  const t = useHL();
  const [i, setI] = useState(0);
  const [all, setAll] = useState(false);
  const b = blocks[i];
  if (!blocks.length) return null;
  return (
    <Section heading={heading}>
      <div className="row row-center h-deck-top">
        <button className="linkish small" type="button" onClick={() => setAll(!all)}>
          {all ? t('deck_one') : t('show_all')}
        </button>
      </div>
      {all || !b ? (
        <Blocks blocks={blocks} openFirst />
      ) : (
        <div className="h-deck">
          <article className="card h-deck-card" key={i} aria-live="polite">
            <p className="small">{t('deck_count', { i: i + 1, n: blocks.length })}</p>
            <h3>
              <Rich nodes={b.h} />
            </h3>
            {b.p.map((p, j) => (
              <p key={j}>
                <Rich nodes={p} />
              </p>
            ))}
            <Sources src={b.src} />
          </article>
          <div className="row row-center h-deck-nav">
            <button className="ghost" type="button" disabled={i === 0} onClick={() => setI(i - 1)}>
              ← {t('deck_prev')}
            </button>
            <ol className="h-dots">
              {blocks.map((x, j) => (
                <li key={j}>
                  <button
                    type="button"
                    className={j === i ? 'on' : undefined}
                    aria-current={j === i ? 'true' : undefined}
                    aria-label={plain(x.h)}
                    onClick={() => setI(j)}
                  />
                </li>
              ))}
            </ol>
            <button className="ghost" type="button" disabled={i === blocks.length - 1} onClick={() => setI(i + 1)}>
              {t('deck_next')} →
            </button>
          </div>
        </div>
      )}
    </Section>
  );
}
