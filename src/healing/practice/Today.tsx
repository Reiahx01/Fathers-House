/** Today's healing culture: tick items and watch the plant grow; the last seven days below. */

import { Section } from '../../components/Section';
import { useApp } from '../../app/AppContext';
import { useStoredState } from '../../hooks/useStoredState';
import { Rich } from '../../members/Rich';
import { useHealVault, useHL } from '../HealingContext';
import { Sources, Tick } from '../parts';
import { anyDone, dayStorageKey, lastSevenDays, parseDay, sproutFor } from '../practiceLog';

const ART = { none: '🪴', seed: '🌰', sprout: '🌱', plant: '🌿', flower: '🌸' } as const;

export function Today() {
  const { culture } = useHealVault();
  const t = useHL();
  const { store } = useApp();
  const now = new Date();
  const [day, setDay] = useStoredState(dayStorageKey(now), parseDay);
  const week = lastSevenDays(now).map((d, i, all) => (i === all.length - 1 ? anyDone(day) : anyDone(parseDay(store.get(dayStorageKey(d))))));
  const n = culture.items.filter((c) => day[c.id]).length;
  const kind = n >= culture.items.length && n > 0 ? 'flower' : sproutFor(n);
  return (
    <Section heading={`🌱 ${t('today_heading')}`} lead={t('today_lead')}>
      <div className="card h-today-card">
        <div className={`h-pot h-pot-${kind}`} aria-hidden="true">
          <span key={kind}>{ART[kind]}</span>
        </div>
        <p className="small h-center" role="status">
          {t('plant_count', { n, total: culture.items.length })}
        </p>
        <p>
          <Rich nodes={culture.intro} />
        </p>
        <ul className="h-today">
          {culture.items.map((c) => (
            <li key={c.id}>
              <Tick checked={Boolean(day[c.id])} onChange={(on) => setDay({ ...day, [c.id]: on })} label={c.label} />
              <p className="small">
                <Rich nodes={c.detail} />
              </p>
            </li>
          ))}
        </ul>
        <p className="small">
          {t('week')}:{' '}
          <span className="h-week" aria-hidden="true">
            {week.map((on, i) => (
              <span key={i} className={on ? 'on' : undefined} />
            ))}
          </span>{' '}
          {t('days_done', { n: week.filter(Boolean).length })}
        </p>
        <Sources src={culture.src} />
      </div>
    </Section>
  );
}
