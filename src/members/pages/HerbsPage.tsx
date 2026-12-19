/**
 * Herbs & Plants (members, interactive): his stance up top (herbalism is "a course on its own" he hasn't
 * taught) with a strong care note, gifts vs. middlemen on a CSS balance, an illustrated plant finder you filter
 * by use and by Royal Family member / Spirit / Neter (tap a card for his view, the fact flag and the care line),
 * "my apothecary" (have / want), his oil numbers as a flagged bar chart, where he says to anoint on a drawn
 * figure, two smokes, the food ladder, the quicker vs. stronger path, practices, and a map of the full teaching.
 * Everything saved stays on this device.
 */

import { Fragment, useEffect, useMemo, useState, type CSSProperties } from 'react';
import { Section } from '../../components/Section';
import { ToggleButton } from '../../components/ToggleButton';
import { useStoredState } from '../../hooks/useStoredState';
import { booleanRecord } from '../../core/guards';
import { template } from '../../core/format';
import { useLabel, useVault } from '../MembersContext';
import { Disagree, Flags, Journal, MemberNav, Sources } from '../parts';
import { TeachingMap } from '../TeachingMap';
import { splitPages } from '../paging';
import { WorkPanel } from '../work/WorkPanel';
import { ALL, MINE, barPercent, countBy, energyShare, filterPlants, oilsByNumber, parseShelf, shelfCounts, shelfList, toggleShelf, triedCount, type Shelf } from '../herbsStore';
import type { HerbPlant, HerbsData, HerbsDuo, HerbsPoint } from '../types';

type Lab = (k: string, v?: Record<string, string | number>) => string;

const FIGURE = ['hb-head', 'hb-torso', 'hb-arm hb-arm-l', 'hb-arm hb-arm-r', 'hb-leg hb-leg-l', 'hb-leg hb-leg-r'];

function Art({ p }: { p: HerbPlant }) {
  return (
    <span className={`hb-art hb-a-${p.art}`} style={{ '--c': p.color } as CSSProperties} aria-hidden="true">
      {[0, 1, 2, 3, 4].map((k) => (
        <span key={k} />
      ))}
    </span>
  );
}

function Note({ kind, glyph, label, text }: { kind: string; glyph: string; label: string; text?: string }) {
  if (!text) return null;
  return (
    <p className={`small hb-${kind}`}>
      <span aria-hidden="true">{glyph} </span>
      <strong>{label}:</strong> {text}
    </p>
  );
}

function Points({ items }: { items: HerbsPoint[] }) {
  return (
    <div className="hb-points">
      {items.map((x) => (
        <details key={x.title} className="card hb-point">
          <summary>{x.title}</summary>
          <p>{x.text}</p>
          {x.quote ? <p className="m-quote">“{x.quote}”</p> : null}
          <p className="small">→ {x.src}</p>
        </details>
      ))}
    </div>
  );
}

function Duo({ duo, L }: { duo: HerbsDuo; L: Lab }) {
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

function Detail({ d, L, p, shelf, mark, close }: { d: HerbsData; L: Lab; p: HerbPlant; shelf: Shelf; mark: (id: string, s: 'have' | 'want') => void; close: () => void }) {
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

function Finder({ d, L }: { d: HerbsData; L: Lab }) {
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

function Oils({ d, L }: { d: HerbsData; L: Lab }) {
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

function Anoint({ d, L }: { d: HerbsData; L: Lab }) {
  const a = d.anoint;
  const [spot, setSpot] = useState(a.spots[0]?.id ?? '');
  const s = a.spots.find((x) => x.id === spot);
  return (
    <Section heading={L('anoint_h')} lead={L('anoint_lead')}>
      <div className="hb-anoint">
        <div className="card hb-figure-wrap">
          <div className="hb-figure" aria-hidden="true">
            {FIGURE.map((c) => (
              <span key={c} className={c} />
            ))}
            {a.spots.flatMap((x) =>
              x.at.map(([px, py], k) => <span key={`${x.id}-${k}`} className={`hb-mark${x.id === spot ? ' is-on' : ''}`} style={{ '--x': `${px}%`, '--y': `${py}%` } as CSSProperties} />),
            )}
          </div>
        </div>
        <div>
          <div className="chips" role="group" aria-label={L('spots_label')}>
            {a.spots.map((x) => (
              <ToggleButton key={x.id} className="chip" pressed={spot === x.id} onClick={() => setSpot(x.id)}>
                {x.name}
              </ToggleButton>
            ))}
          </div>
          {s ? (
            <p className="card" aria-live="polite">
              <strong>{s.name}.</strong> {s.text || L('spot_plain')}
            </p>
          ) : null}
          <h3>{L('steps_h')}</h3>
          <ol className="hb-steps">
            {a.steps.map((x) => (
              <li key={x.id}>
                <strong>{x.title}.</strong> {x.text}
                {x.quote ? <span className="m-quote hb-step-q"> “{x.quote}”</span> : null}
              </li>
            ))}
          </ol>
        </div>
      </div>
      {a.quotes.map((q) => (
        <p key={q} className="m-quote">
          “{q}”
        </p>
      ))}
      <Points items={a.points} />
      <p className="small">
        <a href={a.link.h}>{a.link.l}</a>
      </p>
    </Section>
  );
}

function Food({ d, L }: { d: HerbsData; L: Lab }) {
  const rungs = d.food.ladder;
  const [sel, setSel] = useState(rungs[0]?.id ?? '');
  const f = rungs.find((x) => x.id === sel);
  return (
    <Section heading={L('food_h')} lead={L('food_lead')}>
      <div className="hb-food">
        <ol className="hb-ladder" aria-label={L('ladder_label')}>
          {rungs.map((x, i) => (
            <li key={x.id} style={{ '--e': energyShare(i, rungs.length) } as CSSProperties}>
              <ToggleButton className={`hb-rung hb-r-${x.id}`} pressed={sel === x.id} onClick={() => setSel(x.id)}>
                <span className="hb-energy" aria-hidden="true" />
                <span className="hb-rung-n">{x.name}</span>
              </ToggleButton>
            </li>
          ))}
        </ol>
        {f ? (
          <div className="card" aria-live="polite">
            <h3>{f.name}</h3>
            <p>{f.text}</p>
            {f.quote ? <p className="m-quote">“{f.quote}”</p> : null}
          </div>
        ) : null}
      </div>
      <div className="card hb-rainbow">
        <span className="hb-bow" aria-hidden="true" />
        <h3>{d.food.rainbow.title}</h3>
        <p>{d.food.rainbow.text}</p>
        <p className="small">→ {d.food.rainbow.src}</p>
      </div>
      <Points items={d.food.points} />
    </Section>
  );
}

function Practices({ d, L }: { d: HerbsData; L: Lab }) {
  const [tried, setTried] = useStoredState('m:herbs:tried', booleanRecord);
  const n = triedCount(tried, d.practices.map((x) => x.id));
  return (
    <Section heading={L('practices_h')} lead={L('practices_lead')}>
      <p className="small" aria-live="polite">
        {L('tried_n', { n, total: d.practices.length })}
      </p>
      <div className="m-grid">
        {d.practices.map((x) => (
          <article key={x.id} className={`card${tried[x.id] ? ' hb-tried' : ''}`}>
            <h3>
              <span aria-hidden="true">{x.emoji} </span>
              {x.name}
            </h3>
            <p>{x.text}</p>
            <p className="small">{x.src}</p>
            <ToggleButton className="chip" pressed={tried[x.id] === true} onClick={() => setTried({ ...tried, [x.id]: !tried[x.id] })}>
              {tried[x.id] ? `✓ ${L('tried')}` : L('mark_tried')}
            </ToggleButton>
          </article>
        ))}
      </div>
    </Section>
  );
}

export function HerbsPage() {
  const v = useVault();
  const t = useLabel();
  const d = v.herbs!;
  const wing = v.wings['herbs'];
  const L: Lab = (k, vars) => (vars ? template(d.labels[k] ?? k, vars) : (d.labels[k] ?? k));
  const pages = useMemo(() => (wing ? splitPages(wing.body, t('pg_overview')) : []), [wing, t]);
  useEffect(() => {
    document.title = `${d.title} · Father's House`;
  }, [d.title]);
  return (
    <div className="m-page hb-page" style={{ '--accent': '#8fd19e' } as CSSProperties}>
      <MemberNav trail={[{ label: d.title }]} />
      <header className="hero m-hero hb-hero">
        <div className="hb-sprig" aria-hidden="true">
          <span className="hb-pot" />
          <span className="hb-stem" />
          <span className="hb-leaf hb-leaf-1" />
          <span className="hb-leaf hb-leaf-2" />
          <span className="hb-leaf hb-leaf-3" />
          <span className="hb-bloom" />
        </div>
        <p className="kicker">{d.kicker}</p>
        <h1 tabIndex={-1}>{d.title}</h1>
        <p className="m-key">{d.lead}</p>
        <p className="m-quote">“{d.quote}”</p>
      </header>
      <div className="card hb-stance" role="note">
        <p className="kicker">{L('stance_kicker')}</p>
        <p className="hb-stance-h">{L('stance_h')}</p>
        <p className="m-quote">“{d.stance.quote}”</p>
        <p>{d.stance.text}</p>
      </div>
      <div className="card hv-care hb-care" role="note">
        <p className="hb-care-h">
          <span aria-hidden="true">🩺 </span>
          {L('care_top_h')}
        </p>
        <ul>
          {d.careTop.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
      </div>
      <Section heading={L('stance_sec_h')} lead={L('stance_sec_lead')}>
        <Duo duo={d.stance.duo} L={L} />
        <Points items={d.stance.points} />
      </Section>
      <Finder d={d} L={L} />
      <Oils d={d} L={L} />
      <Anoint d={d} L={L} />
      <Section heading={L('smoke_h')} lead={L('smoke_lead')}>
        <Duo duo={d.smoke.duo} L={L} />
        <Points items={d.smoke.points} />
      </Section>
      <Food d={d} L={L} />
      <Section heading={L('paths_h')} lead={L('paths_lead')}>
        <Duo duo={d.paths.duo} L={L} />
        <Points items={d.paths.points} />
      </Section>
      <Practices d={d} L={L} />
      {wing?.starts.length ? (
        <WorkPanel
          ctx={['wing:herbs']}
          starts={wing.starts.map((s) => ({ req: { ctx: 'wing:herbs', label: s.label, intent: s.intent, aim: s.aim || undefined }, label: s.label }))}
        />
      ) : null}
      <Journal pageId="herbs" title={[L('journal_h')]} intro={[L('journal_lead')]} prompts={d.prompts.map((p) => [p])} />
      <Section heading={L('map_h')} lead={L('map_lead')}>
        <TeachingMap wing="herbs" label={L('map_h')} items={pages.map((p, i) => ({ n: i + 1, title: p.title.replace(/^[^\p{L}\p{N}]+/u, '') }))} />
      </Section>
      <Disagree rows={d.disagree.map(([a, b, c]): [string[], string[], string[]] => [[a], [b], [c]])} />
      <div className="card hv-care" role="note">
        <p>🩺 {d.care}</p>
      </div>
      <Flags flags={d.flags.map((f) => [f])} />
      <Sources src={d.src} />
    </div>
  );
}
