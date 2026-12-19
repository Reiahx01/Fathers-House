/** Journal prompts one at a time, with a shuffle; answers stay on this device. */

import { useId, useState } from 'react';
import { Section } from '../../components/Section';
import { stringRecord } from '../../core/guards';
import { useStoredState } from '../../hooks/useStoredState';
import { Rich, plain } from '../../members/Rich';
import { useHealVault, useHL } from '../HealingContext';

export function JournalDeck() {
  const { journal } = useHealVault();
  const t = useHL();
  const [answers, setAnswers] = useStoredState('h:journal', stringRecord);
  const [i, setI] = useState(0);
  const [all, setAll] = useState(false);
  const base = useId();
  const n = journal.prompts.length;
  const answered = journal.prompts.filter((_, j) => (answers[j] ?? '').trim()).length;
  const box = (j: number) => {
    const p = journal.prompts[j];
    if (!p) return null;
    return (
      <div className="m-prompt" key={j}>
        <label htmlFor={`${base}-${j}`}>
          <Rich nodes={p} />
        </label>
        <textarea id={`${base}-${j}`} maxLength={5000} value={answers[j] ?? ''} onChange={(e) => setAnswers({ ...answers, [j]: e.target.value })} />
      </div>
    );
  };
  return (
    <Section heading={`📓 ${plain(journal.title)}`} lead={<Rich nodes={journal.intro} />}>
      <div className="card h-jdeck">
        <div className="row h-deck-top">
          <p className="small" role="status">
            {t('j_count', { n: answered, total: n })}
          </p>
          <button className="linkish small" type="button" onClick={() => setAll(!all)}>
            {all ? t('deck_one') : t('show_all')}
          </button>
        </div>
        {all ? (
          journal.prompts.map((_, j) => box(j))
        ) : (
          <>
            <p className="small">{t('deck_count', { i: i + 1, n })}</p>
            <div className="h-jcard">{box(i)}</div>
            <div className="row row-center">
              <button className="ghost" type="button" disabled={i === 0} onClick={() => setI(i - 1)}>
                ← {t('deck_prev')}
              </button>
              <button className="ghost" type="button" disabled={n < 2} onClick={() => setI((i + 1 + Math.floor(Math.random() * (n - 1))) % n)}>
                🔀 {t('j_shuffle')}
              </button>
              <button className="ghost" type="button" disabled={i >= n - 1} onClick={() => setI(i + 1)}>
                {t('deck_next')} →
              </button>
            </div>
          </>
        )}
        <p className="small">{t('journal_saved')}</p>
      </div>
    </Section>
  );
}
