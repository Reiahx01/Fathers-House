/** "Clear the room": tap each out to clear it from your mind; then the times to say no, as cards. */

import { useState } from 'react';
import { Section } from '../../components/Section';
import { Rich, plain } from '../../members/Rich';
import { useHealVault, useHL } from '../HealingContext';
import { Sources } from '../parts';

export function ClearRoom() {
  const v = useHealVault();
  const t = useHL();
  const [gone, setGone] = useState<boolean[]>([]);
  const n = v.outs.filter((_, i) => gone[i]).length;
  const all = v.outs.length > 0 && n === v.outs.length;
  return (
    <Section heading={`🧹 ${t('outs')}`} lead={t('room_lead')}>
      <div className={`card h-room${all ? ' clear' : ''}`}>
        <ul className="h-outs">
          {v.outs.map((o, i) => (
            <li key={i}>
              <button
                type="button"
                className={`h-out${gone[i] ? ' gone' : ''}`}
                aria-pressed={Boolean(gone[i])}
                aria-label={`${t('room_clear_one')}: ${plain(o)}`}
                onClick={() => {
                  const next = [...gone];
                  next[i] = !next[i];
                  setGone(next);
                }}
              >
                <span aria-hidden="true">{gone[i] ? '✨' : '🧳'}</span> <Rich nodes={o} />
              </button>
            </li>
          ))}
        </ul>
        <p className="small" role="status">
          {all ? t('room_clear') : t('room_count', { n, total: v.outs.length })}
        </p>
        {all ? (
          <button className="linkish small" type="button" onClick={() => setGone([])}>
            {t('reset')}
          </button>
        ) : null}
      </div>
      <h3 className="h-h3 h-no-h">🚫 {t('say_no')}</h3>
      <ul className="h-nos">
        {v.sayNo.map((x, i) => (
          <li key={i} className="card h-no">
            <Rich nodes={x} />
          </li>
        ))}
      </ul>
      <Sources src={v.outsSrc} />
    </Section>
  );
}
