/** The energy exercises: a deck filtered by world, a player with a growing energy ball, and "my session". */

import { useState, type CSSProperties } from 'react';
import { Section } from '../../components/Section';
import { ToggleButton } from '../../components/ToggleButton';
import { useStoredState } from '../../hooks/useStoredState';
import { Rich } from '../../members/Rich';
import { useHealVault, useHL } from '../HealingContext';
import { Sources } from '../parts';
import { dayStorageKey, parseDay, parseSession, SESSION_KEY, toggleInSession } from '../practiceLog';
import type { Exercise } from '../types';
import { Player } from '../exercises/Player';
import { SessionList } from '../exercises/Session';
import { minuteRange, worldArt, worldsOf } from '../exercises/worlds';
import { PartShell } from './PartShell';

/** Which healing-culture item an exercise counts toward. */
const CULTURE_FOR: Record<string, string> = { mindless: 'meditate', affirm21: 'affirm' };

export function Exercises() {
  const v = useHealVault();
  const t = useHL();
  const ids = v.exercises.map((e) => e.id);
  const [day, setDay] = useStoredState(dayStorageKey(new Date()), parseDay);
  const [session, setSession] = useStoredState(SESSION_KEY, (raw) => parseSession(raw, ids));
  const [world, setWorld] = useState('');
  const [cur, setCur] = useState(v.exercises[0]?.id ?? '');
  const [playing, setPlaying] = useState(-1);
  const mark = (ex: Exercise, on: boolean) => {
    const next = { ...day, [`ex:${ex.id}`]: on };
    if (on) next[CULTURE_FOR[ex.id] ?? 'exercise'] = true;
    setDay(next);
  };
  const shown = world ? v.exercises.filter((e) => e.world === world) : v.exercises;
  const inSession = playing >= 0 && playing < session.length;
  const ex = v.exercises.find((e) => e.id === (inSession ? session[playing] : cur));
  const doneN = v.exercises.filter((e) => day[`ex:${e.id}`]).length;
  return (
    <PartShell id="exercises">
      <Section heading={`✋ ${t('e_heading')}`} lead={<Rich nodes={v.exercisesIntro} />}>
        <p className="small" role="status">
          {t('e_done_today', { n: doneN, total: v.exercises.length })}
        </p>
        <div className="chips" role="group" aria-label={t('e_filter')}>
          <ToggleButton className="chip" pressed={world === ''} onClick={() => setWorld('')}>
            {t('e_all')}
          </ToggleButton>
          {worldsOf(v.exercises).map((w) => (
            <ToggleButton key={w} className="chip" pressed={world === w} onClick={() => setWorld(w)}>
              <span aria-hidden="true">{worldArt(w).emoji} </span>
              {w}
            </ToggleButton>
          ))}
        </div>
        <ul className="h-exdeck">
          {shown.map((e) => {
            const art = worldArt(e.world);
            const added = session.includes(e.id);
            return (
              <li key={e.id} className={`h-extile${e.id === cur && !inSession ? ' on' : ''}${day[`ex:${e.id}`] ? ' done' : ''}`} style={{ '--hue': art.hue } as CSSProperties}>
                <button
                  type="button"
                  className="h-extile-main"
                  aria-pressed={e.id === cur && !inSession}
                  onClick={() => {
                    setCur(e.id);
                    setPlaying(-1);
                  }}
                >
                  <span className="h-extile-emoji" aria-hidden="true">
                    {art.emoji}
                  </span>
                  <span className="h-extile-name">{e.name}</span>
                  <span className="small">
                    {e.world} · {t('minutes', { n: minuteRange(e.minutes) })}
                    {day[`ex:${e.id}`] ? ` · ✓` : ''}
                  </span>
                </button>
                <ToggleButton className="h-extile-add" pressed={added} aria-label={t(added ? 's_remove' : 's_add', { name: e.name })} onClick={() => setSession(toggleInSession(session, e.id))}>
                  {added ? '✓' : '+'}
                </ToggleButton>
              </li>
            );
          })}
        </ul>
        {inSession ? (
          <p className="h-session-now" role="status">
            🎒 {t('s_now', { i: playing + 1, n: session.length })}
          </p>
        ) : null}
        {ex ? (
          <Player
            key={`${ex.id}-${playing}`}
            ex={ex}
            done={Boolean(day[`ex:${ex.id}`])}
            onDone={(on) => mark(ex, on)}
            extra={
              inSession ? (
                <div className="row row-center">
                  <button className="ghost" type="button" onClick={() => setPlaying(-1)}>
                    {t('s_stop')}
                  </button>
                  <button className="primary" type="button" onClick={() => setPlaying(playing + 1 < session.length ? playing + 1 : -1)}>
                    {playing + 1 < session.length ? t('s_next') : t('s_finish')}
                  </button>
                </div>
              ) : null
            }
          />
        ) : null}
        <SessionList list={session} all={v.exercises} onChange={setSession} onPlay={() => setPlaying(0)} />
        <Sources src={v.exercisesSrc} />
      </Section>
    </PartShell>
  );
}
