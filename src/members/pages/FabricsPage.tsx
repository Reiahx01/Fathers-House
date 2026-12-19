/**
 * Fabrics & Garments (members, interactive): how he says fabric works as threads woven into a cloth, his
 * fabric ladder on a meter (his numbers, flagged as not measured science), a "my wardrobe" check saved on
 * this device, a drawn room for bedding and your space, the priests' garments on a figure you tap piece by
 * piece, the Royal Family's colors and cloth, white linen and the curtain, putting on the Spirits and faces
 * like garments, practices, and a map of the full teaching. Everything saved stays on this device.
 */

import { useEffect, useId, useMemo, useState, type CSSProperties } from 'react';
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
import { byValue, meterPos, parseChoices, progress, setChoice, tally, wornLayers } from '../fabricsStore';
import type { FabricsData, FabricsPoint } from '../types';

type Lab = (k: string, v?: Record<string, string | number>) => string;

function Pt({ p, L }: { p: FabricsPoint; L: Lab }) {
  return (
    <div className="fb-pt">
      {p.tag ? <p className="kicker">{p.tag}</p> : null}
      <p>{p.text}</p>
      {p.quote ? <p className="m-quote">“{p.quote}”</p> : null}
      <p className="small">{p.src}</p>
      {p.tag ? <p className="small fb-tag-note">{L('testimony_note')}</p> : null}
    </div>
  );
}

function Quotes({ list }: { list: string[] }) {
  return (
    <>
      {list.map((q) => (
        <p key={q} className="m-quote">
          “{q}”
        </p>
      ))}
    </>
  );
}

function Loom({ d, L }: { d: FabricsData; L: Lab }) {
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

function Ladder({ d, L }: { d: FabricsData; L: Lab }) {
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

function Wardrobe({ d, L }: { d: FabricsData; L: Lab }) {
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

function Room({ d, L }: { d: FabricsData; L: Lab }) {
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

function Priest({ d, L }: { d: FabricsData; L: Lab }) {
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

function Royal({ d, L }: { d: FabricsData; L: Lab }) {
  const all = d.royal.members;
  const [sel, setSel] = useState(all[0]?.id ?? '');
  const m = all.find((x) => x.id === sel);
  return (
    <Section heading={L('royal_h')} lead={L('royal_lead')}>
      <div className="fb-royal" role="group" aria-label={L('royal_h')}>
        {all.map((x) => (
          <ToggleButton key={x.id} className={`fb-member fb-m-${x.id}`} pressed={sel === x.id} onClick={() => setSel(x.id)}>
            <span className="fb-robe" aria-hidden="true"><span className="fb-robe-head" /><span className="fb-robe-body" /></span>
            <span className="fb-member-n">{x.name}</span>
          </ToggleButton>
        ))}
      </div>
      {m ? (
        <article className={`card fb-m-card fb-m-${m.id}`} aria-live="polite">
          <h3>{m.name}</h3>
          <dl className="fb-dl">
            <div>
              <dt>{L('colors')}</dt>
              <dd>
                <ul className="fb-swatches">
                  {m.colors.map((c) => (
                    <li key={c.name}>
                      <span className={`fb-swatch${c.print ? ' is-print' : ''}`} style={c.css ? { background: c.css } : undefined} aria-hidden="true" />
                      {c.name}
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
            <div>
              <dt>{L('dress')}</dt>
              <dd>{m.dress}{m.dressQuote ? <span className="fb-inq"> “{m.dressQuote}”</span> : null}</dd>
            </div>
          </dl>
          {m.points.map((p) => <Pt key={p.text} p={p} L={L} />)}
          <p className="small">{d.royal.src}</p>
        </article>
      ) : null}
      <h3>{L('more_h')}</h3>
      <ul className="m-grid fb-more">
        {d.royal.more.map((p) => (
          <li key={p.text} className="card">
            <p>{p.text}</p>
            <p className="small">{p.flag ? `${p.src} · ⚠️ ${L('see_flag')}` : p.src}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}

function White({ d, L }: { d: FabricsData; L: Lab }) {
  const [open, setOpen] = useState(false);
  return (
    <Section heading={L('white_h')} lead={L('white_lead')}>
      <div className={`card fb-white${open ? ' is-open' : ''}`}>
        <div className="fb-veil" aria-hidden="true">
          <span className="fb-light" /><span className="fb-curtain fb-cl" /><span className="fb-curtain fb-cr" />
          <span className="fb-crowd">{Array.from({ length: 7 }, (_, k) => <span key={k} style={{ '--k': k } as CSSProperties} />)}</span>
        </div>
        <div className="row row-center">
          <button className="primary" type="button" onClick={() => setOpen(!open)}>
            {open ? L('curtain_close') : L('curtain_open')}
          </button>
        </div>
        <div aria-live="polite">{open ? <Pt p={d.white.curtain} L={L} /> : d.white.points.map((p) => <Pt key={p.text} p={p} L={L} />)}</div>
      </div>
      <div className="card fb-scripture">
        <h3>{L('scripture_h')}</h3>
        <dl className="fb-dl">
          {d.white.scripture.map((s) => (
            <div key={s.ref}>
              <dt>{s.ref}</dt>
              <dd>{s.text}</dd>
            </div>
          ))}
        </dl>
      </div>
    </Section>
  );
}

function Wear({ d, L }: { d: FabricsData; L: Lab }) {
  const [i, setI] = useState(-1);
  const [layer, setLayer] = useState(false);
  const steps = d.wear.steps;
  const s = steps[i];
  const done = i >= steps.length;
  const count = wornLayers(i, steps.length, layer);
  return (
    <Section heading={L('wear_h')} lead={L('wear_lead')}>
      <div className={`card fb-wear${done ? ' is-done' : ''}`}>
        <div className="fb-wearer" aria-hidden="true">
          <span className="fb-wearer-body" />
          {Array.from({ length: count }, (_, k) => {
            const c = layer ? steps[k] : s;
            return <span key={k} className={`fb-cloak${c?.red ? ' is-red' : ''}${c?.kind === 'face' ? ' is-face' : ''}`} style={{ '--k': k } as CSSProperties} />;
          })}
          <span className="fb-wearer-g">{done ? '✦' : (s?.glyph ?? '✦')}</span>
        </div>
        <div className="row row-center">
          <ToggleButton className="chip" pressed={layer} onClick={() => setLayer(!layer)}>
            {L('layer')}
          </ToggleButton>
        </div>
        {i < 0 ? (
          <>
            <ol>
              {d.wear.intro.map((line) => <li key={line}>{line}</li>)}
            </ol>
            <p className="small">{d.wear.src}</p>
            <div className="row row-center">
              <button className="primary" type="button" onClick={() => setI(0)}>
                {L('begin')}
              </button>
            </div>
          </>
        ) : done ? (
          <div aria-live="polite">
            <p className="w-door-count">{L('wear_done')}</p>
            <p>{d.wear.close}</p>
            <button className="ghost" type="button" onClick={() => setI(-1)}>
              {L('again')}
            </button>
          </div>
        ) : (
          <div aria-live="polite">
            <p className="kicker">{L('step_n', { n: i + 1, total: steps.length })}</p>
            <h3>{s?.name}</h3>
            <p>{s?.text}</p>
            <div className="row row-center">
              <button className="ghost" type="button" onClick={() => setI(i - 1)}>
                {L('back')}
              </button>
              <button className="primary" type="button" onClick={() => setI(i + 1)}>
                {i === steps.length - 1 ? L('finish') : L('next')}
              </button>
            </div>
          </div>
        )}
      </div>
      <h3>{L('pictures_h')}</h3>
      <div className="m-grid">
        {d.pictures.map((x) => (
          <details key={x.id} className="card fb-pic">
            <summary>{x.title}</summary>
            {x.quote ? <p className="m-quote">“{x.quote}”</p> : null}
            <p>{x.text}</p>
            <p className="small">{x.ref ? `${x.ref} · ${x.src}` : x.src}</p>
          </details>
        ))}
      </div>
    </Section>
  );
}

function Practices({ d, L }: { d: FabricsData; L: Lab }) {
  const [tried, setTried] = useStoredState('m:fabrics:tried', booleanRecord);
  return (
    <Section heading={L('practices_h')} lead={L('practices_lead')}>
      <div className="m-grid">
        {d.practices.map((x) => (
          <article key={x.id} className={`card${tried[x.id] ? ' fb-tried' : ''}`}>
            <h3><span aria-hidden="true">{x.emoji} </span>{x.name}</h3>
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

export function FabricsPage() {
  const v = useVault();
  const t = useLabel();
  const d = v.fabrics!;
  const wing = v.wings['fabrics'];
  const L: Lab = (k, vars) => (vars ? template(d.labels[k] ?? k, vars) : (d.labels[k] ?? k));
  const pages = useMemo(() => (wing ? splitPages(wing.body, t('pg_overview')) : []), [wing, t]);
  useEffect(() => {
    document.title = `${d.title} · Father's House`;
  }, [d.title]);
  return (
    <div className="m-page fb-page" style={{ '--accent': '#e9dcc0' } as CSSProperties}>
      <MemberNav trail={[{ label: d.title }]} />
      <header className="hero m-hero fb-hero">
        <div className="fb-weave" aria-hidden="true"><span className="fb-warp" /><span className="fb-weft" /><span className="fb-shuttle" /></div>
        <p className="kicker">{d.kicker}</p>
        <h1 tabIndex={-1}>{d.title}</h1>
        <p className="m-key">{d.lead}</p>
        <p className="m-quote">“{d.quote}”</p>
        <p className="small">{L('hero_note')}</p>
      </header>
      <Loom d={d} L={L} />
      <Ladder d={d} L={L} />
      <Wardrobe d={d} L={L} />
      <Room d={d} L={L} />
      <Priest d={d} L={L} />
      <Royal d={d} L={L} />
      <White d={d} L={L} />
      <Wear d={d} L={L} />
      <Practices d={d} L={L} />
      {wing?.starts.length ? (
        <WorkPanel
          ctx={['wing:fabrics']}
          starts={wing.starts.map((s) => ({ req: { ctx: 'wing:fabrics', label: s.label, intent: s.intent, aim: s.aim || undefined }, label: s.label }))}
        />
      ) : null}
      <Journal pageId="fabrics" title={[L('journal_h')]} intro={[L('journal_lead')]} prompts={d.prompts.map((p) => [p])} />
      <Section heading={L('map_h')} lead={L('map_lead')}>
        <TeachingMap wing="fabrics" label={L('map_h')} items={pages.map((p, i) => ({ n: i + 1, title: p.title.replace(/^[^\p{L}\p{N}]+/u, '') }))} />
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
