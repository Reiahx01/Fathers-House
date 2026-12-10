/** Fear or dominion: list what you're afraid of, then hand each fear to love. Saved on this device only. */

import { useId, useState, type CSSProperties } from 'react';
import { useStage } from '../../pages/StageContext';
import { Section } from '../../components/Section';
import { QuoteBlock } from '../../components/QuoteBlock';
import { useStoredState } from '../../hooks/useStoredState';
import { template } from '../../core/format';
import { addFear, lovedCount, parseFears, removeFear, setLove } from './immortalityStore';

export function FragranceSection() {
  const stage = useStage();
  const cfg = stage.page.sections.fragrance;
  const base = useId();
  const [fears, setFears] = useStoredState('imm:fears', parseFears);
  const [text, setText] = useState('');
  if (!cfg) return null;
  const loved = lovedCount(fears);
  const pct = fears.length ? Math.round((loved / fears.length) * 100) : 0;
  const add = () => {
    setFears(addFear(fears, text, `f${Date.now().toString(36)}${fears.length}`));
    setText('');
  };
  const col = (love: boolean) => fears.filter((f) => f.love === love);
  return (
    <Section heading={cfg.heading} lead={cfg.lead}>
      <form
        className="row im-add"
        onSubmit={(e) => {
          e.preventDefault();
          add();
        }}
      >
        <label htmlFor={`${base}-fear`}>{cfg.add_label}</label>
        <input id={`${base}-fear`} type="text" maxLength={200} placeholder={cfg.add_placeholder} value={text} onChange={(e) => setText(e.target.value)} />
        <button className="primary" type="submit" disabled={!text.trim()}>
          {cfg.add}
        </button>
      </form>
      <div className="im-meter" role="meter" aria-label={cfg.meter_label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} style={{ '--pct': `${pct}%` } as CSSProperties}>
        <span className="im-meter-fill" />
      </div>
      <p className="small" aria-live="polite">
        {template(cfg.meter, { n: loved, total: fears.length })}
      </p>
      <div className="im-cols">
        {[false, true].map((love) => (
          <div key={String(love)} className={`card im-col${love ? ' love' : ''}`}>
            <h3>{love ? `🌸 ${cfg.love_heading}` : `🌫️ ${cfg.fear_heading}`}</h3>
            {col(love).length ? (
              <ul>
                {col(love).map((f) => (
                  <li key={f.id}>
                    <span className="im-fear">{f.text}</span>
                    <span className="row">
                      <button className={love ? 'ghost' : 'primary'} type="button" onClick={() => setFears(setLove(fears, f.id, !love))}>
                        {love ? cfg.back : cfg.to_love}
                      </button>
                      <button className="ghost" type="button" aria-label={`${cfg.remove}: ${f.text}`} onClick={() => setFears(removeFear(fears, f.id))}>
                        ✕
                      </button>
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="small">{love ? cfg.empty_love : cfg.empty_fear}</p>
            )}
          </div>
        ))}
      </div>
      <p>{cfg.ask}</p>
      <p className="small">{cfg.note}</p>
      <QuoteBlock quote={cfg.quote} size="sm" />
    </Section>
  );
}
