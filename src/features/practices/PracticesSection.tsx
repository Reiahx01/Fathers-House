/** Practice picker: choose a practice and a length, see the steps, begin. */

import { useState } from 'react';
import { useApp } from '../../app/AppContext';
import { useStage } from '../../pages/StageContext';
import { Section } from '../../components/Section';
import { ToggleButton } from '../../components/ToggleButton';
import { QuoteBlock } from '../../components/QuoteBlock';
import { RichText } from '../glossary/GlossaryContext';
import { template } from '../../core/format';
import type { PracticeLength } from '../../content/types';
import { useSession } from './SessionContext';

const LENGTHS: readonly PracticeLength[] = ['short', 'deeper'];

export function PracticesSection() {
  const { site } = useApp();
  const stage = useStage();
  const session = useSession();
  const cfg = stage.page.sections.practices;
  const practices = stage.practices;
  const [currentId, setCurrentId] = useState(practices[0]?.id ?? '');
  const [length, setLength] = useState<PracticeLength>('short');
  const current = practices.find((p) => p.id === currentId) ?? practices[0];
  if (!cfg || !current) return null;

  return (
    <Section heading={cfg.heading} lead={cfg.lead}>
      <div className="picker" role="group" aria-label={cfg.heading}>
        {practices.map((p) => (
          <ToggleButton key={p.id} className="pick" pressed={p.id === current.id} onClick={() => setCurrentId(p.id)}>
            <b>{p.title}</b>
            <span>{p.why}</span>
          </ToggleButton>
        ))}
      </div>
      <div className="card">
        <h3>{current.title}</h3>
        <p>
          <RichText text={current.why} />
        </p>
        {current.safety ? (
          <p className="practice-note">
            <b>{site.ui.practice_note_label}: </b>
            {current.safety}
          </p>
        ) : null}
        <div className="seg" role="group" aria-label={cfg.length_label}>
          {LENGTHS.map((key) => (
            <ToggleButton key={key} pressed={length === key} onClick={() => setLength(key)}>
              {template(cfg[key], { m: current[key].minutes })}
            </ToggleButton>
          ))}
        </div>
        <ol className="steps">
          {current[length].steps.map((st, i) => (
            <li key={i}>
              {st.text}
              {st.timer ? <span className="step-meta"> ({st.timer}{st.phase ? ` · ${st.phase === 'talk' ? site.ui.session.phase_talk : site.ui.session.phase_listen}` : ''})</span> : null}
            </li>
          ))}
        </ol>
        <div className="row">
          <button className="primary" type="button" onClick={() => session.start(current, length)}>
            {cfg.begin}
          </button>
        </div>
        <QuoteBlock quote={current.quote} size="sm" />
      </div>
    </Section>
  );
}
