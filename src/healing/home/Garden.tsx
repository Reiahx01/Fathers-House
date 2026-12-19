/** The last 14 days as a little garden: each day you practised grows a plant (more ticks, bigger plant). */

import { useApp } from '../../app/AppContext';
import { localDateKey } from '../../core/format';
import { useHL } from '../HealingContext';
import { dayStorageKey, doneCount, lastDays, parseDay, sproutFor } from '../practiceLog';

const ART = { none: '·', seed: '🌰', sprout: '🌱', plant: '🌿', flower: '🌸' } as const;

export function Garden({ today }: { today: Record<string, boolean> }) {
  const { store } = useApp();
  const t = useHL();
  const now = new Date();
  const days = lastDays(now, 14).map((d, i, all) => {
    const n = i === all.length - 1 ? doneCount(today) : doneCount(parseDay(store.get(dayStorageKey(d))));
    return { key: localDateKey(d), d, n, kind: sproutFor(n) };
  });
  const grown = days.filter((x) => x.n > 0).length;
  return (
    <div className="card h-garden">
      <ol className="h-garden-bed">
        {days.map((x, i) => (
          <li key={x.key} className={`h-plant h-plant-${x.kind}${i === days.length - 1 ? ' today' : ''}`}>
            <span className="h-plant-art" aria-hidden="true">
              {ART[x.kind]}
            </span>
            <span className="sr-only">
              {x.d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}: {t('garden_day', { n: x.n })}
            </span>
            <span className="h-plant-day" aria-hidden="true">
              {x.d.toLocaleDateString(undefined, { weekday: 'narrow' })}
            </span>
          </li>
        ))}
      </ol>
      <p className="small">{t('garden_count', { n: grown })}</p>
    </div>
  );
}
