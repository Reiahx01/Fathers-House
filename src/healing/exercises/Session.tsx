/** "My session": the exercises you've added, in order, with the total time and a play-through. */

import { useHL } from '../HealingContext';
import { moveInSession } from '../practiceLog';
import type { Exercise } from '../types';
import { worldArt } from './worlds';

export function SessionList({ list, all, onChange, onPlay }: {
  list: string[];
  all: Exercise[];
  onChange: (next: string[]) => void;
  onPlay: () => void;
}) {
  const t = useHL();
  const items = list.map((id) => all.find((e) => e.id === id)).filter((e): e is Exercise => Boolean(e));
  const mins = items.reduce((sum, e) => sum + (e.minutes[0] ?? 0), 0);
  return (
    <div className="card h-session">
      <h3 className="h-h3">🎒 {t('s_heading')}</h3>
      {items.length ? (
        <>
          <ol className="h-session-list">
            {items.map((e, i) => (
              <li key={e.id}>
                <span aria-hidden="true">{worldArt(e.world).emoji} </span>
                <span className="h-session-name">{e.name}</span>
                <span className="small"> · {t('minutes', { n: e.minutes[0] ?? 0 })}</span>
                <span className="h-session-btns">
                  <button className="ghost ghost-sm" type="button" disabled={i === 0} aria-label={t('s_up', { name: e.name })} onClick={() => onChange(moveInSession(list, e.id, -1))}>
                    ↑
                  </button>
                  <button
                    className="ghost ghost-sm"
                    type="button"
                    disabled={i === items.length - 1}
                    aria-label={t('s_down', { name: e.name })}
                    onClick={() => onChange(moveInSession(list, e.id, 1))}
                  >
                    ↓
                  </button>
                  <button className="ghost ghost-sm" type="button" aria-label={t('s_remove', { name: e.name })} onClick={() => onChange(list.filter((x) => x !== e.id))}>
                    ✕
                  </button>
                </span>
              </li>
            ))}
          </ol>
          <p className="small">{t('s_total', { n: items.length, m: mins })}</p>
          <div className="row row-center">
            <button className="primary" type="button" onClick={onPlay}>
              ▶ {t('s_play')}
            </button>
          </div>
        </>
      ) : (
        <p className="small">{t('s_empty')}</p>
      )}
    </div>
  );
}
