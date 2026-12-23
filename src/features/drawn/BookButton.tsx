/**
 * Home page: the "Putting it all together" button at the very top, the strongest call on the page.
 * It opens the whole picture book in a modal (see BookModal.tsx). Once the book has been opened on
 * this device, the button offers to pick up where you left off.
 */

import { useApp } from '../../app/AppContext';
import { useStoredState } from '../../hooks/useStoredState';
import { parseVisited, SPIRIT_COLOURS, VISITED_KEY } from './drawnStore';
import { useBook } from './BookModal';

export function BookButton() {
  const { site } = useApp();
  const ui = site.ui.book;
  const book = useBook();
  const [visited] = useStoredState(VISITED_KEY, parseVisited);
  if (!ui) return null;
  return (
    <button type="button" className="book-btn" aria-haspopup="dialog" onClick={(e) => book.open(e.currentTarget)}>
      <span className="book-btn-art" aria-hidden="true">
        <svg viewBox="0 0 140 64" width="140" height="64" focusable="false">
          {SPIRIT_COLOURS.map((c, k) => {
            const x = 14 + k * 18.7;
            return <path key={c} d={`M${x} 52 C${x - 8} 43 ${x - 5} 30 ${x} 14 C${x + 5} 30 ${x + 8} 43 ${x} 52Z`} fill={c} />;
          })}
          <path d="M6 56 H134" stroke="#f4b63c" strokeWidth="4" strokeLinecap="round" />
        </svg>
      </span>
      <span className="book-btn-body">
        <span className="book-btn-kicker">{ui.kicker}</span>
        <span className="book-btn-title">{ui.title}</span>
        <span className="book-btn-text">{ui.text}</span>
      </span>
      <span className="book-btn-cta">{visited ? ui.resume : ui.cta} →</span>
    </button>
  );
}
