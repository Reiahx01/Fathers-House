/** How to heal: his flowchart as a step-through, the notes around it, and the healer's etiquette. */

import { useState } from 'react';
import { Section } from '../../components/Section';
import { ToggleButton } from '../../components/ToggleButton';
import { Rich } from '../../members/Rich';
import { useHealVault, useHL } from '../HealingContext';
import { Blocks, RichList, Sources } from '../parts';
import { PartShell } from './PartShell';

function Flow() {
  const { flow } = useHealVault();
  const t = useHL();
  const [pathId, setPathId] = useState(flow.paths[0]?.id ?? '');
  const [i, setI] = useState(0);
  const path = flow.paths.find((p) => p.id === pathId);
  const steps = path?.steps ?? [];
  const done = i >= steps.length;
  const step = steps[i];
  return (
    <Section heading={`🧭 ${t('h_flow')}`} lead={<Rich nodes={flow.intro} />}>
      <div className="seg" role="group" aria-label={t('flow_pick')}>
        {flow.paths.map((p) => (
          <ToggleButton
            key={p.id}
            pressed={p.id === pathId}
            onClick={() => {
              setPathId(p.id);
              setI(0);
            }}
          >
            {p.name}
          </ToggleButton>
        ))}
      </div>
      {path ? (
        <div className="card m-walk h-flow" aria-live="polite">
          <p className="small">
            <Rich nodes={path.desc} />
          </p>
          <ol className="m-work-bar" aria-hidden="true">
            {steps.map((s, j) => (
              <li key={s.title} className={j === i ? 'now' : j < i ? 'past' : undefined}>
                {s.title}
              </li>
            ))}
          </ol>
          {done || !step ? (
            <p className="m-walk-text">{t('flow_done')}</p>
          ) : (
            <>
              <p className="small">{t('flow_step', { i: i + 1, n: steps.length })}</p>
              <h3>{step.title}</h3>
              <p className="m-walk-text">
                <Rich nodes={step.text} />
              </p>
            </>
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

export function HowToHeal() {
  const v = useHealVault();
  const t = useHL();
  return (
    <PartShell id="how-to-heal">
      <Flow />
      <Section heading={`🔍 ${t('h_notes')}`}>
        <Blocks blocks={v.flowNotes} />
      </Section>
      <Section heading={`🩺 ${t('h_etiquette')}`}>
        <Blocks blocks={v.etiquette} openFirst />
      </Section>
      <div className="m-grid h-two">
        <article className="card">
          <h2 className="h-h3">{t('outs')}</h2>
          <RichList items={v.outs} />
        </article>
        <article className="card">
          <h2 className="h-h3">{t('say_no')}</h2>
          <RichList items={v.sayNo} />
        </article>
      </div>
      <Sources src={v.outsSrc} />
    </PartShell>
  );
}
