/** Put on the whole armor: tap each piece; the figure lights up and names the gap. Saved for today on this device. */

import { useStage } from '../../pages/StageContext';
import { Section } from '../../components/Section';
import { ToggleButton } from '../../components/ToggleButton';
import { QuoteBlock } from '../../components/QuoteBlock';
import { RichText } from '../glossary/GlossaryContext';
import { useStoredState } from '../../hooks/useStoredState';
import { booleanRecord } from '../../core/guards';
import { localDateKey, template } from '../../core/format';
import { missingPieces } from './warfareStore';

/** Where each piece sits on the figure (an id → SVG shape). Unknown ids just don't draw. */
const SHAPES: Record<string, { d: string }> = {
  helmet: { d: 'M60 8 C42 8 36 22 36 34 L84 34 C84 22 78 8 60 8 Z' },
  breastplate: { d: 'M38 58 L82 58 L78 104 L42 104 Z' },
  belt: { d: 'M40 106 L80 106 L80 116 L40 116 Z' },
  shoes: { d: 'M36 196 L56 196 L56 206 L30 206 Z M64 196 L84 196 L90 206 L64 206 Z' },
  shield: { d: 'M4 70 L30 64 L30 108 C30 120 16 128 4 132 Z' },
  sword: { d: 'M100 40 L106 40 L106 120 L103 128 L100 120 Z M94 118 L112 118 L112 123 L94 123 Z' },
};

export function ArmorSection() {
  const stage = useStage();
  const cfg = stage.page.sections.armor;
  const [on, setOn] = useStoredState(`w:armor:${localDateKey()}`, booleanRecord);
  if (!cfg) return null;
  const ids = cfg.pieces.map((p) => p.id);
  const missing = missingPieces(ids, on);
  const count = ids.length - missing.length;
  const names = missing.map((id) => cfg.pieces.find((p) => p.id === id)?.name ?? id);
  const whole = missing.length === 0;
  return (
    <Section heading={cfg.heading} lead={cfg.lead}>
      <div className={`card w-armor${whole ? ' is-whole' : ''}`}>
        <svg className="w-figure" viewBox="0 0 116 212" role="img" aria-label={template(cfg.figure_label, { n: count, total: ids.length })}>
          <circle cx="60" cy="30" r="16" className="w-body" />
          <path d="M38 52 L82 52 L86 110 L80 192 L66 192 L60 130 L54 192 L40 192 L34 110 Z" className="w-body" />
          {cfg.pieces.map((p) => {
            const s = SHAPES[p.id];
            return s ? <path key={p.id} d={s.d} className={`w-piece${on[p.id] ? ' on' : ''}`} /> : null;
          })}
        </svg>
        <div className="w-pieces">
          {cfg.pieces.map((p) => (
            <div key={p.id} className={`w-piece-row${on[p.id] ? ' on' : ''}`}>
              <ToggleButton className="chip" pressed={Boolean(on[p.id])} onClick={() => setOn({ ...on, [p.id]: !on[p.id] })}>
                <span aria-hidden="true">{on[p.id] ? '✅ ' : '⬜ '}</span>
                {p.name} <span className="small">· {p.place}</span>
              </ToggleButton>
              {on[p.id] ? (
                <p className="small w-reading">
                  <RichText text={p.reading} />
                </p>
              ) : null}
            </div>
          ))}
        </div>
      </div>
      <p className="w-armor-status" aria-live="polite">
        {template(cfg.progress, { n: count, total: ids.length })} {whole ? cfg.whole : template(cfg.gap, { names: names.join(', ') })}
      </p>
      <div className="row">
        <button className="ghost" type="button" onClick={() => setOn({})}>
          {cfg.reset}
        </button>
      </div>
      <div className="card">
        <QuoteBlock quote={cfg.quote} size="sm" />
      </div>
    </Section>
  );
}
