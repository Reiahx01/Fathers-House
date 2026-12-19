/** The four principles of the mind as a four-part wheel around a centre card. */

import { useState } from 'react';
import { Section } from '../../components/Section';
import { Rich } from '../../members/Rich';
import { useHealVault, useHL } from '../HealingContext';
import { RichList, Sources } from '../parts';

export function Wheel() {
  const { principles } = useHealVault();
  const t = useHL();
  const [cur, setCur] = useState(0);
  const p = principles.items[cur];
  return (
    <Section heading={`🧠 ${t('f_principles')}`} lead={<Rich nodes={principles.intro} />}>
      <div className="h-wheel" role="group" aria-label={t('principle_pick')}>
        {principles.items.slice(0, 4).map((x, i) => (
          <button key={x.name} type="button" className={`h-wedge h-wedge-${i}`} aria-pressed={i === cur} onClick={() => setCur(i)}>
            <span className="h-wedge-emoji" aria-hidden="true">
              {x.emoji}
            </span>
            {x.name}
          </button>
        ))}
        <span className="h-wheel-hub" aria-hidden="true">
          {p?.emoji}
        </span>
      </div>
      {p ? (
        <div className="card h-principle" aria-live="polite" key={p.name}>
          <h3>{p.name}</h3>
          <p>
            <Rich nodes={p.what} />
          </p>
          <RichList items={p.points} />
        </div>
      ) : null}
      <Sources src={principles.src} />
    </Section>
  );
}
