/** "Where am I on the chart?": mark your rank as you sense it, note what Holy Spirit said, keep a history. */

import { useId } from 'react';
import { useStage } from '../../pages/StageContext';
import { Section } from '../../components/Section';
import { ToggleButton } from '../../components/ToggleButton';
import { QuoteBlock } from '../../components/QuoteBlock';
import { RichText } from '../glossary/GlossaryContext';
import { useStoredState } from '../../hooks/useStoredState';
import { booleanRecord, stringRecord } from '../../core/guards';
import { localDateKey, template } from '../../core/format';
import { logRank, parseRankLog } from './warfareStore';

export function RankSection() {
  const stage = useStage();
  const cfg = stage.page.sections.rank;
  const tierIds = cfg?.tiers.map((t) => t.id) ?? [];
  const [me, setMe] = useStoredState('w:rank', stringRecord);
  const [log, setLog] = useStoredState('w:rank:log', (raw) => parseRankLog(raw, tierIds));
  const [faith, setFaith] = useStoredState(`w:faithful:${localDateKey()}`, booleanRecord);
  const base = useId();
  if (!cfg) return null;
  const cur = cfg.tiers.find((t) => t.id === me.tier);
  const pick = (id: string) => {
    setMe({ ...me, tier: id });
    setLog(logRank(log, id, new Date()));
  };
  const labelOf = (id: string) => cfg.tiers.find((t) => t.id === id)?.label ?? id;
  return (
    <Section heading={cfg.heading} lead={cfg.lead}>
      <div className="card w-rank">
        <p className="small">{cfg.pick_label}</p>
        <ol className="w-ladder">
          {[...cfg.tiers].reverse().map((t) => (
            <li key={t.id}>
              <ToggleButton className={`w-rung${me.tier === t.id ? ' on' : ''}`} pressed={me.tier === t.id} onClick={() => pick(t.id)}>
                <b>{t.label}</b> <span className="small">{t.ranks}</span>
              </ToggleButton>
            </li>
          ))}
        </ol>
        <p aria-live="polite">{cur ? <RichText text={`${template(cfg.current, { rank: cur.label })} ${cur.detail}`} /> : null}</p>
        <label htmlFor={`${base}-said`}>{cfg.said_label}</label>
        <textarea id={`${base}-said`} className="w-said" maxLength={2000} value={me.said ?? ''} onChange={(e) => setMe({ ...me, said: e.target.value })} />
        <p className="small">{cfg.saved}</p>
      </div>
      <div className="card">
        <h3>{cfg.faithful_heading}</h3>
        <ul className="w-faith">
          {cfg.faithful.map((f, i) => (
            <li key={f}>
              <input id={`${base}-f${i}`} type="checkbox" checked={Boolean(faith[i])} onChange={(e) => setFaith({ ...faith, [i]: e.target.checked })} />
              <label htmlFor={`${base}-f${i}`}>{f}</label>
            </li>
          ))}
        </ul>
      </div>
      <details className="card">
        <summary>{cfg.history_heading}</summary>
        {log.length ? (
          <ul className="w-history">
            {log.map((e) => (
              <li key={e.at}>
                {new Date(e.at).toLocaleDateString()} · {labelOf(e.tier)}
              </li>
            ))}
          </ul>
        ) : (
          <p className="small">{cfg.history_empty}</p>
        )}
      </details>
      <div className="card">
        <QuoteBlock quote={cfg.quote} size="sm" />
      </div>
    </Section>
  );
}
