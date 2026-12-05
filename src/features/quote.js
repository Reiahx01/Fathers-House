/** A quote with its citation and optional watch button. */

import { h } from '../core/dom.js';
import { watchButton } from './video.js';

export function quoteBlock(q, ctx, { size = 'md', teacher = '' } = {}) {
  return [
    h('p', { class: `quote quote-${size}` }, q.text),
    h('p', { class: 'cite' }, [teacher ? `${teacher} · ` : '', `${q.video_title} · ${q.start}`].join('')),
    watchButton(q, ctx),
  ];
}
