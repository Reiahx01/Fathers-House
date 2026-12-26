/**
 * Tongues & interpretation: the members storybook in a native modal <dialog>, over whichever
 * members page you're on. Opened by the button at the top of the Tongues page, by the tile on the
 * members home (any link to "#/members/tongues/book") and by that link itself (a deep link: the
 * book opens over the Tongues page). Esc, the × button and a click on the backdrop close it; focus
 * goes back to what opened it; the page behind doesn't scroll while it's open.
 *
 * Open, close and page turns reuse the public book's CSS (book-modal, book-in / book-out): transform
 * and opacity only, so they run at the screen's refresh rate. Reduced motion: a fade.
 */

import { createContext, useCallback, useContext, useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { useStoredState } from '../../hooks/useStoredState';
import { parseVisited } from '../../features/drawn/drawnStore';
import { reducedMotion } from '../../features/drawn/motion';
import { useVault } from '../MembersContext';
import { Flags, Sources } from '../parts';
import { isTBookHref, TBOOK_HREF, TBOOK_VISITED_KEY } from '../tbookStore';
import { TBook } from './TBook';

const LEAVE_MS = 360;
/** Set on <html> while the book is open (the same class the public book uses): the page behind doesn't scroll. */
const LOCK_CLASS = 'book-open';

interface TBookApi {
  open: (from?: HTMLElement | null) => void;
}

const TBookContext = createContext<TBookApi>({
  open: () => {
    window.location.hash = TBOOK_HREF;
  },
});

export const useTBook = (): TBookApi => useContext(TBookContext);

/** `deepLink` is true while the members route is "tongues/book"; `path` changes on every members navigation. */
export function TBookProvider({ deepLink, path, children }: { deepLink: boolean; path: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const opener = useRef<HTMLElement | null>(null);
  const show = useCallback((from?: HTMLElement | null) => {
    const active = document.activeElement;
    opener.current = from ?? (active instanceof HTMLElement ? active : null);
    setOpen(true);
  }, []);

  useEffect(() => {
    if (deepLink) show(null);
  }, [deepLink, path, show]);

  // A plain click on any link to the book opens it in place instead of navigating.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target instanceof Element ? e.target.closest('a') : null;
      if (!a || !isTBookHref(a.getAttribute('href'))) return;
      e.preventDefault();
      show(a);
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [show]);

  const closed = useCallback(() => {
    setOpen(false);
    // Leave the deep link without a navigation, so the Tongues page behind stays as it is.
    if (window.location.hash === TBOOK_HREF) window.history.replaceState(null, '', '#/members/tongues');
    const el = opener.current;
    opener.current = null;
    if (el && el.isConnected) el.focus();
  }, []);

  const api = useMemo(() => ({ open: show }), [show]);
  return (
    <TBookContext.Provider value={api}>
      {children}
      {open ? <TBookDialog onClosed={closed} /> : null}
    </TBookContext.Provider>
  );
}

/** The dialog itself (exported for tests; open it through TBookProvider). */
export function TBookDialog({ onClosed }: { onClosed: () => void }) {
  const data = useVault().tonguesBook;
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

  if (!data) return null;
  return (
    <dialog
      ref={ref}
      className={`book-modal tb-modal${leaving ? ' is-leaving' : ''}`}
      aria-labelledby={titleId}
      onClose={finish}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
    >
      <div className="book-inner">
        <div className="book-head">
          <p className="book-kicker">{data.kicker}</p>
          <p className="book-title" id={titleId}>
            {data.title}
          </p>
          <button type="button" className="book-x" aria-label={data.labels.close ?? ''} onClick={close}>
            ×
          </button>
        </div>
        <div className="book-intro">
          <p className="small">{data.lead}</p>
          <div className="card hv-care fl-care" role="note">
            <p>
              <b>🩺 {data.care.title}</b> {data.care.text}
            </p>
          </div>
        </div>
        <TBook data={data} />
        <div className="tb-after">
          <Flags flags={data.flags.map((f) => [f])} />
          <Sources src={data.src} />
        </div>
      </div>
    </dialog>
  );
}

/** The emphasized button at the top of the members Tongues page that opens the storybook. */
export function TBookButton() {
  const data = useVault().tonguesBook;
  const book = useTBook();
  const [visited] = useStoredState(TBOOK_VISITED_KEY, parseVisited);
  if (!data) return null;
  const L = data.labels;
  return (
    <button type="button" className="book-btn tb-btn" aria-haspopup="dialog" onClick={(e) => book.open(e.currentTarget)}>
      <span className="book-btn-art" aria-hidden="true">
        <svg viewBox="0 0 140 64" width="140" height="64" focusable="false">
          <path d="M14 40 q0 -22 30 -22 q30 0 30 22 q0 20 -30 20 l-12 10 l2 -12 q-20 -4 -20 -18z" fill="#e07a5f" />
          <path d="M66 30 q0 -18 26 -18 q26 0 26 18 q0 16 -26 16 l-10 8 l2 -10 q-18 -3 -18 -14z" fill="#9b5bd1" />
          <path d="M30 40 q6 -8 10 0 t10 0 t10 0 M80 30 q6 -8 10 0 t10 0" stroke="#fbf6ec" strokeWidth="3" fill="none" strokeLinecap="round" />
        </svg>
      </span>
      <span className="book-btn-body">
        <span className="book-btn-kicker">{L.open_kicker}</span>
        <span className="book-btn-title">{L.open_title}</span>
        <span className="book-btn-text">{L.open_text}</span>
      </span>
      <span className="book-btn-cta">{visited ? L.open_resume : L.open_cta} →</span>
    </button>
  );
}
