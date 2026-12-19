/** Members Diet page sections: Trinity, Plate, Tracker, Fasting. */

import { useState, type CSSProperties } from 'react';
import { Section } from '../../components/Section';
import { ToggleButton } from '../../components/ToggleButton';
import { useStoredState } from '../../hooks/useStoredState';
import { booleanRecord } from '../../core/guards';
import { localDateKey, template } from '../../core/format';
import { Switch } from '../parts';
import { bumpWater, clampStep, dayOf, lastDays, lengthPercent, parseLog, plateGradient, relHeights, tickCount, toggleTick } from '../dietStore';
import { Src, Fact, Teach, Detail, Pick, Care, type P } from './shared';

export function Trinity({ d, L }: P) {
  const vs = d.trinity.versions;
  const [vid, setVid] = useState(vs[0]?.id ?? '');
  const [off, setOff] = useState(-1);
  const v = vs.find((x) => x.id === vid) ?? vs[0];
  if (!v) return null;
  const lists = [{ h: L('move_h'), x: d.trinity.move }, { h: L('rest_list_h'), x: d.trinity.rest }];
  return (
    <Section heading={L('trio_h')} lead={L('trio_lead')}>
      <Switch label={L('trio_h')} value={v.id} options={vs.map((x) => ({ id: x.id, label: x.title }))} onChange={(id) => { setVid(id); setOff(-1); }} />
      <div className="card dt-trio-card">
        <div className={`dt-trio${off >= 0 ? ' is-broken' : ''}`}>
          <span className="dt-tri" aria-hidden="true" />
          {v.legs.map((leg, k) => (
            <ToggleButton key={leg} className={`dt-leg dt-leg-${k}`} pressed={off === k} onClick={() => setOff(off === k ? -1 : k)}>
              {off === k ? template(L('leg_off'), { leg }) : leg}
            </ToggleButton>
          ))}
        </div>
        <p className="small" aria-live="polite">{off >= 0 ? L('trio_off') : L('trio_tap')}</p>
        <Teach c={v} L={L} />
      </div>
      <div className="m-grid">
        {lists.map(({ h, x }) => (
          <details key={h} className="card">
            <summary>{h}</summary>
            <ul>
              {x.points.map((p) => <li key={p}>{p}</li>)}
            </ul>
            <Src s={x.src} />
            {x.fact ? <Fact text={x.fact} L={L} /> : null}
          </details>
        ))}
      </div>
    </Section>
  );
}

export function Plate({ d, L }: P) {
  const foods = d.plate.foods;
  const [on, setOn] = useStoredState('m:diet:plate', booleanRecord);
  const [sel, setSel] = useState(foods[0]?.id ?? '');
  const picked = foods.filter((f) => on[f.id] === true);
  const f = foods.find((x) => x.id === sel);
  return (
    <Section heading={L('plate_h')} lead={L('plate_lead')}>
      <div className="dt-plate-grid">
        <div className={`dt-plate${picked.length ? ' is-full' : ''}`} aria-hidden="true">
          <span className="dt-plate-fill" style={{ backgroundImage: plateGradient(picked.map((x) => x.color)) }} />
          <span className="dt-plate-rim" />
          <span className="dt-plate-c">{picked.length ? picked.map((x) => x.emoji).join(' ') : '🍽️'}</span>
        </div>
        <div>
          <p className="w-door-count" aria-live="polite">{picked.length ? template(L('plate_n'), { n: picked.length, total: foods.length }) : L('plate_empty')}</p>
          <ul className="dt-foods">
            {foods.map((x) => (
              <li key={x.id}>
                <ToggleButton className="dt-food" style={{ '--c': x.color } as CSSProperties} pressed={on[x.id] === true} onClick={() => { setOn({ ...on, [x.id]: !on[x.id] }); setSel(x.id); }}>
                  <span aria-hidden="true">{x.emoji}</span>
                  <span>{x.title}</span>
                  {x.rank ? <span className="dt-rank">{template(L('rank_n'), { n: x.rank })}</span> : null}
                </ToggleButton>
              </li>
            ))}
          </ul>
          {picked.length ? (
            <button className="ghost" type="button" onClick={() => setOn({})}>
              {L('plate_clear')}
            </button>
          ) : null}
        </div>
      </div>
      {f ? <Detail key={f.id} c={f} L={L} /> : null}
      <Pick h="plate_more_h" items={d.plate.notes} L={L} />
    </Section>
  );
}

export function Tracker({ d, L }: P) {
  const [log, setLog] = useStoredState('m:diet:log', parseLog);
  const today = localDateKey();
  const day = dayOf(log, today);
  const week = lastDays(today, 7);
  const heights = relHeights(week.map((k) => dayOf(log, k).w));
  return (
    <Section heading={L('track_h')} lead={L('track_lead')}>
      <div className="card dt-track">
        <div className="dt-drops" aria-hidden="true">
          {Array.from({ length: Math.min(day.w, 24) }, (_, k) => (
            <span key={k} className="dt-drop" style={{ '--k': k } as CSSProperties} />
          ))}
        </div>
        <p className="w-door-count" aria-live="polite">{template(L('water_n'), { n: day.w })}</p>
        <div className="row row-center">
          <button className="ghost" type="button" disabled={day.w === 0} onClick={() => setLog(bumpWater(log, today, -1))}>
            {L('water_less')}
          </button>
          <button className="primary" type="button" onClick={() => setLog(bumpWater(log, today, 1))}>
            {L('water_add')}
          </button>
        </div>
        <ul className="dt-ticks">
          {d.tracker.ticks.map((x) => (
            <li key={x.id}>
              <ToggleButton className="chip" pressed={day.t[x.id] === true} onClick={() => setLog(toggleTick(log, today, x.id))}>
                <span aria-hidden="true">{day.t[x.id] ? '✓ ' : `${x.emoji} `}</span>
                {x.label}
              </ToggleButton>
            </li>
          ))}
        </ul>
        <h3>{L('week_h')}</h3>
        <ol className="dt-week">
          {week.map((k, i) => {
            const e = dayOf(log, k);
            return (
              <li key={k} className={k === today ? 'is-today' : ''}>
                <span className="dt-bar" style={{ '--h': heights[i] ?? 0 } as CSSProperties} aria-hidden="true" />
                <span className="small">{template(L('week_day'), { date: k.slice(5), n: e.w, ticks: tickCount(e) })}</span>
              </li>
            );
          })}
        </ol>
        <p className="small">{L('track_note')}</p>
      </div>
    </Section>
  );
}

export function Fasting({ d, L }: P) {
  const ls = d.fast.lengths;
  const [i, setI] = useState(0);
  const at = clampStep(i, ls.length);
  const x = ls[at];
  return (
    <Section heading={L('fast_h')} lead={L('fast_lead')}>
      <Care text={d.fast.care} title={L('fast_care_h')} top />
      <div className="card dt-what">
        <h3>{L('fast_what_h')}</h3>
        <ul>
          {d.fast.what.map((w) => <li key={w}>{w}</li>)}
        </ul>
        <Src s={d.fast.whatSrc} />
      </div>
      <h3>{L('fast_len_h')}</h3>
      <div className={`dt-timeline${x?.warn ? ' is-warn' : ''}`} aria-hidden="true">
        <span className="dt-tl-fill" style={{ '--p': x ? lengthPercent(x.hours, d.fast.max) : 0 } as CSSProperties} />
        {d.fast.marks.map((m) => (
          <span key={m.label} className="dt-tl-mark" style={{ '--p': lengthPercent(m.hours, d.fast.max) } as CSSProperties}>{m.label}</span>
        ))}
      </div>
      <ol className="dt-lengths">
        {ls.map((l, k) => (
          <li key={l.id}>
            <ToggleButton className={`dt-len${l.warn ? ' is-warn' : ''}`} pressed={k === at} onClick={() => setI(k)}>
              <span className="dt-len-n">{l.title}</span>
              <span className="small">{l.span}</span>
            </ToggleButton>
          </li>
        ))}
      </ol>
      {x ? <Detail key={x.id} c={x} L={L} cls={`dt-len-card${x.warn ? ' is-warn' : ''}`} /> : null}
      <Pick h="fast_why_h" items={d.fast.why} L={L} />
      <Pick h="fast_notes_h" items={d.fast.notes} L={L} />
    </Section>
  );
}
