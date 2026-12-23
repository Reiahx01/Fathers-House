/**
 * The words around each picture-book drawing: the small "part" line, the page heading (the
 * book's section is labelled by it), his quotes, a note, the "try it" box, the page's own
 * controls, a care note, a fact flag and a link to its stage. Every word comes from content/.
 */

import { createContext, useContext, type ReactNode, type RefObject } from 'react';
import type { DrawnPage } from '../../content/types';
import { QuoteBlock } from '../../components/QuoteBlock';
import { RichText } from '../glossary/GlossaryContext';
import { hrefFor } from '../../app/router';

export interface BookContextValue {
  headingId: string;
  heading: RefObject<HTMLHeadingElement | null>;
}

export const BookContext = createContext<BookContextValue | null>(null);

/** Props every page kind gets. */
export interface PageProps {
  page: DrawnPage;
}

/** A page's label by key ("" when missing, so a missing label never crashes the book). */
export const label = (page: DrawnPage, key: string): string => page.ui[key] ?? '';

export function PageFrame({ page, art, children, quotes }: { page: DrawnPage; art: ReactNode; children?: ReactNode; quotes?: ReactNode }) {
  const book = useContext(BookContext);
  return (
    <>
      <div className="dr-art-wrap">{art}</div>
      <p className="dr-part">{page.part}</p>
      <h2 id={book?.headingId} ref={book?.heading} tabIndex={-1} className="dr-heading">
        {page.heading}
      </h2>
      {quotes ??
        page.quotes.map((q, i) => (
          <QuoteBlock key={`${q.youtube_id}@${q.start_s}#${i}`} quote={q} size="sm" />
        ))}
      {page.note ? <p className="small dr-note">{page.note}</p> : null}
      {page.try ? (
        <div className="dr-try">
          <p>
            <b>{page.try.title}</b> <RichText text={page.try.text} />
          </p>
        </div>
      ) : null}
      {children}
      {page.care ? <p className="small dr-care">{page.care}</p> : null}
      {page.flag ? <p className="small dr-flag">{page.flag}</p> : null}
      {page.link ? (
        <p className="small">
          <a href={hrefFor(page.link.to)}>{page.link.text} →</a>
        </p>
      ) : null}
    </>
  );
}

/** A status line that screen readers announce when it changes. */
export function Status({ children }: { children: ReactNode }) {
  return (
    <p className="small dr-line" aria-live="polite">
      {children}
    </p>
  );
}
