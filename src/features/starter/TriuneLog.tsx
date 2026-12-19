/** "My triune log": the last 14 days as three rows of dots (body, soul, spirit), plus recent notes. Device only. */

import { useStage } from '../../pages/StageContext';
import { template } from '../../core/format';
import { lastDays, PARTS, removeTriune, type TriuneEntry } from './starterStore';

const dayName = (key: string) => {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y ?? 2000, (m ?? 1) - 1, d ?? 1).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
};

export function TriuneLog({ log, setLog }: { log: TriuneEntry[]; setLog: (next: TriuneEntry[]) => void }) {
  const cfg = useStage().page.sections.triune;
  if (!cfg) return null;
  const days = lastDays(log, new Date());
  const loggedDays = days.filter((d) => d.logged).length;
  const notes = log.filter((e) => e.note).slice(0, 5);
  return (
    <div className="card sp-log">
      <h3>📿 {cfg.log_heading}</h3>
      <p className="small">{cfg.log_lead}</p>
      {log.length ? (
        <>
          <p className="ew-stats" role="status">
            {template(cfg.stats, { n: log.length, d: loggedDays })}
          </p>
          <div className="sp-grid">
            <ul className="sp-grid-rows" aria-hidden="true">
              {PARTS.map((p) => (
                <li key={p}>{cfg.rows[p]}</li>
              ))}
            </ul>
            <ol className="sp-days">
              {days.map((d) => {
                const lit = PARTS.filter((p) => d.parts[p]).map((p) => cfg.rows[p]);
                const label = template(cfg.day_label, { d: dayName(d.day), parts: d.logged ? lit.join(', ') || cfg.options.find((o) => o.id === 'none')?.label || '' : cfg.day_none });
                return (
                  <li key={d.day} className={d.logged ? 'logged' : undefined}>
                    <span className="sr-only">{label}</span>
                    {PARTS.map((p) => (
                      <span key={p} aria-hidden="true" className={`sp-dot dot-${p}${d.parts[p] ? ' on' : ''}`} />
                    ))}
                  </li>
                );
              })}
            </ol>
          </div>
          {notes.length ? (
            <>
              <h4>{cfg.recent_heading}</h4>
              <ul className="sp-notes">
                {notes.map((e) => (
                  <li key={e.id}>
                    <span className="small ew-entry-meta">{dayName(e.day)}</span> <span>{e.note}</span>{' '}
                    <button type="button" className="sp-x small" aria-label={`${cfg.remove}: ${e.note ?? ''}`} onClick={() => setLog(removeTriune(log, e.id))}>
                      {cfg.remove}
                    </button>
                  </li>
                ))}
              </ul>
            </>
          ) : null}
        </>
      ) : (
        <p className="muted">{cfg.log_empty}</p>
      )}
      <p className="small">{cfg.clear_note}</p>
    </div>
  );
}
