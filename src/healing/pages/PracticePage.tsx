/** My healing practice: today's healing-culture checklist, the 1-10 healing log, journal, inspiration. */

import { useId, useState, type FormEvent } from 'react';
import { Section } from '../../components/Section';
import { ToggleButton } from '../../components/ToggleButton';
import { useApp } from '../../app/AppContext';
import { stringRecord } from '../../core/guards';
import { useStoredState } from '../../hooks/useStoredState';
import { Rich, plain } from '../../members/Rich';
import { useHealVault, useHL } from '../HealingContext';
import { Blocks, Sources, Tick } from '../parts';
import {
  addHealEntry, anyDone, dayStorageKey, lastSevenDays, LOG_KINDS, parseDay, parseHealLog, removeHealEntry, type LogKind,
} from '../practiceLog';
import { PartShell } from './PartShell';

let counter = 0;
const newId = () => `${Date.now().toString(36)}-${(counter++).toString(36)}`;
const SCORES = Array.from({ length: 11 }, (_, i) => i);

function Today() {
  const { culture } = useHealVault();
  const t = useHL();
  const { store } = useApp();
  const now = new Date();
  const [day, setDay] = useStoredState(dayStorageKey(now), parseDay);
  const week = lastSevenDays(now).map((d, i, all) => (i === all.length - 1 ? anyDone(day) : anyDone(parseDay(store.get(dayStorageKey(d))))));
  return (
    <Section heading={`🌱 ${t('today_heading')}`} lead={t('today_lead')}>
      <div className="card">
        <p>
          <Rich nodes={culture.intro} />
        </p>
        <ul className="h-today">
          {culture.items.map((c) => (
            <li key={c.id}>
              <Tick checked={Boolean(day[c.id])} onChange={(on) => setDay({ ...day, [c.id]: on })} label={c.label} />
              <p className="small">
                <Rich nodes={c.detail} />
              </p>
            </li>
          ))}
        </ul>
        <p className="small">
          {t('week')}:{' '}
          <span className="h-week" aria-hidden="true">
            {week.map((on, i) => (
              <span key={i} className={on ? 'on' : undefined} />
            ))}
          </span>{' '}
          {t('days_done', { n: week.filter(Boolean).length })}
        </p>
        <Sources src={culture.src} />
      </div>
    </Section>
  );
}

function HealLog() {
  const t = useHL();
  const [log, setLog] = useStoredState('h:log', parseHealLog);
  const [who, setWho] = useState('');
  const [kind, setKind] = useState<LogKind>('self');
  const [before, setBefore] = useState(5);
  const [after, setAfter] = useState(5);
  const [what, setWhat] = useState('');
  const base = useId();
  const add = (e: FormEvent) => {
    e.preventDefault();
    setLog(addHealEntry(log, { who: who.trim(), kind, before, after, what: what.trim() }, new Date(), newId()));
    setWho('');
    setWhat('');
  };
  return (
    <Section heading={`📈 ${t('log_heading')}`} lead={t('log_lead')}>
      <form className="card h-logform" onSubmit={add}>
        <label htmlFor={`${base}-who`}>{t('log_who')}</label>
        <input id={`${base}-who`} type="text" maxLength={200} value={who} onChange={(e) => setWho(e.target.value)} />
        <div className="seg" role="group" aria-label={t('log_kind')}>
          {LOG_KINDS.map((k) => (
            <ToggleButton key={k} pressed={k === kind} onClick={() => setKind(k)}>
              {t(`kind_${k}`)}
            </ToggleButton>
          ))}
        </div>
        <div className="row h-scores">
          <span>
            <label htmlFor={`${base}-b`}>{t('log_before')}</label>
            <select id={`${base}-b`} value={before} onChange={(e) => setBefore(Number(e.target.value))}>
              {SCORES.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </span>
          <span>
            <label htmlFor={`${base}-a`}>{t('log_after')}</label>
            <select id={`${base}-a`} value={after} onChange={(e) => setAfter(Number(e.target.value))}>
              {SCORES.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </span>
        </div>
        <label htmlFor={`${base}-what`}>{t('log_what')}</label>
        <textarea id={`${base}-what`} maxLength={3000} value={what} onChange={(e) => setWhat(e.target.value)} />
        <div className="row">
          <button className="primary" type="submit">
            {t('log_add')}
          </button>
        </div>
        <p className="small">{t('log_saved')}</p>
      </form>
      {log.length ? (
        <ul className="m-worklog h-log">
          {log.map((e) => (
            <li key={e.id} className="card">
              <p className="small">
                {new Date(e.at).toLocaleDateString()} · {t(`kind_${e.kind}`)} · <b>{t('log_change', { b: e.before, a: e.after })}</b>
              </p>
              {e.who ? <p className="h-log-who">{e.who}</p> : null}
              {e.what ? <p>{e.what}</p> : null}
              <button className="ghost ghost-sm" type="button" onClick={() => setLog(removeHealEntry(log, e.id))}>
                {t('log_remove')}
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="muted">{t('log_empty')}</p>
      )}
    </Section>
  );
}

function Journal() {
  const { journal } = useHealVault();
  const t = useHL();
  const [answers, setAnswers] = useStoredState('h:journal', stringRecord);
  const base = useId();
  return (
    <Section heading={`📓 ${plain(journal.title)}`} lead={<Rich nodes={journal.intro} />}>
      <div className="card">
        {journal.prompts.map((p, i) => (
          <div className="m-prompt" key={i}>
            <label htmlFor={`${base}-${i}`}>
              <Rich nodes={p} />
            </label>
            <textarea id={`${base}-${i}`} maxLength={5000} value={answers[i] ?? ''} onChange={(e) => setAnswers({ ...answers, [i]: e.target.value })} />
          </div>
        ))}
        <p className="small">{t('journal_saved')}</p>
      </div>
    </Section>
  );
}

export function PracticePage() {
  const v = useHealVault();
  const t = useHL();
  return (
    <PartShell id="practice">
      <Today />
      <HealLog />
      <Journal />
      <Section heading={`🔥 ${t('p_inspiration')}`}>
        <Blocks blocks={v.inspiration} />
      </Section>
      <Section heading={`🙌 ${t('blessing')}`}>
        <div className="card">
          <p>
            <Rich nodes={v.blessing.text} />
          </p>
          <Sources src={v.blessing.src} />
        </div>
      </Section>
      <Section heading={`📚 ${t('reading')}`}>
        <Blocks blocks={v.reading} />
      </Section>
    </PartShell>
  );
}
