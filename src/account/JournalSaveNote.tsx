/** The line beside a journal box: saved on this device only (with a sign-in link), or saved to the account. */

import { useApp } from '../app/AppContext';
import { useAccount } from './AccountContext';

export function JournalSaveNote() {
  const { site } = useApp();
  const ui = site.ui.account;
  const account = useAccount();
  if (!ui || !account.visible) return null;
  if (account.userId) return <p className="journal-save-note small">{ui.journal_account}</p>;
  return (
    <p className="journal-save-note small">
      {ui.journal_device}{' '}
      <button className="link-btn" type="button" onClick={account.openSignIn}>
        {ui.journal_sign_in}
      </button>{' '}
      {ui.journal_sign_in_rest}
    </p>
  );
}
