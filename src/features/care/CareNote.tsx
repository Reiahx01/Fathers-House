/** The gentle care note for stages that touch hurt, grief or intense experiences, with crisis lines. */

import { useId } from 'react';
import { useApp } from '../../app/AppContext';
import { useStage } from '../../pages/StageContext';

export function CareNote() {
  const { site } = useApp();
  const care = useStage().care;
  const id = useId();
  if (!care) return null;
  return (
    <section className="card care" aria-labelledby={id}>
      <h2 id={id} className="care-title">
        <span aria-hidden="true">🩺 </span>
        {care.title}
      </h2>
      <p>{care.text}</p>
      <p className="care-help-label">{site.ui.care.help_label}</p>
      <ul className="care-help">
        {care.help.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
    </section>
  );
}
