/** The seven major chakras on a figure; "Descend" walks them crown to root, his descension order. */

import { useEffect, useState, type CSSProperties } from 'react';
import { Section } from '../../components/Section';
import { Rich } from '../../members/Rich';
import { useHealVault, useHL } from '../HealingContext';
import { Sources } from '../parts';

/** Where each dot sits on the figure, top to bottom (a drawing choice). */
const TOPS = [6, 13, 23, 36, 46, 55, 63];

export function ChakraBody() {
  const { chakras } = useHealVault();
  const t = useHL();
  const [cur, setCur] = useState(0);
  const [walking, setWalking] = useState(false);
  const items = chakras.items;
  useEffect(() => {
    if (!walking) return;
    if (cur >= items.length - 1) {
      setWalking(false);
      return;
    }
    const id = window.setTimeout(() => setCur(cur + 1), 1800);
    return () => window.clearTimeout(id);
  }, [walking, cur, items.length]);
  const c = items[cur];
  return (
    <Section heading={`🌈 ${t('b_chakras')}`} lead={<Rich nodes={chakras.intro} />}>
      <div className="h-cbody">
        <div className="h-figure" role="group" aria-label={t('chakra_pick')}>
          <svg viewBox="0 0 100 200" aria-hidden="true" className="h-figure-art">
            <circle cx="50" cy="22" r="15" />
            <path d="M43 36h14v8c16 3 24 12 26 26l4 40-10 2-6-34-3 46 6 66H64l-8-52h-12l-8 52H26l6-66-3-46-6 34-10-2 4-40c2-14 10-23 26-26z" />
          </svg>
          {items.map((x, i) => (
            <button
              key={x.name}
              type="button"
              className={`h-cdot${i === cur ? ' on' : ''}${i < cur && walking ? ' past' : ''}`}
              style={{ top: `${TOPS[i] ?? 6 + i * 9}%`, '--dot': x.hex } as CSSProperties}
              aria-pressed={i === cur}
              aria-label={x.name}
              onClick={() => {
                setWalking(false);
                setCur(i);
              }}
            />
          ))}
        </div>
        <div>
          <div className="row">
            <button
              className="primary"
              type="button"
              onClick={() => {
                setCur(0);
                setWalking(!walking);
              }}
            >
              {walking ? `⏸ ${t('c_stop')}` : `⬇ ${t('c_descend')}`}
            </button>
          </div>
          <p className="small">{t('c_descend_note')}</p>
          {c ? (
            <div className="card h-chakra" style={{ '--dot': c.hex } as CSSProperties} aria-live="polite" key={c.name}>
              <h3>
                <span className="h-dot" aria-hidden="true" /> {c.name}
              </h3>
              <p className="small">{c.color}</p>
              <dl className="h-dl">
                <dt>{t('place')}</dt>
                <dd>{c.place}</dd>
                <dt>{t('governs')}</dt>
                <dd>
                  <Rich nodes={c.governs} />
                </dd>
                <dt>{t('harmed')}</dt>
                <dd>
                  <Rich nodes={c.harmed} />
                </dd>
                <dt>{t('body')}</dt>
                <dd>
                  <Rich nodes={c.body} />
                </dd>
              </dl>
            </div>
          ) : null}
        </div>
      </div>
      <Sources src={chakras.src} />
    </Section>
  );
}
