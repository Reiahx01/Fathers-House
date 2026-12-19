/** Members Neteru page sections: Entry, Encyclopedia, BodyMap. */

import { useId, useMemo, useRef, useState, type CSSProperties } from 'react';
import { Section } from '../../components/Section';
import { ToggleButton } from '../../components/ToggleButton';
import { useStoredState } from '../../hooks/useStoredState';
import { booleanRecord } from '../../core/guards';
import { SpeakButton, useSayFor } from '../SpeakButton';
import { EMPTY_FILTER, STATUSES, clipRecord, filterCards, isFiltered, optionsOf, toggleStatus, wrapIndex, type NtFilter } from '../neteruStore';
import type { NeteruData } from '../types';
import { STEP, FIGURE, hue, mark, only, join, Line, Tags, CardFace, type Lab, type EntryProps, type EncProps } from './shared';

export function Entry({ c, d, L, st, onStatus, note, onNote, href, onStep }: EntryProps) {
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

export function Encyclopedia({ d, L, sel, onPick, status, setStatus, hrefFor }: EncProps) {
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

export function BodyMap({ d, L, onOpen }: { d: NeteruData; L: Lab; onOpen: (id: string) => void }) {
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
