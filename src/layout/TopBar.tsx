import { useApp } from '../app/AppContext';

export function TopBar() {
  const { site } = useApp();
  return (
    <header className="topbar">
      <span className="brand">{site.site_name}</span>
      <span className="badge">{site.ui.shell.preview_badge}</span>
    </header>
  );
}
