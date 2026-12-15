/**
 * Thin site-wide banner: one line about Nelson's fundraiser, a donate link, a link to his message, and hide
 * (per device). On the home page it stays out of the way until the visitor scrolls past the full message card,
 * then slides in fixed at the top of the screen.
 */

import { useEffect, useState, type MouseEvent } from 'react';
import { useApp } from '../app/AppContext';
import { hrefFor, HOME_SLUG } from '../app/router';
import { useStoredState } from '../hooks/useStoredState';
import { safeHref } from '../core/url';

const isTrue = (raw: unknown): boolean => raw === true;
const CARD = '.support, .support-show';

export function SupportBanner({ home = false }: { home?: boolean }) {
  const { site } = useApp();
  const cfg = site.ui.support_banner;
  const [hidden, setHidden] = useStoredState(`support:banner:${cfg?.id ?? 'none'}`, isTrue);
  const [past, setPast] = useState(false);

  useEffect(() => {
    if (!home) return;
    const check = () => {
      const card = document.querySelector(CARD);
      setPast(card ? card.getBoundingClientRect().bottom < 0 : window.scrollY > 400);
    };
    check();
    window.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', check);
    return () => {
      window.removeEventListener('scroll', check);
      window.removeEventListener('resize', check);
    };
  }, [home]);

  if (!cfg || hidden || (home && !past)) return null;
  const href = safeHref(cfg.url);
  if (!href) return null;
  const toMessage = (e: MouseEvent<HTMLAnchorElement>) => {
    if (!home) return;
    e.preventDefault();
    document.querySelector(CARD)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  return (
    <aside className={`support-banner${home ? ' is-fixed' : ''}`} aria-label={cfg.label}>
      <p>
        <span aria-hidden="true">🌍 </span>
        {cfg.text}{' '}
        <a href={href} target="_blank" rel="noopener noreferrer">
          {cfg.donate}
        </a>
        {' · '}
        <a href={hrefFor(HOME_SLUG)} onClick={toMessage}>
          {cfg.read}
        </a>
      </p>
      <button className="support-banner-x" type="button" aria-label={cfg.dismiss_label} onClick={() => setHidden(true)}>
        ×
      </button>
    </aside>
  );
}
