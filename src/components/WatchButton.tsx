/** "Watch from 6:24": opens a privacy-enhanced YouTube embed in place. Renders nothing for non-public videos. */

import { useState } from 'react';
import { useApp } from '../app/AppContext';
import { embedUrl } from '../core/url';
import type { Quote } from '../content/types';
import { useFirstVideo } from './FirstVideo';
import { videoKey } from '../pages/firstVideo';

/** `startOpen` shows the video straight away (the button can still hide it); so does being the page's first video. */
export function WatchButton({ quote, startOpen = false }: { quote: Quote; startOpen?: boolean }) {
  const { allowlist, site } = useApp();
  const first = useFirstVideo();
  const [open, setOpen] = useState(startOpen || first === videoKey(quote));
  if (!allowlist.has(quote.youtube_id)) return null;
  const ui = site.ui.video;
  return (
    <>
      <button className="watch" type="button" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        {open ? ui.hide : `${ui.watch} ${quote.start}`}
      </button>
      <div className="vid-slot">
        {open ? (
          <div className="vid">
            <iframe
              src={embedUrl(quote.youtube_id, quote.start_s)}
              title={`${ui.frame_title}: ${quote.video_title}`}
              allow="encrypted-media; picture-in-picture; fullscreen"
              referrerPolicy="strict-origin-when-cross-origin"
              sandbox="allow-scripts allow-same-origin allow-presentation allow-popups"
              loading="lazy"
              allowFullScreen
            />
          </div>
        ) : null}
      </div>
    </>
  );
}
