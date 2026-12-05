/** "Where do you sense them?": a gentle noticing prompt, saved per day on this device. */

import { useStage } from '../../pages/StageContext';
import { Section } from '../../components/Section';
import { ToggleButton } from '../../components/ToggleButton';
import { QuoteBlock } from '../../components/QuoteBlock';
import { RichText } from '../glossary/GlossaryContext';
import { useStoredState } from '../../hooks/useStoredState';
import { stringRecord } from '../../core/guards';
import { localDateKey } from '../../core/format';
import { RoomMap } from './RoomMap';

export function SenseSection() {
  const stage = useStage();
  const cfg = stage.page.sections.sense;
  const options = stage.page.sense_options ?? [];
  const [byDay, setByDay] = useStoredState('sense', stringRecord);
  const today = localDateKey();
  const current = byDay[today] ?? '';
  if (!cfg) return null;
  const picked = options.find((o) => o.id === current);
  const choose = (id: string) => setByDay({ ...byDay, [today]: current === id ? '' : id });
  return (
    <Section heading={cfg.heading} lead={cfg.lead}>
      <div className="room">
        <div>
          <div className="chips" role="group" aria-label={cfg.heading}>
            {options.map((o) => (
              <ToggleButton key={o.id} className="chip" pressed={current === o.id} onClick={() => choose(o.id)}>
                {o.label}
              </ToggleButton>
            ))}
          </div>
          <p className="lead" aria-live="polite">
            {picked ? `${picked.detail} ${cfg.saved}` : ''}
          </p>
        </div>
        <RoomMap current={current} label={cfg.room_label} caption={cfg.room_caption} you={cfg.you} above={cfg.above} />
      </div>
      <div className="card">
        <QuoteBlock quote={cfg.quote} size="sm" />
        <p>
          <RichText text={cfg.summary} />
        </p>
      </div>
    </Section>
  );
}
