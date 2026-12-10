/** "Open doors" check: tick what applies, see how he teaches closing each one. Saved on this device only. */

import { useStage } from '../../pages/StageContext';
import { Section } from '../../components/Section';
import { ToggleButton } from '../../components/ToggleButton';
import { QuoteBlock } from '../../components/QuoteBlock';
import { RichText } from '../glossary/GlossaryContext';
import { useStoredState } from '../../hooks/useStoredState';
import { booleanRecord } from '../../core/guards';
import { template } from '../../core/format';

export function DoorsSection() {
  const stage = useStage();
  const cfg = stage.page.sections.doors;
  const [open, setOpen] = useStoredState('w:doors', booleanRecord);
  if (!cfg) return null;
  const picked = cfg.items.filter((d) => open[d.id]);
  return (
    <Section heading={cfg.heading} lead={cfg.lead}>
      <div className="card w-doors">
        <div className="chips w-door-chips" role="group" aria-label={cfg.heading}>
          {cfg.items.map((d) => (
            <ToggleButton key={d.id} className="chip w-door" pressed={Boolean(open[d.id])} onClick={() => setOpen({ ...open, [d.id]: !open[d.id] })}>
              <span aria-hidden="true">{open[d.id] ? '🚪 ' : '▫️ '}</span>
              {d.label}
            </ToggleButton>
          ))}
        </div>
        <p className="w-door-count" aria-live="polite">
          {picked.length ? template(cfg.summary, { n: picked.length }) : cfg.none}
        </p>
        {picked.length ? (
          <>
            <h3>{cfg.close_heading}</h3>
            <ul className="w-close-list">
              {picked.map((d) => (
                <li key={d.id}>
                  <b>{d.label}:</b> <RichText text={d.close} />
                </li>
              ))}
            </ul>
          </>
        ) : null}
        <p className="w-ask">
          <RichText text={cfg.ask} />
        </p>
        <div className="row">
          <button className="ghost" type="button" onClick={() => setOpen({})}>
            {cfg.clear}
          </button>
          <span className="small">{cfg.saved}</span>
        </div>
        <QuoteBlock quote={cfg.quote} size="sm" />
      </div>
    </Section>
  );
}
