/**
 * The sign-in dialog (Google, or an emailed link; no passwords) and the "bring your entries in?"
 * question shown once after the first sign-in on a device that already has journal entries.
 * Both are native modal <dialog>s: focus stays inside, Escape closes, focus returns afterwards.
 */

import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { useApp } from '../app/AppContext';
import { PRIVACY_HREF } from '../app/router';
import { template } from '../core/format';
import { useJournal } from '../features/journal/JournalContext';
import { useAccount } from './AccountContext';
import { getAuth } from './client';
import { config } from './config';

/** Opens/closes a native modal dialog to match `open`, and reports Escape / close. */
function useModal(open: boolean, onClose: () => void) {
  const ref = useRef<HTMLDialogElement>(null);
  const returnTo = useRef<Element | null>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      returnTo.current = document.activeElement;
      d.showModal();
    } else if (!open && d.open) {
      d.close();
    }
  }, [open]);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    const closed = () => {
      onClose();
      if (returnTo.current instanceof HTMLElement) returnTo.current.focus();
    };
    d.addEventListener('close', closed);
    return () => d.removeEventListener('close', closed);
  }, [onClose]);
  return ref;
}

type Stage = 'form' | 'sending' | 'sent' | 'limited' | 'failed';

function redirectUrl(): string {
  return window.location.origin + window.location.pathname; // https://reiahx01.github.io/Fathers-House/
}

export function SignInDialog() {
  const { site } = useApp();
  const ui = site.ui.account;
  const account = useAccount();
  const ref = useModal(account.signInOpen, account.closeSignIn);
  const [email, setEmail] = useState('');
  const [stage, setStage] = useState<Stage>('form');
  const fieldId = useId();
  const titleId = useId();

  useEffect(() => {
    if (!account.signInOpen) setStage('form');
  }, [account.signInOpen]);

  if (!ui || config.mode === 'off') return null;

  const sendLink = async (e: FormEvent) => {
    e.preventDefault();
    setStage('sending');
    try {
      account.rememberReturn();
      const auth = await getAuth();
      const { error } = await auth.signInWithOtp({
        email: email.trim().toLowerCase(),
        options: { emailRedirectTo: redirectUrl(), shouldCreateUser: true },
      });
      // Same message whether or not the address has an account, so nobody can test addresses.
      setStage(error?.status === 429 ? 'limited' : 'sent');
    } catch {
      setStage('failed');
    }
  };

  const google = async () => {
    try {
      account.rememberReturn();
      const auth = await getAuth();
      await auth.signInWithOAuth({ provider: 'google', options: { redirectTo: redirectUrl() } });
    } catch {
      setStage('failed');
    }
  };

  return (
    <dialog ref={ref} className="account-dialog card" aria-labelledby={titleId}>
      <h2 id={titleId}>{ui.dialog_title}</h2>
      {stage === 'sent' ? (
        <>
          <p role="status">{ui.check_email}</p>
          <p className="small">{ui.check_spam}</p>
          <div className="row">
            <button className="ghost" type="button" onClick={() => setStage('form')}>
              {ui.different_email}
            </button>
            <button className="primary" type="button" onClick={account.closeSignIn}>
              {ui.close}
            </button>
          </div>
        </>
      ) : (
        <>
          <p>{ui.dialog_lead}</p>
          <button className="primary account-google" type="button" onClick={() => void google()}>
            {ui.google}
          </button>
          <p className="account-or" aria-hidden="true">
            {ui.or}
          </p>
          <form onSubmit={(e) => void sendLink(e)}>
            <label htmlFor={fieldId}>{ui.email_label}</label>
            <input
              id={fieldId}
              type="email"
              required
              autoComplete="email"
              inputMode="email"
              maxLength={254}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            {stage === 'limited' ? <p role="alert">{ui.rate_limited}</p> : null}
            {stage === 'failed' ? <p role="alert">{ui.error}</p> : null}
            <div className="row">
              <button className="primary" type="submit" disabled={stage === 'sending'}>
                {stage === 'sending' ? ui.sending : ui.email_send}
              </button>
              <button className="ghost" type="button" onClick={account.closeSignIn}>
                {ui.not_now}
              </button>
            </div>
          </form>
          <p className="small">
            {ui.no_password}{' '}
            <a href={PRIVACY_HREF} onClick={account.closeSignIn}>
              {ui.privacy_link}
            </a>
          </p>
        </>
      )}
    </dialog>
  );
}

export function ImportOfferDialog() {
  const { site } = useApp();
  const ui = site.ui.account;
  const { importOffer } = useJournal();
  const [busy, setBusy] = useState(false);
  const decline = importOffer?.decline;
  const ref = useModal(Boolean(importOffer), () => decline?.());
  const titleId = useId();

  if (!ui || config.mode === 'off') return null;

  return (
    <dialog ref={ref} className="account-dialog card" aria-labelledby={titleId}>
      <h2 id={titleId}>{ui.import_title}</h2>
      <p>{template(ui.import_text, { n: importOffer?.count ?? 0 })}</p>
      <p className="small">{ui.import_note}</p>
      <div className="row">
        <button
          className="primary"
          type="button"
          disabled={busy}
          onClick={() => {
            setBusy(true);
            void importOffer?.accept().finally(() => setBusy(false));
          }}
        >
          {busy ? ui.import_adding : ui.import_yes}
        </button>
        <button className="ghost" type="button" disabled={busy} onClick={() => decline?.()}>
          {ui.import_no}
        </button>
      </div>
    </dialog>
  );
}
