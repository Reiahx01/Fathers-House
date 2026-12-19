/** His flowchart as a lit path: one question picks the path, then walk it step by step. */

import { useState } from 'react';
import { Section } from '../../components/Section';
import { ToggleButton } from '../../components/ToggleButton';
import { Rich } from '../../members/Rich';
import { useHealVault, useHL } from '../HealingContext';
import { Sources } from '../parts';

export function Flow() {
  const { flow } = useHealVault();
  const t = useHL();
  const [pathId, setPathId] = useState(flow.paths[0]?.id ?? '');
  const [i, setI] = useState(0);
  const path = flow.paths.find((p) => p.id === pathId);
  const steps = path?.steps ?? [];
  const done = i >= steps.length;
  const step = steps[i];
  const pick = (id: string) => {
    setPathId(id);
    setI(0);
  };
  const has = (id: string) => flow.paths.some((p) => p.id === id);
  return (
    <Section heading={`🧭 ${t('h_flow')}`} lead={<Rich nodes={flow.intro} />}>
      {has('injury') && has('oppression') ? (
        <div className="card h-ask">
          <p className="h-ask-q">{t('ask_q')}</p>
          <div className="row row-center">
            <ToggleButton className="h-ask-btn" pressed={pathId === 'injury'} onClick={() => pick('injury')}>
              📍 {t('ask_stays')}
            </ToggleButton>
            <ToggleButton className="h-ask-btn" pressed={pathId === 'oppression'} onClick={() => pick('oppression')}>
              🌀 {t('ask_moves')}
            </ToggleButton>
          </div>
          <p className="small">{t('ask_note')}</p>
        </div>
      ) : null}
      <div className="seg" role="group" aria-label={t('flow_pick')}>
        {flow.paths.map((p) => (
          <ToggleButton key={p.id} pressed={p.id === pathId} onClick={() => pick(p.id)}>
            {p.name}
          </ToggleButton>
        ))}
      </div>
      {path ? (
        <div className={`card m-walk h-flow h-flow-${path.id}`} aria-live="polite">
          <p className="small">
            <Rich nodes={path.desc} />
          </p>
          <ol className="h-trail" aria-hidden="true">
            {steps.map((s, j) => (
              <li key={s.title} className={j === i ? 'now' : j < i || done ? 'past' : undefined}>
                <span className="h-trail-dot">{j < i || done ? '✓' : j + 1}</span>
                <span className="h-trail-name">{s.title}</span>
              </li>
            ))}
          </ol>
          {done || !step ? (
            <p className="m-walk-text h-flow-done">✨ {t('flow_done')}</p>
          ) : (
            <div className="h-flow-step" key={`${path.id}-${i}`}>
              <p className="small">{t('flow_step', { i: i + 1, n: steps.length })}</p>
              <h3>{step.title}</h3>
              <p className="m-walk-text">
                <Rich nodes={step.text} />
              </p>
            </div>
          )}
          <div className="row row-center">
            {i > 0 ? (
              <button className="ghost" type="button" onClick={() => setI(i - 1)}>
                {t('back')}
              </button>
            ) : null}
            {done ? (
              <button className="primary" type="button" onClick={() => setI(0)}>
                {t('again')}
              </button>
            ) : (
              <button className="primary" type="button" onClick={() => setI(i + 1)}>
                {t('next')}
              </button>
            )}
          </div>
        </div>
      ) : null}
      <Sources src={flow.src} />
    </Section>
  );
}
