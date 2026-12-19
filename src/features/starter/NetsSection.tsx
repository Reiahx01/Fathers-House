/**
 * Starter Pack: "Filters: the web of nets." The spirit's light shines out through the soul; a
 * slider adds threads until the light is blocked by a wall. Visitors can name their own filters
 * (each adds a thread), kept on this device.
 */

import { useId, useState, type CSSProperties, type FormEvent } from 'react';
import { useStage } from '../../pages/StageContext';
import { Section } from '../../components/Section';
import { QuoteBlock } from '../../components/QuoteBlock';
import { useStoredState } from '../../hooks/useStoredState';
import { addFilter, FILTERS_KEY, parseFilters, removeFilter, threadCount } from './starterStore';

export function NetsSection() {
  const cfg = useStage().page.sections.nets;
  const sliderId = useId();
  const inputId = useId();
  const [level, setLevel] = useState(35);
  const [draft, setDraft] = useState('');
  const [mine, setMine] = useStoredState(FILTERS_KEY, parseFilters);
  if (!cfg) return null;
  const stop = [...cfg.stops].reverse().find((s) => level >= s.at) ?? cfg.stops[0];
  const threads = threadCount(level, mine.length);
  const add = (e?: FormEvent) => {
    e?.preventDefault();
    setMine(addFilter(mine, draft));
    setDraft('');
  };
  const toggle = (x: string) => setMine(mine.includes(x) ? removeFilter(mine, x) : addFilter(mine, x));
  const wall = level >= 100;

  return (
    <Section heading={cfg.heading} lead={cfg.lead}>
      <div className="card sp-nets">
        <div className={`sp-web${wall ? ' is-wall' : ''}`} style={{ '--block': Math.min(1, level / 100 + mine.length * 0.03) } as CSSProperties} aria-hidden="true">
          <span className="sp-light" />
          <span className="sp-rays" />
          <span className="sp-threads">
            {Array.from({ length: threads }, (_, k) => (
              <span key={k} className={k >= threads - mine.length ? 'mine' : undefined} style={{ transform: `rotate(${(k * 137.5) % 180}deg)`, top: `${18 + ((k * 29) % 64)}%` }} />
            ))}
          </span>
          {wall ? <span className="sp-wall" /> : null}
        </div>
        <label htmlFor={sliderId} className="sp-slider-label">
          {cfg.slider_label}
        </label>
        <div className="row sp-slider">
          <span className="small">{cfg.left}</span>
          <input id={sliderId} type="range" min={0} max={100} step={1} value={level} aria-valuetext={stop?.label} onChange={(e) => setLevel(Number(e.target.value))} />
          <span className="small">{cfg.right}</span>
        </div>
        {stop ? (
          <p className="sp-stop" aria-live="polite">
            <strong>{stop.label}.</strong> {stop.text}
          </p>
        ) : null}
        <QuoteBlock quote={wall ? cfg.quote2 : cfg.quote} size="sm" />

        <h3>🕸️ {cfg.mine_heading}</h3>
        <form className="row ew-add" onSubmit={add}>
          <label htmlFor={inputId} className="sr-only">
            {cfg.add_label}
          </label>
          <input id={inputId} type="text" maxLength={120} value={draft} placeholder={cfg.add_placeholder} onChange={(e) => setDraft(e.target.value)} />
          <button className="primary" type="submit" disabled={!draft.trim()}>
            {cfg.add}
          </button>
        </form>
        <div className="chips" role="group" aria-label={cfg.add_label}>
          {cfg.ideas.map((x) => (
            <button key={x} type="button" className="chip" aria-pressed={mine.includes(x)} onClick={() => toggle(x)}>
              {x}
            </button>
          ))}
        </div>
        {mine.length ? (
          <ul className="sp-mine">
            {mine.map((x) => (
              <li key={x}>
                <span>🧵 {x}</span>
                <button type="button" className="sp-x small" aria-label={`${cfg.remove}: ${x}`} onClick={() => setMine(removeFilter(mine, x))}>
                  {cfg.remove}
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="small muted">{cfg.none_yet}</p>
        )}
        <p className="small">{cfg.clear_note}</p>
      </div>
    </Section>
  );
}
