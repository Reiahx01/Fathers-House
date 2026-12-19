/**
 * Spiritual warfare page: "Walk your home." A simple floor plan: tap each door, window and room as you
 * cleanse and anoint it, tick the habits, and start again after guests. Saved on this device only.
 */

import { type CSSProperties } from 'react';
import { useStage } from '../../pages/StageContext';
import { Section } from '../../components/Section';
import { ToggleButton } from '../../components/ToggleButton';
import { QuoteBlock } from '../../components/QuoteBlock';
import { RichText } from '../glossary/GlossaryContext';
import { useStoredState } from '../../hooks/useStoredState';
import { booleanRecord } from '../../core/guards';
import { template } from '../../core/format';

export function HomeSection() {
  const cfg = useStage().page.sections.home;
  const [done, setDone] = useStoredState('w:home', booleanRecord);
  const [habits, setHabits] = useStoredState('w:home:habits', booleanRecord);
  if (!cfg) return null;
  const n = cfg.spots.filter((s) => done[s.id]).length;
  const all = n === cfg.spots.length;
  return (
    <Section heading={cfg.heading} lead={cfg.lead}>
      <div className="card w-home">
        <div className={all ? 'w-plan is-full' : 'w-plan'} role="group" aria-label={cfg.plan_label}>
          <svg className="w-plan-art" viewBox="0 0 100 70" aria-hidden="true" focusable="false" preserveAspectRatio="none">
            <rect x="4" y="4" width="92" height="62" className="w-wall" />
            <line x1="52" y1="4" x2="52" y2="40" className="w-wall" />
            <line x1="4" y1="40" x2="70" y2="40" className="w-wall" />
            <line x1="70" y1="40" x2="70" y2="66" className="w-wall" />
          </svg>
          {cfg.spots.map((s) => (
            <ToggleButton
              key={s.id}
              className={`w-spot w-spot-${s.kind}${done[s.id] ? ' is-done' : ''}`}
              pressed={done[s.id] === true}
              onClick={() => setDone({ ...done, [s.id]: !done[s.id] })}
              style={{ left: `${s.x}%`, top: `${s.y}%` } as CSSProperties}
            >
              <span aria-hidden="true">{done[s.id] ? '✦ ' : ''}</span>
              {s.label}
            </ToggleButton>
          ))}
        </div>
        <p className="w-door-count" aria-live="polite">
          {all ? cfg.done : template(cfg.progress, { n, total: cfg.spots.length })}
        </p>
        <h3>{cfg.habits_heading}</h3>
        <ul className="w-habits">
          {cfg.habits.map((h) => (
            <li key={h.id}>
              <ToggleButton className="chip" pressed={habits[h.id] === true} onClick={() => setHabits({ ...habits, [h.id]: !habits[h.id] })}>
                {habits[h.id] ? '✓ ' : ''}
                {h.label}
              </ToggleButton>
              <p className="small">
                <RichText text={h.detail} />
              </p>
            </li>
          ))}
        </ul>
        <div className="row">
          <button className="ghost" type="button" onClick={() => setDone({})}>
            {cfg.after_guests}
          </button>
          <button
            className="ghost"
            type="button"
            onClick={() => {
              setDone({});
              setHabits({});
            }}
          >
            {cfg.reset}
          </button>
          <span className="small">{cfg.saved}</span>
        </div>
        <QuoteBlock quote={cfg.quote} size="sm" />
      </div>
    </Section>
  );
}
