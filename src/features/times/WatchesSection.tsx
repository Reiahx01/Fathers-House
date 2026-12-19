/**
 * Times & seasons: a live 24-hour dial of the watches of the night and the hours of the day (the Hebrew
 * day begins at evening). Shows where "now" falls on this device; you can mark the watches you keep.
 */

import { useEffect, useState } from 'react';
import { useStage } from '../../pages/StageContext';
import { Section } from '../../components/Section';
import { ToggleButton } from '../../components/ToggleButton';
import { useStoredState } from '../../hooks/useStoredState';
import { booleanRecord } from '../../core/guards';
import { template } from '../../core/format';
import { dialAngle, hourLabel, partAt } from './timeStore';

const R = 120;
const C = 150;
const pt = (deg: number, r: number) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return [C + r * Math.cos(a), C + r * Math.sin(a)] as const;
};
function arc(fromHour: number, r1: number, r2: number): string {
  const a = dialAngle(fromHour) + 0.8;
  const b = dialAngle(fromHour + 3) - 0.8 + (fromHour + 3 >= 24 && dialAngle(fromHour + 3) === 0 ? 360 : 0);
  const [x1, y1] = pt(a, r2);
  const [x2, y2] = pt(b, r2);
  const [x3, y3] = pt(b, r1);
  const [x4, y4] = pt(a, r1);
  return `M${x1} ${y1} A${r2} ${r2} 0 0 1 ${x2} ${y2} L${x3} ${y3} A${r1} ${r1} 0 0 0 ${x4} ${y4} Z`;
}

export function WatchesSection() {
  const cfg = useStage().page.sections.watches;
  const [now, setNow] = useState(() => new Date());
  const [sel, setSel] = useState('');
  const [kept, setKept] = useStoredState('t:watches', booleanRecord);
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(id);
  }, []);
  if (!cfg) return null;
  const cur = partAt(cfg.parts, now.getHours(), now.getMinutes());
  const shown = cfg.parts.find((p) => p.id === sel) ?? cur.part;
  const keptN = cfg.parts.filter((p) => kept[p.id]).length;
  const hand = dialAngle(now.getHours(), now.getMinutes());
  const [hx, hy] = pt(hand, R + 6);
  return (
    <Section heading={cfg.heading} lead={cfg.lead}>
      <div className="card ts-watch">
        <div className="ts-dialwrap">
          <svg className="ts-dial" viewBox="0 0 300 300" aria-hidden="true" focusable="false">
            <circle cx={C} cy={C} r={R + 14} className="ts-face" />
            {cfg.parts.map((p) => (
              <path
                key={p.id}
                d={arc(p.from, 62, R)}
                className={`ts-seg ts-${p.kind}${p.id === cur.part?.id ? ' is-now' : ''}${p.id === shown?.id ? ' is-sel' : ''}${kept[p.id] ? ' is-kept' : ''}`}
              />
            ))}
            {[0, 6, 12, 18].map((h) => {
              const [x, y] = pt(dialAngle(h), R + 24);
              return (
                <text key={h} x={x} y={y + 4} className="ts-hour" textAnchor="middle">
                  {hourLabel(h)}
                </text>
              );
            })}
            <line x1={C} y1={C} x2={hx} y2={hy} className="ts-hand" />
            <circle cx={C} cy={C} r={5} className="ts-pin" />
          </svg>
          <div className="ts-dial-centre">
            <span className="ts-clock">{now.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}</span>
          </div>
        </div>
        <div className="ts-now" aria-live="polite">
          {cur.part ? (
            <p className="kicker">
              {template(cfg.now, { name: cur.part.name, h: Math.floor(cur.left / 60), m: cur.left % 60 })}
            </p>
          ) : null}
          {shown ? (
            <>
              <h3>
                {shown.name} · {hourLabel(shown.from)}–{hourLabel(shown.from + 3)}
              </h3>
              <p>{shown.note}</p>
              <p className="small">{shown.ref}</p>
              <ToggleButton className="chip" pressed={kept[shown.id] === true} onClick={() => setKept({ ...kept, [shown.id]: !kept[shown.id] })}>
                {kept[shown.id] ? `✓ ${cfg.kept}` : cfg.keep}
              </ToggleButton>
            </>
          ) : null}
          {cur.next ? <p className="small">{template(cfg.next, { name: cur.next.name, at: hourLabel(cur.next.from) })}</p> : null}
        </div>
      </div>
      <div className="ts-legend">
        {(['night', 'day'] as const).map((kind) => (
          <div key={kind}>
            <h3 className="ts-legend-h">{kind === 'night' ? cfg.night_label : cfg.day_label}</h3>
            <div className="chips" role="group" aria-label={kind === 'night' ? cfg.night_label : cfg.day_label}>
              {cfg.parts
                .filter((p) => p.kind === kind)
                .map((p) => (
                  <ToggleButton key={p.id} className={`chip${p.id === cur.part?.id ? ' ts-chip-now' : ''}`} pressed={p.id === shown?.id} onClick={() => setSel(p.id)}>
                    {kept[p.id] ? '✓ ' : ''}
                    {p.name}
                  </ToggleButton>
                ))}
            </div>
          </div>
        ))}
      </div>
      <p className="small" aria-live="polite">
        {keptN ? template(cfg.kept_count, { n: keptN }) : cfg.saved}
      </p>
      <p className="small">{cfg.sunset}</p>
    </Section>
  );
}
