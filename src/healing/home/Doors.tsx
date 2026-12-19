/** The five rooms as glowing doors; a door stays lit once you've been through it (saved on this device). */

import { useStoredState } from '../../hooks/useStoredState';
import { useHealVault, useHL } from '../HealingContext';
import { parseVisits, VISITS_KEY } from '../practiceLog';
import { healingHref } from '../route';

export function Doors() {
  const { parts } = useHealVault();
  const t = useHL();
  const [seen] = useStoredState(VISITS_KEY, parseVisits);
  const n = parts.filter((p) => seen[p.id]).length;
  return (
    <>
      <p className="small h-doors-count" role="status">
        {t('doors_count', { n, total: parts.length })}
      </p>
      <ul className="h-doors">
        {parts.map((p, i) => (
          <li key={p.id}>
            <a className={`h-door${seen[p.id] ? ' seen' : ''}`} href={healingHref(p.id)} style={{ animationDelay: `${i * 0.12}s` }}>
              <span className="h-door-arch" aria-hidden="true">
                <span className="h-door-emoji">{p.emoji}</span>
              </span>
              <span className="h-door-title">{p.title}</span>
              <span className="h-door-blurb">{p.blurb}</span>
              {seen[p.id] ? <span className="h-door-seen">✓ {t('door_seen')}</span> : null}
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}
