/**
 * The open part of a witness's card: his words (each with a Watch button), their gifts with the kind
 * of evidence, the 🩺 line, their story, the fact check, further reading and a link to the card.
 */

import type { MouseEvent } from 'react';
import { useApp } from '../../app/AppContext';
import { witnessHref } from '../../app/router';
import { QuoteBlock } from '../../components/QuoteBlock';
import { safeHref } from '../../core/url';
import type { Witness, WitnessesCopy } from '../../content/types';

export function WitnessDetails({ person: p, cfg }: { person: Witness; cfg: WitnessesCopy }) {
  const { site } = useApp();
  const ui = cfg.ui;
  const href = witnessHref(p.slug);
  // Put the card's link in the address bar without a navigation (so the page doesn't jump).
  const keepLink = (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    window.history.replaceState(null, '', href);
  };
  return (
    <>
      <h5>{ui.says}</h5>
      {p.says.map((s) => (
        <div className="wt-say" key={`${s.quote.youtube_id}@${s.quote.start_s}:${s.quote.text.slice(0, 24)}`}>
          <QuoteBlock quote={s.quote} size="sm" teacher={site.teacher} />
          {s.note ? <p className="wt-note">{s.note}</p> : null}
        </div>
      ))}
      {p.abilities.length ? (
        <>
          <h5>{ui.gifts}</h5>
          <ul className="wt-abilities">
            {p.abilities.map((a) => (
              <li key={a.title}>
                <p className="wt-ab-title">
                  <strong>{a.title}</strong>{' '}
                  <span className={`wt-ev wt-ev-${a.evidence}`}>
                    <span className="sr-only">{ui.evidence_label}: </span>
                    {cfg.evidence[a.evidence]}
                  </span>
                </p>
                <p>{a.text}</p>
              </li>
            ))}
          </ul>
        </>
      ) : null}
      {p.health ? <p className="wt-health">{p.health}</p> : null}
      {p.story ? (
        <>
          <h5>{ui.story}</h5>
          <p className="wt-story">{p.story}</p>
        </>
      ) : null}
      {p.flags.length ? (
        <>
          <h5>{ui.flags}</h5>
          <ul className="wt-flags">
            {p.flags.map((f) => (
              <li key={f.text}>
                <span className={`wt-mark wt-mark-${f.mark}`}>{cfg.marks[f.mark]}</span> {f.text}
              </li>
            ))}
          </ul>
        </>
      ) : null}
      {p.deeper.length ? (
        <>
          <h5>{ui.deeper}</h5>
          <ul className="wt-deeper">
            {p.deeper.map((l) => (
              <li key={l.url}>
                <a href={safeHref(l.url)} target="_blank" rel="noopener noreferrer">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </>
      ) : null}
      <p className="wt-link">
        <a href={href} onClick={keepLink}>
          {ui.copy_link}
        </a>{' '}
        <span>{ui.link_note}</span>
      </p>
    </>
  );
}
