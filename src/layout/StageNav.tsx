/** The "path" menu: stages with content are links, later ones are marked coming soon. */

import { useApp } from '../app/AppContext';
import { hrefFor } from '../app/router';

export function StageNav({ current }: { current: string }) {
  const { site, stageSlugs } = useApp();
  const nav = site.ui.nav;
  return (
    <nav className="stage-nav" aria-label={nav.label}>
      <ol>
        {nav.stages.map((st) => (
          <li key={st.slug}>
            {st.slug === current ? (
              <span className="here" aria-current="page">
                {st.label}
              </span>
            ) : stageSlugs.includes(st.slug) ? (
              <a href={hrefFor(st.slug)}>{st.label}</a>
            ) : (
              <span className="soon" title={nav.soon}>
                {st.label}
                <span className="sr-only"> ({nav.soon})</span>
              </span>
            )}
          </li>
        ))}
        {(nav.extras ?? []).map((x) => (
          <li key={x.slug} className="nav-extra">
            {x.slug === current ? (
              <span className="here" aria-current="page">
                {x.label}
              </span>
            ) : (
              <a href={hrefFor(x.slug)}>{x.label}</a>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
