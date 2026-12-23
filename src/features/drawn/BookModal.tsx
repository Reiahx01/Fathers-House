/**
 * "Putting it all together": the picture book in a native modal <dialog> over whatever page you're on.
 * Opened by the Home button, by any link to "#/drawn" (the "Beside the path" menu, the Starter Pack card)
 * and by "#/drawn" itself (a deep link: the book opens over Home). Esc, the × button and a click on the
 * backdrop close it; focus goes back to what opened it; the page behind doesn't scroll while it's open.
 *
 * Open, close and page turns are CSS transform/opacity animations, which the browser runs on the
 * compositor at the screen's refresh rate (120 frames a second on a 120 Hz screen). Reduced motion: a fade.
 */

import { createContext, useCallback, useContext, useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { useApp } from '../../app/AppContext';
import { BOOK_HREF, BOOK_SLUG, isBookHref } from '../../app/router';
import { useStageContent } from '../../pages/useStageContent';
import { StageProvider, useStage } from '../../pages/StageContext';
import { FirstVideoContext } from '../../components/FirstVideo';
import { QuoteBlock } from '../../components/QuoteBlock';
import { GlossaryProvider, RichText } from '../glossary/GlossaryContext';
import { DrawnBook } from './DrawnBook';
import { reducedMotion } from './motion';

const LEAVE_MS = 360;
/** Set on <html> while the book is open: the page behind it doesn't scroll. */
const LOCK_CLASS = 'book-open';

interface BookApi {
  /** Open the book; `from` gets focus back when it closes. */
  open: (from?: HTMLElement | null) => void;
}

// Outside the provider (e.g. a single page rendered in a test), opening falls back to the deep link.
const BookContext = createContext<BookApi>({
  open: () => {
    window.location.hash = BOOK_HREF;
  },
});

export const useBook = (): BookApi => useContext(BookContext);

/** `deepLink` is true while the route is "#/drawn"; `navigations` changes on every route change. */
export function BookModalProvider({ deepLink, navigations, children }: { deepLink: boolean; navigations: number; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const opener = useRef<HTMLElement | null>(null);
  const show = useCallback((from?: HTMLElement | null) => {
    const active = document.activeElement;
    opener.current = from ?? (active instanceof HTMLElement ? active : null);
    setOpen(true);
  }, []);

  // "#/drawn" (typed, bookmarked, or back/forward to it) opens the book over Home.
  useEffect(() => {
    if (deepLink) show(null);
  }, [deepLink, navigations, show]);

  // Any plain click on a link to "#/drawn" opens the book in place instead of navigating.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target instanceof Element ? e.target.closest('a') : null;
      if (!a || !isBookHref(a.getAttribute('href'))) return;
      e.preventDefault();
      show(a);
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [show]);

  const closed = useCallback(() => {
    setOpen(false);
    // Leave the deep link without a navigation, so the page behind stays as it is.
    if (window.location.hash === BOOK_HREF) window.history.replaceState(null, '', '#/');
    const el = opener.current;
    opener.current = null;
    if (el && el.isConnected) el.focus();
  }, []);

  const api = useMemo(() => ({ open: show }), [show]);
  return (
    <BookContext.Provider value={api}>
      {children}
      {open ? <BookDialog onClosed={closed} /> : null}
    </BookContext.Provider>
  );
}

function BookDialog({ onClosed }: { onClosed: () => void }) {
  const { site } = useApp();
  const ui = site.ui.book;
  const state = useStageContent(BOOK_SLUG);
  const ref = useRef<HTMLDialogElement>(null);
  const [leaving, setLeaving] = useState(false);
  const titleId = useId();
  const done = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const finish = useCallback(() => {
    if (done.current) return;
    done.current = true;
    if (ref.current?.open) ref.current.close();
    onClosed();
  }, [onClosed]);
  const close = useCallback(() => {
    if (done.current || timer.current !== undefined) return;
    if (reducedMotion()) return finish();
    setLeaving(true);
    timer.current = setTimeout(finish, LEAVE_MS);
  }, [finish]);

  // Open as a true modal, lock the page behind, and close on a click on the backdrop
  // (a press that starts and ends on the <dialog> itself, outside its content).
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (!d.open) {
      if (typeof d.showModal === 'function') d.showModal();
      else d.setAttribute('open', '');
    }
    const root = document.documentElement;
    root.classList.add(LOCK_CLASS);
    let downOnBackdrop = false;
    const onDown = (e: PointerEvent) => {
      downOnBackdrop = e.target === d;
    };
    const onClick = (e: MouseEvent) => {
      if (e.target === d && downOnBackdrop) close();
      downOnBackdrop = false;
    };
    d.addEventListener('pointerdown', onDown);
    d.addEventListener('click', onClick);
    return () => {
      root.classList.remove(LOCK_CLASS);
      d.removeEventListener('pointerdown', onDown);
      d.removeEventListener('click', onClick);
    };
  }, [close]);

  useEffect(() => () => clearTimeout(timer.current), []);

  if (!ui) return null;
  return (
    <dialog
      ref={ref}
      className={`book-modal${leaving ? ' is-leaving' : ''}`}
      aria-labelledby={titleId}
      onClose={finish}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
    >
      <div className="book-inner">
        <header className="book-head">
          <p className="book-kicker">{ui.kicker}</p>
          <h2 id={titleId}>{ui.title}</h2>
          <button type="button" className="book-x" aria-label={ui.close} onClick={close}>
            ×
          </button>
        </header>
        {state.status === 'ready' ? (
          <StageProvider stage={state.stage}>
            <GlossaryProvider>
              <BookBody />
            </GlossaryProvider>
          </StageProvider>
        ) : (
          <p className="loading" role="status">
            {state.status === 'error' ? site.ui.shell.error_body : site.ui.shell.loading}
          </p>
        )}
      </div>
    </dialog>
  );
}

/** The book's introduction (his line and the guide text from content/focus/drawn.json), then the pages. */
function BookBody() {
  const { site } = useApp();
  const stage = useStage();
  return (
    // No video opens by itself inside the book: an embed loading during the opening slide would stutter it.
    <FirstVideoContext.Provider value={null}>
      <div className="book-intro">
        <p className="book-name">{stage.name}</p>
        <QuoteBlock quote={stage.intro.his_words} size="sm" teacher={site.teacher} watch={false} />
        {stage.intro.guide.map((p) => (
          <p key={p} className="small">
            <RichText text={p} />
          </p>
        ))}
      </div>
      <DrawnBook />
    </FirstVideoContext.Provider>
  );
}
