/** One exercise, played: why, a step-by-step guide, an energy ball that grows while the timer runs. */

import { useState, type CSSProperties, type ReactNode } from 'react';
import { ToggleButton } from '../../components/ToggleButton';
import { formatClock } from '../../core/format';
import { useChimeTimer } from '../../hooks/useChimeTimer';
import { useWakeLock } from '../../hooks/useWakeLock';
import { Rich } from '../../members/Rich';
import { useHL } from '../HealingContext';
import { Sources, Tick } from '../parts';
import type { Exercise } from '../types';
import { worldArt } from './worlds';

function BallClock({ minutes, hue }: { minutes: number; hue: string }) {
  const t = useHL();
  const [done, setDone] = useState(false);
  const total = minutes * 60;
  const { remaining, running, started, toggle } = useChimeTimer(total, () => setDone(true));
  useWakeLock(running);
  const grown = total > 0 ? Math.min(1, Math.max(0, 1 - remaining / total)) : 0;
  const style = { '--grow': (0.55 + grown * 0.75).toFixed(3), '--hue': hue } as CSSProperties;
  return (
    <div className="h-ballclock">
      <div className={`h-ball${running ? ' on' : ''}${done ? ' done' : ''}`} style={style} aria-hidden="true">
        <span className="h-ball-core" />
      </div>
      <div className="row row-center m-work-timer">
        <span className="clock" role="timer" aria-label={t('timer_label')}>
          {formatClock(remaining)}
        </span>
        <button className="ghost" type="button" onClick={toggle}>
          {running ? t('pause') : started ? t('resume') : t('start')}
        </button>
      </div>
      <p className="small h-timer-msg" role="status">
        {done ? t('timer_done') : ''}
      </p>
    </div>
  );
}

export function Player({ ex, done, onDone, extra }: { ex: Exercise; done: boolean; onDone: (v: boolean) => void; extra?: ReactNode }) {
  const t = useHL();
  const art = worldArt(ex.world);
  const [i, setI] = useState(-1);
  const [min, setMin] = useState(ex.minutes[0] ?? 5);
  const [round, setRound] = useState(0);
  const step = ex.steps[i];
  return (
    <article className="card h-player" style={{ '--hue': art.hue } as CSSProperties}>
      <header className="h-player-head">
        <span className="h-player-emoji" aria-hidden="true">
          {art.emoji}
        </span>
        <div>
          <h3>{ex.name}</h3>
          <span className="h-world">{ex.world}</span>
        </div>
      </header>
      <p>
        <Rich nodes={ex.why} />
      </p>
      <ol className="h-stepdots" aria-hidden="true">
        {ex.steps.map((_, j) => (
          <li key={j} className={j === i ? 'now' : j < i ? 'past' : undefined} />
        ))}
      </ol>
      {i < 0 || !step ? (
        <>
          <ol className="h-steps">
            {ex.steps.map((s, j) => (
              <li key={j}>
                <Rich nodes={s} />
              </li>
            ))}
          </ol>
          <div className="row row-center">
            <button className="primary" type="button" onClick={() => setI(0)}>
              {t('begin')}
            </button>
          </div>
        </>
      ) : (
        <div className="h-guide" aria-live="polite" key={i}>
          <p className="small">{t('flow_step', { i: i + 1, n: ex.steps.length })}</p>
          <p className="m-walk-text">
            <Rich nodes={step} />
          </p>
          <div className="row row-center">
            <button className="ghost" type="button" onClick={() => setI(i - 1)}>
              {i === 0 ? t('show_all') : t('back')}
            </button>
            {i < ex.steps.length - 1 ? (
              <button className="primary" type="button" onClick={() => setI(i + 1)}>
                {t('next')}
              </button>
            ) : (
              <button className="primary" type="button" onClick={() => setI(-1)}>
                {t('show_all')}
              </button>
            )}
          </div>
        </div>
      )}
      {ex.tip ? (
        <p className="m-quote">
          <Rich nodes={ex.tip} />
        </p>
      ) : null}
      <div className="h-timer">
        <div className="seg" role="group" aria-label={t('timer_label')}>
          {ex.minutes.map((n) => (
            <ToggleButton key={n} pressed={n === min} onClick={() => setMin(n)}>
              {t('minutes', { n })}
            </ToggleButton>
          ))}
        </div>
        <BallClock key={`${ex.id}-${min}-${round}`} minutes={min} hue={art.hue} />
        <button className="linkish small" type="button" onClick={() => setRound(round + 1)}>
          {t('reset')}
        </button>
      </div>
      <Sources src={ex.src} />
      <Tick checked={done} onChange={onDone} label={t('did_today')} />
      {extra}
    </article>
  );
}
