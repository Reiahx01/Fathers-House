/**
 * Crystals & Stones (members, interactive): how stones work in his view with a fact check on each card,
 * a tappable chakra spectrum feeding a finder of CSS-faceted gems (filter by colour, use and five-fold office),
 * your collection (have / want / note), a space that gives more than it takes, the metals shelf, the
 * crystalline body, the breastplate and stones in the spirit, practices, and a map of the full teaching.
 * Everything saved stays on this device.
 */

import { useEffect, useId, useMemo, useState, type CSSProperties } from 'react';
import { Section } from '../../components/Section';
import { ToggleButton } from '../../components/ToggleButton';
import { useStoredState } from '../../hooks/useStoredState';
import { booleanRecord } from '../../core/guards';
import { template } from '../../core/format';
import { useLabel, useVault } from '../MembersContext';
import { Disagree, Flags, Journal, MemberNav, Sources, Switch } from '../parts';
import { TeachingMap } from '../TeachingMap';
import { splitPages } from '../paging';
import { WorkPanel } from '../work/WorkPanel';
import { bandsOwned, countStatus, filterStones, parseCollection, progress, share, withNote, withStatus } from '../crystalsStore';
import type { CrystalFact, CrystalStone, CrystalsData } from '../types';

type Lab = (k: string, v?: Record<string, string | number>) => string;

const STATUSES = ['have', 'want'] as const;

const gemStyle = (a: string, b: string) => ({ '--g1': a, '--g2': b }) as CSSProperties;

function Gem({ s, big }: { s: CrystalStone; big?: boolean }) {
  return (
    <span className={`cy-gem cy-cut-${s.cut}${big ? ' cy-gem-big' : ''}`} style={gemStyle(s.css1, s.css2)} aria-hidden="true">
      <span className="cy-facet cy-f1" />
      <span className="cy-facet cy-f2" />
      <span className="cy-glint" />
    </span>
  );
}

function Points({ items }: { items: string[] }) {
  if (!items.length) return null;
  return (
    <ul>
      {items.map((pt) => (
        <li key={pt}>{pt}</li>
      ))}
    </ul>
  );
}

function Line({ k, v }: { k: string; v?: string }) {
  return v ? (
    <p className="small">
      <strong>{k}</strong> {v}
    </p>
  ) : null;
}

function Facts({ facts, L }: { facts: CrystalFact[]; L: Lab }) {
  if (!facts.length) return null;
  return (
    <ul className="cy-facts">
      {facts.map((f) => (
        <li key={f.text} className={`cy-fact cy-fact-${f.kind}`}>
          <strong className="cy-fact-tag">{f.kind === 'science' ? L('fact_science') : L('fact_claim')}</strong> {f.text}
        </li>
      ))}
    </ul>
  );
}

function How({ d, L }: { d: CrystalsData; L: Lab }) {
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

function Finder({ d, L }: { d: CrystalsData; L: Lab }) {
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

function Space({ d, L }: { d: CrystalsData; L: Lab }) {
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

function Metals({ d, L }: { d: CrystalsData; L: Lab }) {
  const [sel, setSel] = useState(d.metals.list[0]?.id ?? '');
  const m = d.metals.list.find((x) => x.id === sel);
  return (
    <Section heading={L('metals_h')} lead={L('metals_lead')}>
      <div className="cy-shelf" role="group" aria-label={L('metals_h')}>
        {d.metals.list.map((x) => (
          <ToggleButton key={x.id} className="cy-metal" pressed={sel === x.id} onClick={() => setSel(x.id)}>
            <span className="cy-ingot" style={gemStyle(x.css1, x.css2)} aria-hidden="true" />
            <span>{x.name}</span>
          </ToggleButton>
        ))}
      </div>
      {m ? (
        <article className="card" aria-live="polite">
          <h3>{m.name}</h3>
          <p>{m.text}</p>
          {m.quote ? <p className="m-quote">“{m.quote}”</p> : null}
          <Points items={m.points} />
          <Facts facts={m.facts} L={L} />
          <p className="small">{m.src}</p>
        </article>
      ) : null}
      <ul className="cy-points">
        {d.metals.points.map((x) => (
          <li key={x.text}>
            {x.text} <span className="small">({x.src})</span>
          </li>
        ))}
      </ul>
    </Section>
  );
}

function Body({ d, L }: { d: CrystalsData; L: Lab }) {
  const [sel, setSel] = useState(d.body[0]?.id ?? '');
  const x = d.body.find((b) => b.id === sel);
  return (
    <Section heading={L('body_h')} lead={L('body_lead')}>
      <div className="cy-body-grid">
        <div className="cy-body-map" role="group" aria-label={L('body_h')}>
          <div className={`cy-figure cy-at-${sel}`} aria-hidden="true">
            {['head', 'pineal', 'torso', 'bones', 'earth'].map((k) => (
              <span key={k} className={`cy-${k}`} />
            ))}
          </div>
          {d.body.map((b) => (
            <ToggleButton key={b.id} className="cy-spot" style={{ left: `${b.x}%`, top: `${b.y}%` }} pressed={sel === b.id} onClick={() => setSel(b.id)}>
              {b.name}
            </ToggleButton>
          ))}
        </div>
        {x ? (
          <article className="card" aria-live="polite">
            <h3>{x.name}</h3>
            <p>{x.text}</p>
            {x.quote ? <p className="m-quote">“{x.quote}”</p> : null}
            <Points items={x.points} />
            <Facts facts={x.facts} L={L} />
            <p className="small">{x.src}</p>
          </article>
        ) : null}
      </div>
    </Section>
  );
}

function Scripture({ d, L }: { d: CrystalsData; L: Lab }) {
  const [view, setView] = useState<'text' | 'his'>('text');
  const sc = d.scripture;
  return (
    <Section heading={L('scripture_h')} lead={L('scripture_lead')}>
      <div className="card cy-plate-card">
        <div className={`cy-plate${view === 'his' ? ' is-his' : ''}`} aria-hidden="true">
          {sc.plate.map((c, k) => (
            <span key={`${c}-${k}`} className="cy-pstone" style={{ '--g1': c, '--k': k } as CSSProperties} />
          ))}
          <span className="cy-ut cy-ut-1" />
          <span className="cy-ut cy-ut-2" />
        </div>
        <div>
          <h3>{L('plate_h')}</h3>
          <Switch label={L('plate_h')} value={view} options={[{ id: 'text', label: L('plate_text') }, { id: 'his', label: L('plate_his') }]} onChange={setView} />
          <p aria-live="polite">{view === 'text' ? sc.plateText : sc.plateHis}</p>
        </div>
      </div>
      <div className="m-acc">
        {sc.items.map((x) => (
          <details key={x.id} className="card m-detail">
            <summary>
              <span aria-hidden="true">{x.emoji} </span>
              {x.title}
            </summary>
            {x.text ? <p>{x.text}</p> : null}
            {x.quote ? <p className="m-quote">“{x.quote}”</p> : null}
            <Points items={x.points} />
            <Facts facts={x.facts} L={L} />
            <p className="small">{x.src}</p>
          </details>
        ))}
      </div>
    </Section>
  );
}

function Practices({ d, L }: { d: CrystalsData; L: Lab }) {
  const [tried, setTried] = useStoredState('m:crystals:tried', booleanRecord);
  return (
    <Section heading={L('practices_h')} lead={L('practices_lead')}>
      <div className="m-grid">
        {d.practices.map((x) => (
          <article key={x.id} className={`card${tried[x.id] ? ' cy-tried' : ''}`}>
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

export function CrystalsPage() {
  const v = useVault();
  const t = useLabel();
  const d = v.crystals!;
  const wing = v.wings['crystals'];
  const L: Lab = (k, vars) => (vars ? template(d.labels[k] ?? k, vars) : (d.labels[k] ?? k));
  const pages = useMemo(() => (wing ? splitPages(wing.body, t('pg_overview')) : []), [wing, t]);
  useEffect(() => {
    document.title = `${d.title} · Father's House`;
  }, [d.title]);
  return (
    <div className="m-page cy-page" style={{ '--accent': '#c3a6ff' } as CSSProperties}>
      <MemberNav trail={[{ label: d.title }]} />
      <header className="hero m-hero cy-hero">
        <div className="cy-cluster" aria-hidden="true">
          <span className="cy-gem cy-cut-point cy-h1" style={gemStyle('#9b59d0', '#d9b8ff')} />
          <span className="cy-gem cy-cut-point cy-h2" style={gemStyle('#eef6ff', '#b9d4ee')} />
          <span className="cy-gem cy-cut-point cy-h3" style={gemStyle('#e8607f', '#ffb3c1')} />
          {[1, 2, 3].map((k) => (
            <span key={k} className={`cy-spark cy-s${k}`} />
          ))}
        </div>
        <p className="kicker">{d.kicker}</p>
        <h1 tabIndex={-1}>{d.title}</h1>
        <p className="m-key">{d.lead}</p>
        <p className="m-quote">“{d.quote}”</p>
        {d.keyQuotes.map((q) => (
          <p key={q} className="small cy-hero-q">
            “{q}”
          </p>
        ))}
      </header>
      <How d={d} L={L} />
      <Finder d={d} L={L} />
      <Space d={d} L={L} />
      <Metals d={d} L={L} />
      <Body d={d} L={L} />
      <Scripture d={d} L={L} />
      <Practices d={d} L={L} />
      {wing?.starts.length ? (
        <WorkPanel
          ctx={['wing:crystals']}
          starts={wing.starts.map((s) => ({ req: { ctx: 'wing:crystals', label: s.label, intent: s.intent, aim: s.aim || undefined }, label: s.label }))}
        />
      ) : null}
      <Journal pageId="crystals" title={[L('journal_h')]} intro={[L('journal_lead')]} prompts={d.prompts.map((p) => [p])} />
      <Section heading={L('map_h')} lead={L('map_lead')}>
        <TeachingMap wing="crystals" label={L('map_h')} items={pages.map((p, i) => ({ n: i + 1, title: p.title.replace(/^[^\p{L}\p{N}]+/u, '') }))} />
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
