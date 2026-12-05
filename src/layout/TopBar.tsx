import { useApp } from '../app/AppContext';
import { MEMBERS_HREF } from '../app/router';

export function TopBar() {
  const { site } = useApp();
  return (
    <header className="topbar">
      <a className="brand" href="#/">
        {site.site_name}
      </a>
      <span className="topbar-end">
        <span className="badge">{site.ui.shell.preview_badge}</span>
        <a className="members-btn" href={MEMBERS_HREF}>
          <span aria-hidden="true">🔒 </span>
          {site.ui.shell.members_link}
        </a>
      </span>
    </header>
  );
}
