/** "You'll know you're ready when…": a private self-check, never a score. */

import { useId } from 'react';
import { useStage } from '../../pages/StageContext';
import { Section } from '../../components/Section';
import { useStoredState } from '../../hooks/useStoredState';
import { booleanRecord } from '../../core/guards';

export function ReadySection() {
  const stage = useStage();
  const cfg = stage.page.sections.ready;
  const [ticked, setTicked] = useStoredState(`ready:${stage.slug}`, booleanRecord);
  const base = useId();
  return (
    <Section heading={cfg?.heading ?? ''} lead={cfg?.lead}>
      <div className="card">
        <ul className="ready">
          {stage.ready_when.map((r, i) => {
            const id = `${base}-${i}`;
            return (
              <li key={r.text}>
                <input
                  type="checkbox"
                  id={id}
                  checked={Boolean(ticked[i])}
                  onChange={(e) => setTicked({ ...ticked, [i]: e.target.checked })}
                />
                <label htmlFor={id}>
                  {r.text}
                  <small>
                    “{r.from.text}” · {r.from.video_title} · {r.from.start}
                  </small>
                </label>
              </li>
            );
          })}
        </ul>
      </div>
    </Section>
  );
}
