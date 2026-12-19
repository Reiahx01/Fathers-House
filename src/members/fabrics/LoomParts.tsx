/** Members Fabrics page sections: Loom, Ladder, Wardrobe, Room, Priest. */

import { useId, useMemo, useState, type CSSProperties } from 'react';
import { Section } from '../../components/Section';
import { ToggleButton } from '../../components/ToggleButton';
import { useStoredState } from '../../hooks/useStoredState';
import { booleanRecord } from '../../core/guards';
import { byValue, meterPos, parseChoices, progress, setChoice, tally } from '../fabricsStore';
import type { FabricsData } from '../types';
import { Pt, Quotes, type Lab } from './shared';

export function Loom({ d, L }: { d: FabricsData; L: Lab }) {
  const first = d.how[0]?.id ?? '';
  const [sel, setSel] = useState(first);
  const [seen, setSeen] = useState<Record<string, boolean>>(first ? { [first]: true } : {});
  const p = progress(seen, d.how.map((x) => x.id));
  const x = d.how.find((h) => h.id === sel);
  return (
    <Section heading={L('how_h')} lead={L('how_lead')}>
      <div className="card fb-loom">
        <div className={`fb-cloth${p.n === p.total ? ' is-done' : ''}`} aria-hidden="true">
          {d.how.map((h, k) => <span key={h.id} className={`fb-row${seen[h.id] ? ' is-woven' : ''}`} style={{ '--k': k } as CSSProperties} />)}
        </div>
        <div className="chips" role="group" aria-label={L('how_h')}>
          {d.how.map((h) => (
            <ToggleButton key={h.id} className="chip" pressed={sel === h.id} onClick={() => { setSel(h.id); setSeen({ ...seen, [h.id]: true }); }}>
              {seen[h.id] ? '✓ ' : ''}
              {h.title}
            </ToggleButton>
          ))}
        </div>
        {x ? (
          <div aria-live="polite">
            <h3>{x.title}</h3>
            <p>{x.text}</p>
            <Quotes list={x.quotes} />
            <p className="small">{x.src}</p>
          </div>
        ) : null}
        <p className="small">{p.n === p.total ? L('how_all') : L('how_n', { n: p.n, total: p.total })}</p>
      </div>
    </Section>
  );
}

export function Ladder({ d, L }: { d: FabricsData; L: Lab }) {
  const rungs = useMemo(() => byValue(d.fabrics), [d.fabrics]);
  const [sel, setSel] = useState(rungs[0]?.id ?? '');
  const f = d.fabrics.find((x) => x.id === sel);
  const body = meterPos(d.body.val);
  return (
    <Section heading={L('ladder_h')} lead={L('ladder_lead')}>
      <p className="card fb-claim" role="note"><span aria-hidden="true">⚠️ </span>{L('meter_claim')}</p>
      <div className="fb-ladder-grid">
        <ol className="fb-ladder" aria-label={L('ladder_h')}>
          {rungs.map((x) => (
            <li key={x.id}>
              <ToggleButton className={`fb-rung ${x.favor ? 'is-yes' : 'is-no'}`} pressed={sel === x.id} onClick={() => setSel(x.id)}>
                <span className={`fb-sw fb-sw-${x.id}`} aria-hidden="true" />
                <span className="fb-rung-n">{x.name}</span>
                <span className="fb-meter" aria-hidden="true">
                  <span className="fb-fill" style={{ width: `${meterPos(x.val)}%` }} />
                  <span className="fb-bodymark" style={{ left: `${body}%` }} />
                </span>
                <span className="fb-rung-v">{x.num}</span>
              </ToggleButton>
            </li>
          ))}
        </ol>
        {f ? (
          <article key={f.id} className={`card fb-fabric ${f.favor ? 'is-yes' : 'is-no'}`} aria-live="polite">
            <span className={`fb-bolt fb-sw-${f.id}`} aria-hidden="true" />
            <p className="kicker">{f.favor ? L('favor') : L('against')}</p>
            <h3>{f.name}</h3>
            <p className="fb-num"><span className="small">{L('his_number')} </span>{f.num}</p>
            <p>{f.says}</p>
            <Quotes list={f.quotes} />
            {f.note ? <p className="small">{f.note}</p> : null}
            {f.fact ? <p className="small fb-fact"><strong>{L('fact_check')}: </strong>{f.fact}</p> : null}
            <p className="small">{f.src}</p>
          </article>
        ) : null}
      </div>
      <p className="small fb-legend">
        <span className="fb-bodykey" aria-hidden="true" /> {d.body.text} <a href={d.body.link.h}>{d.body.link.l}</a>
      </p>
      <p className="card fb-simple">{d.simple}</p>
    </Section>
  );
}

export function Wardrobe({ d, L }: { d: FabricsData; L: Lab }) {
  const base = useId();
  const ids = d.fabrics.map((f) => f.id);
  const [mine, setMine] = useStoredState('m:fabrics:wardrobe', (r) => parseChoices(r, ids));
  const slots = d.wardrobe.slots;
  const t = tally(mine, slots.map((s) => s.id), d.fabrics, d.wardrobe.mix);
  return (
    <Section heading={L('wardrobe_h')} lead={L('wardrobe_lead')}>
      <div className={`card fb-wardrobe${t.inFavor ? ' is-favor' : ''}`}>
        <div className="fb-rail" aria-hidden="true">
          {slots.map((s) => {
            const f = d.fabrics.find((x) => x.id === mine[s.id]);
            return (
              <span key={s.id} className={`fb-hanger${f ? (f.favor ? ' is-yes' : ' is-no') : ''}`}>
                <span className={`fb-garment${f ? ` fb-sw-${f.id}` : ''}`} />
              </span>
            );
          })}
        </div>
        <div className="fb-slots">
          {slots.map((s) => (
            <div key={s.id} className="fb-slot">
              <label htmlFor={`${base}-${s.id}`}>{s.label}</label>
              <select id={`${base}-${s.id}`} value={mine[s.id] ?? ''} onChange={(e) => setMine(setChoice(mine, s.id, e.target.value))}>
                <option value="">{L('choose')}</option>
                {d.fabrics.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
              </select>
            </div>
          ))}
        </div>
        <div aria-live="polite">
          <p className="w-door-count">{t.picked ? L('wardrobe_n', { n: t.favor, total: t.picked }) : L('wardrobe_none')}</p>
          {t.picked ? <p>{t.inFavor ? L('wardrobe_yes') : L('wardrobe_no')}</p> : null}
          {t.mix ? <p className="fb-warn">{L('wardrobe_mix')}</p> : null}
        </div>
        <p className="m-quote">“{d.wardrobe.quote}”</p>
        <p className="small">{L('device_only')}</p>
        {t.picked ? (
          <button className="ghost" type="button" onClick={() => setMine({})}>
            {L('wardrobe_reset')}
          </button>
        ) : null}
      </div>
    </Section>
  );
}

export function Room({ d, L }: { d: FabricsData; L: Lab }) {
  const [sel, setSel] = useState(d.room.spots[0]?.id ?? '');
  const s = d.room.spots.find((x) => x.id === sel);
  return (
    <Section heading={L('room_h')} lead={L('room_lead')}>
      <div className="fb-room-grid">
        <div className={`fb-room fb-on-${sel}`}>
          <span className="fb-art" aria-hidden="true">
            <span className="fb-window"><span className="fb-drape fb-drl" /><span className="fb-drape fb-drr" /></span>
            <span className="fb-shelf"><span className="fb-crystal" /><span className="fb-oil" /><span className="fb-plant" /></span>
            <span className="fb-bed"><span className="fb-pillow" /><span className="fb-blanket" /></span>
            <span className="fb-cup" />
          </span>
          {d.room.spots.map((x) => (
            <ToggleButton key={x.id} className="fb-spot" style={{ left: `${x.x}%`, top: `${x.y}%` }} pressed={sel === x.id} onClick={() => setSel(x.id)}>
              <span aria-hidden="true">{x.glyph}</span>
              <span className="fb-spot-n">{x.name}</span>
            </ToggleButton>
          ))}
        </div>
        {s ? (
          <article className="card" aria-live="polite">
            <h3>{s.name}</h3>
            {s.points.map((p) => <Pt key={p.text} p={p} L={L} />)}
          </article>
        ) : null}
      </div>
    </Section>
  );
}

export function Priest({ d, L }: { d: FabricsData; L: Lab }) {
  const pieces = d.priest.pieces;
  const [sel, setSel] = useState(pieces[0]?.id ?? '');
  const [off, setOff] = useState(false);
  const [seen, setSeen] = useStoredState('m:fabrics:priest', booleanRecord);
  const p = progress(seen, pieces.map((x) => x.id));
  const x = pieces.find((pc) => pc.id === sel);
  return (
    <Section heading={L('priest_h')} lead={L('priest_lead')}>
      <div className="fb-priest-grid">
        <div className={`fb-figure fb-sel-${sel}${off ? ' is-off' : ''}`}>
          <span className="fb-halo" aria-hidden="true" />
          <span className="fb-head" aria-hidden="true" />
          {pieces.map((pc) => (
            <ToggleButton key={pc.id} className={`fb-piece fb-pc-${pc.id}${seen[pc.id] ? ' is-seen' : ''}`} pressed={sel === pc.id} onClick={() => { setSel(pc.id); setSeen({ ...seen, [pc.id]: true }); }}>
              <span className="fb-piece-n">{pc.name}</span>
            </ToggleButton>
          ))}
        </div>
        {x ? (
          <article className="card fb-piece-card" aria-live="polite">
            <p className="kicker">{x.refs}</p>
            <h3>{x.name}</h3>
            <p>{x.text}</p>
            {x.quote ? <p className="m-quote">“{x.quote}”</p> : null}
            {x.scripture ? <p className="small fb-fact">{x.scripture}</p> : null}
            <p className="small">{x.src}</p>
            {x.id === d.priest.offPiece ? (
              <>
                <ToggleButton className="chip" pressed={off} onClick={() => setOff(!off)}>
                  {L('robes_off')}
                </ToggleButton>
                {off ? <p>{d.priest.offText}</p> : null}
              </>
            ) : null}
          </article>
        ) : null}
      </div>
      <p className="small" aria-live="polite">{L('priest_n', { n: p.n, total: p.total })}</p>
    </Section>
  );
}
