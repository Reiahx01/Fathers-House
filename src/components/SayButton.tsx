/**
 * "Hear him say it": plays the few seconds of a public video where Nelson says the word, in a small
 * player (privacy-enhanced embed, starts on tap). Also shows a rough respelling for reading.
 */

import { useState } from 'react';
import { useApp } from '../app/AppContext';
import { clipUrl } from '../core/url';
import { template } from '../core/format';
import type { SayClip } from '../content/types';

export function SayButton({ term, say, compact = false }: { term: string; say: SayClip; compact?: boolean }) {
  const { allowlist, site } = useApp();
  const [open, setOpen] = useState(false);
  if (!allowlist.has(say.youtube_id)) return null;
  const ui = site.ui.say;
  return (
    <span className={`say${compact ? ' say-sm' : ''}`}>
      <button
        className="say-btn"
        type="button"
        aria-expanded={open}
        aria-label={open ? `${ui.stop}: ${template(ui.label, { term })}` : template(ui.label, { term })}
        onClick={() => setOpen((o) => !o)}
      >
        <span aria-hidden="true">{open ? '■' : '🔊'}</span>
        {compact ? null : <span className="say-text">{open ? ui.stop : ui.button}</span>}
      </button>
      {compact ? null : (
        <span className="say-respell">
          <span className="sr-only">{ui.respell_label}: </span>
          {say.respell}
        </span>
      )}
      {open ? (
        <span className="say-frame">
          <iframe
            src={clipUrl(say.youtube_id, say.start_s, say.end_s)}
            title={template(ui.frame_title, { term })}
            allow="autoplay; encrypted-media"
            referrerPolicy="strict-origin-when-cross-origin"
            sandbox="allow-scripts allow-same-origin allow-presentation"
          />
        </span>
      ) : null}
    </span>
  );
}
