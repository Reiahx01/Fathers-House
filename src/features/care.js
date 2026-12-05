/** The gentle care note shown at the top of stages that touch hurt, anger or grief. */

import { h } from '../core/dom.js';

export function renderCare(ctx) {
  const care = ctx.stage.care;
  if (!care) return null;
  return h(
    'aside',
    { class: 'card care', 'aria-labelledby': 'care-h' },
    h('h2', { id: 'care-h', class: 'care-title' }, `🩺 ${care.title}`),
    h('p', {}, care.text),
    h('p', { class: 'care-help-label' }, ctx.site.ui.care.help_label),
    h('ul', { class: 'care-help' }, care.help.map((line) => h('li', {}, line))),
  );
}
