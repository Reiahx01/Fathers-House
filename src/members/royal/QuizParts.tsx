/** Members Royal page sections: Quiz. */

import { Section } from '../../components/Section';
import { ToggleButton } from '../../components/ToggleButton';
import { useStoredState } from '../../hooks/useStoredState';
import { stringRecord } from '../../core/guards';
import { template } from '../../core/format';
import { answeredCount, score } from '../royalStore';
import type { RoyalData } from '../types';
import { type Lab } from './shared';

export function Quiz({ d, L }: { d: RoyalData; L: Lab }) {
  const [answers, setAnswers] = useStoredState('m:royal:quiz', stringRecord);
  const answered = answeredCount(answers, d.quiz.length);
  const right = score(answers, d.quiz.map((q) => q.answer));
  return (
    <Section heading={L('quiz_h')} lead={L('quiz_lead')}>
      <p className="small" aria-live="polite">
        {template(L('quiz_score'), { n: right, done: answered, total: d.quiz.length })}
      </p>
      <ol className="ry-quiz">
        {d.quiz.map((q, i) => {
          const mine = answers[String(i)];
          return (
            <li key={q.q} className="card">
              <p className="ry-q">{q.q}</p>
              <div className="chips" role="group" aria-label={q.q}>
                {q.options.map((o, j) => {
                  const chosen = mine === String(j);
                  const cls = mine === undefined ? 'chip' : j === q.answer ? 'chip is-right' : chosen ? 'chip is-wrong' : 'chip';
                  return (
                    <ToggleButton key={o} className={cls} pressed={chosen} disabled={mine !== undefined} onClick={() => setAnswers({ ...answers, [String(i)]: String(j) })}>
                      {o}
                    </ToggleButton>
                  );
                })}
              </div>
              {mine !== undefined ? (
                <p className="small">
                  {mine === String(q.answer) ? '✓ ' : '✗ '}
                  {q.why}
                </p>
              ) : null}
            </li>
          );
        })}
      </ol>
      {answered ? (
        <div className="row row-center">
          <button type="button" className="ghost" onClick={() => setAnswers({})}>
            {L('quiz_reset')}
          </button>
        </div>
      ) : null}
    </Section>
  );
}
