/**
 * The words around each drawing in the members storybooks (flight, and the light book): the "part"
 * line, the page heading (the book's section is labelled by it), the quotes with a source badge, a
 * note, the "try it" box, the page's own controls, a care note and a fact flag.
 * Every word comes from the sealed members content; nothing here is hard-coded copy.
 */

import { createContext, useContext, type ReactNode, type RefObject } from 'react';
import type { FlightPageData } from '../types';

export interface FlightBookContext {
  headingId: string;
  heading: RefObject<HTMLHeadingElement | null>;
  /** The book-wide labels (source badges and the like). */
  labels: Record<string, string>;
}

export const FlightContext = createContext<FlightBookContext | null>(null);

/** A quote on a storybook page: its words, where it's from, and which badge to show (`src_<kind>`). */
export interface BookQuote {
  text: string;
  src: string;
  kind: string;
}

/** What any members storybook page carries around its drawing (the flight and light books share it). */
export interface BookPage {
  part: string;
  heading: string;
  label: string;
  quotes: BookQuote[];
  note?: string;
  try?: { title: string; text: string };
  care?: string;
  flag?: string;
  ui: Record<string, string>;
  items?: string[];
}

export interface FlightPageProps {
  page: FlightPageData;
}

/** A page's own label by key ("" when missing, so a missing label never crashes the book). */
export const word = (page: BookPage, key: string): string => page.ui[key] ?? '';

/** Fill {name} slots in a page label. */
export function fill(text: string, values: Record<string, string | number>): string {
  return text.replace(/\{(\w+)\}/g, (m, k: string) => (k in values ? String(values[k]) : m));
}

export function Quote({ q }: { q: BookQuote }) {
  const book = useContext(FlightContext);
  const badge = book?.labels[`src_${q.kind}`] ?? '';
  return (
    <figure className={`fl-quote fl-${q.kind}`}>
      <blockquote>
        <p>{`\u201c${q.text}\u201d`}</p>
      </blockquote>
      <figcaption className="small">
        {badge ? <span className="fl-badge">{badge}</span> : null} {q.src}
      </figcaption>
    </figure>
  );
}

export function FlightFrame({ page, art, children }: { page: BookPage; art: ReactNode; children?: ReactNode }) {
  const book = useContext(FlightContext);
  return (
    <>
      <div className="dr-art-wrap">{art}</div>
      <p className="dr-part">{page.part}</p>
      <h2 id={book?.headingId} ref={book?.heading} tabIndex={-1} className="dr-heading">
        {page.heading}
      </h2>
      {page.quotes.map((q, i) => (
        <Quote key={`${q.src}#${i}`} q={q} />
      ))}
      {page.note ? <p className="small dr-note">{page.note}</p> : null}
      {page.try ? (
        <div className="dr-try">
          <p>
            <b>{page.try.title}</b> {page.try.text}
          </p>
        </div>
      ) : null}
      {children}
      {page.care ? <p className="small fl-care-line">{page.care}</p> : null}
      {page.flag ? <p className="small dr-flag">{page.flag}</p> : null}
    </>
  );
}

/** A status line that screen readers announce when it changes. */
export function Line({ children }: { children: ReactNode }) {
  return (
    <p className="small dr-line" aria-live="polite">
      {children}
    </p>
  );
}
