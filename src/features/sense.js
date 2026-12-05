/** "Where do you sense them?": a gentle noticing prompt with a room map. */

import { h, s, replace } from '../core/dom.js';
import { localDateKey } from '../core/format.js';
import { quoteBlock } from './quote.js';

const ZONES = { near: [0, 0, 30], front: [0, -62, 26], across: [58, 40, 26] };
const KEY = 'sense';

export function renderSense(ctx) {
  const cfg = ctx.stage.page.sections.sense;
  const options = ctx.stage.page.sense_options;
  const today = localDateKey();
  let current = ctx.store.get(KEY, {})[today] || '';

  const chips = h('div', { class: 'chips', role: 'group', 'aria-label': cfg.heading });
  const out = h('p', { class: 'lead', 'aria-live': 'polite' });
  const map = s('svg', { class: 'roomviz', viewBox: '-110 -110 220 220', role: 'img', 'aria-label': cfg.room_label });

  function choose(id) {
    current = current === id ? '' : id;
    const all = ctx.store.get(KEY, {});
    all[today] = current;
    ctx.store.set(KEY, all);
    draw();
  }

  function draw() {
    replace(
      chips,
      options.map((o) => h('button', { class: 'chip', type: 'button', 'aria-pressed': String(current === o.id), on: { click: () => choose(o.id) } }, o.label)),
    );
    const parts = [
      s('rect', { x: -100, y: -100, width: 200, height: 200, rx: 16, class: 'room-wall' }),
      s('text', { x: 0, y: -104, 'text-anchor': 'middle', class: 'room-caption' }, cfg.room_caption),
    ];
    if (current === 'all') parts.push(s('rect', { x: -100, y: -100, width: 200, height: 200, rx: 16, class: 'room-all' }));
    if (current === 'above') {
      parts.push(s('circle', { r: 90, class: 'room-above' }), s('text', { x: 0, y: -80, 'text-anchor': 'middle', class: 'room-above-label' }, cfg.above));
    }
    for (const [id, [cx, cy, r]] of Object.entries(ZONES)) {
      const zone = s('circle', { cx, cy, r, class: `zone${current === id ? ' on' : ''}` });
      zone.addEventListener('click', () => choose(id));
      parts.push(zone);
    }
    parts.push(s('circle', { r: 7, class: 'room-you' }), s('text', { y: 22, 'text-anchor': 'middle', class: 'room-you-label' }, cfg.you));
    replace(map, parts);
    const picked = options.find((o) => o.id === current);
    out.textContent = picked ? `${picked.detail} ${cfg.saved}` : '';
  }

  draw();
  return h(
    'section',
    { class: 'block', 'aria-labelledby': 'sense-h' },
    h('h2', { id: 'sense-h' }, cfg.heading),
    h('p', { class: 'lead' }, cfg.lead),
    h('div', { class: 'room' }, h('div', {}, chips, out), map),
    h('div', { class: 'card' }, quoteBlock(cfg.quote, ctx.video, { size: 'sm' }), h('p', {}, ctx.glossary.rich(cfg.summary))),
  );
}
