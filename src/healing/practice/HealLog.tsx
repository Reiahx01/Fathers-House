/** The 1-10 healing log, with a before/after line chart of the last 20 entries. */

import { useId, useState, type FormEvent } from 'react';
import { Section } from '../../components/Section';
import { ToggleButton } from '../../components/ToggleButton';
import { useStoredState } from '../../hooks/useStoredState';
import { useHL } from '../HealingContext';
import { addHealEntry, LOG_KINDS, parseHealLog, removeHealEntry, type HealEntry, type LogKind } from '../practiceLog';
import { avgDrop, sparkPoints } from '../roomsLogic';

let counter = 0;
const newId = () => `${Date.now().toString(36)}-${(counter++).toString(36)}`;
const SCORES = Array.from({ length: 11 }, (_, i) => i);

function Spark({ log }: { log: HealEntry[] }) {
  const t = useHL();
  const drop = avgDrop(log);
  if (log.length < 2 || drop === null) return null;
  return (
    <div className="card h-spark">
      <svg viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true">
        <polyline className="h-spark-before" points={sparkPoints(log, 'before', 200, 60)} />
        <polyline className="h-spark-after" points={sparkPoints(log, 'after', 200, 60)} />
      </svg>
      <p className="small">
        <span className="h-key-before">━ {t('log_before')}</span> · <span className="h-key-after">━ {t('log_after')}</span> · {t('spark_avg', { n: drop })}
      </p>
    </div>
  );
}

export function HealLog() {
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
      <Spark log={log} />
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

