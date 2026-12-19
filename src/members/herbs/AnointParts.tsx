/** Members Herbs page sections: Anoint, Food, Practices. */

import { useState, type CSSProperties } from 'react';
import { Section } from '../../components/Section';
import { ToggleButton } from '../../components/ToggleButton';
import { useStoredState } from '../../hooks/useStoredState';
import { booleanRecord } from '../../core/guards';
import { energyShare, triedCount } from '../herbsStore';
import type { HerbsData } from '../types';
import { FIGURE, Points, type Lab } from './shared';

export function Anoint({ d, L }: { d: HerbsData; L: Lab }) {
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

export function Food({ d, L }: { d: HerbsData; L: Lab }) {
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

export function Practices({ d, L }: { d: HerbsData; L: Lab }) {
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
