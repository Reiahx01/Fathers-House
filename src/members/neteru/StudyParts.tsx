/** Members Neteru page sections: Study. */

import { useMemo, useState } from 'react';
import { Section } from '../../components/Section';
import { ToggleButton } from '../../components/ToggleButton';
import { useStoredState } from '../../hooks/useStoredState';
import { Switch } from '../parts';
import { makeQuiz, parseBest, scoreQuiz, wrapIndex } from '../neteruStore';
import type { NeteruData } from '../types';
import { hue, mark, Tags, type Lab, type StatusMap } from './shared';

export function Study({ d, L, status }: { d: NeteruData; L: Lab; status: StatusMap }) {
  const [mode, setMode] = useState<'flash' | 'quiz'>('flash');
  const [onlyMine, setOnlyMine] = useState(false);
  const [i, setI] = useState(0);
  const [flip, setFlip] = useState(false);
  const [seed, setSeed] = useState(1);
  const [qi, setQi] = useState(0);
  const [ans, setAns] = useState<Record<string, string>>({});
  const [best, setBest] = useStoredState('m:neteru:best', parseBest);
  const mine = useMemo(() => d.cards.filter((c) => status[c.id]), [d.cards, status]);
  const deck = useMemo(() => (onlyMine && mine.length ? mine : d.cards), [onlyMine, mine, d.cards]);
  const c = deck[wrapIndex(i, deck.length)];
  const qs = useMemo(() => makeQuiz(deck, seed, d.quiz.count), [deck, seed, d.quiz.count]);
  const q = qs[qi];
  const qc = d.cards.find((x) => x.id === q?.answer);
  const chosen = ans[String(qi)];
  const right = scoreQuiz(qs, ans);
  const done = qi >= qs.length;
  const step = (k: number) => {
    setI(wrapIndex(i + k, deck.length));
    setFlip(false);
  };
  const answer = (id: string) => {
    const next = { ...ans, [String(qi)]: id };
    setAns(next);
    const s = scoreQuiz(qs, next);
    if (Object.keys(next).length === qs.length && s > best) setBest(s);
  };
  const again = () => {
    setSeed(seed + 1);
    setQi(0);
    setAns({});
  };
  return (
    <Section heading={L('study_h')} lead={L('study_lead')}>
      <div className="card nt-study">
        <Switch label={L('study_h')} value={mode} options={[{ id: 'flash', label: L('flash') }, { id: 'quiz', label: L('quiz') }]} onChange={setMode} />
        <div className="row">
          <ToggleButton className="chip" pressed={onlyMine} disabled={!mine.length} onClick={() => { setOnlyMine(!onlyMine); setI(0); again(); }}>
            {L('only_mine', { n: mine.length })}
          </ToggleButton>
        </div>
        {mode === 'flash' && c ? (
          <>
            <ToggleButton key={`${c.id}-${flip}`} className={`nt-flash${flip ? ' is-back' : ''}`} style={hue(c)} pressed={flip} onClick={() => setFlip(!flip)}>
              {flip ? (
                <>
                  <span className="nt-name">{c.name}</span>
                  <span className="nt-means">{c.means}</span>
                  {c.domains.length ? <span className="small">{c.domains.join(' · ')}</span> : null}
                  {c.his ? <span className="small">{c.his}</span> : null}
                </>
              ) : (
                <>
                  <span className={`nt-glyph${c.glyph ? '' : ' is-letter'}`} aria-hidden="true">{mark(c)}</span>
                  <span className="nt-name">{c.name}</span>
                  <span className="small">{L('tap_flip')}</span>
                </>
              )}
            </ToggleButton>
            <p className="small" aria-live="polite">{L('card_n', { n: wrapIndex(i, deck.length) + 1, total: deck.length })}</p>
            <div className="row row-center">
              <button className="ghost" type="button" onClick={() => step(-1)}>{L('back')}</button>
              <button className="primary" type="button" onClick={() => step(1)}>{L('next')}</button>
            </div>
          </>
        ) : null}
        {mode === 'quiz' ? (
          done || !q ? (
            <div aria-live="polite">
              <p className="nt-score">{L('quiz_done', { n: right, total: qs.length })}</p>
              <p className="small">{L('quiz_best', { n: best })}</p>
              <button className="primary" type="button" onClick={again}>{L('again')}</button>
            </div>
          ) : (
            <div>
              <p className="kicker">{L('step_n', { n: qi + 1, total: qs.length })}</p>
              <p className="nt-q">{L('quiz_q')}</p>
              <Tags items={(qc?.domains ?? []).slice(0, d.quiz.domains)} cls="nt-q-tags" />
              <div className="chips" role="group" aria-label={L('quiz_q')}>
                {q.options.map((id) => {
                  const o = d.cards.find((x) => x.id === id);
                  const cls = chosen === undefined ? 'chip' : id === q.answer ? 'chip is-right' : chosen === id ? 'chip is-wrong' : 'chip';
                  return o ? (
                    <ToggleButton key={id} className={cls} pressed={chosen === id} disabled={chosen !== undefined} onClick={() => answer(id)}>{o.name}</ToggleButton>
                  ) : null;
                })}
              </div>
              <div aria-live="polite">
                {chosen !== undefined && qc ? (
                  <p className="small">{chosen === q.answer ? `✓ ${L('right')}` : `✗ ${L('wrong')}`} {L('quiz_why', { name: qc.name, means: qc.means })}</p>
                ) : null}
              </div>
              {chosen !== undefined ? (
                <button className="primary" type="button" onClick={() => setQi(qi + 1)}>{qi === qs.length - 1 ? L('finish') : L('next')}</button>
              ) : null}
            </div>
          )
        ) : null}
      </div>
    </Section>
  );
}
