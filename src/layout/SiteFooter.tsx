import { Fragment } from 'react';
import { useApp } from '../app/AppContext';
import { safeHref } from '../core/url';
import { PRIVACY_HREF } from '../app/router';
import { useAccount } from '../account/AccountContext';

export function SiteFooter() {
  const { site } = useApp();
  const { visible } = useAccount();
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
      {visible && site.ui.account ? (
        <p>
          <a href={PRIVACY_HREF}>{site.ui.account.privacy_footer}</a>
        </p>
      ) : null}
    </footer>
  );
}
