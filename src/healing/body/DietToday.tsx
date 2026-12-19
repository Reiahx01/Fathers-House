/** "Diet" is everything you take in: tick what fed you today, and keep a water tally (no target). */

import { Section } from '../../components/Section';
import { useStoredState } from '../../hooks/useStoredState';
import { Rich, plain } from '../../members/Rich';
import { useHealVault, useHL } from '../HealingContext';
import { Blocks } from '../parts';
import { dayStorageKey, parseDay } from '../practiceLog';
import { parseWater, waterKey } from '../roomsLogic';

/** An icon per diet block, by position (a UI choice). */
const ICONS = ['🍽️', '🫒', '🧵', '💎', '🌳', '🎵', '💧', '🏛️'];

export function DietToday() {
  const v = useHealVault();
  const t = useHL();
  const now = new Date();
  const [day, setDay] = useStoredState(dayStorageKey(now), parseDay);
  const [water, setWater] = useStoredState(waterKey(now), parseWater);
  const items = v.diet.slice(1);
  const intro = v.diet[0];
  const n = items.filter((_, i) => day[`diet:${i}`]).length;
  return (
    <Section heading={`🍇 ${t('b_diet')}`} lead={intro ? <Rich nodes={intro.p[0] ?? []} /> : undefined}>
      <div className="card">
        <h3 className="h-h3">{t('diet_today')}</h3>
        <ul className="h-feed">
          {items.map((b, i) => (
            <li key={i}>
              <button type="button" className="h-feed-btn" aria-pressed={Boolean(day[`diet:${i}`])} onClick={() => setDay({ ...day, [`diet:${i}`]: !day[`diet:${i}`] })}>
                <span className="h-feed-icon" aria-hidden="true">
                  {ICONS[i + 1] ?? '✨'}
                </span>
                {plain(b.h)}
              </button>
            </li>
          ))}
        </ul>
        <p className="small" role="status">
          {t('diet_count', { n, total: items.length })}
        </p>
        <h3 className="h-h3">💧 {t('water_heading')}</h3>
        <div className="h-water" aria-hidden="true">
          {Array.from({ length: Math.max(8, water) }, (_, i) => (
            <span key={i} className={i < water ? 'full' : undefined} />
          ))}
        </div>
        <div className="row row-center">
          <button className="ghost" type="button" disabled={water === 0} onClick={() => setWater(water - 1)} aria-label={t('water_less')}>
            −
          </button>
          <span className="h-water-n" role="status">
            {t('water_n', { n: water })}
          </span>
          <button className="primary" type="button" disabled={water >= 30} onClick={() => setWater(water + 1)} aria-label={t('water_more')}>
            +
          </button>
        </div>
        <p className="small">{t('water_note')}</p>
      </div>
      <Blocks blocks={v.diet} />
    </Section>
  );
}
