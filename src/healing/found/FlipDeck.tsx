/** The foundation teachings as cards to turn over; turned cards are remembered on this device. */

import { useState } from 'react';
import { Section } from '../../components/Section';
import { booleanRecord } from '../../core/guards';
import { useStoredState } from '../../hooks/useStoredState';
import { Rich, plain } from '../../members/Rich';
import { useHL } from '../HealingContext';
import { Blocks, Sources } from '../parts';
import type { Block } from '../types';

export function FlipDeck({ heading, blocks }: { heading: string; blocks: Block[] }) {
  const t = useHL();
  const [turned, setTurned] = useStoredState('h:turned', booleanRecord);
  const [open, setOpen] = useState<number | null>(null);
  const [all, setAll] = useState(false);
  const n = blocks.filter((b) => turned[plain(b.h)]).length;
  return (
    <Section heading={heading} lead={t('flip_lead')}>
      <div className="row h-deck-top">
        <p className="small" role="status">
          {t('flip_count', { n, total: blocks.length })}
        </p>
        <button className="linkish small" type="button" onClick={() => setAll(!all)}>
          {all ? t('flip_cards') : t('show_all')}
        </button>
      </div>
      {all ? (
        <Blocks blocks={blocks} openFirst />
      ) : (
        <ul className="h-flips">
          {blocks.map((b, i) => {
            const id = plain(b.h);
            const isOpen = open === i;
            return (
              <li key={id} className={`h-flip${isOpen ? ' open' : ''}${turned[id] ? ' seen' : ''}`}>
                <button
                  type="button"
                  className="h-flip-front"
                  aria-expanded={isOpen}
                  onClick={() => {
                    setOpen(isOpen ? null : i);
                    if (!turned[id]) setTurned({ ...turned, [id]: true });
                  }}
                >
                  <span className="h-flip-num" aria-hidden="true">
                    {turned[id] ? '✦' : i + 1}
                  </span>
                  <span className="h-flip-title">
                    <Rich nodes={b.h} />
                  </span>
                  <span className="small" aria-hidden="true">
                    {isOpen ? t('flip_back') : t('flip_turn')}
                  </span>
                </button>
                {isOpen ? (
                  <div className="h-flip-back">
                    {b.p.map((p, j) => (
                      <p key={j}>
                        <Rich nodes={p} />
                      </p>
                    ))}
                    <Sources src={b.src} />
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </Section>
  );
}
