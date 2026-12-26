/**
 * The tongues storybook's pages, one at a time: the page you're on (saved on this device), Back /
 * Turn the page, the progress dots and swipe. The same frame as the flight and light books; inside
 * the modal, a turned page slides in from its side (transform/opacity only). Every word comes from
 * the sealed members content.
 */

import { useEffect, useId, useRef, useState, type PointerEvent } from 'react';
import { useStoredState } from '../../hooks/useStoredState';
import { CrayonDefs } from '../../features/drawn/art';
import { clampPage, parsePage, parseVisited, turnDirection } from '../../features/drawn/drawnStore';
import { reducedMotion } from '../../features/drawn/motion';
import { isTBookKind, TBOOK_PAGE_KEY, TBOOK_VISITED_KEY } from '../tbookStore';
import type { TBookData } from '../types';
import { fill, FlightContext } from '../flight/Frame';
import { TBOOK_PAGES } from './kinds';

export function TBook({ data }: { data: TBookData }) {
  const headingId = useId();
  const heading = useRef<HTMLHeadingElement>(null);
  const top = useRef<HTMLElement>(null);
  const [stored, savePage] = useStoredState(TBOOK_PAGE_KEY, parsePage);
  const [visited, setVisited] = useStoredState(TBOOK_VISITED_KEY, parseVisited);
  const [turned, setTurned] = useState<'next' | 'back' | null>(null);
  const swipe = useRef<number | null>(null);
  const pages = data.pages.filter((p) => isTBookKind(p.id));
  const cur = clampPage(stored, pages.length);
  const L = data.labels;

  useEffect(() => {
    if (!visited) setVisited(true);
  }, [visited, setVisited]);

  useEffect(() => {
    if (!turned) return;
    heading.current?.focus({ preventScroll: true });
    if (typeof top.current?.scrollIntoView === 'function') top.current.scrollIntoView({ block: 'start', behavior: reducedMotion() ? 'auto' : 'smooth' });
  }, [cur, turned]);

  const page = pages[cur];
  if (!page) return null;
  const Kind = TBOOK_PAGES[page.id];
  const last = cur === pages.length - 1;
  const go = (n: number) => {
    const to = clampPage(((n % pages.length) + pages.length) % pages.length, pages.length);
    savePage(to);
    setTurned(turnDirection(cur, to, pages.length));
  };
  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    swipe.current = e.pointerType === 'mouse' ? null : e.clientX;
  };
  const onUp = (e: PointerEvent<HTMLDivElement>) => {
    const x0 = swipe.current;
    swipe.current = null;
    if (x0 === null) return;
    const dx = e.clientX - x0;
    if (Math.abs(dx) < 70) return;
    if (dx < 0 && !last) go(cur + 1);
    if (dx > 0 && cur > 0) go(cur - 1);
  };

  return (
    <section className="block dr-book fl-book tb-book" aria-labelledby={headingId} ref={top}>
      <CrayonDefs />
      <FlightContext.Provider value={{ headingId, heading, labels: L }}>
        <div className={`dr-page${turned ? ` turn-${turned}` : ''}`} key={page.id} onPointerDown={onDown} onPointerUp={onUp}>
          <Kind page={page} />
        </div>
      </FlightContext.Provider>
      <div className="dr-nav">
        <button className="ghost" type="button" disabled={cur === 0} onClick={() => go(cur - 1)}>
          ← {L.back}
        </button>
        <div className="dr-dots" aria-hidden="true">
          {pages.map((p, i) => (
            <span key={p.id} className={i === cur ? 'on' : i < cur ? 'past' : undefined} />
          ))}
        </div>
        <button className="primary" type="button" onClick={() => go(last ? 0 : cur + 1)}>
          {last ? L.restart : `${L.next ?? ''} →`}
        </button>
      </div>
      <p className="small dr-status" role="status">
        {fill(L.status ?? '', { i: cur + 1, n: pages.length })}
      </p>
    </section>
  );
}
