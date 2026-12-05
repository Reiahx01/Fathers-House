/** Entry point: load and check content, then render. Fails closed with a friendly message. */

import { mount, replace, h } from './core/dom.js';
import { createStore, probeLocalStorage } from './core/storage.js';
import { loadStageContent, ContentError } from './content/load.js';
import { drawStarfield } from './features/starfield.js';
import { renderStagePage } from './pages/stage.js';

/** Only these page-root values are accepted, so a page can't point content loading elsewhere. */
const ROOTS = new Set(['./', '../']);

async function boot() {
  const root = mount('#app');
  const stageSlug = document.body.dataset.stage || 'stage-0';
  const siteRoot = ROOTS.has(document.body.dataset.root) ? document.body.dataset.root : './';
  drawStarfield();
  try {
    const content = await loadStageContent(stageSlug, `${siteRoot}content/`);
    const store = createStore(probeLocalStorage());
    replace(root);
    renderStagePage(root, { ...content, store, siteRoot, stageSlug });
  } catch (err) {
    console.error(err, err instanceof ContentError ? err.details : '');
    replace(root, h('div', { class: 'card error', role: 'alert' }, h('h2', {}, 'This page could not load.'), h('p', {}, 'Please refresh. If it keeps happening, the site may be mid-update.')));
  }
}

boot();
