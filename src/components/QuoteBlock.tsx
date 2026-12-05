/** His words, the citation, and (optionally) a button to watch that moment. */

import type { Quote } from '../content/types';
import { WatchButton } from './WatchButton';

interface Props {
  quote: Quote;
  size?: 'sm' | 'md' | 'lg';
  teacher?: string;
  watch?: boolean;
}

export function QuoteBlock({ quote, size = 'md', teacher, watch = true }: Props) {
  return (
    <>
      <p className={`quote quote-${size}`}>{quote.text}</p>
      <p className="cite">
        {teacher ? `${teacher} · ` : ''}
        {quote.video_title} · {quote.start}
      </p>
      {watch ? <WatchButton quote={quote} /> : null}
    </>
  );
}
