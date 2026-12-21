/**
 * "Let your mind wonder": on a visitor's first load a modal slides up over the page (a native <dialog>,
 * so focus and Escape behave). Closing it sends it down into a bar fixed at the bottom of the screen,
 * which stays on every page and reopens the modal when tapped. Seen state is kept on this device only.
 *
 * The slide is a CSS transform/opacity animation, which the browser runs on the compositor, so it moves
 * at the screen's full refresh rate (120 frames a second on a 120 Hz display).
 */

import { useEffect, useId, useRef, useState } from 'react';
import { useApp } from '../../app/AppContext';
import { useStoredState } from '../../hooks/useStoredState';
import { QuoteBlock } from '../../components/QuoteBlock';
import { WonderSky } from './WonderSky';
import { nextQuote, parseSeen, WONDER_KEY } from './wonderStore';

const LEAVE_MS = 420;
const BAR_CLASS = 'has-wonder-bar';

const reducedMotion = () => typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function WonderInvite() {
  const { site } = useApp();
  const teacher = site.teacher;
  const cfg = site.ui.wonder;
  const [seen, setSeen] = useStoredState(WONDER_KEY, parseSeen);
  const [open, setOpen] = useState(!seen);
  const [leaving, setLeaving] = useState(false);
  const [qi, setQi] = useState(0);
  const titleId = useId();
  const ref = useRef<HTMLDialogElement>(null);
  const timer = useRef<number | undefined>(undefined);

  // Open as a modal when it mounts open.
  useEffect(() => {
    const d = ref.current;
    if (!open || !d || d.open) return;
    if (typeof d.showModal === 'function') d.showModal();
    else d.setAttribute('open', '');
  }, [open]);

  // Make room for the bar at the bottom of the page while it shows.
  const bar = Boolean(cfg) && !open;
  useEffect(() => {
    if (!bar) return;
    document.body.classList.add(BAR_CLASS);
    return () => document.body.classList.remove(BAR_CLASS);
  }, [bar]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  if (!cfg) return null;

  // Settle into the bar. Also runs if the browser closes the dialog itself (a repeated Escape).
  const settle = () => {
    setLeaving(false);
    setOpen(false);
    if (!seen) setSeen(true);
  };
  const finish = () => {
    if (ref.current?.open) ref.current.close();
    settle();
  };
  const close = () => {
    if (leaving) return;
    if (reducedMotion()) return finish();
    setLeaving(true);
    timer.current = window.setTimeout(finish, LEAVE_MS);
  };
  const reopen = () => {
    setQi(nextQuote(qi, cfg.quotes.length));
    setOpen(true);
  };
  const q = cfg.quotes[qi];

  return (
    <aside className="wonder" aria-label={cfg.label}>
      {open ? (
        <dialog
          ref={ref}
          className={`wonder-modal${leaving ? ' is-leaving' : ''}`}
          aria-labelledby={titleId}
          onClose={settle}
          onCancel={(e) => {
            e.preventDefault();
            close();
          }}
        >
          <div className="wonder-art">
            <WonderSky />
          </div>
          <div className="wonder-body">
            <button type="button" className="wonder-x" aria-label={cfg.close} onClick={close}>
              ×
            </button>
            <p className="wonder-kicker">{cfg.kicker}</p>
            <h2 id={titleId}>{cfg.title}</h2>
            {cfg.text.map((p) => (
              <p key={p}>{p}</p>
            ))}
            {q ? (
              <figure className="wonder-quote" aria-live="polite">
                <QuoteBlock quote={q.quote} size="sm" teacher={teacher} watch={false} />
                {q.note ? <figcaption className="small muted">{q.note}</figcaption> : null}
              </figure>
            ) : null}
            <div className="row wonder-actions">
              {cfg.quotes.length > 1 ? (
                <button type="button" className="ghost" onClick={() => setQi(nextQuote(qi, cfg.quotes.length))}>
                  {cfg.another} ✨
                </button>
              ) : null}
              <button type="button" className="primary" onClick={close}>
                {cfg.go}
              </button>
            </div>
            <p className="small muted wonder-keep">{cfg.keep}</p>
          </div>
        </dialog>
      ) : (
        <button type="button" className="wonder-bar" onClick={reopen}>
          <WonderSky variant="strip" />
          <span className="wonder-bar-text">
            <span aria-hidden="true">✨ </span>
            {cfg.bar_text}
          </span>
          <span className="wonder-bar-open">{cfg.bar_open}</span>
        </button>
      )}
    </aside>
  );
}
