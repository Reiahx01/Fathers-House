/** Times page: the nine stages of prayer as a stair (climb, then be picked up), and triunion as three merging circles. */

import { useId, useState, type CSSProperties } from 'react';
import { ToggleButton } from '../../components/ToggleButton';
import { useStoredState } from '../../hooks/useStoredState';
import { template } from '../../core/format';
import { StayTimer } from '../HeavenJourney';
import { mergeOffset, unionPercent } from '../timesStore';
import type { TimesData } from '../types';

type Lab = (k: string, v?: Record<string, string | number>) => string;

export function PrayerStair({ d, L }: { d: TimesData; L: Lab }) {
  const [mine, setMine] = useStoredState('m:times:stage', (r) => (typeof r === 'number' && r >= 1 && r <= 10 ? r : 0));
  const [sel, setSel] = useState(0);
  const n = sel || mine || 1;
  const st = d.stages.find((s) => s.n === n);
  const tenth = n === 10;
  return (
    <div className="card tm-stair-card">
      <div className="tm-stair" role="group" aria-label={L('stages_h')}>
        <ToggleButton className={`tm-ten${tenth ? ' is-sel' : ''}${mine === 10 ? ' is-mine' : ''}`} pressed={tenth} onClick={() => setSel(10)} aria-label={d.tenth.name}>
          <svg viewBox="0 0 60 50" aria-hidden="true" focusable="false">
            <circle cx="22" cy="20" r="14" />
            <circle cx="38" cy="20" r="14" />
            <circle cx="30" cy="33" r="14" />
          </svg>
        </ToggleButton>
        {[...d.stages].reverse().map((s) => (
          <ToggleButton
            key={s.n}
            className={`tm-step tm-${s.kind}${s.n === n ? ' is-sel' : ''}${mine === s.n ? ' is-mine' : ''}`}
            pressed={s.n === n}
            onClick={() => setSel(s.n)}
            style={{ '--n': s.n } as CSSProperties}
          >
            <span className="tm-step-n">{s.n}</span>
            <span className="tm-step-name">{s.name}</span>
            {mine === s.n ? <span aria-hidden="true"> ✦</span> : null}
          </ToggleButton>
        ))}
      </div>
      <div className="tm-stair-detail" aria-live="polite">
        <p className="kicker">{tenth ? L('tenth_kicker') : st?.kind === 'mystical' ? L('mystical') : L('ascetical')}</p>
        <h3>{tenth ? d.tenth.name : `${n}. ${st?.name ?? ''}`}</h3>
        <p>{tenth ? d.tenth.text : st?.text}</p>
        <div className="row">
          {mine === n ? (
            <button className="ghost" type="button" onClick={() => setMine(0)}>
              {L('unset_stage')}
            </button>
          ) : (
            <button className="ghost" type="button" onClick={() => setMine(n)}>
              {L('set_stage')}
            </button>
          )}
        </div>
        <p className="small">{L('stage_note')}</p>
      </div>
    </div>
  );
}

export function Triunion({ d, L }: { d: TimesData; L: Lab }) {
  const id = useId();
  const [ver, setVer] = useState(d.triunion[0]?.id ?? '');
  const [p, setP] = useState(0);
  const v = d.triunion.find((x) => x.id === ver) ?? d.triunion[0];
  if (!v) return null;
  const off = mergeOffset(p, 58);
  const at = (i: number) => {
    const a = ((-90 + i * 120) * Math.PI) / 180;
    return [110 + off * Math.cos(a), 110 + off * Math.sin(a)] as const;
  };
  return (
    <div className="card tm-tri">
      <div className="seg" role="group" aria-label={L('tri_h')}>
        {d.triunion.map((x) => (
          <ToggleButton key={x.id} pressed={x.id === v.id} onClick={() => setVer(x.id)}>
            {x.name}
          </ToggleButton>
        ))}
      </div>
      <div className="tm-tri-grid">
        <svg className={`tm-tri-art${p >= 1 ? ' is-one' : ''}`} viewBox="0 0 220 220" aria-hidden="true" focusable="false">
          {[0, 1, 2].map((i) => {
            const [x, y] = at(i);
            return <circle key={i} cx={x} cy={y} r={56} className={`tm-c tm-c${i}`} />;
          })}
          {[0, 1, 2].map((i) => {
            const [x, y] = at(i);
            const a = ((-90 + i * 120) * Math.PI) / 180;
            return (
              <text key={i} x={x + 30 * Math.cos(a)} y={y + 30 * Math.sin(a) + 4} textAnchor="middle" className="tm-c-t">
                {v.circles[i]}
              </text>
            );
          })}
          <circle cx={110} cy={110} r={5 + 7 * p} className="tm-you" />
        </svg>
        <div>
          <label htmlFor={`${id}-r`} className="tm-tri-label">
            {template(L('tri_slider'), { pct: unionPercent(p) })}
          </label>
          <input id={`${id}-r`} type="range" min={0} max={100} value={Math.round(p * 100)} onChange={(e) => setP(Number(e.target.value) / 100)} />
          <p className="small" aria-live="polite">
            {p >= 1 ? L('tri_one') : L('tri_hint')}
          </p>
          <ol>
            {v.steps.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
          {v.note ? <p className="small">{v.note}</p> : null}
          <StayTimer minutes={v.minutes} start={L('start')} pause={L('pause')} />
        </div>
      </div>
    </div>
  );
}
