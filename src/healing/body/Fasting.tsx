/** Fasting: a length guide along a line (his view, each stop with its own care note), then the teaching. */

import { useState } from 'react';
import { Section } from '../../components/Section';
import { Rich } from '../../members/Rich';
import { useHealVault, useHL } from '../HealingContext';
import { Blocks } from '../parts';

export function Fasting() {
  const v = useHealVault();
  const t = useHL();
  const stops = v.fastGuide ?? [];
  const [cur, setCur] = useState(0);
  const s = stops[cur];
  return (
    <Section heading={`💧 ${t('b_fasting')}`}>
      <p className="h-care h-care-strong small">🩺 {t('fast_care')}</p>
      {stops.length && s ? (
        <div className="card h-fast">
          <ol className="h-fastline">
            {stops.map((x, i) => (
              <li key={x.at}>
                <button type="button" aria-pressed={i === cur} onClick={() => setCur(i)}>
                  <span className="h-fast-dot" aria-hidden="true" />
                  {x.at}
                </button>
              </li>
            ))}
          </ol>
          <div aria-live="polite" key={cur}>
            <h3>{s.title}</h3>
            <p>
              <Rich nodes={s.text} />
            </p>
            <p className="small h-fast-care">🩺 {s.care}</p>
          </div>
        </div>
      ) : null}
      <Blocks blocks={v.fasting} />
    </Section>
  );
}
