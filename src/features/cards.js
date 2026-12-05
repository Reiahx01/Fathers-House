/** The teaching cards: a short summary and his words, with the video moment. */

import { h } from '../core/dom.js';
import { quoteBlock } from './quote.js';

export function renderCards(ctx) {
  const cfg = ctx.stage.page.sections.cards;
  return h(
    'section',
    { class: 'block', 'aria-labelledby': 'cards-h' },
    h('h2', { id: 'cards-h' }, cfg.heading),
    h('p', { class: 'lead' }, cfg.lead),
    ctx.stage.cards.map((c) => h('article', { class: 'card' }, h('h3', {}, c.title), h('p', {}, ctx.glossary.rich(c.summary)), quoteBlock(c.quote, ctx.video, { size: 'sm' }))),
  );
}
