/** "You'll know you're ready when…": a private self-check, never a score. */

import { h } from '../core/dom.js';

export function renderReady(ctx) {
  const cfg = ctx.stage.page.sections.ready;
  const key = `ready:${ctx.stage.slug}`;
  const ticked = ctx.store.get(key, {});
  const list = h(
    'ul',
    { class: 'ready' },
    ctx.stage.ready_when.map((r, i) => {
      const id = `ready-${i}`;
      const box = h('input', { type: 'checkbox', id, checked: Boolean(ticked[i]) });
      box.addEventListener('change', () => {
        ticked[i] = box.checked;
        ctx.store.set(key, ticked);
      });
      return h('li', {}, box, h('label', { for: id }, r.text, h('small', {}, `“${r.from.text}” · ${r.from.video_title} · ${r.from.start}`)));
    }),
  );
  return h('section', { class: 'block', 'aria-labelledby': 'ready-h' }, h('h2', { id: 'ready-h' }, cfg.heading), h('p', { class: 'lead' }, cfg.lead), h('div', { class: 'card' }, list));
}
