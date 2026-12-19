/** "My thank-you log": everything thanked for on the walk, with "it showed up" marks. Device only. */

import { useStage } from '../../pages/StageContext';
import { template } from '../../core/format';
import { cameCount, markCame, removeThanks, type ThanksEntry } from './thanksLog';

const day = (iso: string) => new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });

export function ThanksLog({ log, setLog }: { log: ThanksEntry[]; setLog: (next: ThanksEntry[]) => void }) {
  const cfg = useStage().page.sections.thankwalk;
  if (!cfg) return null;
  return (
    <div className="card ew-log">
      <h3>📜 {cfg.log_heading}</h3>
      <p className="small">{cfg.log_lead}</p>
      {log.length ? (
        <>
          <p className="ew-stats" role="status">
            {template(cfg.stats, { n: log.length, m: cameCount(log) })}
          </p>
          <ul className="ew-entries">
            {log.map((e) => (
              <li key={e.id} className={e.came ? 'came' : undefined}>
                <span className="ew-entry-text">
                  {e.came ? '🌟 ' : '🙏🏾 '}
                  {e.text}
                </span>
                <span className="small ew-entry-meta">{e.came ? template(cfg.showed_on, { d: day(e.came) }) : template(cfg.thanked_on, { d: day(e.at) })}</span>
                <span className="ew-entry-btns">
                  <button type="button" className="ghost ghost-sm" aria-pressed={Boolean(e.came)} onClick={() => setLog(markCame(log, e.id, e.came ? null : new Date()))}>
                    {e.came ? '✓ ' : ''}
                    {cfg.showed}
                  </button>
                  <button type="button" className="linkish small" aria-label={`${cfg.remove}: ${e.text}`} onClick={() => setLog(removeThanks(log, e.id))}>
                    {cfg.remove}
                  </button>
                </span>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="muted">{cfg.log_empty}</p>
      )}
      <p className="small">{cfg.clear_note}</p>
    </div>
  );
}
