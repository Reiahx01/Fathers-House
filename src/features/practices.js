/** Practice picker: choose a practice and a length, see the steps, begin. */

import { h, replace } from '../core/dom.js';
import { template } from '../core/format.js';
import { quoteBlock } from './quote.js';

export function renderPractices(ctx, session) {
  const cfg = ctx.stage.page.sections.practices;
  const practices = ctx.stage.practices;
  let current = practices[0];
  let length = 'short';

  const picker = h('div', { class: 'picker', role: 'group', 'aria-label': cfg.heading });
  const detail = h('div', { class: 'card' });

  function draw() {
    replace(
      picker,
      practices.map((p) =>
        h(
          'button',
          { class: 'pick', type: 'button', 'aria-pressed': String(p.id === current.id), on: { click: () => ((current = p), draw()) } },
          h('b', {}, p.title),
          h('span', {}, p.why),
        ),
      ),
    );
    const lengthBtn = (key) =>
      h(
        'button',
        { type: 'button', 'aria-pressed': String(length === key), on: { click: () => ((length = key), draw()) } },
        template(cfg[key], { m: current[key].minutes }),
      );
    replace(
      detail,
      h('h3', {}, current.title),
      h('p', {}, ctx.glossary.rich(current.why)),
      current.safety ? h('p', { class: 'practice-note' }, h('b', {}, `${ctx.site.ui.practice_note_label}: `), current.safety) : null,
      h('div', { class: 'seg', role: 'group', 'aria-label': cfg.length_label }, lengthBtn('short'), lengthBtn('deeper')),
      h(
        'ol',
        { class: 'steps' },
        current[length].steps.map((st) =>
          h('li', {}, st.text, st.timer ? h('span', { class: 'step-meta' }, ` (${st.timer}${st.phase ? ` · ${st.phase}` : ''})`) : null),
        ),
      ),
      h('div', { class: 'row' }, h('button', { class: 'primary', type: 'button', on: { click: () => session.start(current, length) } }, cfg.begin)),
      quoteBlock(current.quote, ctx.video, { size: 'sm' }),
    );
  }

  draw();
  return h(
    'section',
    { class: 'block', 'aria-labelledby': 'practice-h' },
    h('h2', { id: 'practice-h' }, cfg.heading),
    h('p', { class: 'lead' }, cfg.lead),
    picker,
    detail,
  );
}
