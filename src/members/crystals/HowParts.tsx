/** Members Crystals page sections: How, Finder, Space. */

import { useId, useState, type CSSProperties } from 'react';
import { Section } from '../../components/Section';
import { ToggleButton } from '../../components/ToggleButton';
import { useStoredState } from '../../hooks/useStoredState';
import { booleanRecord } from '../../core/guards';
import { template } from '../../core/format';
import { bandsOwned, countStatus, filterStones, parseCollection, progress, share, withNote, withStatus } from '../crystalsStore';
import type { CrystalsData } from '../types';
import { STATUSES, Gem, Line, Facts, type Lab } from './shared';

export function How({ d, L }: { d: CrystalsData; L: Lab }) {
  const [open, setOpen] = useState<Record<string, boolean>>({});
  return (
    <Section heading={L('how_h')} lead={L('how_lead')}>
      <div className="m-grid">
        {d.how.map((x) => {
          const on = open[x.id] === true && x.facts.length > 0;
          return (
            <article key={x.id} className={`card cy-how${on ? ' is-facts' : ''}`}>
              <p className="kicker">{on ? L('facts_side') : L('his_side')}</p>
              <h3>{x.title}</h3>
              <div aria-live="polite">
                {on ? (
                  <Facts facts={x.facts} L={L} />
                ) : (
                  <>
                    <p>{x.text}</p>
                    {x.quote ? <p className="m-quote">“{x.quote}”</p> : null}
                  </>
                )}
              </div>
              <p className="small">{x.src}</p>
              {x.facts.length ? (
                <ToggleButton className="chip" pressed={on} onClick={() => setOpen({ ...open, [x.id]: !on })}>
                  {on ? L('show_view') : L('show_facts')}
                </ToggleButton>
              ) : null}
            </article>
          );
        })}
      </div>
    </Section>
  );
}

export function Finder({ d, L }: { d: CrystalsData; L: Lab }) {
  const base = useId();
  const [band, setBand] = useState('');
  const [use, setUse] = useState('');
  const [office, setOffice] = useState('');
  const [mineOnly, setMineOnly] = useState(false);
  const [sel, setSel] = useState('');
  const [col, setCol] = useStoredState('m:crystals:mine', parseCollection);
  const b = d.bands.find((x) => x.id === band);
  const shown = filterStones(d.stones, { ids: b ? b.stones : null, use, office, mine: mineOnly ? col : null });
  const s = d.stones.find((x) => x.id === sel);
  const owned = bandsOwned(d.bands, col);
  const nameOf = (id: string) => d.stones.find((x) => x.id === id)?.name ?? id;
  const officeOf = (id: string) => d.offices.find((o) => o.id === id)?.name ?? id;
  const entry = s ? col[s.id] : undefined;
  const filtered = Boolean(band || use || office || mineOnly);
  const clear = () => {
    setBand('');
    setUse('');
    setOffice('');
    setMineOnly(false);
  };
  return (
    <Section heading={L('finder_h')} lead={L('finder_lead')}>
      <h3>{L('spectrum_h')}</h3>
      <div className="cy-spectrum" role="group" aria-label={L('spectrum_h')}>
        {d.bands.map((x) => (
          <ToggleButton
            key={x.id}
            className={`cy-band${owned.includes(x.id) ? ' is-owned' : ''}`}
            style={{ '--b1': x.css1, '--b2': x.css2 } as CSSProperties}
            pressed={band === x.id}
            onClick={() => setBand(band === x.id ? '' : x.id)}
          >
            <span className="cy-band-n">{x.name}</span>
            <span className="cy-band-c">{x.color}</span>
            <span className="cy-band-k">{x.stones.length ? template(L('band_count'), { n: x.stones.length }) : L('band_zero')}</span>
          </ToggleButton>
        ))}
      </div>
      <p className="small">{L('owned_key')}</p>
      {b ? (
        <div className="card cy-band-card" style={{ '--b1': b.css1, '--b2': b.css2 } as CSSProperties} aria-live="polite">
          <h3>{template(L('band_title'), { name: b.name, color: b.color })}</h3>
          <p>{b.stones.length ? template(L('band_stones'), { names: b.stones.map(nameOf).join(', ') }) : L('band_none')}</p>
          {b.note ? <p className="small">{b.note}</p> : null}
        </div>
      ) : null}
      <div className="card cy-filters">
        <p className="kicker">{L('use_h')}</p>
        <div className="chips" role="group" aria-label={L('use_h')}>
          {d.uses.map((u) => (
            <ToggleButton key={u.id} className="chip" pressed={use === u.id} onClick={() => setUse(use === u.id ? '' : u.id)}>
              {u.label}
            </ToggleButton>
          ))}
        </div>
        {use === 'family' ? <p className="small">{d.familyNote}</p> : null}
        <p className="kicker">{L('office_h')}</p>
        <div className="chips" role="group" aria-label={L('office_h')}>
          {d.offices.map((o) => (
            <ToggleButton key={o.id} className="chip" pressed={office === o.id} onClick={() => setOffice(office === o.id ? '' : o.id)}>
              <span aria-hidden="true">{o.emoji} </span>
              {o.name}
            </ToggleButton>
          ))}
        </div>
        <p className="small">{d.officesNote}</p>
        <div className="row">
          <ToggleButton className="chip" pressed={mineOnly} onClick={() => setMineOnly(!mineOnly)}>
            {L('mine_only')}
          </ToggleButton>
          {filtered ? (
            <button className="ghost" type="button" onClick={clear}>
              {L('clear')}
            </button>
          ) : null}
        </div>
      </div>
      <p className="small" aria-live="polite">
        {template(L('shown_n'), { n: shown.length, total: d.stones.length })}
      </p>
      {shown.length ? (
        <ul className="cy-grid">
          {shown.map((x) => {
            const st = col[x.id]?.s;
            return (
              <li key={x.id}>
                <ToggleButton className={`cy-card${st ? ` is-${st}` : ''}`} pressed={sel === x.id} onClick={() => setSel(sel === x.id ? '' : x.id)}>
                  <Gem s={x} />
                  <span className="cy-card-n">{x.name}</span>
                  {x.power ? <span className="cy-badge">{L('power_tag')}</span> : null}
                  {st ? <span className="cy-own">{L(`st_${st}`)}</span> : null}
                </ToggleButton>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="card">{L('none_match')}</p>
      )}
      <p className="small">{L('art_note')}</p>
      {s ? (
        <article className="card cy-detail" aria-live="polite">
          <div className="cy-detail-art">
            <Gem s={s} big />
          </div>
          <div>
            <p className="kicker">{s.tag}</p>
            <h3>{s.name}</h3>
            <p>{s.text || L('chart_only')}</p>
            {s.story ? <p className="cy-story">{s.story}</p> : null}
            {s.quote ? <p className="m-quote">“{s.quote}”</p> : null}
            <Line k={L('offices_l')} v={s.offices.map(officeOf).join(' · ')} />
            <Line k={L('family_l')} v={s.family} />
            <Facts facts={s.facts} L={L} />
            <p className="small">{s.src}</p>
            <div className="chips" role="group" aria-label={L('mine_h')}>
              {STATUSES.map((k) => (
                <ToggleButton key={k} className="chip" pressed={entry?.s === k} onClick={() => setCol(withStatus(col, s.id, k))}>
                  {entry?.s === k ? `✓ ${L(`st_${k}`)}` : L(k)}
                </ToggleButton>
              ))}
            </div>
            <div className="m-prompt">
              <label htmlFor={`${base}-note`}>{template(L('note_l'), { name: s.name })}</label>
              <textarea id={`${base}-note`} maxLength={1000} value={entry?.n ?? ''} onChange={(e) => setCol(withNote(col, s.id, e.target.value))} />
            </div>
          </div>
        </article>
      ) : (
        <p className="small">{L('tap_stone')}</p>
      )}
      <div className="card cy-mine">
        <h3>{L('mine_h')}</h3>
        <p aria-live="polite">{template(L('mine_n'), { have: countStatus(col, 'have'), want: countStatus(col, 'want') })}</p>
        <p className="small">{template(L('bands_owned'), { n: owned.length, total: d.bands.length })}</p>
        <p className="small">{L('device_only')}</p>
      </div>
    </Section>
  );
}

export function Space({ d, L }: { d: CrystalsData; L: Lab }) {
  const [on, setOn] = useStoredState('m:crystals:space', booleanRecord);
  const p = progress(on, d.space.items.map((x) => x.id));
  const full = p.total > 0 && p.n === p.total;
  return (
    <Section heading={L('space_h')} lead={L('space_lead')}>
      <div className={`card cy-space${full ? ' is-full' : ''}`}>
        <div className="cy-room" style={{ '--p': share(p) } as CSSProperties} aria-hidden="true">
          <span className="cy-room-glow" />
          <span className="cy-room-window" />
          <span className="cy-room-shelf" />
          {d.space.items.map((x, k) => (
            <span key={x.id} className={`cy-room-i${on[x.id] ? ' is-on' : ''}`} style={{ '--k': k } as CSSProperties}>
              {x.emoji}
            </span>
          ))}
        </div>
        <p className="w-door-count" aria-live="polite">
          {full ? L('space_full') : template(L('space_n'), { n: p.n, total: p.total })}
        </p>
        <div className="chips" role="group" aria-label={L('space_h')}>
          {d.space.items.map((x) => (
            <ToggleButton key={x.id} className="chip" pressed={on[x.id] === true} onClick={() => setOn({ ...on, [x.id]: !on[x.id] })}>
              {on[x.id] ? '✓ ' : ''}
              {x.label}
            </ToggleButton>
          ))}
        </div>
        <p className="m-quote">“{d.space.quote}”</p>
        <p className="small">{d.space.note}</p>
        {p.n ? (
          <button className="ghost" type="button" onClick={() => setOn({})}>
            {L('space_reset')}
          </button>
        ) : null}
      </div>
    </Section>
  );
}
