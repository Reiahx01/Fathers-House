/**
 * #/account: profile picture (emoji, GIF or photo), display name, export, sign out, delete.
 * Opening this page also turns sign-in on for this device while accounts are in preview.
 */

import { useEffect, useId, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { useApp } from '../app/AppContext';
import { PRIVACY_HREF } from '../app/router';
import { template } from '../core/format';
import { downloadText } from '../features/journal/download';
import { ToggleButton } from '../components/ToggleButton';
import { useAccount } from './AccountContext';
import { Avatar } from './Avatar';
import { AvatarError, gifToDataUrl, photoToDataUrl } from './avatarFiles';
import { deleteAccount, exportAccount, saveProfile } from './profile';
import { cleanDisplayName, isSingleEmoji, type Profile } from './rules';

const EMOJI = ['🕊️', '🔥', '🌅', '✨', '🌿', '💧', '🦁', '🦅', '🌙', '☀️', '🌸', '🪔', '🫒', '👑', '🙏', '💛'];

export default function AccountPage() {
  const { site } = useApp();
  const ui = site.ui.account;
  const account = useAccount();
  const { optIn, userId, profile } = account;
  const [name, setName] = useState(profile.display_name ?? '');
  const [custom, setCustom] = useState('');
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirmText, setConfirmText] = useState('');
  const gifInput = useRef<HTMLInputElement>(null);
  const photoInput = useRef<HTMLInputElement>(null);
  const confirm = useRef<HTMLDialogElement>(null);
  const ids = { custom: useId(), name: useId(), confirm: useId(), confirmTitle: useId() };

  useEffect(() => optIn(), [optIn]);
  useEffect(() => setName(profile.display_name ?? ''), [profile.display_name]);

  if (!ui || account.mode === 'off') return null;

  if (!userId) {
    return (
      <div className="card account-page">
        <h1>{ui.page_title}</h1>
        <p>{ui.signed_out_text}</p>
        <button className="primary" type="button" onClick={account.openSignIn}>
          {ui.sign_in}
        </button>
      </div>
    );
  }

  const run = async (work: () => Promise<unknown>, done: string) => {
    setBusy(true);
    setError('');
    setStatus('');
    try {
      await work();
      await account.refreshProfile();
      setStatus(done);
    } catch (e) {
      setError(e instanceof AvatarError ? ui[e.problem] : ui.error);
    } finally {
      setBusy(false);
    }
  };
  const savePicture = (patch: Pick<Profile, 'avatar_kind' | 'avatar_value'>) => run(() => saveProfile(userId, patch), ui.picture_saved);
  const onFile = (kind: 'gif' | 'photo') => (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    void run(async () => {
      const url = kind === 'gif' ? await gifToDataUrl(file) : await photoToDataUrl(file);
      await saveProfile(userId, { avatar_kind: kind, avatar_value: url });
    }, ui.picture_saved);
  };
  const pickCustom = (e: FormEvent) => {
    e.preventDefault();
    if (isSingleEmoji(custom)) void savePicture({ avatar_kind: 'emoji', avatar_value: custom.trim() });
    else setError(ui.emoji_invalid);
  };
  const saveName = (e: FormEvent) => {
    e.preventDefault();
    const clean = cleanDisplayName(name);
    if (clean === undefined) setError(ui.name_too_long);
    else void run(() => saveProfile(userId, { display_name: clean }), ui.name_saved);
  };
  const doDelete = async () => {
    setBusy(true);
    try {
      await deleteAccount();
      confirm.current?.close();
      await account.signOut(true);
      window.location.hash = '#/';
    } catch {
      confirm.current?.close();
      setError(ui.error);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="card account-page">
      <h1>{ui.page_title}</h1>
      <p className="small">{template(ui.signed_in_as, { email: account.email ?? '' })}</p>

      <section aria-labelledby={`${ids.name}-pic`}>
        <h2 id={`${ids.name}-pic`}>{ui.picture_heading}</h2>
        <Avatar profile={profile} label={ui.picture_label} size="lg" />

        <h3>{ui.emoji_heading}</h3>
        <div className="chips account-emoji" role="group" aria-label={ui.emoji_group}>
          {EMOJI.map((em) => (
            <ToggleButton
              key={em}
              className="chip"
              pressed={profile.avatar_kind === 'emoji' && profile.avatar_value === em}
              onClick={() => void savePicture({ avatar_kind: 'emoji', avatar_value: em })}
            >
              {em}
            </ToggleButton>
          ))}
        </div>
        <form className="row" onSubmit={pickCustom}>
          <label htmlFor={ids.custom}>{ui.emoji_custom}</label>
          <input id={ids.custom} className="account-emoji-input" value={custom} maxLength={16} onChange={(e) => setCustom(e.target.value)} />
          <button className="ghost" type="submit" disabled={busy}>
            {ui.emoji_use}
          </button>
        </form>

        <h3>{ui.gif_heading}</h3>
        <button className="ghost" type="button" disabled={busy} onClick={() => gifInput.current?.click()}>
          {ui.gif_upload}
        </button>
        <input ref={gifInput} type="file" accept="image/gif" hidden onChange={onFile('gif')} />

        <h3>{ui.photo_heading}</h3>
        <p className="small">{ui.photo_note}</p>
        <button className="ghost" type="button" disabled={busy} onClick={() => photoInput.current?.click()}>
          {ui.photo_upload}
        </button>
        <input ref={photoInput} type="file" accept="image/*" hidden onChange={onFile('photo')} />
      </section>

      <section aria-labelledby={`${ids.name}-h`}>
        <h2 id={`${ids.name}-h`}>{ui.name_heading}</h2>
        <form onSubmit={saveName}>
          <label htmlFor={ids.name}>{ui.name_label}</label>
          <input id={ids.name} value={name} maxLength={40} autoComplete="nickname" onChange={(e) => setName(e.target.value)} />
          <button className="primary" type="submit" disabled={busy}>
            {ui.name_save}
          </button>
        </form>
      </section>

      <p className="saved" role="status">
        {status}
      </p>
      {error ? <p role="alert">{error}</p> : null}

      <section aria-labelledby={`${ids.name}-data`}>
        <h2 id={`${ids.name}-data`}>{ui.data_heading}</h2>
        <p>{ui.data_text}</p>
        <div className="row">
          <button
            className="ghost"
            type="button"
            disabled={busy}
            onClick={() => void run(async () => downloadText(ui.export_filename, await exportAccount(account.email)), ui.downloaded)}
          >
            {ui.export}
          </button>
          <button className="ghost" type="button" onClick={() => void account.signOut(true)}>
            {ui.sign_out_clear}
          </button>
        </div>
        <p>
          <a href={PRIVACY_HREF}>{ui.privacy_link}</a>
        </p>
      </section>

      <section aria-labelledby={`${ids.name}-del`} className="account-danger">
        <h2 id={`${ids.name}-del`}>{ui.delete_heading}</h2>
        <p>{ui.delete_text}</p>
        <button
          className="ghost"
          type="button"
          disabled={busy}
          onClick={() => {
            setConfirmText('');
            confirm.current?.showModal();
          }}
        >
          {ui.delete_open}
        </button>
      </section>

      <dialog ref={confirm} className="account-dialog card" aria-labelledby={ids.confirmTitle}>
        <h2 id={ids.confirmTitle}>{ui.delete_confirm_title}</h2>
        <label htmlFor={ids.confirm}>{ui.delete_confirm_label}</label>
        <input id={ids.confirm} value={confirmText} autoComplete="off" onChange={(e) => setConfirmText(e.target.value)} />
        <div className="row">
          <button className="primary" type="button" disabled={busy || confirmText.trim().toLowerCase() !== ui.delete_word} onClick={() => void doDelete()}>
            {ui.delete_yes}
          </button>
          <button className="ghost" type="button" onClick={() => confirm.current?.close()}>
            {ui.cancel}
          </button>
        </div>
      </dialog>
    </div>
  );
}
