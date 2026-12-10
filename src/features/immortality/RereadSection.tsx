/** "Reread it": cards with what many were taught on the front and his rereading (plus a check) on the back. */

import { useState } from 'react';
import { useStage } from '../../pages/StageContext';
import { Section } from '../../components/Section';
import { QuoteBlock } from '../../components/QuoteBlock';
import { useStoredState } from '../../hooks/useStoredState';
import { booleanRecord } from '../../core/guards';
import { template } from '../../core/format';

export function RereadSection() {
  const stage = useStage();
  const cfg = stage.page.sections.reread;
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [turned, setTurned] = useStoredState('imm:reread', booleanRecord);
  if (!cfg || !cfg.cards.length) return null;
  const n = cfg.cards.filter((c) => turned[c.id]).length;
  const flip = (id: string) => {
    const on = !open[id];
    setOpen({ ...open, [id]: on });
    if (on && !turned[id]) setTurned({ ...turned, [id]: true });
  };
  return (
    <Section heading={cfg.heading} lead={cfg.lead}>
      <p className="small" aria-live="polite">
        {template(cfg.turned, { n, total: cfg.cards.length })}
      </p>
      <div className="im-reread">
        {cfg.cards.map((c) => {
          const on = Boolean(open[c.id]);
          return (
            <div key={c.id} className={`im-rc${on ? ' is-flipped' : ''}`}>
              <button type="button" className="im-rc-inner" aria-pressed={on} onClick={() => flip(c.id)}>
                <span className="im-face im-front" aria-hidden={on}>
                  <span className="kicker">{cfg.taught_label}</span>
                  <span className="im-taught">{c.taught}</span>
                  <span className="im-hint">
                    {turned[c.id] ? '✓ ' : ''}
                    {cfg.turn}
                  </span>
                </span>
                <span className="im-face im-back" aria-hidden={!on}>
                  <span className="kicker">{cfg.his_label}</span>
                  <span className="im-his">{c.his}</span>
                  {c.check ? (
                    <span className="im-check">
                      <b>{cfg.check_label}:</b> {c.check}
                    </span>
                  ) : null}
                </span>
              </button>
              {on && c.quote ? (
                <div className="im-rc-quote">
                  <QuoteBlock quote={c.quote} size="sm" />
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
      {n ? (
        <button
          className="ghost"
          type="button"
          onClick={() => {
            setOpen({});
            setTurned({});
          }}
        >
          {cfg.reset}
        </button>
      ) : null}
    </Section>
  );
}
