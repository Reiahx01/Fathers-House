/** Building blocks shared by the members pages. */

import { useId, useState, type ReactNode } from 'react';
import { useStoredState } from '../hooks/useStoredState';
import { booleanRecord, stringRecord } from '../core/guards';
import { Section } from '../components/Section';
import { ToggleButton } from '../components/ToggleButton';
import { Rich, plain } from './Rich';
import { useLabel, useMembers } from './MembersContext';
import { membersHref } from './route';
import type { Block, Rich as RichT, SrcRef } from './types';

export function MemberNav({ trail }: { trail?: { label: string; href?: string }[] }) {
  const t = useLabel();
  const { lock } = useMembers();
  return (
    <nav className="m-nav" aria-label={t('sidebar_nav')}>
      <ol>
        <li>
          <a href={membersHref()}>🏡 {t('home')}</a>
        </li>
        {(trail ?? []).map((c) => (
          <li key={c.label}>{c.href ? <a href={c.href}>{c.label}</a> : <span aria-current="page">{c.label}</span>}</li>
        ))}
      </ol>
      <button className="ghost ghost-sm" type="button" onClick={lock}>
        🔒 {t('lock')}
      </button>
    </nav>
  );
}

export function Sources({ src }: { src: SrcRef[] }) {
  const t = useLabel();
  if (!src.length) return null;
  return (
    <p className="m-src">
      <span className="sr-only">{t('sources')}: </span>→{' '}
      {src.map((s, i) => (
        <span key={`${s.l}-${i}`}>
          {i ? ' · ' : ''}
          {s.h ? <a href={s.h}>{s.l}</a> : s.l}
        </span>
      ))}
    </p>
  );
}

export function Hero({ emoji, kicker, title, lead, chips, line }: { emoji: string; kicker: string; title: string; lead: RichT; chips?: string[]; line?: RichT }) {
  return (
    <header className="hero m-hero">
      <div className="m-emoji" aria-hidden="true">
        {emoji}
      </div>
      <p className="kicker">{kicker}</p>
      <h1 tabIndex={-1}>{title}</h1>
      <p className="m-key">
        <Rich nodes={lead} />
      </p>
      {chips?.length ? (
        <ul className="m-chips">
          {chips.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
      ) : null}
      {line?.length ? (
        <p className="quote quote-md">
          <Rich nodes={line} />
        </p>
      ) : null}
    </header>
  );
}

export function GlanceTable({ rows, caption }: { rows: [RichT, RichT][]; caption: string }) {
  return (
    <div className="tw">
      <table className="m-table m-glance">
        <caption className="sr-only">{caption}</caption>
        <tbody>
          {rows.map(([k, v], i) => (
            <tr key={i}>
              <th scope="row">
                <Rich nodes={k} />
              </th>
              <td>
                <Rich nodes={v} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Teaching sections as an accordion of native <details> (keyboard and screen-reader friendly). */
export function Accordion({ blocks, openFirst = true }: { blocks: Block[]; openFirst?: boolean }) {
  return (
    <div className="m-acc">
      {blocks.map((b, i) => (
        <details key={i} className="card m-detail" open={openFirst && i === 0}>
          <summary>
            <Rich nodes={b.h} />
          </summary>
          {b.p.map((p, j) => (
            <p key={j}>
              <Rich nodes={p} />
            </p>
          ))}
          <Sources src={b.src} />
        </details>
      ))}
    </div>
  );
}

export function Practices({ pageId, blocks }: { pageId: string; blocks: Block[] }) {
  const t = useLabel();
  const [tried, setTried] = useStoredState(`m:tried:${pageId}`, booleanRecord);
  const base = useId();
  return (
    <div className="m-grid">
      {blocks.map((b, i) => (
        <article className="card m-practice" key={i}>
          <h3>
            <Rich nodes={b.h} />
          </h3>
          {b.p.map((p, j) => (
            <p key={j}>
              <Rich nodes={p} />
            </p>
          ))}
          <Sources src={b.src} />
          <div className="m-tried">
            <input id={`${base}-${i}`} type="checkbox" checked={Boolean(tried[i])} onChange={(e) => setTried({ ...tried, [i]: e.target.checked })} />
            <label htmlFor={`${base}-${i}`}>{t('tried')}</label>
          </div>
        </article>
      ))}
    </div>
  );
}

export function Journal({ pageId, title, intro, prompts }: { pageId: string; title: RichT; intro: RichT; prompts: RichT[] }) {
  const t = useLabel();
  const [answers, setAnswers] = useStoredState(`m:journal:${pageId}`, stringRecord);
  const base = useId();
  return (
    <Section heading={plain(title) || t('journal')} lead={<Rich nodes={intro} />}>
      <div className="card">
        {prompts.map((p, i) => (
          <div className="m-prompt" key={i}>
            <label htmlFor={`${base}-${i}`}>
              <Rich nodes={p} />
            </label>
            <textarea id={`${base}-${i}`} maxLength={5000} value={answers[i] ?? ''} onChange={(e) => setAnswers({ ...answers, [i]: e.target.value })} />
          </div>
        ))}
        <p className="small">{t('journal_saved')}</p>
      </div>
    </Section>
  );
}

export function Disagree({ rows }: { rows: [RichT, RichT, RichT][] }) {
  const t = useLabel();
  if (!rows.length) return null;
  return (
    <Section heading={t('disagree')}>
      <div className="tw">
        <table className="m-table">
          <thead>
            <tr>
              <th scope="col">{t('point')}</th>
              <th scope="col">{t('one')}</th>
              <th scope="col">{t('other')}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i}>
                <th scope="row">
                  <Rich nodes={r[0]} />
                </th>
                <td>
                  <Rich nodes={r[1]} />
                </td>
                <td>
                  <Rich nodes={r[2]} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Section>
  );
}

export function Flags({ flags }: { flags: RichT[] }) {
  const t = useLabel();
  if (!flags.length) return null;
  return (
    <details className="card m-flags">
      <summary>⚠️ {t('flags')}</summary>
      <p className="small">{t('flags_note')}</p>
      <ul>
        {flags.map((f, i) => (
          <li key={i}>
            <Rich nodes={f} />
          </li>
        ))}
      </ul>
    </details>
  );
}

/** A segmented two-way switch (e.g. healthy / shadow). */
export function Switch<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: { id: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <div className="seg" role="group" aria-label={label}>
      {options.map((o) => (
        <ToggleButton key={o.id} pressed={value === o.id} onClick={() => onChange(o.id)}>
          {o.label}
        </ToggleButton>
      ))}
    </div>
  );
}

export function NoteLink({ noteId, children }: { noteId: string; children: ReactNode }) {
  return (
    <a className="m-notelink" href={membersHref(`notes/${noteId}`)}>
      📄 {children}
    </a>
  );
}

/** Filter chips + list, used for traditions. */
export function useFilter<T>(items: T[], cat: (x: T) => string): { cats: string[]; current: string; setCurrent: (c: string) => void; shown: T[] } {
  const cats = [...new Set(items.map(cat))];
  const [current, setCurrent] = useState('');
  return { cats, current, setCurrent, shown: current ? items.filter((x) => cat(x) === current) : items };
}
