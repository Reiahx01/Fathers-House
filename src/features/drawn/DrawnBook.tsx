/**
 * "The Path, Drawn": the whole sonship journey as a picture book, one page at a time.
 * Holds the page you're on (saved on this device), Back / Turn the page, the progress dots and
 * swipe. Each page kind draws itself (see pages/*.tsx); PageFrame lays out its words.
 */

import { useEffect, useId, useRef, useState, type PointerEvent } from 'react';
import { useStage } from '../../pages/StageContext';
import { useStoredState } from '../../hooks/useStoredState';
import { template } from '../../core/format';
import { CrayonDefs } from './art';
import { clampPage, PAGE_KEY, parsePage, parseVisited, turnDirection, VISITED_KEY } from './drawnStore';
import { BookContext } from './PageFrame';
import { PAGE_KINDS } from './kinds';
import { reducedMotion } from './motion';

export function DrawnBook() {
  const cfg = useStage().page.sections.drawn;
  const headingId = useId();
  const heading = useRef<HTMLHeadingElement>(null);
  const top = useRef<HTMLElement>(null);
  const [stored, savePage] = useStoredState(PAGE_KEY, parsePage);
  const [visited, setVisited] = useStoredState(VISITED_KEY, parseVisited);
  const [turned, setTurned] = useState<'next' | 'back' | null>(null);
  const swipe = useRef<number | null>(null);
  const pages = cfg?.pages ?? [];
  const cur = clampPage(stored, pages.length);

  useEffect(() => {
    if (!visited) setVisited(true);
  }, [visited, setVisited]);

  useEffect(() => {
    if (!turned) return;
    heading.current?.focus({ preventScroll: true });
    // Inside the modal this scrolls the dialog, not the page behind it.
    if (typeof top.current?.scrollIntoView === 'function') top.current.scrollIntoView({ block: 'start', behavior: reducedMotion() ? 'auto' : 'smooth' });
  }, [cur, turned]);

  if (!cfg || pages.length === 0) return null;
  const page = pages[cur];
  if (!page) return null;
  const Kind = PAGE_KINDS[page.id] as (typeof PAGE_KINDS)[keyof typeof PAGE_KINDS] | undefined;
  const go = (n: number) => {
    const to = clampPage(((n % pages.length) + pages.length) % pages.length, pages.length);
    savePage(to);
    setTurned(turnDirection(cur, to, pages.length));
  };
  const last = cur === pages.length - 1;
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
    <section className="block dr-book" aria-labelledby={headingId} ref={top}>
      <CrayonDefs />
      <BookContext.Provider value={{ headingId, heading }}>
        {/* A turned page slides in with a transform/opacity animation (keyed, so it runs on every turn). */}
        <div className={`dr-page${turned ? ` turn-${turned}` : ''}`} key={page.id} onPointerDown={onDown} onPointerUp={onUp}>
          {Kind ? <Kind page={page} /> : null}
        </div>
      </BookContext.Provider>
      <div className="dr-nav">
        <button className="ghost" type="button" disabled={cur === 0} onClick={() => go(cur - 1)}>
          ← {cfg.back}
        </button>
        <div className="dr-dots" aria-hidden="true">
          {pages.map((p, i) => (
            <span key={p.id} className={i === cur ? 'on' : i < cur ? 'past' : undefined} />
          ))}
        </div>
        <button className="primary" type="button" onClick={() => go(last ? 0 : cur + 1)}>
          {last ? cfg.restart : `${cfg.next} →`}
        </button>
      </div>
      <p className="small dr-status" role="status">
        {template(cfg.status, { i: cur + 1, n: pages.length })}
      </p>
    </section>
  );
}
