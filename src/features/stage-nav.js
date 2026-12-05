/** A small "path" menu: open stages are links, later ones are marked coming soon. */

import { h } from '../core/dom.js';

/**
 * @param {object} nav       site.ui.nav
 * @param {string} current   current stage slug
 * @param {string} siteRoot  "./" or "../"
 */
export function renderStageNav(nav, current, siteRoot) {
  return h(
    'nav',
    { class: 'stage-nav', 'aria-label': nav.label },
    h(
      'ol',
      {},
      nav.stages.map((st) => {
        if (st.slug === current) return h('li', {}, h('span', { class: 'here', 'aria-current': 'page' }, st.label));
        if (!st.path) return h('li', {}, h('span', { class: 'soon', title: nav.soon }, st.label, h('span', { class: 'sr-only' }, ` (${nav.soon})`)));
        return h('li', {}, h('a', { href: `${siteRoot}${st.path}` }, st.label));
      }),
    ),
  );
}
