/** Members Kingdom page sections: KingdomMap, Terraform, Empire, Outside. */

import { useMemo, useState, type CSSProperties } from 'react';
import { Section } from '../../components/Section';
import { ToggleButton } from '../../components/ToggleButton';
import { useStoredState } from '../../hooks/useStoredState';
import { Switch } from '../parts';
import { countDone, knownTicks, progressOf, routePoints, sprouts, toggleId } from '../kingdomStore';
import type { KingdomTerraItem } from '../types';
import { Q, Src, bits, type P, type Ticks } from './shared';
import { Guide } from './OfficesParts';

export function KingdomMap({ d, L, green }: P & { green: number }) {
  const layers = d.map.layers;
  const [layer, setLayer] = useState<'yours' | 'his'>(layers[0]?.id ?? 'yours');
  const [sel, setSel] = useState('');
  const [step, setStep] = useState(-1);
  const allIds = d.map.places.map((p) => p.id);
  const [seen, setSeen] = useStoredState('m:kingdom:seen', (r) => knownTicks(r, allIds));
  const route = useMemo(() => routePoints(d.map.places, d.visit.places), [d]);
  const places = d.map.places.filter((p) => p.layer === layer);
  const lit = layer === 'his' && step >= 0 ? d.visit.places[step] : undefined;
  const cur = places.find((p) => p.id === (lit ?? sel));
  const info = layers.find((l) => l.id === layer);
  const pick = (id: string) => {
    setSel(id);
    if (!seen[id]) setSeen({ ...seen, [id]: true });
  };
  return (
    <Section heading={L('kmap_h')} lead={L('kmap_lead')}>
      <Switch
        label={L('layer_label')}
        value={layer}
        options={layers.map((l) => ({ id: l.id, label: l.name }))}
        onChange={(v) => {
          setLayer(v);
          setSel('');
          setStep(-1);
        }}
      />
      {info ? <p className="small">{info.lead}</p> : null}
      <div className={`kg-map kg-map-${layer}`} style={{ '--green': green } as CSSProperties}>
        <div className="kg-ground" aria-hidden="true">
          {layer === 'yours' ? (
            <>
              <span className="kg-court kg-court-outer" />
              <span className="kg-court kg-court-inner" />
              <span className="kg-court kg-court-holy" />
              {bits(sprouts(green, 10), 'kg-sprout')}
            </>
          ) : (
            <>
              <span className="kg-fall" />
              <span className="kg-palace" />
              <span className="kg-stairs" />
              <span className="kg-cloud" />
              <svg className="kg-route" viewBox="0 0 100 100" preserveAspectRatio="none">
                <polyline points={route} />
              </svg>
            </>
          )}
        </div>
        {places.map((p) => (
          <ToggleButton
            key={p.id}
            className={`kg-pin${seen[p.id] ? ' is-seen' : ''}${p.locked ? ' is-locked' : ''}${lit === p.id ? ' is-lit' : ''}`}
            style={{ '--x': `${p.x}%`, '--y': `${p.y}%` } as CSSProperties}
            pressed={cur?.id === p.id}
            onClick={() => pick(p.id)}
          >
            <span className="kg-pin-dot" aria-hidden="true">
              {p.glyph}
            </span>
            <span className="kg-pin-name">{p.name}</span>
          </ToggleButton>
        ))}
      </div>
      <p className="small" aria-live="polite">
        {L('seen_n', { n: countDone(seen, allIds), total: allIds.length })}
      </p>
      {cur ? (
        <div className="card kg-place" aria-live="polite">
          <h3>
            <span aria-hidden="true">{cur.glyph} </span>
            {cur.name}
          </h3>
          {cur.locked ? <p className="small">{L('locked')}</p> : null}
          <p>{cur.text}</p>
          <Q q={cur.quote} />
          <Src s={cur.src} />
        </div>
      ) : (
        <p className="small">{L('map_pick')}</p>
      )}
      {layer === 'his' ? <Guide g={d.visit} L={L} onStep={setStep} /> : null}
      {layer === 'his' && d.visit.note ? <p className="small">{d.visit.note}</p> : null}
      <p className="small kg-note">{L('map_note')}</p>
    </Section>
  );
}

export function Terraform({ d, L, done, save }: P & { done: Ticks; save: (r: Ticks) => boolean }) {
  const items = [...d.terra.steps, ...d.terra.choices];
  const ids = items.map((s) => s.id);
  const n = countDone(done, ids);
  const row = (s: KingdomTerraItem) => (
    <li key={s.id}>
      <ToggleButton className="chip" pressed={done[s.id] === true} onClick={() => save(toggleId(done, s.id))}>
        {done[s.id] ? '✓ ' : ''}
        {s.title}
      </ToggleButton>
      <p className="small">{s.text}</p>
    </li>
  );
  return (
    <Section heading={L('terra_h')} lead={d.terra.lead}>
      <div className="card kg-terra">
        <div className="kg-terra-bar" aria-hidden="true">
          <span style={{ width: `${100 * progressOf(done, ids)}%` }} />
        </div>
        <p className="w-door-count" aria-live="polite">
          {n >= ids.length ? L('terra_done') : L('terra_n', { n, total: ids.length })}
        </p>
        <h3>{L('terra_steps_h')}</h3>
        <ol className="kg-checks">{d.terra.steps.map(row)}</ol>
        <h3>{L('terra_choices_h')}</h3>
        <ul className="kg-checks">{d.terra.choices.map(row)}</ul>
        <ul>
          {d.terra.notes.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
        <Q q={d.terra.quote} />
        <Src s={d.terra.src} />
        {n ? (
          <button className="ghost" type="button" onClick={() => save({})}>
            {L('terra_reset')}
          </button>
        ) : null}
      </div>
    </Section>
  );
}

export function Empire({ d, L }: P) {
  const [sel, setSel] = useState(d.empire[0]?.id ?? '');
  const v = d.empire.find((x) => x.id === sel) ?? d.empire[0];
  return (
    <Section heading={L('emp_h')} lead={L('emp_lead')}>
      <Switch label={L('emp_h')} value={v?.id ?? ''} options={d.empire.map((x) => ({ id: x.id, label: x.name }))} onChange={setSel} />
      {v ? (
        <div className="card kg-empire">
          <div className={`kg-realm kg-realm-${v.id}`} aria-hidden="true">
            {bits(7)}
          </div>
          <div aria-live="polite">
            <ul>
              {v.points.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
            <Q q={v.quote} />
            <Src s={v.src} />
          </div>
        </div>
      ) : null}
    </Section>
  );
}

export function Outside({ d, L }: P) {
  const [out, setOut] = useState(false);
  return (
    <Section heading={L('out_h')} lead={L('out_lead')}>
      <div className={`card kg-out${out ? ' is-out' : ''}`}>
        <div className="kg-domain" aria-hidden="true">
          <span className="kg-world" />
          <span className="kg-self" />
        </div>
        <p className="kg-out-label" aria-live="polite">
          {out ? L('out_out') : L('out_in')}
        </p>
        <div className="row row-center">
          <button className="primary" type="button" onClick={() => setOut(!out)}>
            {out ? L('out_back') : L('out_go')}
          </button>
        </div>
        <ul>
          {d.outside.points.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
        <Q q={d.outside.quote} />
        <Src s={d.outside.src} />
      </div>
    </Section>
  );
}
