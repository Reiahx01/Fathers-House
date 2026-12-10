/**
 * The temple's three courts as three paths to life: tap a court on the temple plan to open it,
 * then choose the path you're walking (saved on this device).
 */

import { useState } from 'react';
import { useStage } from '../../pages/StageContext';
import { Section } from '../../components/Section';
import { ToggleButton } from '../../components/ToggleButton';
import { QuoteBlock } from '../../components/QuoteBlock';
import { RichText } from '../glossary/GlossaryContext';
import { useStoredState } from '../../hooks/useStoredState';
import { template } from '../../core/format';
import { parseCourt } from './immortalityStore';

const ids = (c: { id: string }[]) => c.map((x) => x.id);

export function CourtsSection() {
  const stage = useStage();
  const cfg = stage.page.sections.courts;
  const [cur, setCur] = useState(cfg?.courts[0]?.id ?? '');
  const [raw, setRaw] = useStoredState<unknown>('imm:path', (r) => r);
  if (!cfg || !cfg.courts.length) return null;
  const chosen = parseCourt(raw, ids(cfg.courts));
  const c = cfg.courts.find((x) => x.id === cur) ?? cfg.courts[0]!;
  const pickedCourt = cfg.courts.find((x) => x.id === chosen);
  return (
    <Section heading={cfg.heading} lead={cfg.lead}>
      <div className="im-courts">
        <div className="im-temple" role="group" aria-label={cfg.temple_label}>
          {cfg.courts.map((x, i) => (
            <ToggleButton key={x.id} className={`im-ring im-ring-${i}${chosen === x.id ? ' chosen' : ''}`} pressed={x.id === c.id} onClick={() => setCur(x.id)}>
              <span className="im-ring-name">{x.name}</span>
              <span className="im-ring-part">
                {x.part} · {x.path}
              </span>
            </ToggleButton>
          ))}
        </div>
        <div className="card im-detail" aria-live="polite">
          <p className="kicker">{cfg.pick_label}</p>
          <h3>
            {c.name} · {c.part}
          </h3>
          <dl className="h7-dl">
            <dt>{cfg.rules_label}</dt>
            <dd>{c.rules}</dd>
            <dt>{cfg.path_label}</dt>
            <dd>{c.path}</dd>
            <dt>{cfg.what_label}</dt>
            <dd>
              <RichText text={c.what} />
            </dd>
            <dt>{cfg.looks_label}</dt>
            <dd>
              <RichText text={c.looks} />
            </dd>
          </dl>
          <p className="im-how-h">{cfg.how_label}</p>
          <ul className="im-how">
            {c.how.map((h) => (
              <li key={h}>
                <RichText text={h} />
              </li>
            ))}
          </ul>
          {c.quote ? <QuoteBlock quote={c.quote} size="sm" /> : null}
        </div>
      </div>
      <div className="card im-prophecy">
        <p className="kicker">{cfg.prophecy_label}</p>
        <QuoteBlock quote={cfg.prophecy} size="md" />
      </div>
      <div className="card im-choose">
        <h3>{cfg.choose_heading}</h3>
        <p className="small">{cfg.choose_lead}</p>
        <div className="chips" role="group" aria-label={cfg.choose_heading}>
          {cfg.courts.map((x) => (
            <ToggleButton key={x.id} className="chip" pressed={chosen === x.id} onClick={() => setRaw(x.id)}>
              {x.name} · {x.path}
            </ToggleButton>
          ))}
        </div>
        <p aria-live="polite">{pickedCourt ? template(cfg.chosen, { name: pickedCourt.name.toLowerCase() }) : null}</p>
        {pickedCourt ? (
          <button className="ghost" type="button" onClick={() => setRaw('')}>
            {cfg.clear}
          </button>
        ) : null}
        <QuoteBlock quote={cfg.choose_quote} size="sm" />
      </div>
    </Section>
  );
}
