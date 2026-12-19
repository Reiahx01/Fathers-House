/** Power or authority? Put each card in a pile, then check. */

import { useState } from 'react';
import { Section } from '../../components/Section';
import { Rich } from '../../members/Rich';
import { sortScore } from '../roomsLogic';
import { useHealVault, useHL } from '../HealingContext';
import { Sources } from '../parts';

const PILES = ['power', 'authority'] as const;

export function Sorter() {
  const { sorter } = useHealVault();
  const t = useHL();
  const [ans, setAns] = useState<Record<number, string>>({});
  const [checked, setChecked] = useState(false);
  if (!sorter?.items.length) return null;
  const kinds = sorter.items.map((x) => x.kind);
  const done = sorter.items.every((_, i) => ans[i]);
  return (
    <Section heading={`⚖️ ${t('sort_heading')}`} lead={<Rich nodes={sorter.intro} />}>
      <ul className="h-sort">
        {sorter.items.map((x, i) => {
          const a = ans[i];
          const mark = checked && a ? (a === x.kind ? ' ok' : ' no') : '';
          return (
            <li key={x.t} className={`card h-sort-item${mark}`}>
              <p className="h-sort-t">{x.t}</p>
              <div className="seg" role="group" aria-label={t('sort_pick', { item: x.t })}>
                {PILES.map((p) => (
                  <button
                    key={p}
                    type="button"
                    className={`h-pile h-pile-${p}`}
                    aria-pressed={a === p}
                    onClick={() => {
                      setAns({ ...ans, [i]: p });
                      setChecked(false);
                    }}
                  >
                    {p === 'power' ? '⚡ ' : '👑 '}
                    {t(`sort_${p}`)}
                  </button>
                ))}
              </div>
              {checked && a ? (
                <p className="small">
                  <strong>{a === x.kind ? t('case_right') : t('case_wrong')}</strong> <Rich nodes={x.why} />
                </p>
              ) : null}
            </li>
          );
        })}
      </ul>
      <div className="row row-center">
        <button className="primary" type="button" disabled={!done} onClick={() => setChecked(true)}>
          {t('sort_check')}
        </button>
        <button
          className="ghost"
          type="button"
          onClick={() => {
            setAns({});
            setChecked(false);
          }}
        >
          {t('reset')}
        </button>
      </div>
      <p className="small h-center" role="status">
        {checked ? t('sort_score', { n: sortScore(ans, kinds), total: kinds.length }) : done ? '' : t('sort_left', { n: kinds.length - Object.keys(ans).length })}
      </p>
      <Sources src={sorter.src} />
    </Section>
  );
}
