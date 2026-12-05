/** A full master note, rendered from its safe tree form, with a table of contents. */

import { useEffect } from 'react';
import { Rich } from '../Rich';
import { useLabel, useVault } from '../MembersContext';
import { MemberNav } from '../parts';

export function NotePage({ id }: { id: string }) {
  const v = useVault();
  const t = useLabel();
  const n = v.notes[id];
  useEffect(() => {
    if (n) document.title = `${n.title} · Father's House Members`;
  }, [n]);
  if (!n) return null;
  return (
    <article className="m-page m-note">
      <MemberNav trail={[{ label: n.title }]} />
      <h1 tabIndex={-1}>{n.title}</h1>
      {n.toc.length ? (
        <nav className="card m-toc" aria-label={t('contents')}>
          <h2 className="m-toc-h">{t('contents')}</h2>
          <ol>
            {n.toc.map(([lvl, hid, text]) => (
              <li key={hid} className={lvl === 3 ? 'm-toc-sub' : undefined}>
                <button type="button" className="linkish" onClick={() => document.getElementById(`n-${hid}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>
                  {text}
                </button>
              </li>
            ))}
          </ol>
        </nav>
      ) : null}
      <div className="m-body">
        <Rich nodes={n.body} />
      </div>
    </article>
  );
}
