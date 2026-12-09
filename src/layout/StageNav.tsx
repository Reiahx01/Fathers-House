/**
 * The "path" menu: the stages in one row, the focus pages beside the path in a second row.
 * On narrow screens each row is a swipeable strip that opens scrolled to the current page,
 * with soft fades at whichever edge has more to see. On wider screens the rows simply wrap.
 */

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { useApp } from '../app/AppContext';
import { hrefFor } from '../app/router';

type Edges = { start: boolean; end: boolean };

function Strip({ label, className, children }: { label: string; className: string; children: ReactNode }) {
  const ref = useRef<HTMLUListElement>(null);
  const [edges, setEdges] = useState<Edges>({ start: false, end: false });
  const measure = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const next = { start: el.scrollLeft > 2, end: max > 2 && el.scrollLeft < max - 2 };
    setEdges((e) => (e.start === next.start && e.end === next.end ? e : next));
  }, []);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const here = el.querySelector<HTMLElement>('[aria-current="page"]');
    if (here && el.scrollWidth > el.clientWidth) el.scrollLeft = Math.max(0, here.offsetLeft - (el.clientWidth - here.offsetWidth) / 2);
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [measure]);
  return (
    <ul
      ref={ref}
      className={`sn-strip ${className}`}
      aria-label={label}
      data-fade-start={edges.start || undefined}
      data-fade-end={edges.end || undefined}
      onScroll={measure}
    >
      {children}
    </ul>
  );
}

export function StageNav({ current }: { current: string }) {
  const { site, stageSlugs } = useApp();
  const nav = site.ui.nav;
  const extras = nav.extras ?? [];
  return (
    <nav className="stage-nav" aria-label={nav.label}>
      <Strip label={nav.label} className="sn-path">
        {nav.stages.map((st) => (
          <li key={st.slug}>
            {st.slug === current ? (
              <span className="sn-item here" aria-current="page">
                {st.label}
              </span>
            ) : stageSlugs.includes(st.slug) ? (
              <a className="sn-item" href={hrefFor(st.slug)}>
                {st.label}
              </a>
            ) : (
              <span className="sn-item soon" title={nav.soon}>
                {st.label}
                <span className="sr-only"> ({nav.soon})</span>
              </span>
            )}
          </li>
        ))}
      </Strip>
      {extras.length ? (
        <Strip label={nav.extras_label ?? nav.label} className="sn-extras">
          {extras.map((x) => (
            <li key={x.slug}>
              {x.slug === current ? (
                <span className="sn-item here" aria-current="page">
                  {x.label}
                </span>
              ) : (
                <a className="sn-item" href={hrefFor(x.slug)}>
                  {x.label}
                </a>
              )}
            </li>
          ))}
        </Strip>
      ) : null}
    </nav>
  );
}
