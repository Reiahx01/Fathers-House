/** Members Herbs page sections: Duo, Detail, Finder, Oils. */

import { Fragment, useState, type CSSProperties } from 'react';
import { Section } from '../../components/Section';
import { ToggleButton } from '../../components/ToggleButton';
import { useStoredState } from '../../hooks/useStoredState';
import { template } from '../../core/format';
import { ALL, MINE, barPercent, countBy, filterPlants, oilsByNumber, parseShelf, shelfCounts, shelfList, toggleShelf, type Shelf } from '../herbsStore';
import type { HerbPlant, HerbsData, HerbsDuo } from '../types';
import { Art, Note, type Lab } from './shared';

export function Duo({ duo, L }: { duo: HerbsDuo; L: Lab }) {
  const [side, setSide] = useState<'a' | 'b'>('a');
  const s = side === 'a' ? duo.a : duo.b;
  return (
    <div className={`card hb-duo hb-duo-${duo.id} is-${side}`}>
      <div className="hb-duo-art" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((k) => (
          <span key={k} className={`hb-d${k}`} />
        ))}
      </div>
      <div>
        <div className="seg" role="group" aria-label={duo.label}>
          <ToggleButton pressed={side === 'a'} onClick={() => setSide('a')}>
            {duo.a.name}
          </ToggleButton>
          <ToggleButton pressed={side === 'b'} onClick={() => setSide('b')}>
            {duo.b.name}
          </ToggleButton>
        </div>
        <div aria-live="polite">
          <h3>
            <span aria-hidden="true">{s.emoji} </span>
            {s.name}
          </h3>
          <p>{s.text}</p>
          {s.quote ? <p className="m-quote">“{s.quote}”</p> : null}
          <Note kind="flag" glyph="⚠️" label={L('flag_h')} text={s.flag} />
          {s.src ? <p className="small">→ {s.src}</p> : null}
        </div>
      </div>
    </div>
  );
}

export function Detail({ d, L, p, shelf, mark, close }: { d: HerbsData; L: Lab; p: HerbPlant; shelf: Shelf; mark: (id: string, s: 'have' | 'want') => void; close: () => void }) {
  const names = d.members.filter((m) => p.who.includes(m.id));
  const uses = d.uses.filter((u) => p.uses.includes(u.id));
  const safe = p.safe ? d.safety[p.safe] : undefined;
  return (
    <article className="card hb-detail" style={{ '--c': p.color } as CSSProperties} aria-live="polite">
      <div className="hb-detail-top">
        <Art p={p} />
        <div>
          <p className="kicker">{uses.map((u) => u.label).join(' · ')}</p>
          <h3>{p.name}</h3>
          <p className="small">{p.tag}</p>
        </div>
      </div>
      <h4>{L('his_view')}</h4>
      <p>{p.text}</p>
      {p.quotes.map((q) => (
        <p key={q} className="m-quote">
          “{q}”
        </p>
      ))}
      {names.length ? (
        <p className="small">
          <strong>{L('linked')}:</strong> {names.map((m) => m.name).join(' · ')}
        </p>
      ) : null}
      <Note kind="mine" glyph="✎" label={L('mine_label')} text={p.mine ? `“${p.mine}”` : undefined} />
      <Note kind="flag" glyph="⚠️" label={L('flag_h')} text={p.flag} />
      <Note kind="safe" glyph="🩺" label={L('safe_h')} text={safe} />
      <p className="small">→ {p.src}</p>
      <div className="row">
        <ToggleButton className="chip" pressed={shelf[p.id] === 'have'} onClick={() => mark(p.id, 'have')}>
          {shelf[p.id] === 'have' ? `✓ ${L('have')}` : L('mark_have')}
        </ToggleButton>
        <ToggleButton className="chip" pressed={shelf[p.id] === 'want'} onClick={() => mark(p.id, 'want')}>
          {shelf[p.id] === 'want' ? `✓ ${L('want')}` : L('mark_want')}
        </ToggleButton>
        <button className="ghost" type="button" onClick={close}>
          {L('close')}
        </button>
      </div>
    </article>
  );
}

export function Finder({ d, L }: { d: HerbsData; L: Lab }) {
  const [use, setUse] = useState(ALL);
  const [who, setWho] = useState(ALL);
  const [sel, setSel] = useState('');
  const [shelf, setShelf] = useStoredState('m:herbs:shelf', parseShelf);
  const shown = filterPlants(d.plants, use, who, shelf);
  const byUse = countBy(d.plants, (p) => p.uses);
  const counts = shelfCounts(shelf, d.plants.map((p) => p.id));
  const have = shelfList(d.plants, shelf, 'have');
  const want = shelfList(d.plants, shelf, 'want');
  const member = d.members.find((m) => m.id === who);
  const mark = (id: string, s: 'have' | 'want') => setShelf(toggleShelf(shelf, id, s));
  return (
    <Section heading={L('finder_h')} lead={L('finder_lead')}>
      <p className="kicker">{L('by_use')}</p>
      <div className="chips hb-chips" role="group" aria-label={L('by_use')}>
        <ToggleButton className="chip" pressed={use === ALL} onClick={() => setUse(ALL)}>
          {L('all')}
        </ToggleButton>
        {d.uses.map((u) => (
          <ToggleButton key={u.id} className="chip" pressed={use === u.id} onClick={() => setUse(use === u.id ? ALL : u.id)}>
            <span aria-hidden="true">{u.emoji} </span>
            {u.label} <span className="hb-count">{byUse[u.id] ?? 0}</span>
          </ToggleButton>
        ))}
        <ToggleButton className="chip hb-chip-mine" pressed={use === MINE} onClick={() => setUse(use === MINE ? ALL : MINE)}>
          <span aria-hidden="true">🫙 </span>
          {L('mine_filter')} <span className="hb-count">{counts.have + counts.want}</span>
        </ToggleButton>
      </div>
      <p className="kicker">{L('by_who')}</p>
      <div className="chips hb-who" role="group" aria-label={L('by_who')}>
        <ToggleButton className="chip" pressed={who === ALL} onClick={() => setWho(ALL)}>
          {L('all')}
        </ToggleButton>
        {d.members.map((m) => (
          <ToggleButton key={m.id} className="chip hb-member" style={{ '--c': m.color } as CSSProperties} pressed={who === m.id} onClick={() => setWho(who === m.id ? ALL : m.id)}>
            <span className="hb-dot" aria-hidden="true" />
            {m.name}
          </ToggleButton>
        ))}
      </div>
      <div aria-live="polite">
        {member ? (
          <div className="card hb-member-note" style={{ '--c': member.color } as CSSProperties}>
            <p>{member.note}</p>
            {member.quote ? <p className="m-quote">“{member.quote}”</p> : null}
          </div>
        ) : null}
        <p className="small">{shown.length ? template(L('shown_n'), { n: shown.length, total: d.plants.length }) : L('shown_none')}</p>
      </div>
      <ul className="hb-cards">
        {shown.map((x) => {
          const st = shelf[x.id];
          return (
            <Fragment key={x.id}>
              <li>
                <ToggleButton className={`hb-card${st ? ` is-${st}` : ''}`} style={{ '--c': x.color } as CSSProperties} pressed={sel === x.id} onClick={() => setSel(sel === x.id ? '' : x.id)}>
                  <Art p={x} />
                  <span className="hb-card-n">{x.name}</span>
                  <span className="hb-card-t">{x.tag}</span>
                  {st ? <span className="hb-badge">{L(st)}</span> : null}
                </ToggleButton>
              </li>
              {sel === x.id ? (
                <li className="hb-open">
                  <Detail d={d} L={L} p={x} shelf={shelf} mark={mark} close={() => setSel('')} />
                </li>
              ) : null}
            </Fragment>
          );
        })}
      </ul>
      {sel ? null : <p className="small">{L('tap_card')}</p>}
      <p className="card small hb-likes">
        {d.likes.text} “{d.likes.quote}” → {d.likes.src}
      </p>
      <div className="card hb-shelf">
        <div className="hb-jars" aria-hidden="true">
          {[...have, ...want].slice(0, 14).map((x) => (
            <span key={x.id} className={`hb-jar is-${shelf[x.id] ?? 'want'}`} style={{ '--c': x.color } as CSSProperties} />
          ))}
        </div>
        <h3>{L('shelf_h')}</h3>
        <p aria-live="polite">{counts.have + counts.want ? template(L('shelf_n'), counts) : L('shelf_empty')}</p>
        <Note kind="list" glyph="🫙" label={L('shelf_have')} text={have.map((x) => x.name).join(' · ')} />
        <Note kind="list" glyph="✧" label={L('shelf_want')} text={want.map((x) => x.name).join(' · ')} />
        <p className="small">{L('device_only')}</p>
        {counts.have + counts.want ? (
          <button className="ghost" type="button" onClick={() => setShelf({})}>
            {L('shelf_reset')}
          </button>
        ) : null}
      </div>
    </Section>
  );
}

export function Oils({ d, L }: { d: HerbsData; L: Lab }) {
  const oils = oilsByNumber(d.plants);
  const max = oils[0]?.mhz ?? 1;
  const [sel, setSel] = useState(oils[0]?.id ?? '');
  const o = oils.find((x) => x.id === sel);
  return (
    <Section heading={L('oils_h')} lead={L('oils_lead')}>
      <div className="card hb-oils" style={{ '--body': `${barPercent(d.oils.body, max)}%` } as CSSProperties}>
        <ol className="hb-bars">
          {oils.map((x) => (
            <li key={x.id}>
              <ToggleButton className="hb-bar" style={{ '--c': x.color, '--w': `${barPercent(x.mhz, max)}%` } as CSSProperties} pressed={sel === x.id} onClick={() => setSel(x.id)}>
                <span className="hb-fill" aria-hidden="true" />
                <span className="hb-bar-n">{x.name}</span>
                <span className="hb-bar-v">{L(x.approx ? 'mhz_approx' : 'mhz', { n: x.mhz })}</span>
              </ToggleButton>
            </li>
          ))}
        </ol>
        <p className="small hb-body-l">{L('body_line', { n: d.oils.body })}</p>
        {o ? (
          <div aria-live="polite" className="hb-oil-say">
            <h3>{o.name}</h3>
            <p>{o.text}</p>
            {o.quotes[0] ? <p className="m-quote">“{o.quotes[0]}”</p> : null}
          </div>
        ) : null}
        <Note kind="list" glyph="💧" label={L('no_number')} text={d.oils.unnumbered.join(' · ')} />
        <Note kind="flag" glyph="⚠️" label={L('flag_h')} text={d.oils.note} />
        <p className="small">→ {d.oils.src}</p>
      </div>
    </Section>
  );
}
