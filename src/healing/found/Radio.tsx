/** "You are a radio": tune a dial through the station teachings, one at a time. */

import { useId, useState } from 'react';
import { Section } from '../../components/Section';
import { Rich, plain } from '../../members/Rich';
import { useHL } from '../HealingContext';
import { Sources } from '../parts';
import type { Block } from '../types';

/** Made-up dial numbers, for the look only. */
const freq = (i: number): string => (88.1 + i * 2.6).toFixed(1);

export function Radio({ heading, lead, blocks }: { heading: string; lead: string; blocks: Block[] }) {
  const t = useHL();
  const id = useId();
  const [i, setI] = useState(0);
  const b = blocks[i];
  if (!blocks.length || !b) return null;
  return (
    <Section heading={heading} lead={lead}>
      <div className="card h-radio">
        <div className="h-radio-face" aria-hidden="true">
          <span className="h-radio-freq">{freq(i)}</span>
          <span className="h-radio-name">{plain(b.h)}</span>
        </div>
        <label className="small" htmlFor={id}>
          {t('radio_tune')}
        </label>
        <input
          id={id}
          className="h-radio-dial"
          type="range"
          min={0}
          max={blocks.length - 1}
          step={1}
          value={i}
          aria-valuetext={plain(b.h)}
          onChange={(e) => setI(Number(e.target.value))}
        />
        <div className="h-radio-body" aria-live="polite" key={i}>
          <h3>
            <Rich nodes={b.h} />
          </h3>
          {b.p.map((p, j) => (
            <p key={j}>
              <Rich nodes={p} />
            </p>
          ))}
          <Sources src={b.src} />
        </div>
        <div className="row row-center">
          <button className="ghost" type="button" disabled={i === 0} onClick={() => setI(i - 1)}>
            ← {t('deck_prev')}
          </button>
          <button className="ghost" type="button" disabled={i === blocks.length - 1} onClick={() => setI(i + 1)}>
            {t('deck_next')} →
          </button>
        </div>
      </div>
    </Section>
  );
}
