/** "What you might notice": early signs, each with the same encouragement to stay. */

import { h, replace } from '../core/dom.js';

export function renderNotice(ctx) {
  const cfg = ctx.stage.page.sections.notice;
  const items = ctx.stage.page.notice_items;
  const chips = h('div', { class: 'chips', role: 'group', 'aria-label': cfg.heading });
  const out = h('div', { class: 'card', 'aria-live': 'polite' }, h('p', {}, cfg.idle));
  let current = -1;

  function draw() {
    replace(
      chips,
      items.map((item, i) =>
        h('button', { class: 'chip', type: 'button', 'aria-pressed': String(i === current), on: { click: () => ((current = i), draw()) } }, item.label),
      ),
    );
    if (current < 0) return;
    const item = items[current];
    replace(out, h('h3', {}, item.label), h('p', {}, item.detail), h('p', { class: 'stay' }, cfg.stay), h('p', { class: 'small' }, ctx.stage.safety));
  }

  draw();
  return h('section', { class: 'block', 'aria-labelledby': 'notice-h' }, h('h2', { id: 'notice-h' }, cfg.heading), h('p', { class: 'lead' }, cfg.lead), chips, out);
}
