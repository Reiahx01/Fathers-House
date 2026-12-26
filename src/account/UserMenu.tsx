/**
 * The account control for the header, on every page. Signed out: a "Sign in" button.
 * Signed in: the profile picture, which opens a small menu. Hidden while accounts are off.
 */

import { useEffect, useRef, useState } from 'react';
import { useApp } from '../app/AppContext';
import { ACCOUNT_HREF } from '../app/router';
import { downloadText } from '../features/journal/download';
import { useAccount } from './AccountContext';
import { Avatar } from './Avatar';
import { exportAccount } from './profile';

export function UserMenu() {
  const { site } = useApp();
  const ui = site.ui.account;
  const account = useAccount();
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState('');
  const wrap = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLUListElement>(null);

  useEffect(() => {
    if (!open) return;
    const items = () => [...(menu.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [])];
    items()[0]?.focus();
    const onKey = (e: KeyboardEvent) => {
      const list = items();
      const i = list.indexOf(document.activeElement as HTMLElement);
      if (e.key === 'Escape') {
        setOpen(false);
        button.current?.focus();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        list[(i + 1) % list.length]?.focus();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        list[(i - 1 + list.length) % list.length]?.focus();
      }
    };
    const onPointer = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointer);
    };
  }, [open]);

  if (!ui || !account.visible) return null;

  if (!account.userId) {
    return (
      <button className="members-btn account-btn" type="button" onClick={account.openSignIn}>
        {ui.sign_in}
      </button>
    );
  }

  const name = account.profile.display_name ?? account.email ?? '';
  const exportData = async () => {
    setOpen(false);
    try {
      downloadText(ui.export_filename, await exportAccount(account.email));
      setNote(ui.downloaded);
    } catch {
      setNote(ui.error);
    }
  };

  return (
    <div className="account-menu" ref={wrap}>
      <button
        ref={button}
        className="account-menu-button"
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={ui.menu_label}
        onClick={() => setOpen((o) => !o)}
      >
        <Avatar profile={account.profile} label={ui.picture_label} size="sm" />
      </button>
      {open ? (
        <ul ref={menu} className="account-menu-list" role="menu" aria-label={ui.menu_label}>
          <li role="none" className="account-menu-who">
            {name}
          </li>
          <li role="none">
            <a role="menuitem" href={ACCOUNT_HREF} onClick={() => setOpen(false)}>
              {ui.profile}
            </a>
          </li>
          <li role="none">
            <button role="menuitem" type="button" onClick={() => void exportData()}>
              {ui.export}
            </button>
          </li>
          <li role="none">
            <button
              role="menuitem"
              type="button"
              onClick={() => {
                setOpen(false);
                void account.signOut(false);
              }}
            >
              {ui.sign_out}
            </button>
          </li>
          <li role="none">
            <button
              role="menuitem"
              type="button"
              onClick={() => {
                setOpen(false);
                void account.signOut(true);
              }}
            >
              {ui.sign_out_clear}
            </button>
          </li>
        </ul>
      ) : null}
      <span className="sr-only" role="status">
        {note}
      </span>
    </div>
  );
}
