import { useApp } from '../app/AppContext';
import { HEALING_HREF, MEMBERS_HREF } from '../app/router';
import { UserMenu } from '../account/UserMenu';

export function TopBar() {
  const { site } = useApp();
  return (
    <header className="topbar">
      <a className="brand" href="#/">
        {site.site_name}
      </a>
      <span className="topbar-end">
        <a className="members-btn" href={HEALING_HREF}>
          <span aria-hidden="true">🔒 </span>
          {site.ui.shell.healing_link}
        </a>
        <a className="members-btn" href={MEMBERS_HREF}>
          <span aria-hidden="true">🔒 </span>
          {site.ui.shell.members_link}
        </a>
        <UserMenu />
      </span>
    </header>
  );
}
