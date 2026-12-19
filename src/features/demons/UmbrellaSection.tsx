/**
 * Demons & Nephilim page: "Under the umbrella." He calls demon an umbrella term; each panel of the
 * umbrella is one kind of being he files under it. Tap a kind to read about it.
 */

import { useState } from 'react';
import { useStage } from '../../pages/StageContext';
import { Section } from '../../components/Section';
import { ToggleButton } from '../../components/ToggleButton';
import { QuoteBlock } from '../../components/QuoteBlock';
import { RichText } from '../glossary/GlossaryContext';
import { template } from '../../core/format';

const CX = 150;
const CY = 140;
const R = 128;
function panel(i: number, n: number): string {
  const a = Math.PI + (i / n) * Math.PI;
  const b = Math.PI + ((i + 1) / n) * Math.PI;
  const x1 = CX + R * Math.cos(a);
  const y1 = CY + R * Math.sin(a);
  const x2 = CX + R * Math.cos(b);
  const y2 = CY + R * Math.sin(b);
  return `M${CX} ${CY} L${x1} ${y1} A${R} ${R} 0 0 1 ${x2} ${y2} Z`;
}

export function UmbrellaSection() {
  const cfg = useStage().page.sections.umbrella;
  const [sel, setSel] = useState('');
  const [seen, setSeen] = useState<Record<string, boolean>>({});
  if (!cfg) return null;
  const n = cfg.kinds.length;
  const kind = cfg.kinds.find((k) => k.id === sel);
  const seenN = cfg.kinds.filter((k) => seen[k.id]).length;
  const pick = (id: string) => {
    setSel(id);
    setSeen({ ...seen, [id]: true });
  };
  return (
    <Section heading={cfg.heading} lead={cfg.lead}>
      <div className="card dn-umbrella">
        <svg className="dn-umb-art" viewBox="0 0 300 290" aria-hidden="true" focusable="false">
          {cfg.kinds.map((k, i) => (
            <path key={k.id} d={panel(i, n)} className={`dn-panel${k.id === sel ? ' is-sel' : ''}${seen[k.id] ? ' is-seen' : ''}`} style={{ opacity: 0.55 + (i % 2) * 0.2 }} />
          ))}
          <path d={`M${CX} ${CY} L${CX} 262 Q${CX} 282 ${CX - 20} 282 Q${CX - 34} 282 ${CX - 34} 266`} className="dn-handle" />
          <text x={CX} y={CY - 52} textAnchor="middle" className="dn-umb-word">
            {cfg.word}
          </text>
        </svg>
        <div className="chips dn-kinds" role="group" aria-label={cfg.heading}>
          {cfg.kinds.map((k) => (
            <ToggleButton key={k.id} className="chip" pressed={k.id === sel} onClick={() => pick(k.id)}>
              {seen[k.id] ? '✓ ' : ''}
              {k.label}
            </ToggleButton>
          ))}
        </div>
        <p className="small" aria-live="polite">
          {template(cfg.seen, { n: seenN, total: n })}
        </p>
        <div className="dn-kind" aria-live="polite">
          {kind ? (
            <>
              <h3>{kind.label}</h3>
              <p>
                <RichText text={kind.text} />
              </p>
              {kind.quote ? <QuoteBlock quote={kind.quote} size="sm" /> : null}
            </>
          ) : (
            <p>{cfg.pick}</p>
          )}
        </div>
      </div>
    </Section>
  );
}
