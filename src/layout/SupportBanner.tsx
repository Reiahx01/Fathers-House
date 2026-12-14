/** Thin site-wide banner: one line about Nelson's fundraiser, a donate link, a link to his message, and hide (per device). */

import { useApp } from '../app/AppContext';
import { hrefFor, HOME_SLUG } from '../app/router';
import { useStoredState } from '../hooks/useStoredState';
import { safeHref } from '../core/url';

const isTrue = (raw: unknown): boolean => raw === true;

export function SupportBanner() {
  const { site } = useApp();
  const cfg = site.ui.support_banner;
  const [hidden, setHidden] = useStoredState(`support:banner:${cfg?.id ?? 'none'}`, isTrue);
  if (!cfg || hidden) return null;
  const href = safeHref(cfg.url);
  if (!href) return null;
  return (
    <aside className="support-banner" aria-label={cfg.label}>
      <p>
        <span aria-hidden="true">🌍 </span>
        {cfg.text}{' '}
        <a href={href} target="_blank" rel="noopener noreferrer">
          {cfg.donate}
        </a>
        {' · '}
        <a href={hrefFor(HOME_SLUG)}>{cfg.read}</a>
      </p>
      <button className="support-banner-x" type="button" aria-label={cfg.dismiss_label} onClick={() => setHidden(true)}>
        ×
      </button>
    </aside>
  );
}
