/**
 * "Go further" cards under a stage introduction: links to the pages beside the path and to
 * members sections. Plain text only (no glossary buttons), so nothing interactive sits inside a link.
 */

import type { GoLink } from '../../content/types';

export function GoLinks({ label, links, membersTag }: { label: string; links: readonly GoLink[]; membersTag: string }) {
  return (
    <nav className="go-links" aria-label={label}>
      <p className="go-label">{label}</p>
      <ul className="go-grid">
        {links.map((l) => (
          <li key={l.to}>
            <a className={l.members ? 'go-card is-members' : 'go-card'} href={`#/${l.to}`}>
              <span className="go-head">
                <span className="go-icon" aria-hidden="true">
                  {l.icon}
                </span>
                <span className="go-title">{l.title}</span>
                {l.members ? <span className="go-tag">🔒 {membersTag}</span> : null}
              </span>
              <span className="go-text">{l.text}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
