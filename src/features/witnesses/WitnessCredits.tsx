/** Image credits for every portrait on the page (author, date, licence, source page). */

import { safeHref } from '../../core/url';
import type { WitnessesCopy } from '../../content/types';

export function WitnessCredits({ cfg }: { cfg: WitnessesCopy }) {
  const ui = cfg.ui;
  const withPics = cfg.people.filter((p) => p.portrait);
  if (withPics.length === 0) return null;
  return (
    <section className="wt-credits" aria-labelledby="wt-credits-h">
      <h3 id="wt-credits-h">{ui.credits_heading}</h3>
      <p className="lead">{ui.credits_lead}</p>
      <ul>
        {withPics.map((p) =>
          p.portrait ? (
            <li key={p.slug}>
              <strong>{p.name}</strong>: {p.portrait.author}, {p.portrait.date} · {p.portrait.licence}
              {p.portrait.note ? ` · ${p.portrait.note}` : ''} ·{' '}
              <a href={safeHref(p.portrait.source)} target="_blank" rel="noopener noreferrer">
                {ui.source_link}
              </a>
            </li>
          ) : null,
        )}
      </ul>
    </section>
  );
}
