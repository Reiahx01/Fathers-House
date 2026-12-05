/** A full note, one section per page (pages are in the URL: #/members/notes/<id>/<n>). */

import { useEffect, useMemo } from 'react';
import { useLabel, useVault } from '../MembersContext';
import { MemberNav } from '../parts';
import { PagedContent } from '../PagedContent';
import { splitPages } from '../paging';
import { membersHref } from '../route';

export function NotePage({ id, page = 1 }: { id: string; page?: number }) {
  const v = useVault();
  const t = useLabel();
  const n = v.notes[id];
  const pages = useMemo(() => (n ? splitPages(n.body, t('pg_overview')) : []), [n, t]);
  const cur = Math.min(Math.max(1, page), Math.max(1, pages.length));
  useEffect(() => {
    if (n) document.title = `${n.title} · Father's House Members`;
  }, [n]);
  if (!n) return null;
  const hrefFor = (k: number) => membersHref(k > 1 ? `notes/${id}/${k}` : `notes/${id}`);
  return (
    <article className="m-page m-note">
      <MemberNav trail={[{ label: n.title }]} />
      <h1 tabIndex={-1}>{n.title}</h1>
      {cur > 1 ? <h2 className="m-note-sec">{pages[cur - 1]?.title}</h2> : null}
      <PagedContent pages={pages} page={cur} hrefFor={hrefFor} label={t('pg_sections', { x: n.title })} />
    </article>
  );
}
