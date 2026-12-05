/** Page controls: previous / next, "page X of N", and a jump list. Links (for URL pages) or buttons. */

import { useId } from 'react';
import { useLabel } from './MembersContext';

interface Props {
  page: number;
  count: number;
  /** Titles of each page, for the jump list (optional). */
  titles?: string[];
  /** Give hrefFor for URL-based pages, or onChange for in-place pages. */
  hrefFor?: (page: number) => string;
  onChange?: (page: number) => void;
  label: string;
  compact?: boolean;
}

export function Pager({ page, count, titles, hrefFor, onChange, label, compact }: Props) {
  const t = useLabel();
  const id = useId();
  if (count <= 1) return null;
  const go = (n: number) => {
    if (hrefFor) window.location.hash = hrefFor(n).slice(1);
    else onChange?.(n);
  };
  const btn = (n: number, children: string, rel: 'prev' | 'next') =>
    n < 1 || n > count ? (
      <span className="pg-btn pg-off" aria-hidden="true">
        {children}
      </span>
    ) : hrefFor ? (
      <a className="pg-btn" href={hrefFor(n)} rel={rel} aria-label={`${rel === 'prev' ? t('pg_prev') : t('pg_next')}: ${titles?.[n - 1] ?? t('pg_page', { i: n, n: count })}`}>
        {children}
      </a>
    ) : (
      <button className="pg-btn" type="button" onClick={() => go(n)} aria-label={rel === 'prev' ? t('pg_prev') : t('pg_next')}>
        {children}
      </button>
    );
  return (
    <nav className={`pager${compact ? ' pager-sm' : ''}`} aria-label={label}>
      {btn(page - 1, '‹', 'prev')}
      {titles ? (
        <>
          <label htmlFor={id} className="sr-only">
            {t('pg_jump')}
          </label>
          <select id={id} className="pg-select" value={page} onChange={(e) => go(Number(e.target.value))}>
            {titles.map((title, i) => (
              <option key={i} value={i + 1}>
                {i + 1}. {title}
              </option>
            ))}
          </select>
        </>
      ) : null}
      <span className="pg-count" aria-live="polite">
        {t('pg_page', { i: page, n: count })}
      </span>
      {btn(page + 1, '›', 'next')}
    </nav>
  );
}
