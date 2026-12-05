/**
 * Composes a stage page from feature modules, in the order listed in the stage's
 * page.layout. No copy lives here: every word comes from content/.
 */

import { h } from '../core/dom.js';
import { createGlossary } from '../features/glossary.js';
import { createSession } from '../features/session.js';
import { createJournalStore } from '../features/journal-store.js';
import { quoteBlock } from '../features/quote.js';
import { renderCare } from '../features/care.js';
import { renderSense } from '../features/sense.js';
import { renderPractices } from '../features/practices.js';
import { renderFruit } from '../features/fruit.js';
import { renderNotice } from '../features/notice.js';
import { renderCards } from '../features/cards.js';
import { renderReady } from '../features/ready.js';
import { renderJournal } from '../features/journal.js';
import { renderStageNav } from '../features/stage-nav.js';
import { localDateKey } from '../core/format.js';

function hero(ctx) {
  const { stage, site } = ctx;
  return h(
    'header',
    { class: 'hero' },
    h('div', { class: 'orb', 'aria-hidden': 'true' }),
    h('p', { class: 'kicker' }, stage.page.kicker),
    h('h1', {}, stage.name),
    stage.subtitle ? h('p', { class: 'subtitle' }, stage.subtitle) : null,
    quoteBlock(stage.intro.his_words, ctx.video, { size: 'lg', teacher: site.teacher }).slice(0, 2),
  );
}

function guide(ctx) {
  const { stage } = ctx;
  return h(
    'section',
    { class: 'guide', 'aria-label': 'Introduction' },
    stage.intro.guide.map((p) => h('p', {}, ctx.glossary.rich(p))),
    stage.intro.heart_line ? quoteBlock(stage.intro.heart_line, ctx.video) : null,
  );
}

function footer(ctx) {
  const { site } = ctx;
  return h(
    'footer',
    { class: 'site-footer' },
    h('p', {}, site.ui.footer),
    h('p', {}, site.about.how_made),
    h('p', {}, site.about.safety),
    h('p', {}, site.about.links.flatMap((l, i) => [i ? ' · ' : '', h('a', { href: l.url, rel: 'noopener noreferrer', target: '_blank' }, l.label)])),
    h('p', {}, site.ui.storage_note),
  );
}

function logPracticeDay(store) {
  const days = store.get('days', []);
  const today = localDateKey();
  if (Array.isArray(days) && !days.includes(today)) store.set('days', [...days, today].slice(-400));
}

/**
 * @param {HTMLElement} root
 * @param {{site, glossary, stage, allowlist, store, siteRoot, stageSlug}} data
 */
export function renderStagePage(root, data) {
  const glossary = createGlossary(data.glossary, data.site.ui.glossary);
  const ctx = { ...data, glossary, video: { allowlist: data.allowlist, ui: data.site.ui.video } };
  const journal = renderJournal(ctx, createJournalStore(data.store));
  const session = createSession(ctx, {
    onFinish: ({ practice, text }) => {
      logPracticeDay(data.store);
      if (text) journal.save(practice.what_came, text, practice.title);
    },
  });

  /** Section id (from page.layout) → renderer. Add new sections here and in schemas.SECTIONS. */
  const SECTIONS = {
    care: () => renderCare(ctx),
    sense: () => renderSense(ctx),
    practices: () => renderPractices(ctx, session),
    fruit: () => renderFruit(ctx),
    notice: () => renderNotice(ctx),
    cards: () => renderCards(ctx),
    ready: () => renderReady(ctx),
    journal: () => journal.section,
  };

  document.documentElement.style.setProperty('--accent', `var(--stage-${data.stage.n})`);
  root.append(
    renderStageNav(data.site.ui.nav, data.stageSlug, data.siteRoot),
    hero(ctx),
    guide(ctx),
    ...data.stage.page.layout.map((id) => SECTIONS[id]()),
    footer(ctx),
  );
  document.title = `${data.stage.name} · ${data.site.site_name}`;
}
