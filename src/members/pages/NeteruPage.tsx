/**
 * Neteru Encyclopedia (members, interactive): his encyclopedia as a deck of CSS-drawn neter cards with search
 * and filters (part of the list, family, Royal Family role, element, my neteru), each card opening its entry
 * (his view as taught, Kemetic context, fact flags, a chakra to discern) with pronunciations; the Deification
 * of the Members as a tappable body map; flashcards and a domains quiz; study practices; a map of the full
 * teaching. Everything saved stays on this device.
 */

import { useEffect, useId, useMemo, useRef, useState, type CSSProperties } from 'react';
import { Section } from '../../components/Section';
import { ToggleButton } from '../../components/ToggleButton';
import { useStoredState } from '../../hooks/useStoredState';
import { booleanRecord } from '../../core/guards';
import { template } from '../../core/format';
import { useLabel, useVault } from '../MembersContext';
import { Disagree, Flags, Journal, MemberNav, Sources, Switch } from '../parts';
import { SayContext, SpeakButton, useSayFor } from '../SpeakButton';
import { TeachingMap } from '../TeachingMap';
import { splitPages } from '../paging';
import { membersHref } from '../route';
import { WorkPanel } from '../work/WorkPanel';
import { EMPTY_FILTER, STATUSES, clipRecord, countStatus, filterCards, isFiltered, makeQuiz, optionsOf, pageIndex, parseBest, parseStatus, scoreQuiz, toggleStatus, wrapIndex, type NtFilter, type NtStatus } from '../neteruStore';
import type { NeteruCard, NeteruData } from '../types';

type Lab = (k: string, v?: Record<string, string | number>) => string;
type StatusMap = Record<string, NtStatus>;
const STEP = 12;
const FIGURE = ['head', 'neck', 'torso', 'arm-l', 'arm-r', 'leg-l', 'leg-r'] as const;
const hue = (c: NeteruCard) => ({ '--h': c.hue }) as CSSProperties;
const mark = (c: NeteruCard) => c.glyph || c.name.charAt(0);
const only = (k: 'family' | 'role' | 'element', v: string): Partial<NtFilter> => (k === 'family' ? { family: v } : k === 'role' ? { role: v } : { element: v });
const join = (...xs: string[]) => xs.filter(Boolean).join(' · ');

/** A "label value" line, shown only when there is a value. */
function Line({ k, v, cls = 'small' }: { k: string; v: string; cls?: string }) {
  return v ? (
    <p className={cls}>
      <strong>{k}</strong> {v}
    </p>
  ) : null;
}

function Tags({ items, cls = '' }: { items: string[]; cls?: string }) {
  return items.length ? (
    <ul className={`nt-tags ${cls}`}>
      {items.map((x) => <li key={x}>{x}</li>)}
    </ul>
  ) : null;
}

function CardFace({ c, on, st, onPick, L }: { c: NeteruCard; on: boolean; st?: NtStatus; onPick: () => void; L: Lab }) {
  const say = useSayFor(c.title);
  return (
    <li className={`nt-cell nt-g-${c.group}`} style={hue(c)}>
      <ToggleButton className={`nt-face${st ? ` is-${st}` : ''}`} pressed={on} onClick={onPick}>
        <span className="nt-n" aria-hidden="true">{c.n}</span>
        <span className={`nt-glyph${c.glyph ? '' : ' is-letter'}`} aria-hidden="true">{mark(c)}</span>
        <span className="nt-name">{c.name}</span>
        <span className="nt-means">{c.means}</span>
        {st ? <span className="nt-badge">{L(`st_${st}`)}</span> : null}
      </ToggleButton>
      {say ? <SpeakButton term={c.name} say={say} /> : null}
    </li>
  );
}

type EntryProps = { c: NeteruCard; d: NeteruData; L: Lab; st?: NtStatus; onStatus: (s: NtStatus) => void; note: string; onNote: (v: string) => void; href: string; onStep: (dir: 1 | -1) => void };

function Entry({ c, d, L, st, onStatus, note, onNote, href, onStep }: EntryProps) {
  const base = useId();
  const say = useSayFor(c.title);
  const grp = d.groups.find((g) => g.id === c.group);
  return (
    <article className={`card nt-entry nt-g-${c.group}`} style={hue(c)} aria-labelledby={`${base}-h`}>
      <div className="nt-cartouche" aria-hidden="true">
        <span>{mark(c)}</span>
      </div>
      <p className="kicker">{L('entry_n', { n: c.n, group: grp?.name ?? '' })}</p>
      <h3 id={`${base}-h`}>{c.name}</h3>
      {say ? <SpeakButton term={c.name} say={say} /> : null}
      <Line k={L('medu')} v={c.medu} cls="small nt-medu" />
      <Line k={L('means')} v={c.means} cls="" />
      {c.what ? <p className="small">{c.what}</p> : null}
      <div className="nt-side nt-his">
        <h4>{L('his_h')}</h4>
        {c.his ? <p>{c.his}</p> : <p className="small">{L(c.group === 'bod' ? 'his_none_bod' : c.group === 'new' ? 'his_none_new' : 'his_none')}</p>}
        {c.domains.length ? <p className="small">{L('domains')}</p> : null}
        <Tags items={c.domains} />
        {c.teach.map((x) => <p key={x} className="nt-teach">{x}</p>)}
        <Line k={L('role')} v={join(c.role, c.roleNote)} />
        <Line k={L('element')} v={join(c.element, c.elementNote)} />
      </div>
      <div className="nt-side nt-ctx">
        <h4>{L('ctx_h')}</h4>
        {c.ctx ? <p>{c.ctx}</p> : <p className="small">{L('ctx_none')}</p>}
        <Line k={L('bod')} v={c.bod} />
        <Line k={L('member')} v={c.member} />
      </div>
      {c.flags.length ? (
        <ul className="nt-flags" aria-label={L('card_flags')}>
          {c.flags.map((f) => <li key={f}>{f}</li>)}
        </ul>
      ) : null}
      <div className="chips" role="group" aria-label={L('mine_h')}>
        {STATUSES.map((s) => (
          <ToggleButton key={s} className="chip" pressed={st === s} onClick={() => onStatus(s)}>
            {st === s ? '✓ ' : ''}
            {L(`mark_${s}`)}
          </ToggleButton>
        ))}
      </div>
      <div className="m-prompt">
        <label htmlFor={`${base}-k`}>{L('chakra_label')}</label>
        <input id={`${base}-k`} type="text" className="m-search" maxLength={200} value={note} onChange={(e) => onNote(e.target.value)} />
        <p className="small">{L('chakra_note')}</p>
      </div>
      <div className="row nt-entry-nav">
        <button className="ghost" type="button" onClick={() => onStep(-1)}>{L('prev_card')}</button>
        <button className="ghost" type="button" onClick={() => onStep(1)}>{L('next_card')}</button>
        {href ? <a href={href}>{L('read_full')} →</a> : null}
      </div>
    </article>
  );
}

type EncProps = { d: NeteruData; L: Lab; sel: string; onPick: (id: string) => void; status: StatusMap; setStatus: (m: StatusMap) => boolean; hrefFor: (group: string) => string };

function Encyclopedia({ d, L, sel, onPick, status, setStatus, hrefFor }: EncProps) {
  const base = useId();
  const [f, setF] = useState<NtFilter>(EMPTY_FILTER);
  const [limit, setLimit] = useState(STEP);
  const [notes, setNotes] = useStoredState('m:neteru:chakra', (r) => clipRecord(r, 200));
  const panel = useRef<HTMLDivElement>(null);
  const shown = useMemo(() => filterCards(d.cards, f, status), [d.cards, f, status]);
  const roles = useMemo(() => optionsOf(d.cards, (c) => c.role), [d.cards]);
  const elements = useMemo(() => optionsOf(d.cards, (c) => c.element), [d.cards]);
  const fam = d.families.find((x) => x.id === f.family);
  const grp = d.groups.find((x) => x.id === f.group);
  const at = d.cards.findIndex((x) => x.id === sel);
  const c = d.cards[at];
  const set = (patch: Partial<NtFilter>) => {
    setF({ ...f, ...patch });
    setLimit(STEP);
  };
  const pick = (id: string) => {
    onPick(id);
    panel.current?.scrollIntoView?.({ block: 'nearest' });
  };
  const select = (k: 'family' | 'role' | 'element', label: string, opts: { v: string; l: string }[]) => (
    <div className="nt-pick">
      <label htmlFor={`${base}-${k}`}>{label}</label>
      <select id={`${base}-${k}`} value={f[k]} onChange={(e) => set(only(k, e.target.value))}>
        <option value="">{L('any')}</option>
        {opts.map((o) => <option key={o.v} value={o.v}>{o.l}</option>)}
      </select>
    </div>
  );
  return (
    <Section heading={L('enc_h')} lead={L('enc_lead')}>
      <div className="nt-tools">
        <label htmlFor={`${base}-q`} className="sr-only">{L('search')}</label>
        <input id={`${base}-q`} type="search" className="m-search" placeholder={L('search')} value={f.q} onChange={(e) => set({ q: e.target.value })} />
        <div className="chips" role="group" aria-label={L('group_h')}>
          <ToggleButton className="chip" pressed={!f.group} onClick={() => set({ group: '' })}>{L('all')}</ToggleButton>
          {d.groups.map((g) => <ToggleButton key={g.id} className="chip" pressed={f.group === g.id} onClick={() => set({ group: g.id })}>{g.name}</ToggleButton>)}
        </div>
        <div className="nt-picks">
          {select('family', L('family'), d.families.map((x) => ({ v: x.id, l: x.name })))}
          {select('role', L('role'), roles.map((x) => ({ v: x, l: x })))}
          {select('element', L('element'), elements.map((x) => ({ v: x, l: x })))}
        </div>
        <div className="chips" role="group" aria-label={L('mine_h')}>
          {(['', 'any', 'studying', 'met'] as const).map((m) => (
            <ToggleButton key={m || 'all'} className="chip" pressed={f.mine === m} onClick={() => set({ mine: m })}>{L(`mine_${m || 'all'}`)}</ToggleButton>
          ))}
        </div>
        {grp ? <p className="small">{grp.lead}</p> : null}
        {fam ? <p className="small nt-fam">{fam.text}</p> : null}
        <p className="small" aria-live="polite">
          {L('shown_n', { n: shown.length, total: d.cards.length })}
          {isFiltered(f) ? (
            <>
              {' '}
              <button className="ghost ghost-sm" type="button" onClick={() => set(EMPTY_FILTER)}>{L('clear')}</button>
            </>
          ) : null}
        </p>
      </div>
      <div className="nt-enc">
        <div className="nt-panel" ref={panel}>
          <p className="sr-only" aria-live="polite">{c ? L('showing', { name: c.name }) : ''}</p>
          {c ? (
            <Entry key={c.id} c={c} d={d} L={L} st={status[c.id]} onStatus={(s) => setStatus(toggleStatus(status, c.id, s))} note={notes[c.id] ?? ''}
              onNote={(v) => setNotes({ ...notes, [c.id]: v.slice(0, 200) })} href={hrefFor(c.group)} onStep={(dir) => onPick(d.cards[wrapIndex(at + dir, d.cards.length)]?.id ?? c.id)} />
          ) : (
            <p className="card small">{L('pick_card')}</p>
          )}
        </div>
        <div>
          <ul className="nt-deck">
            {shown.slice(0, limit).map((x) => <CardFace key={x.id} c={x} on={x.id === sel} st={status[x.id]} onPick={() => pick(x.id)} L={L} />)}
          </ul>
          {shown.length ? null : <p className="muted">{L('none')}</p>}
          {shown.length > limit ? (
            <div className="row row-center">
              <button className="ghost" type="button" onClick={() => setLimit(limit + STEP)}>{L('more', { n: Math.min(STEP, shown.length - limit) })}</button>
            </div>
          ) : null}
        </div>
      </div>
      <details className="card nt-also">
        <summary>{L('also_h')}</summary>
        <p className="small">{L('also_lead')}</p>
        {d.also.map((x) => <Line key={x.name} k={x.name} v={x.domains} />)}
      </details>
    </Section>
  );
}

function BodyMap({ d, L, onOpen }: { d: NeteruData; L: Lab; onOpen: (id: string) => void }) {
  const [sel, setSel] = useState(d.body.parts[0]?.id ?? '');
  const [seen, setSeen] = useStoredState('m:neteru:body', booleanRecord);
  const p = d.body.parts.find((x) => x.id === sel);
  const card = d.cards.find((x) => x.id === p?.card);
  const n = d.body.parts.filter((x) => seen[x.id]).length;
  const all = n === d.body.parts.length && n > 0;
  const choose = (id: string) => {
    setSel(id);
    setSeen({ ...seen, [id]: true });
  };
  return (
    <Section heading={L('body_h')} lead={L('body_lead')}>
      <div className="card nt-body">
        <div className={`nt-figure${all ? ' is-whole' : ''}`} aria-hidden="true">
          {FIGURE.map((k) => <span key={k} className={`nt-f nt-f-${k}`} />)}
          {d.body.parts.map((x) => (
            <span key={x.id} className={`nt-dot${seen[x.id] ? ' is-seen' : ''}${x.id === sel ? ' is-sel' : ''}`} style={{ left: `${x.x}%`, top: `${x.y}%` } as CSSProperties} />
          ))}
        </div>
        <div>
          {d.body.zones.map((z) => (
            <div key={z.id} className="nt-zone">
              <h3>{z.name}</h3>
              <div className="chips" role="group" aria-label={z.name}>
                {d.body.parts
                  .filter((x) => x.zone === z.id)
                  .map((x) => (
                    <ToggleButton key={x.id} className={`chip${seen[x.id] ? ' is-seen' : ''}`} pressed={x.id === sel} onClick={() => choose(x.id)}>{x.part}</ToggleButton>
                  ))}
              </div>
            </div>
          ))}
          <div aria-live="polite" className="nt-body-out">
            {p ? <p className="nt-body-line">{p.line}</p> : null}
            <p className="small">{all ? L('body_all') : L('body_n', { n, total: d.body.parts.length })}</p>
          </div>
          {card ? (
            <button className="primary" type="button" onClick={() => onOpen(card.id)}>{L('open_card', { name: card.name })}</button>
          ) : null}
          {n ? (
            <button className="ghost" type="button" onClick={() => setSeen({})}>{L('body_reset')}</button>
          ) : null}
        </div>
      </div>
    </Section>
  );
}

function Study({ d, L, status }: { d: NeteruData; L: Lab; status: StatusMap }) {
  const [mode, setMode] = useState<'flash' | 'quiz'>('flash');
  const [onlyMine, setOnlyMine] = useState(false);
  const [i, setI] = useState(0);
  const [flip, setFlip] = useState(false);
  const [seed, setSeed] = useState(1);
  const [qi, setQi] = useState(0);
  const [ans, setAns] = useState<Record<string, string>>({});
  const [best, setBest] = useStoredState('m:neteru:best', parseBest);
  const mine = useMemo(() => d.cards.filter((c) => status[c.id]), [d.cards, status]);
  const deck = useMemo(() => (onlyMine && mine.length ? mine : d.cards), [onlyMine, mine, d.cards]);
  const c = deck[wrapIndex(i, deck.length)];
  const qs = useMemo(() => makeQuiz(deck, seed, d.quiz.count), [deck, seed, d.quiz.count]);
  const q = qs[qi];
  const qc = d.cards.find((x) => x.id === q?.answer);
  const chosen = ans[String(qi)];
  const right = scoreQuiz(qs, ans);
  const done = qi >= qs.length;
  const step = (k: number) => {
    setI(wrapIndex(i + k, deck.length));
    setFlip(false);
  };
  const answer = (id: string) => {
    const next = { ...ans, [String(qi)]: id };
    setAns(next);
    const s = scoreQuiz(qs, next);
    if (Object.keys(next).length === qs.length && s > best) setBest(s);
  };
  const again = () => {
    setSeed(seed + 1);
    setQi(0);
    setAns({});
  };
  return (
    <Section heading={L('study_h')} lead={L('study_lead')}>
      <div className="card nt-study">
        <Switch label={L('study_h')} value={mode} options={[{ id: 'flash', label: L('flash') }, { id: 'quiz', label: L('quiz') }]} onChange={setMode} />
        <div className="row">
          <ToggleButton className="chip" pressed={onlyMine} disabled={!mine.length} onClick={() => { setOnlyMine(!onlyMine); setI(0); again(); }}>
            {L('only_mine', { n: mine.length })}
          </ToggleButton>
        </div>
        {mode === 'flash' && c ? (
          <>
            <ToggleButton key={`${c.id}-${flip}`} className={`nt-flash${flip ? ' is-back' : ''}`} style={hue(c)} pressed={flip} onClick={() => setFlip(!flip)}>
              {flip ? (
                <>
                  <span className="nt-name">{c.name}</span>
                  <span className="nt-means">{c.means}</span>
                  {c.domains.length ? <span className="small">{c.domains.join(' · ')}</span> : null}
                  {c.his ? <span className="small">{c.his}</span> : null}
                </>
              ) : (
                <>
                  <span className={`nt-glyph${c.glyph ? '' : ' is-letter'}`} aria-hidden="true">{mark(c)}</span>
                  <span className="nt-name">{c.name}</span>
                  <span className="small">{L('tap_flip')}</span>
                </>
              )}
            </ToggleButton>
            <p className="small" aria-live="polite">{L('card_n', { n: wrapIndex(i, deck.length) + 1, total: deck.length })}</p>
            <div className="row row-center">
              <button className="ghost" type="button" onClick={() => step(-1)}>{L('back')}</button>
              <button className="primary" type="button" onClick={() => step(1)}>{L('next')}</button>
            </div>
          </>
        ) : null}
        {mode === 'quiz' ? (
          done || !q ? (
            <div aria-live="polite">
              <p className="nt-score">{L('quiz_done', { n: right, total: qs.length })}</p>
              <p className="small">{L('quiz_best', { n: best })}</p>
              <button className="primary" type="button" onClick={again}>{L('again')}</button>
            </div>
          ) : (
            <div>
              <p className="kicker">{L('step_n', { n: qi + 1, total: qs.length })}</p>
              <p className="nt-q">{L('quiz_q')}</p>
              <Tags items={(qc?.domains ?? []).slice(0, d.quiz.domains)} cls="nt-q-tags" />
              <div className="chips" role="group" aria-label={L('quiz_q')}>
                {q.options.map((id) => {
                  const o = d.cards.find((x) => x.id === id);
                  const cls = chosen === undefined ? 'chip' : id === q.answer ? 'chip is-right' : chosen === id ? 'chip is-wrong' : 'chip';
                  return o ? (
                    <ToggleButton key={id} className={cls} pressed={chosen === id} disabled={chosen !== undefined} onClick={() => answer(id)}>{o.name}</ToggleButton>
                  ) : null;
                })}
              </div>
              <div aria-live="polite">
                {chosen !== undefined && qc ? (
                  <p className="small">{chosen === q.answer ? `✓ ${L('right')}` : `✗ ${L('wrong')}`} {L('quiz_why', { name: qc.name, means: qc.means })}</p>
                ) : null}
              </div>
              {chosen !== undefined ? (
                <button className="primary" type="button" onClick={() => setQi(qi + 1)}>{qi === qs.length - 1 ? L('finish') : L('next')}</button>
              ) : null}
            </div>
          )
        ) : null}
      </div>
    </Section>
  );
}

function Practices({ d, L }: { d: NeteruData; L: Lab }) {
  const [tried, setTried] = useStoredState('m:neteru:tried', booleanRecord);
  return (
    <Section heading={L('practices_h')} lead={L('practices_lead')}>
      <div className="m-grid">
        {d.practices.map((x) => (
          <article key={x.id} className={`card${tried[x.id] ? ' nt-tried' : ''}`}>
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

export function NeteruPage() {
  const v = useVault();
  const t = useLabel();
  const d = v.neteru!;
  const wing = v.wings['neteru'];
  const L: Lab = (k, vars) => (vars ? template(d.labels[k] ?? k, vars) : (d.labels[k] ?? k));
  const pages = useMemo(() => (wing ? splitPages(wing.body, t('pg_overview')) : []), [wing, t]);
  const titles = useMemo(() => pages.map((p) => p.title), [pages]);
  const [sel, setSel] = useState(d.cards[0]?.id ?? '');
  const [status, setStatus] = useStoredState('m:neteru:mine', parseStatus);
  const enc = useRef<HTMLDivElement>(null);
  const count = countStatus(status, d.cards.map((c) => c.id));
  const hrefFor = (group: string) => {
    const n = pageIndex(titles, d.groups.find((g) => g.id === group)?.page ?? '');
    return n ? membersHref(`neteru/${n}`) : '';
  };
  const open = (id: string) => {
    setSel(id);
    enc.current?.scrollIntoView?.({ block: 'start' });
  };
  useEffect(() => {
    document.title = `${d.title} · Father's House`;
  }, [d.title]);
  return (
    <div className="m-page nt-page" style={{ '--accent': '#f2c46b' } as CSSProperties}>
      <MemberNav trail={[{ label: d.title }]} />
      <header className="hero m-hero nt-hero">
        <div className="nt-sun" aria-hidden="true">
          <span className="nt-wing nt-wing-l" />
          <span className="nt-disk" />
          <span className="nt-wing nt-wing-r" />
        </div>
        <p className="kicker">{d.kicker}</p>
        <h1 tabIndex={-1}>{d.title}</h1>
        <p className="m-key">{d.lead}</p>
        <p className="m-quote">“{d.quote}”</p>
        <p className="small">{L('quote_src')}</p>
        <p className="small nt-count" aria-live="polite">{L('mine_count', { met: count.met, studying: count.studying, total: count.total })} {L('device_only')}</p>
      </header>
      <SayContext.Provider value={wing?.say ?? null}>
        <div ref={enc}>
          <Encyclopedia d={d} L={L} sel={sel} onPick={setSel} status={status} setStatus={setStatus} hrefFor={hrefFor} />
        </div>
      </SayContext.Provider>
      <BodyMap d={d} L={L} onOpen={open} />
      <Study d={d} L={L} status={status} />
      <Practices d={d} L={L} />
      {wing?.starts.length ? (
        <WorkPanel
          ctx={['wing:neteru']}
          starts={wing.starts.map((s) => ({ req: { ctx: 'wing:neteru', label: s.label, intent: s.intent, aim: s.aim || undefined }, label: s.label }))}
        />
      ) : null}
      <Journal pageId="neteru" title={[L('journal_h')]} intro={[L('journal_lead')]} prompts={d.prompts.map((p) => [p])} />
      <Section heading={L('map_h')} lead={L('map_lead')}>
        <TeachingMap wing="neteru" label={L('map_h')} items={pages.map((p, i) => ({ n: i + 1, title: p.title.replace(/^[^\p{L}\p{N}]+/u, '') }))} />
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
