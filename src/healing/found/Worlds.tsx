/** The three worlds as stacked layers: tap a layer to see what it's made of and how it runs. */

import { useState, type CSSProperties } from 'react';
import { Section } from '../../components/Section';
import { Rich } from '../../members/Rich';
import { useHealVault, useHL } from '../HealingContext';
import { Sources } from '../parts';

export function Worlds() {
  const { worlds } = useHealVault();
  const t = useHL();
  const [cur, setCur] = useState(0);
  if (!worlds?.items.length) return null;
  const w = worlds.items[cur] ?? worlds.items[0];
  return (
    <Section heading={`🌌 ${t('w_heading')}`} lead={<Rich nodes={worlds.intro} />}>
      <div className="h-worlds">
        <ol className="h-layers">
          {worlds.items.map((x, i) => (
            <li key={x.id}>
              <button
                type="button"
                className={`h-layer h-layer-${i}`}
                aria-pressed={i === cur}
                style={{ '--hue': x.hue } as CSSProperties}
                onClick={() => setCur(i)}
              >
                <span aria-hidden="true">{x.emoji}</span> {x.name}
                <span className="small"> · {x.forPart}</span>
              </button>
            </li>
          ))}
        </ol>
        {w ? (
          <div className="card h-world-card" style={{ '--hue': w.hue } as CSSProperties} aria-live="polite" key={w.id}>
            <h3>
              <span aria-hidden="true">{w.emoji} </span>
              {w.name}
            </h3>
            <dl className="h-dl">
              <dt>{t('w_made')}</dt>
              <dd>{w.made}</dd>
              <dt>{t('w_for')}</dt>
              <dd>{w.forPart}</dd>
              <dt>{t('w_runs')}</dt>
              <dd>
                <Rich nodes={w.runs} />
              </dd>
            </dl>
          </div>
        ) : null}
      </div>
      <p className="m-quote">
        <Rich nodes={worlds.close} />
      </p>
      <Sources src={worlds.src} />
    </Section>
  );
}
