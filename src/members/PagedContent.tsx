/** A long note shown one section per page, with the section list as a pager (URL-based, so Back works). */

import { useCallback, useEffect, useMemo } from 'react';
import { AnchorContext, setPendingAnchor, takePendingAnchor } from './AnchorContext';
import { useLabel } from './MembersContext';
import { Pager } from './Pager';
import { WingBody } from './WingBody';
import { clampPage, type ContentPage } from './paging';

export function PagedContent({ pages, page, hrefFor, label }: { pages: ContentPage[]; page: number; hrefFor: (n: number) => string; label: string }) {
  const t = useLabel();
  const cur = clampPage(page, pages.length);
  const p = pages[cur - 1];
  const titles = useMemo(() => pages.map((x) => x.title), [pages]);

  const go = useCallback(
    (id: string) => {
      const idx = pages.findIndex((x) => x.ids.includes(id));
      if (idx < 0 || idx === cur - 1) {
        if (idx === cur - 1 && pages[idx]?.ids[0] === id) {
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return;
        }
        document.getElementById(`n-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
      setPendingAnchor(id);
      window.location.hash = hrefFor(idx + 1).slice(1);
    },
    [pages, cur, hrefFor],
  );

  useEffect(() => {
    const id = takePendingAnchor();
    if (!id) return;
    const timer = window.setTimeout(() => document.getElementById(`n-${id}`)?.scrollIntoView({ block: 'start' }), 60);
    return () => window.clearTimeout(timer);
  }, [cur]);

  return (
    <AnchorContext.Provider value={go}>
      <Pager page={cur} count={pages.length} titles={titles} hrefFor={hrefFor} label={label} />
      {p ? <WingBody nodes={p.body} /> : null}
      <Pager page={cur} count={pages.length} titles={titles} hrefFor={hrefFor} label={`${label} (${t('pg_bottom')})`} />
    </AnchorContext.Provider>
  );
}
