/** Members Heru page sections: SonPanel, HeruPanel, Path, Check. */

import { useId, useState, type CSSProperties } from 'react';
import { Section } from '../../components/Section';
import { ToggleButton } from '../../components/ToggleButton';
import { useStoredState } from '../../hooks/useStoredState';
import { booleanRecord } from '../../core/guards';
import { Sources, Switch } from '../parts';
import { leaning, pathPoint, signCounts } from '../heruStore';
import type { HeruData, HeruSon } from '../types';
import { JarArt, type Lab, type View } from './shared';

export function SonPanel({ s, view, L }: { s: HeruSon; view: View; L: Lab }) {
  const el = view === 'khepra' ? s.khepra : s;
  const rows: [string, string][] = [
    [L('f_head'), s.head],
    [L('f_organ'), s.organ],
    [L(view === 'khepra' ? 'f_element_k' : 'f_element'), `${el.elEmoji} ${el.element}`],
    [L('f_color'), s.color],
    [L('f_represents'), s.represents],
    [L('f_stage'), `${s.n} · ${s.stage}`],
    [L('f_dir_his'), s.dirHis],
    [L('f_dir_eg'), s.dirEg],
    [L('f_goddess'), s.goddess],
  ];
  return (
    <article className="card hr-panel" style={{ '--c': s.css } as CSSProperties} aria-live="polite">
      <p className="kicker">
        {L('stage_n', { n: s.n })} · {s.tag}
      </p>
      <h3>
        {s.name} <span className="small">({s.also})</span>
      </h3>
      <p className="hr-short">{s.short}</p>
      <dl className="hr-facts">
        {rows.map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      {s.organNote ? <p className="small">⚠️ {s.organNote}</p> : null}
      <h4>{L('asks_h')}</h4>
      {s.asks.map((a) => (
        <p key={a}>{a}</p>
      ))}
      {s.quotes.map((q) => (
        <p key={q} className="m-quote">
          “{q}”
        </p>
      ))}
      {view === 'khepra' ? (
        <div className="hr-khepra">
          <h4>{L('khepra_h')}</h4>
          <p>{s.khepra.meaning}</p>
          <p className="small">
            {L('f_practice')}: {s.khepra.practice}
          </p>
          <p className="small">{L('colors_note')}</p>
        </div>
      ) : null}
      <a className="hr-stage-link" href={s.href}>
        {L('stage_link', { n: s.n })} <span aria-hidden="true">→</span>
      </a>
    </article>
  );
}

export function HeruPanel({ d, L }: { d: HeruData; L: Lab }) {
  const h = d.heru;
  return (
    <article className="card hr-panel hr-panel-heru" aria-live="polite">
      <p className="kicker">{L('fifth')}</p>
      <h3>
        <span aria-hidden="true">{h.elEmoji} </span>
        {h.name}
      </h3>
      <p className="hr-short">{h.text}</p>
      <dl className="hr-facts">
        <div>
          <dt>{L('f_head')}</dt>
          <dd>{h.head}</dd>
        </div>
        <div>
          <dt>{L('f_element')}</dt>
          <dd>{h.element}</dd>
        </div>
      </dl>
      <p className="m-quote">“{h.quote}”</p>
      <p>
        <b>{L('proverb_h')}</b> {h.proverb}
      </p>
      <p className="small">⚠️ {h.proverbNote}</p>
    </article>
  );
}

export function Path({ d, L, mine }: { d: HeruData; L: Lab; mine: string }) {
  const [sel, setSel] = useState(d.sons[0]?.id ?? 'heru');
  const [view, setView] = useState<View>('nelson');
  const s = d.sons.find((x) => x.id === sel);
  return (
    <Section heading={L('path_h')} lead={L('path_lead')}>
      <Switch label={L('view_label')} value={view} options={[{ id: 'nelson', label: L('view_nelson') }, { id: 'khepra', label: L('view_khepra') }]} onChange={setView} />
      {view === 'khepra' ? (
        <div className="card hr-khepra-note">
          <p>{d.khepra.lead}</p>
          <ul>
            {d.khepra.points.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
          <Sources src={d.khepra.src} />
        </div>
      ) : null}
      <div className="hr-pathwrap">
      <span className="hr-road" aria-hidden="true" />
      <ol className={`hr-jars hr-view-${view}`}>
        {d.sons.map((x, i) => {
          const el = view === 'khepra' ? x.khepra : x;
          return (
            <li key={x.id} style={{ '--i': i, '--c': x.css } as CSSProperties}>
              <ToggleButton className={`hr-jar hr-el-${el.elId}${mine === x.id ? ' is-mine' : ''}`} pressed={sel === x.id} onClick={() => setSel(x.id)}>
                <JarArt s={x} glyph={el.elEmoji} />
                <span className="hr-jar-n">{L('stage_n', { n: x.n })}</span>
                <span className="hr-jar-name">{x.name}</span>
                <span className="small">{el.element}</span>
                {mine === x.id ? <span className="hr-here">✦ {L('you_here')}</span> : null}
              </ToggleButton>
            </li>
          );
        })}
        <li style={{ '--i': d.sons.length } as CSSProperties}>
          <ToggleButton className="hr-jar hr-jar-heru" pressed={sel === 'heru'} onClick={() => setSel('heru')}>
            <span className="hr-art" aria-hidden="true">
              <span className="hr-disk" />
              <span className="hr-head hr-h-falcon" />
            </span>
            <span className="hr-jar-n">{L('fifth_short')}</span>
            <span className="hr-jar-name">{d.heru.name}</span>
            <span className="small">{d.heru.element}</span>
          </ToggleButton>
        </li>
      </ol>
      </div>
      {s ? <SonPanel s={s} view={view} L={L} /> : <HeruPanel d={d} L={L} />}
    </Section>
  );
}

export function Check({ d, L, mine, setMine }: { d: HeruData; L: Lab; mine: string; setMine: (id: string) => boolean }) {
  const base = useId();
  const [ticked, setTicked] = useStoredState('m:heru:signs', booleanRecord);
  const counts = signCounts(d.sons, ticked);
  const lean = d.sons.find((x) => x.id === leaning(d.sons, ticked));
  const at = pathPoint(
    d.sons.findIndex((x) => x.id === mine),
    d.sons.length,
  );
  return (
    <Section heading={L('check_h')} lead={L('check_lead')}>
      <p className="m-quote hr-ask">“{d.check.quote}”</p>
      <p className="small">{d.check.note}</p>
      <div className="hr-track" aria-hidden="true">
        {d.sons.map((x) => (
          <span key={x.id} className="hr-dot" style={{ '--c': x.css } as CSSProperties} />
        ))}
        {at !== null ? (
          <span className="hr-marker" style={{ left: `${at}%` }}>
            ✦
          </span>
        ) : null}
      </div>
      <div className="m-grid">
        {d.sons.map((x) => {
          const c = counts[x.id];
          return (
            <fieldset key={x.id} className={`card hr-signs${mine === x.id ? ' is-mine' : ''}`} style={{ '--c': x.css } as CSSProperties}>
              <legend>
                {x.name} · {x.stage}
              </legend>
              <ul>
                {x.signs.map((g) => (
                  <li key={g.id}>
                    <input id={`${base}-${g.id}`} type="checkbox" checked={ticked[g.id] === true} onChange={(e) => setTicked({ ...ticked, [g.id]: e.target.checked })} />
                    <label htmlFor={`${base}-${g.id}`}>{g.text}</label>
                  </li>
                ))}
              </ul>
              <p className="small">{L('signs_n', { n: c?.n ?? 0, total: c?.total ?? x.signs.length })}</p>
              <ToggleButton className="chip" pressed={mine === x.id} onClick={() => setMine(mine === x.id ? '' : x.id)}>
                {mine === x.id ? `✓ ${L('is_mine')}` : L('pick_mine')}
              </ToggleButton>
            </fieldset>
          );
        })}
      </div>
      <p className="card hr-lean" aria-live="polite">
        {lean ? L('lean', { name: lean.name, stage: lean.stage }) : L('lean_none')}
      </p>
      <p className="small">{L('device_only')}</p>
      {Object.values(ticked).some(Boolean) ? (
        <button className="ghost" type="button" onClick={() => setTicked({})}>
          {L('reset')}
        </button>
      ) : null}
    </Section>
  );
}
