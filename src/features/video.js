/** "Watch from 6:24" buttons that open a privacy-enhanced YouTube embed in place. */

import { h, replace } from '../core/dom.js';
import { YOUTUBE_ID } from '../core/sources.js';

export function embedUrl(youtubeId, startSeconds) {
  if (!YOUTUBE_ID.test(youtubeId)) throw new Error('video: bad id');
  const url = new URL(`https://www.youtube-nocookie.com/embed/${youtubeId}`);
  url.searchParams.set('start', String(Math.max(0, Math.floor(startSeconds || 0))));
  url.searchParams.set('rel', '0');
  return url.toString();
}

/**
 * @param {object} quote     a quote object with youtube_id/start/start_s
 * @param {object} ctx       { allowlist, ui: site.ui.video }
 * @returns {Node[]}         nothing if the video isn't on the public allowlist
 */
export function watchButton(quote, ctx) {
  if (!quote?.youtube_id || !ctx.allowlist.has(quote.youtube_id)) return [];
  const box = h('div', { class: 'vid-slot' });
  const label = `${ctx.ui.watch} ${quote.start}`;
  const btn = h('button', { class: 'watch', type: 'button', 'aria-expanded': 'false' }, label);
  btn.addEventListener('click', () => {
    const opening = btn.getAttribute('aria-expanded') !== 'true';
    btn.setAttribute('aria-expanded', String(opening));
    btn.textContent = opening ? ctx.ui.hide : label;
    if (!opening) return void replace(box);
    replace(
      box,
      h(
        'div',
        { class: 'vid' },
        h('iframe', {
          src: embedUrl(quote.youtube_id, quote.start_s),
          title: `${ctx.ui.frame_title}: ${quote.video_title}`,
          allow: 'encrypted-media; picture-in-picture; fullscreen',
          referrerpolicy: 'strict-origin-when-cross-origin',
          loading: 'lazy',
          allowfullscreen: true,
        }),
      ),
    );
  });
  return [btn, box];
}
