/** Members Fabrics page sections: Royal, White, Wear. */

import { useState, type CSSProperties } from 'react';
import { Section } from '../../components/Section';
import { ToggleButton } from '../../components/ToggleButton';
import { wornLayers } from '../fabricsStore';
import type { FabricsData } from '../types';
import { Pt, type Lab } from './shared';

export function Royal({ d, L }: { d: FabricsData; L: Lab }) {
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

export function White({ d, L }: { d: FabricsData; L: Lab }) {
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

export function Wear({ d, L }: { d: FabricsData; L: Lab }) {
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
