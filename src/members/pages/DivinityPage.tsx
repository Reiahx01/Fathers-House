/**
 * The Divinity Chart: a lifelong worksheet. Pick a force, ask the Royal Family what you are there,
 * fill your cells (candidate names are only a pool to discern against), and log what's revealed.
 * Everything typed stays on this device.
 */

import { useEffect, useId, useState } from 'react';
import { Section } from '../../components/Section';
import { ToggleButton } from '../../components/ToggleButton';
import { useStoredState } from '../../hooks/useStoredState';
import { addLog, addName, chartText, DIV_FIELDS, openedCount, parseAnswers, parseLog, setField, type DivAnswers, type DivField, type DivLogEntry } from '../divinityStore';
import { useLabel, useVault } from '../MembersContext';
import { Hero, MemberNav, Sources } from '../parts';
import type { DivinityData, DivinityForce } from '../types';

const FAMILY = ['mother', 'father', 'son'] as const;

interface Saved {
  answers: DivAnswers;
  setAnswers: (a: DivAnswers) => boolean;
  log: DivLogEntry[];
  setLog: (l: DivLogEntry[]) => boolean;
}

function useFieldLabels(): Record<DivField, string> {
  const t = useLabel();
  return Object.fromEntries(DIV_FIELDS.map((f) => [f, t(`div_f_${f}`)])) as Record<DivField, string>;
}

function Steps({ steps }: { steps: string[] }) {
  const t = useLabel();
  const [i, setI] = useState(0);
  return (
    <Section heading={`🕯️ ${t('div_steps')}`} lead={t('div_steps_lead')}>
      <div className="card dv-steps" aria-live="polite">
        <p className="small">{t('div_step_n', { n: i + 1, total: steps.length })}</p>
        <p className="dv-step">{steps[i]}</p>
        <div className="row row-center">
          <button className="ghost" type="button" disabled={i === 0} onClick={() => setI(i - 1)}>
            ‹ {t('div_back')}
          </button>
          <button className="primary" type="button" disabled={i === steps.length - 1} onClick={() => setI(i + 1)}>
            {t('div_next')} ›
          </button>
        </div>
      </div>
    </Section>
  );
}

function ForcePanel({ f, saved }: { f: DivinityForce; saved: Saved }) {
  const t = useLabel();
  const labels = useFieldLabels();
  const base = useId();
  const { answers, setAnswers, log, setLog } = saved;
  const [from, setFrom] = useState('mother');
  const [text, setText] = useState('');
  const row = answers[f.id] ?? {};
  const put = (k: DivField, v: string) => setAnswers(setField(answers, f.id, k, v));
  const field = (k: DivField, multi = false) => (
    <div className="m-prompt" key={k}>
      <label htmlFor={`${base}-${k}`}>{labels[k]}</label>
      {multi ? (
        <textarea id={`${base}-${k}`} maxLength={2000} value={row[k] ?? ''} onChange={(e) => put(k, e.target.value)} />
      ) : (
        <input id={`${base}-${k}`} type="text" maxLength={2000} value={row[k] ?? ''} onChange={(e) => put(k, e.target.value)} />
      )}
    </div>
  );
  const mine = log.filter((e) => e.force === f.id);
  return (
    <div className="card dv-panel" aria-live="polite">
      <p className="dv-kicker">
        {f.emoji} {f.part}
      </p>
      <h3>
        {f.name} <span className="dv-tier">({f.tier})</span>
      </h3>
      {f.what.map((p) => (
        <p key={p}>{p}</p>
      ))}
      {f.open ? <p className="small dv-open">⚠️ {f.open}</p> : null}
      <p className="dv-ask">
        🗝️ {t('div_ask')} <b>{f.ask}</b>
      </p>
      {field('me')}
      {field('aspects')}
      {field('assoc')}
      {FAMILY.map((m) => (
        <div key={m} className="dv-fam">
          {field(m)}
          {(f.cands[m] ?? []).length ? (
            <div className="chips" role="group" aria-label={t('div_cands', { who: labels[m] })}>
              <span className="small">{t('div_pool')}</span>
              {(f.cands[m] ?? []).map((n) => (
                <button key={n} type="button" className="chip" onClick={() => put(m, addName(row[m] ?? '', n))}>
                  + {n}
                </button>
              ))}
            </div>
          ) : (
            <p className="small">{t('div_no_cands')}</p>
          )}
        </div>
      ))}
      {field('impressions', true)}
      <div className="dv-log">
        <h4>📅 {t('div_log')}</h4>
        <div className="row">
          <label className="sr-only" htmlFor={`${base}-from`}>
            {t('div_from')}
          </label>
          <select id={`${base}-from`} value={from} onChange={(e) => setFrom(e.target.value)}>
            {['mother', 'father', 'son', 'other'].map((x) => (
              <option key={x} value={x}>
                {t(`div_from_${x}`)}
              </option>
            ))}
          </select>
          <label className="sr-only" htmlFor={`${base}-txt`}>
            {t('div_log_what')}
          </label>
          <input id={`${base}-txt`} type="text" maxLength={2000} placeholder={t('div_log_what')} value={text} onChange={(e) => setText(e.target.value)} />
          <button
            className="primary"
            type="button"
            disabled={!text.trim()}
            onClick={() => {
              setLog(addLog(log, { force: f.id, from: t(`div_from_${from}`), text }, new Date()));
              setText('');
            }}
          >
            {t('div_log_add')}
          </button>
        </div>
        {mine.length ? (
          <ul className="dv-entries">
            {mine.map((e) => (
              <li key={e.at}>
                <b>{e.at.slice(0, 10)}</b> · {e.from}: {e.text}{' '}
                <button type="button" className="linkish" aria-label={t('div_log_del')} onClick={() => setLog(log.filter((x) => x !== e))}>
                  ✕
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="small">{t('div_log_none')}</p>
        )}
      </div>
      <p className="small">{t('div_saved')}</p>
    </div>
  );
}

function Grid({ d, saved }: { d: DivinityData; saved: Saved }) {
  const t = useLabel();
  const labels = useFieldLabels();
  const { answers, setAnswers, log, setLog } = saved;
  const [msg, setMsg] = useState('');
  const cols: DivField[] = ['me', 'aspects', 'assoc', 'mother', 'father', 'son'];
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(chartText(answers, d.forces, labels, log));
      setMsg(t('div_copied'));
    } catch {
      setMsg(t('div_copy_fail'));
    }
  };
  return (
    <Section heading={`📊 ${t('div_grid')}`} lead={t('div_grid_lead')}>
      <div className="tw">
        <table className="m-table dv-grid">
          <caption className="sr-only">{t('div_grid')}</caption>
          <thead>
            <tr>
              <th scope="col">{t('div_force')}</th>
              {cols.map((c) => (
                <th key={c} scope="col">
                  {labels[c]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {d.forces.map((f) => (
              <tr key={f.id}>
                <th scope="row">
                  {f.emoji} {f.name}
                </th>
                {cols.map((c) => (
                  <td key={c}>{answers[f.id]?.[c] ?? <span className="dim">·</span>}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="row">
        <button className="ghost" type="button" onClick={() => void copy()}>
          📋 {t('div_copy')}
        </button>
        <button
          className="ghost"
          type="button"
          onClick={() => {
            if (globalThis.confirm?.(t('div_clear_q'))) {
              setAnswers({});
              setLog([]);
              setMsg(t('div_cleared'));
            }
          }}
        >
          🧹 {t('div_clear')}
        </button>
        <span className="small" role="status">
          {msg}
        </span>
      </div>
    </Section>
  );
}

export function DivinityPage() {
  const v = useVault();
  const t = useLabel();
  const d = v.divinity!;
  const [answers, setAnswers] = useStoredState('m:divinity', parseAnswers);
  const [log, setLog] = useStoredState('m:divinity:log', parseLog);
  const saved: Saved = { answers, setAnswers, log, setLog };
  const [sel, setSel] = useState(d.forces[2]?.id ?? d.forces[0]?.id ?? '');
  useEffect(() => {
    document.title = `${t('div_title')} · Father's House Members`;
  }, [t]);
  const f = d.forces.find((x) => x.id === sel);
  const n = openedCount(answers, d.forces.map((x) => x.id));
  const parts = [...new Set(d.forces.map((x) => x.part))];
  return (
    <div className="m-page dv-page">
      <MemberNav trail={[{ label: t('div_title') }]} />
      <Hero emoji="🌌" kicker={t('div_kicker')} title={t('div_title')} lead={d.lead.slice(0, 1)} />
      {d.lead.slice(1).map((p) => (
        <p key={p} className="lead">
          {p}
        </p>
      ))}
      <Section heading={`🪜 ${t('div_ladder')}`} lead={d.ladder}>
        <p className="small">{t('div_opened', { n, total: d.forces.length })}</p>
        <div className="dv-ladder">
          {parts.map((p) => (
            <div key={p} className="dv-part">
              <p className="dv-part-name">{p}</p>
              {d.forces
                .filter((x) => x.part === p)
                .map((x) => (
                  <ToggleButton key={x.id} className="dv-rung" pressed={x.id === sel} onClick={() => setSel(x.id)}>
                    <span aria-hidden="true">{x.emoji}</span> {x.name} <span className="dv-tier">{x.tier}</span>
                    {answers[x.id]?.me ? <span className="dv-done"> ✓ {answers[x.id]?.me}</span> : null}
                  </ToggleButton>
                ))}
            </div>
          ))}
        </div>
        {f ? <ForcePanel key={f.id} f={f} saved={saved} /> : null}
      </Section>
      <Grid d={d} saved={saved} />
      <Steps steps={d.steps} />
      <Section heading={`🎨 ${t('div_examples')}`} lead={t('div_examples_lead')}>
        <div className="tw">
          <table className="m-table">
            <thead>
              <tr>
                <th scope="col">{t('div_ex_answer')}</th>
                <th scope="col">{t('div_ex_side')}</th>
                <th scope="col">{t('div_ex_comment')}</th>
              </tr>
            </thead>
            <tbody>
              {d.examples.map((r) => (
                <tr key={r[0]}>
                  <th scope="row">{r[0]}</th>
                  <td>{r[1]}</td>
                  <td>{r[2]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
      {d.teach.map((s) => (
        <details key={s.title} className="card m-acc">
          <summary>{s.title}</summary>
          <ul>
            {s.items.map((i) => (
              <li key={i}>{i}</li>
            ))}
          </ul>
        </details>
      ))}
      <Sources src={d.src} />
    </div>
  );
}
