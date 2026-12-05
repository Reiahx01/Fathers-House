/** The nine-fruit tracker: tap shows · growing · thin for each fruit, saved per day on the device. */

import { h, replace } from '../core/dom.js';
import { template } from '../core/format.js';
import { createFruitStore } from './fruit-store.js';
import { quoteBlock } from './quote.js';

export function renderFruit(ctx) {
  const cfg = ctx.stage.page.sections.fruit;
  const { items, states } = ctx.stage.page.fruit;
  const data = createFruitStore(ctx.store, items.map((i) => i.id), states.map((s) => s.id));

  const rows = h('div', { class: 'fruit-list' });
  const summary = h('p', { class: 'fruit-summary', 'aria-live': 'polite' });
  const thin = h('p', { class: 'fruit-thin' });
  const status = h('span', { class: 'saved', role: 'status' });
  const history = h('p', { class: 'small' });

  function draw() {
    const day = data.today();
    replace(
      rows,
      items.map((item) =>
        h(
          'div',
          { class: 'fruit-row', role: 'group', 'aria-label': item.label },
          h('span', { class: 'fruit-name' }, item.label),
          h(
            'div',
            { class: 'seg fruit-seg' },
            states.map((st) =>
              h(
                'button',
                {
                  type: 'button',
                  class: `state-${st.id}`,
                  'aria-pressed': String(day[item.id] === st.id),
                  'aria-label': `${item.label}: ${st.label}`,
                  on: {
                    click: () => {
                      const { ok } = data.toggle(item.id, st.id);
                      status.textContent = ok ? cfg.saved : ctx.site.ui.journal.blocked;
                      draw();
                    },
                  },
                },
                st.label,
              ),
            ),
          ),
        ),
      ),
    );
    const counts = data.counts();
    summary.textContent = template(cfg.summary, counts);
    thin.hidden = !counts.thin;
    thin.textContent = cfg.thin_prompt;
    history.textContent = template(cfg.history, { n: data.daysRecorded() });
  }

  draw();
  return h(
    'section',
    { class: 'block', 'aria-labelledby': 'fruit-h' },
    h('h2', { id: 'fruit-h' }, cfg.heading),
    h('p', { class: 'lead' }, cfg.lead),
    h(
      'div',
      { class: 'card' },
      rows,
      summary,
      thin,
      h(
        'div',
        { class: 'row' },
        h('button', { class: 'ghost', type: 'button', on: { click: () => (data.clearToday(), (status.textContent = ''), draw()) } }, cfg.clear),
        status,
      ),
      history,
      quoteBlock(cfg.quote, ctx.video, { size: 'sm' }),
    ),
  );
}
