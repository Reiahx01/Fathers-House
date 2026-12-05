import { Fragment } from 'react';
import { useApp } from '../app/AppContext';
import { safeHref } from '../core/url';

export function SiteFooter() {
  const { site } = useApp();
  return (
    <footer className="site-footer">
      <p>{site.ui.footer}</p>
      <p>{site.about.how_made}</p>
      <p>{site.about.safety}</p>
      <p>
        {site.about.links.map((l, i) => (
          <Fragment key={l.url}>
            {i ? ' · ' : ''}
            <a href={safeHref(l.url)} rel="noopener noreferrer" target="_blank">
              {l.label}
            </a>
          </Fragment>
        ))}
      </p>
      <p>{site.ui.storage_note}</p>
    </footer>
  );
}
