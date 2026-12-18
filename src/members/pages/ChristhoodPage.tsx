/**
 * Christhood: stepping into the anointed one. An interactive Metatron's Cube with the seven members of
 * Metatron's court (his slide), a path of steps that turns the rainbow white as you walk it, a quiz,
 * the signs of Christhood, and the thrones homework. All words come from the members content.
 */

import { useEffect, useState } from 'react';
import { Section } from '../../components/Section';
import { ToggleButton } from '../../components/ToggleButton';
import { useStoredState } from '../../hooks/useStoredState';
import { booleanRecord, stringRecord } from '../../core/guards';
import { template } from '../../core/format';
import { SLOTS, countOf, progress, score } from '../christStore';
import { useVault } from '../MembersContext';
import { Disagree, Flags, Journal, MemberNav, Sources } from '../parts';

const C = 300;
const ring = (r: number) => [0, 1, 2, 3, 4, 5].map((i) => {
  const a = (-90 + i * 60) * (Math.PI / 180);
  return [C + r * Math.cos(a), C + r * Math.sin(a)] as const;
});
const POINTS: (readonly [number, number])[] = [[C, C], ...ring(100), ...ring(200)];
const LINES: [number, number][] = [];
for (let i = 0; i < POINTS.length; i++) for (let j = i + 1; j < POINTS.length; j++) LINES.push([i, j]);
const SLOT_POINT: Record<string, number> = { center: 0, top: 7, ur: 8, lr: 9, bottom: 10, ll: 11, ul: 12 };

function Cube({ lit, glow }: { lit: string; glow: number }) {
  const target = lit ? SLOT_POINT[lit] : undefined;
  return (
    <svg className="ch-cube" viewBox="0 0 600 600" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="ch-core">
          <stop offset="0" stopColor="#fff6d6" stopOpacity="0.9" />
          <stop offset="1" stopColor="#e9c46a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx={C} cy={C} r={60 + 220 * glow} fill="url(#ch-core)" className="ch-core" />
      {LINES.map(([a, b]) => {
        const on = target !== undefined && (a === 0 || b === 0) && (a === target || b === target);
        return (
          <line key={`${a}-${b}`} x1={POINTS[a]![0]} y1={POINTS[a]![1]} x2={POINTS[b]![0]} y2={POINTS[b]![1]} className={on ? 'ch-line on' : 'ch-line'} />
        );
      })}
      {POINTS.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={50} className={i === target ? 'ch-ring on' : 'ch-ring'} />
      ))}
    </svg>
  );
}

export function ChristhoodPage() {
  const data = useVault().christ!;
  const L = (k: string, v?: Record<string, string | number>) => (v ? template(data.labels[k] ?? k, v) : (data.labels[k] ?? k));
  const [sel, setSel] = useState('');
  const [met, setMet] = useStoredState('m:christ:met', booleanRecord);
  const [walked, setWalked] = useStoredState('m:christ:steps', booleanRecord);
  const [seen, setSeen] = useStoredState('m:christ:signs', booleanRecord);
  const [answers, setAnswers] = useStoredState('m:christ:quiz', stringRecord);
  const nodeIds = data.court.nodes.map((n) => n.id);
  const metCount = countOf(met, nodeIds);
  const stepIds = data.steps.map((_, i) => String(i));
  const walkedCount = countOf(walked, stepIds);
  const light = progress(walkedCount, data.steps.length);
  const node = data.court.nodes.find((n) => n.id === sel);
  const key = data.quiz.map((q) => q.answer);
  const answered = Object.keys(answers).filter((k) => Number(k) < data.quiz.length).length;
  const right = score(answers, key);
  useEffect(() => {
    document.title = `${data.title} · Father's House`;
  }, [data.title]);
  const pick = (id: string) => {
    setSel(sel === id ? '' : id);
    if (!met[id]) setMet({ ...met, [id]: true });
  };

  return (
    <div className="m-page ch-page">
      <MemberNav trail={[{ label: data.title }]} />
      <header className="hero m-hero">
        <p className="kicker">{data.kicker}</p>
        <h1 tabIndex={-1}>{data.title}</h1>
        <p className="m-key">{data.lead}</p>
        <p className="m-quote">“{data.quote}”</p>
      </header>

      <Section heading={data.what.heading}>
        <ul className="hv-before">
          {data.what.points.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      </Section>

      <Section heading={L('court_h')} lead={data.court.lead}>
        <div className={metCount === nodeIds.length ? 'ch-cubewrap is-full' : 'ch-cubewrap'}>
          <Cube lit={node?.slot ?? ''} glow={progress(metCount, nodeIds.length)} />
          <ul className="ch-nodes" aria-label={L('court_h')}>
            {data.court.nodes.map((n) => {
              const at = SLOTS[n.slot]!;
              return (
                <li key={n.id} style={{ left: `${at.x}%`, top: `${at.y}%` }}>
                  <ToggleButton pressed={sel === n.id} className={met[n.id] ? 'ch-node is-met' : 'ch-node'} onClick={() => pick(n.id)}>
                    {n.label}
                  </ToggleButton>
                </li>
              );
            })}
          </ul>
        </div>
        <p className="small ch-count" aria-live="polite">
          {metCount === nodeIds.length ? L('met_all') : L('met_n', { n: metCount, total: nodeIds.length })}
        </p>
        <div className="card ch-panel" aria-live="polite">
          {node ? (
            <>
              <h3>{node.label === node.who ? node.who : `${node.label} · ${node.who}`}</h3>
              <p className="small">{node.branch}</p>
              <p>{node.domains}</p>
              {node.symbols ? <p className="small">{node.symbols}</p> : null}
              <ul className="ch-names" aria-label={L('names_label')}>
                {node.names.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </>
          ) : (
            <p>{L('tap_hint')}</p>
          )}
        </div>
        <ol className="ch-access">
          {data.court.access.map((a) => (
            <li key={a}>{a}</li>
          ))}
        </ol>
        <Sources src={data.court.src} />
      </Section>

      <Section heading={L('path_h')} lead={L('path_lead')}>
        <div className="ch-light" aria-hidden="true">
          <span className="ch-light-white" style={{ opacity: light }} />
        </div>
        <p className="small ch-count" aria-live="polite">
          {walkedCount === data.steps.length ? L('path_done') : L('path_n', { n: walkedCount, total: data.steps.length })}
        </p>
        <ol className="ch-steps">
          {data.steps.map((s, i) => (
            <li key={s.title} className={walked[String(i)] ? 'card is-walked' : 'card'}>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
              <p className="small">{s.src}</p>
              <ToggleButton className="chip" pressed={walked[String(i)] === true} onClick={() => setWalked({ ...walked, [String(i)]: !walked[String(i)] })}>
                {walked[String(i)] ? `✓ ${L('walked')}` : L('walk')}
              </ToggleButton>
            </li>
          ))}
        </ol>
      </Section>

      <Section heading={L('signs_h')} lead={L('signs_lead')}>
        <div className="chips" role="group" aria-label={L('signs_h')}>
          {data.signs.map((s, i) => (
            <ToggleButton key={s} className="chip" pressed={seen[String(i)] === true} onClick={() => setSeen({ ...seen, [String(i)]: !seen[String(i)] })}>
              {seen[String(i)] ? '✦ ' : ''}
              {s}
            </ToggleButton>
          ))}
        </div>
      </Section>

      <Section heading={L('quiz_h')} lead={L('quiz_lead')}>
        <p className="small ch-count" aria-live="polite">
          {L('quiz_score', { n: right, done: answered, total: data.quiz.length })}
        </p>
        <ol className="ch-quiz">
          {data.quiz.map((q, i) => {
            const mine = answers[String(i)];
            return (
              <li key={q.q} className="card">
                <p className="ch-q">{q.q}</p>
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

      <Section heading={L('figures_h')}>
        <div className="m-grid">
          {data.figures.map((f) => (
            <article key={f.name} className="card">
              <h3>{f.name}</h3>
              <p>{f.text}</p>
            </article>
          ))}
        </div>
      </Section>

      <Journal pageId="christhood" title={[L('thrones_h')]} intro={[L('thrones_lead')]} prompts={data.prompts.map((p) => [p])} />
      <Disagree rows={data.disagree.map(([a, b, c]): [string[], string[], string[]] => [[a], [b], [c]])} />
      <div className="card hv-care" role="note">
        <p>🩺 {data.care}</p>
      </div>
      <Flags flags={data.flags.map((f) => [f])} />
      <Sources src={data.src} />
    </div>
  );
}
