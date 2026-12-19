/**
 * The case trainer: short practice scenarios (written for the site from the course, labelled so), each a
 * few questions. Pick an answer, see why; a wrong pick can be retried. Learning only: no diagnosis.
 */

import { useState } from 'react';
import { Section } from '../../components/Section';
import { ToggleButton } from '../../components/ToggleButton';
import { Rich } from '../../members/Rich';
import { firstTryScore, isPlayable, type CaseAnswer } from '../caseTrainer';
import { useHealVault, useHL } from '../HealingContext';
import { Sources } from '../parts';
import type { HealCase } from '../types';

function Play({ c, onOther }: { c: HealCase; onOther: () => void }) {
  const t = useHL();
  const [k, setK] = useState(0);
  const [picked, setPicked] = useState<number[]>([]);
  const [answers, setAnswers] = useState<(CaseAnswer | undefined)[]>([]);
  const step = c.steps[k];
  const finished = k >= c.steps.length;
  const right = step ? picked.some((j) => step.options[j]?.ok) : false;
  const choose = (j: number) => {
    if (!step || picked.includes(j) || right) return;
    setPicked([...picked, j]);
    if (!answers[k]) {
      const next = [...answers];
      next[k] = { first: j, firstOk: Boolean(step.options[j]?.ok) };
      setAnswers(next);
    }
  };
  const advance = () => {
    setK(k + 1);
    setPicked([]);
  };
  const restart = () => {
    setK(0);
    setPicked([]);
    setAnswers([]);
  };
  const last = picked[picked.length - 1];
  const lastOpt = step && last !== undefined ? step.options[last] : undefined;
  return (
    <div className="card h-case">
      <h3>
        <span aria-hidden="true">{c.emoji} </span>
        {c.title}
      </h3>
      <p className="h-case-story">
        <Rich nodes={c.story} />
      </p>
      <ol className="h-case-bar" aria-hidden="true">
        {c.steps.map((s, j) => (
          <li key={s.q} className={j === k ? 'now' : j < k ? (answers[j]?.firstOk ? 'ok' : 'retry') : undefined} />
        ))}
      </ol>
      {finished || !step ? (
        <div className="h-case-end" aria-live="polite">
          <p className="h-case-score">{t('case_score', { n: firstTryScore(answers), total: c.steps.length })}</p>
          <p>
            <Rich nodes={c.end} />
          </p>
          <div className="row row-center">
            <button className="ghost" type="button" onClick={restart}>
              {t('case_again')}
            </button>
            <button className="primary" type="button" onClick={onOther}>
              {t('case_other')}
            </button>
          </div>
        </div>
      ) : (
        <div key={k}>
          <p className="small">{t('flow_step', { i: k + 1, n: c.steps.length })}</p>
          <p className="h-case-q">{step.q}</p>
          <div className="h-case-opts">
            {step.options.map((o, j) => {
              const tried = picked.includes(j);
              return (
                <button
                  key={o.t}
                  type="button"
                  className={`h-case-opt${tried ? (o.ok ? ' ok' : ' no') : ''}`}
                  aria-pressed={tried}
                  disabled={right && !tried}
                  onClick={() => choose(j)}
                >
                  <span aria-hidden="true">{tried ? (o.ok ? '✓ ' : '✗ ') : ''}</span>
                  {o.t}
                </button>
              );
            })}
          </div>
          <div className="h-case-why" aria-live="polite">
            {lastOpt ? (
              <p className={lastOpt.ok ? 'ok' : 'no'}>
                <strong>{lastOpt.ok ? t('case_right') : t('case_wrong')}</strong> <Rich nodes={lastOpt.why} />
              </p>
            ) : null}
          </div>
          {right ? (
            <div className="row row-center">
              <button className="primary" type="button" onClick={advance}>
                {k === c.steps.length - 1 ? t('case_finish') : t('case_next')}
              </button>
            </div>
          ) : null}
        </div>
      )}
      <Sources src={c.src} />
    </div>
  );
}

export function CaseTrainer() {
  const { cases } = useHealVault();
  const t = useHL();
  const items = (cases?.items ?? []).filter(isPlayable);
  const [cur, setCur] = useState(0);
  if (!cases || !items.length) return null;
  const c = items[cur] ?? items[0];
  if (!c) return null;
  return (
    <Section heading={`🎯 ${t('case_heading')}`} lead={<Rich nodes={cases.intro} />}>
      <p className="h-care small">
        <Rich nodes={cases.note} />
      </p>
      <div className="chips" role="group" aria-label={t('case_pick')}>
        {items.map((x, i) => (
          <ToggleButton key={x.id} className="chip" pressed={i === cur} onClick={() => setCur(i)}>
            <span aria-hidden="true">{x.emoji} </span>
            {x.title}
          </ToggleButton>
        ))}
      </div>
      <Play key={c.id} c={c} onOther={() => setCur((cur + 1) % items.length)} />
    </Section>
  );
}
