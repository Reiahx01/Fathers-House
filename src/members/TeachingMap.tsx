/** "The full teaching": the study pages of a wing as numbered chapter cards (a list of links, no bullets). */

import { membersHref } from './route';

export function TeachingMap({ wing, items, label }: { wing: string; items: { n: number; title: string; emoji?: string }[]; label: string }) {
  return (
    <ol className="tmap" aria-label={label}>
      {items.map((p) => (
        <li key={p.n}>
          <a className="tmap-card" href={membersHref(`${wing}/${p.n}`)}>
            <span className="tmap-n" aria-hidden="true">
              {p.emoji ?? p.n}
            </span>
            <span className="tmap-t">{p.title}</span>
            <span className="tmap-go" aria-hidden="true">
              →
            </span>
          </a>
        </li>
      ))}
    </ol>
  );
}
