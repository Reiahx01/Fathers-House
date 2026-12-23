/**
 * A password sign-in, checked by trying to unlock encrypted content in the browser.
 * Used by the members area (default) and the healing area (its own texts and password).
 * Below the form, an optional note says who the area is for and where the password is given.
 */

import { useId, useState, type FormEvent } from 'react';
import { useApp } from '../app/AppContext';
import { useMembers, type UnlockResult } from './MembersContext';
import type { MembersGateUi } from '../content/types';

export function Gate({ texts, unlock: unlockOther }: { texts?: MembersGateUi; unlock?: (password: string) => Promise<UnlockResult> } = {}) {
  const { site } = useApp();
  const ui = texts ?? site.ui.members;
  const members = useMembers();
  const unlock = unlockOther ?? members.unlock;
  const [pw, setPw] = useState('');
  const [state, setState] = useState<'idle' | 'busy' | 'wrong' | 'error'>('idle');
  const id = useId();

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!pw.trim() || state === 'busy') return;
    setState('busy');
    const r = await unlock(pw);
    if (r !== 'ok') setState(r);
  };

  return (
    <section className="gate" aria-labelledby={`${id}-h`}>
      <div className="orb gate-orb" aria-hidden="true" />
      <p className="kicker">{ui.kicker}</p>
      <h1 id={`${id}-h`} tabIndex={-1}>
        {ui.title}
      </h1>
      <p className="lead">{ui.lead}</p>
      <form className="card gate-form" onSubmit={(e) => void submit(e)}>
        <label htmlFor={`${id}-pw`}>{ui.password_label}</label>
        <input
          id={`${id}-pw`}
          type="password"
          autoComplete="current-password"
          value={pw}
          onChange={(e) => {
            setPw(e.target.value);
            if (state === 'wrong' || state === 'error') setState('idle');
          }}
          aria-invalid={state === 'wrong'}
          aria-describedby={`${id}-msg`}
        />
        <div className="row">
          <button className="primary" type="submit" disabled={state === 'busy' || !pw.trim()}>
            {state === 'busy' ? ui.unlocking : ui.unlock}
          </button>
        </div>
        <p id={`${id}-msg`} className="gate-msg" role="status">
          {state === 'wrong' ? ui.wrong : state === 'error' ? ui.error : ''}
        </p>
        <p className="small">{ui.note}</p>
      </form>
      {ui.how ? (
        <div className="card gate-how">
          <h2 id={`${id}-how`}>{ui.how.heading}</h2>
          <p>{ui.how.text}</p>
          <p>
            <a href={ui.how.url} target="_blank" rel="noopener noreferrer">
              {ui.how.link_label}
            </a>
          </p>
        </div>
      ) : null}
    </section>
  );
}
