/** "What you might notice": early signs, each with the same encouragement to stay. */

import { useState } from 'react';
import { useStage } from '../../pages/StageContext';
import { Section } from '../../components/Section';
import { ToggleButton } from '../../components/ToggleButton';

export function NoticeSection() {
  const stage = useStage();
  const cfg = stage.page.sections.notice;
  const items = stage.page.notice_items ?? [];
  const [current, setCurrent] = useState(-1);
  const item = items[current];
  if (!cfg) return null;
  return (
    <Section heading={cfg.heading} lead={cfg.lead}>
      <div className="chips" role="group" aria-label={cfg.heading}>
        {items.map((it, i) => (
          <ToggleButton key={it.label} className="chip" pressed={i === current} onClick={() => setCurrent(i)}>
            {it.label}
          </ToggleButton>
        ))}
      </div>
      <div className="card" aria-live="polite">
        {item ? (
          <>
            <h3>{item.label}</h3>
            <p>{item.detail}</p>
            <p className="stay">{cfg.stay}</p>
            <p className="small">{stage.safety}</p>
          </>
        ) : (
          <p>{cfg.idle}</p>
        )}
      </div>
    </Section>
  );
}
