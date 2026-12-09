/** The energy exercises: each with its steps, a step-by-step guide, a chiming timer and "I did this today". */

import { useState } from 'react';
import { Section } from '../../components/Section';
import { useStoredState } from '../../hooks/useStoredState';
import { Rich } from '../../members/Rich';
import { useHealVault, useHL } from '../HealingContext';
import { HTimer, Sources, Tick } from '../parts';
import { dayStorageKey, parseDay } from '../practiceLog';
import type { Exercise } from '../types';
import { PartShell } from './PartShell';

/** Which healing-culture item an exercise counts toward. */
const CULTURE_FOR: Record<string, string> = { mindless: 'meditate', affirm21: 'affirm' };

function ExerciseCard({ ex, open, done, onDone }: { ex: Exercise; open: boolean; done: boolean; onDone: (v: boolean) => void }) {
  const t = useHL();
  const [i, setI] = useState(-1);
  const step = ex.steps[i];
  return (
    <details className="card m-detail h-ex" open={open}>
      <summary>
        <span>{ex.name}</span>
        <span className="h-world">{ex.world}</span>
      </summary>
      <p>
        <Rich nodes={ex.why} />
      </p>
      {i < 0 || !step ? (
        <>
          <ol className="h-steps">
            {ex.steps.map((s, j) => (
              <li key={j}>
                <Rich nodes={s} />
              </li>
            ))}
          </ol>
          <button className="ghost" type="button" onClick={() => setI(0)}>
            {t('begin')}
          </button>
        </>
      ) : (
        <div className="h-guide" aria-live="polite">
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
      <HTimer options={ex.minutes} />
      <Sources src={ex.src} />
      <Tick checked={done} onChange={onDone} label={t('did_today')} />
    </details>
  );
}

export function Exercises() {
  const v = useHealVault();
  const t = useHL();
  const [day, setDay] = useStoredState(dayStorageKey(new Date()), parseDay);
  const mark = (ex: Exercise, on: boolean) => {
    const next = { ...day, [`ex:${ex.id}`]: on };
    if (on) next[CULTURE_FOR[ex.id] ?? 'exercise'] = true;
    setDay(next);
  };
  return (
    <PartShell id="exercises">
      <Section heading={`✋ ${t('e_heading')}`} lead={<Rich nodes={v.exercisesIntro} />}>
        <div className="m-acc">
          {v.exercises.map((ex, i) => (
            <ExerciseCard key={ex.id} ex={ex} open={i === 0} done={Boolean(day[`ex:${ex.id}`])} onDone={(on) => mark(ex, on)} />
          ))}
        </div>
        <Sources src={v.exercisesSrc} />
      </Section>
    </PartShell>
  );
}
