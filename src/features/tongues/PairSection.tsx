/**
 * Tongues page: two gifts, one rhythm. Two circles (speaking and hearing) overlap in "talk, then listen";
 * a short guided round shows the rhythm: a wave goes out while you pray, then comes back while you listen.
 */

import { useEffect, useState } from 'react';
import { useStage } from '../../pages/StageContext';
import { Section } from '../../components/Section';
import { QuoteBlock } from '../../components/QuoteBlock';
import { ToggleButton } from '../../components/ToggleButton';
import { formatClock } from '../../core/format';

type Part = 'speak' | 'both' | 'hear';
const PARTS: readonly Part[] = ['speak', 'both', 'hear'];
/** Seconds for each half of the round. */
const EACH = 60;

export function PairSection() {
  const cfg = useStage().page.sections.pair;
  const [part, setPart] = useState<Part>('both');
  const [phase, setPhase] = useState<'idle' | 'talk' | 'listen' | 'done'>('idle');
  const [left, setLeft] = useState(0);
  useEffect(() => {
    if (phase !== 'talk' && phase !== 'listen') return;
    if (left <= 0) {
      if (phase === 'talk') {
        setPhase('listen');
        setLeft(EACH);
      } else setPhase('done');
      return;
    }
    const id = window.setTimeout(() => setLeft((x) => x - 1), 1000);
    return () => window.clearTimeout(id);
  }, [phase, left]);
  if (!cfg) return null;
  const p = cfg.parts[part];
  return (
    <Section heading={cfg.heading} lead={cfg.lead}>
      <div className="card tp-card">
        <div className={`tp-venn tp-${part}`} aria-hidden="true">
          <span className="tp-c tp-c-speak">{cfg.parts.speak.label}</span>
          <span className="tp-c tp-c-hear">{cfg.parts.hear.label}</span>
        </div>
        <div className="seg" role="group" aria-label={cfg.pick}>
          {PARTS.map((k) => (
            <ToggleButton key={k} pressed={part === k} onClick={() => setPart(k)}>
              {cfg.parts[k].label}
            </ToggleButton>
          ))}
        </div>
        <div aria-live="polite" key={part}>
          <p>{p.text}</p>
        </div>
        <h3 className="tp-round-h">{cfg.round_heading}</h3>
        <div className={`tp-wave tp-wave-${phase}`} aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <p className="small tp-round-msg" role="status">
          {phase === 'idle' ? cfg.round_idle : phase === 'done' ? cfg.round_done : `${phase === 'talk' ? cfg.round_talk : cfg.round_listen} · ${formatClock(left)}`}
        </p>
        <div className="row row-center">
          {phase === 'talk' || phase === 'listen' ? (
            <button className="ghost" type="button" onClick={() => setPhase('idle')}>
              {cfg.round_stop}
            </button>
          ) : (
            <button
              className="primary"
              type="button"
              onClick={() => {
                setPhase('talk');
                setLeft(EACH);
              }}
            >
              {cfg.round_start}
            </button>
          )}
        </div>
        <QuoteBlock quote={cfg.quote} size="sm" />
      </div>
    </Section>
  );
}
