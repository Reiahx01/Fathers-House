/**
 * Renders one page of members content, keeping long things tidy:
 * - a section with many sub-headings becomes a searchable directory, a few entries per page;
 * - a long table gets a search box and pages of rows;
 * - a long list is shown a page at a time.
 */

import { useId, useState } from 'react';
import { Rich } from './Rich';
import { Pager } from './Pager';
import { useLabel } from './MembersContext';
import { groupByH3, pageCount, pageOf, plainOf } from './paging';
import type { Rich as RichT, RichNode } from './types';
import { SpeakButton, useSayFor } from './SpeakButton';

export const DIRECTORY_MIN = 8;
const DIR_SIZE = 6;
const TABLE_MIN = 12;
const TABLE_SIZE = 10;
const LIST_MIN = 14;
const LIST_SIZE = 10;

type El = Exclude<RichNode, string>;
const isEl = (n: RichNode): n is El => typeof n !== 'string';

function Search({ value, onChange, label }: { value: string; onChange: (v: string) => void; label: string }) {
  const id = useId();
  return (
    <>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <input id={id} type="search" className="m-search" placeholder={label} value={value} onChange={(e) => onChange(e.target.value)} />
    </>
  );
}

const matches = (q: string, text: string) => q.toLowerCase().split(/\s+/).filter(Boolean).every((w) => text.toLowerCase().includes(w));

function PagedTable({ table }: { table: El }) {
  const t = useLabel();
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const head = table.c?.find((x): x is El => isEl(x) && x.t === 'thead');
  const body = table.c?.find((x): x is El => isEl(x) && x.t === 'tbody');
  const rows = (body?.c ?? []).filter(isEl);
  const shown = q ? rows.filter((r) => matches(q, plainOf([r]))) : rows;
  const count = pageCount(shown.length, TABLE_SIZE);
  const cur = Math.min(page, count);
  return (
    <div className="m-paged">
      <Search value={q} onChange={(v) => { setQ(v); setPage(1); }} label={t('pg_search_rows', { n: rows.length })} />
      <div className="tw">
        <table className="m-table">
          {head ? <Rich nodes={[head]} /> : null}
          <tbody>
            <Rich nodes={pageOf(shown, cur, TABLE_SIZE)} />
          </tbody>
        </table>
      </div>
      {shown.length ? null : <p className="muted">{t('finder_none')}</p>}
      <Pager page={cur} count={count} onChange={setPage} label={t('pg_rows')} compact />
    </div>
  );
}

function PagedList({ list }: { list: El }) {
  const t = useLabel();
  const [page, setPage] = useState(1);
  const items = (list.c ?? []).filter(isEl);
  const count = pageCount(items.length, LIST_SIZE);
  const Tag = list.t === 'ol' ? 'ol' : 'ul';
  return (
    <div className="m-paged">
      <Tag start={Tag === 'ol' ? (page - 1) * LIST_SIZE + 1 : undefined}>
        <Rich nodes={pageOf(items, page, LIST_SIZE)} />
      </Tag>
      <Pager page={page} count={count} onChange={setPage} label={t('pg_items')} compact />
    </div>
  );
}

function Directory({ groups }: { groups: { title: string; id?: string; nodes: RichT }[] }) {
  const t = useLabel();
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const shown = q ? groups.filter((g) => matches(q, `${g.title} ${plainOf(g.nodes)}`)) : groups;
  const count = pageCount(shown.length, DIR_SIZE);
  const cur = Math.min(page, count);
  return (
    <div className="m-dir">
      <Search value={q} onChange={(v) => { setQ(v); setPage(1); }} label={t('pg_search_entries', { n: groups.length })} />
      <p className="sr-only" aria-live="polite">
        {shown.length}
      </p>
      <div className="m-dir-list">
        {pageOf(shown, cur, DIR_SIZE).map((g, i) => (
          <DirEntry key={`${g.title}-${i}`} g={g} open={shown.length <= 2} />
        ))}
      </div>
      {shown.length ? null : <p className="muted">{t('finder_none')}</p>}
      <Pager page={cur} count={count} onChange={setPage} label={t('pg_entries')} compact />
    </div>
  );
}

function DirEntry({ g, open }: { g: { title: string; id?: string; nodes: RichT }; open: boolean }) {
  const say = useSayFor(g.title);
  return (
    <details className="card m-detail" open={open}>
      <summary id={g.id ? `n-${g.id}` : undefined}>{g.title}</summary>
      {say ? <SpeakButton term={g.title.replace(/^\d+\.\s*/, '')} say={say} /> : null}
      <Blocks nodes={g.nodes} />
    </details>
  );
}

/** Top-level blocks, with long tables and lists paged. */
function Blocks({ nodes }: { nodes: RichT }) {
  return (
    <>
      {nodes.map((n, i) => {
        if (isEl(n) && n.t === 'table') {
          const body = n.c?.find((x): x is El => isEl(x) && x.t === 'tbody');
          if ((body?.c ?? []).filter(isEl).length > TABLE_MIN) return <PagedTable key={i} table={n} />;
        }
        if (isEl(n) && (n.t === 'ul' || n.t === 'ol') && (n.c ?? []).filter(isEl).length > LIST_MIN) return <PagedList key={i} list={n} />;
        return <Rich key={i} nodes={[n]} />;
      })}
    </>
  );
}

export function WingBody({ nodes }: { nodes: RichT }) {
  const { intro, groups } = groupByH3(nodes);
  if (groups.length >= DIRECTORY_MIN)
    return (
      <div className="m-body">
        <Blocks nodes={intro} />
        <Directory groups={groups} />
      </div>
    );
  return (
    <div className="m-body">
      <Blocks nodes={nodes} />
    </div>
  );
}
