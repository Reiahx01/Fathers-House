/** Members Energies page sections: Flows, Dial, Tones. */

import { useState, type CSSProperties } from 'react';
import { Section } from '../../components/Section';
import { ToggleButton } from '../../components/ToggleButton';
import { useStoredState } from '../../hooks/useStoredState';
import { localDateKey } from '../../core/format';
import { Sources } from '../parts';
import { dialLevel, needleDeg, parseDay, parseTone, toggleDay, waveSeconds, zoneOf } from '../energiesStore';
import type { EnergiesData } from '../types';
import { DROPS, type Lab } from './shared';

export function Flows({ d, L }: { d: EnergiesData; L: Lab }) {
  const [sel, setSel] = useState<string>(d.flows[0]?.id ?? '');
  const f = d.flows.find((x) => x.id === sel);
  return (
    <Section heading={L('flows_h')} lead={L('flows_lead')}>
      <div className="eg-flows" role="group" aria-label={L('flows_h')}>
        {d.flows.map((x, i) => (
          <ToggleButton key={x.id} className={`eg-flow eg-${x.id}`} style={{ '--i': i } as CSSProperties} pressed={sel === x.id} onClick={() => setSel(x.id)}>
            <span className="eg-stream" aria-hidden="true">
              {DROPS.map((k) => (
                <span key={k} />
              ))}
            </span>
            <span className="eg-flow-name">{x.name}</span>
            <span className="small eg-flow-sym">{x.symbol}</span>
          </ToggleButton>
        ))}
      </div>
      {f ? (
        <div className={`card eg-detail eg-${f.id}`} aria-live="polite">
          <h3>
            <span aria-hidden="true">{f.emoji} </span>
            {f.name}
          </h3>
          <p className="m-quote">“{f.quote}”</p>
          <dl className="eg-dl">
            {f.rows.map((r) => (
              <div key={r.k}>
                <dt>{r.k}</dt>
                <dd>{r.v}</dd>
              </div>
            ))}
          </dl>
          <ul className="eg-points">
            {f.points.map((p) => (
              <li key={p.text}>
                {p.text} <span className="small">· {p.src}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      <h3>{L('fit_h')}</h3>
      <div className="m-grid">
        {d.relations.map((r) => (
          <article key={r.title} className="card eg-fit">
            <h3>{r.title}</h3>
            <p>{r.text}</p>
            <p className="small">{r.src}</p>
          </article>
        ))}
      </div>
    </Section>
  );
}

export function Dial({ d, L }: { d: EnergiesData; L: Lab }) {
  const today = localDateKey();
  const [raw, setRaw] = useStoredState('m:energies:day', (r) => r);
  const [law, setLaw] = useState(d.freq.laws[0]?.id ?? '');
  const done = parseDay(raw, today);
  const level = dialLevel(d.freq.items, done);
  const zi = zoneOf(level, d.freq.zones.length);
  const zone = d.freq.zones[zi];
  const lw = d.freq.laws.find((x) => x.id === law);
  const n = (dir: 'up' | 'down') => d.freq.items.filter((x) => x.dir === dir && done[x.id]).length;
  const ticks = (dir: 'up' | 'down') => (
    <div className={`eg-ticks eg-${dir}`}>
      <h3>{dir === 'up' ? L('raise_h') : L('lower_h')}</h3>
      <ul>
        {d.freq.items
          .filter((x) => x.dir === dir)
          .map((x) => (
            <li key={x.id}>
              <ToggleButton className="chip eg-tick" pressed={done[x.id] === true} onClick={() => setRaw(toggleDay(done, today, x.id))}>
                <span aria-hidden="true">{done[x.id] ? '✓ ' : dir === 'up' ? '↑ ' : '↓ '}</span>
                {x.text}
              </ToggleButton>
              <span className="small eg-tick-src">{x.src}</span>
            </li>
          ))}
      </ul>
    </div>
  );
  return (
    <Section heading={L('dial_h')} lead={L('dial_lead')}>
      <div className="chips" role="group" aria-label={L('laws_label')}>
        {d.freq.laws.map((x) => (
          <ToggleButton key={x.id} className="chip" pressed={law === x.id} onClick={() => setLaw(x.id)}>
            {x.title}
          </ToggleButton>
        ))}
      </div>
      {lw ? (
        <div className="card eg-law" aria-live="polite">
          <h3>{lw.title}</h3>
          <p>{lw.text}</p>
          <p className="small">{lw.src}</p>
        </div>
      ) : null}
      <div className="card eg-dialcard">
        <div className="eg-dial" aria-hidden="true">
          <span className="eg-arc" />
          <span className="eg-needle" style={{ '--deg': `${needleDeg(level)}deg` } as CSSProperties} />
          <span className="eg-hub" />
          <span className="eg-end eg-lo">{L('dial_low')}</span>
          <span className="eg-end eg-hi">{L('dial_high')}</span>
        </div>
        <p className="eg-now" aria-live="polite">
          {zone ? L('dial_now', { zone: zone.label }) : ''}
        </p>
        <ol className="eg-zones">
          {d.freq.zones.map((z, k) => (
            <li key={z.id} className={k === zi ? 'is-here' : ''}>
              <b>{z.label}</b> <span className="small">{z.text}</span>
            </li>
          ))}
        </ol>
        <p className="small">{L('day_n', { up: n('up'), down: n('down') })}</p>
        <div className="eg-day">
          {ticks('up')}
          {ticks('down')}
        </div>
        <div className="row">
          <button className="ghost" type="button" disabled={!Object.keys(done).length} onClick={() => setRaw({ day: today, done: {} })}>
            {L('reset_day')}
          </button>
        </div>
        <p className="small">{L('dial_note')}</p>
      </div>
    </Section>
  );
}

export function Tones({ d, L }: { d: EnergiesData; L: Lab }) {
  const allowed = d.tones.list.map((x) => x.hz);
  const [mine, setMine] = useStoredState('m:energies:tone', (r) => parseTone(r, allowed));
  const [sel, setSel] = useState(mine || (d.tones.list[0]?.hz ?? 0));
  const tone = d.tones.list.find((x) => x.hz === sel);
  return (
    <Section heading={L('tones_h')} lead={L('tones_lead')}>
      <div className="card eg-tones">
        <div className="eg-strip" role="group" aria-label={L('tones_label')}>
          {d.tones.list.map((x) => (
            <ToggleButton key={x.hz} className={`eg-tone${x.word ? ' is-word' : ''}${mine === x.hz ? ' is-mine' : ''}`} pressed={sel === x.hz} onClick={() => setSel(x.hz)}>
              {mine === x.hz ? '★ ' : ''}
              {x.hz}
            </ToggleButton>
          ))}
        </div>
        {tone ? (
          <>
            <div className="eg-wave" aria-hidden="true" style={{ '--s': `${waveSeconds(tone.hz)}s` } as CSSProperties}>
              {Array.from({ length: 16 }, (_, k) => (
                <span key={k} style={{ '--k': k } as CSSProperties} />
              ))}
            </div>
            <div aria-live="polite">
              <h3>
                {L('hz', { hz: tone.hz })}
                {tone.word ? ` · ${L('word_tag')}` : ''}
              </h3>
              <p>{tone.meaning}</p>
            </div>
            <div className="row row-center">
              {mine === tone.hz ? (
                <button className="ghost" type="button" onClick={() => setMine(0)}>
                  {L('tone_unset')}
                </button>
              ) : (
                <button className="primary" type="button" onClick={() => setMine(tone.hz)}>
                  {L('tone_set')}
                </button>
              )}
            </div>
          </>
        ) : null}
        <p className="small" aria-live="polite">
          {mine ? L('tone_mine', { hz: mine }) : L('tone_none')}
        </p>
      </div>
      <ul className="eg-notes">
        {d.tones.notes.map((x) => (
          <li key={x}>{x}</li>
        ))}
      </ul>
      <Sources src={d.tones.src} />
    </Section>
  );
}
