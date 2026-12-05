/** The journal section: prompts, a writing box, saved entries and export. */

import { h, replace } from '../core/dom.js';

export function renderJournal(ctx, journal) {
  const ui = ctx.site.ui.journal;
  const cfg = ctx.stage.page.sections.journal;
  const prompts = ctx.stage.journal_prompts;
  let prompt = prompts[0];

  const chips = h('div', { class: 'chips', role: 'group', 'aria-label': ui.prompts_label });
  const field = h('textarea', { id: 'journal-text', placeholder: ui.placeholder, maxlength: 5000 });
  const status = h('span', { class: 'saved', role: 'status' });
  const entries = h('div', { class: 'entries' });

  function drawChips() {
    replace(chips, prompts.map((p) => h('button', { class: 'chip', type: 'button', 'aria-pressed': String(p === prompt), on: { click: () => ((prompt = p), drawChips()) } }, p)));
  }

  function drawEntries() {
    const list = journal.list();
    if (!list.length) return replace(entries, h('p', { class: 'muted' }, ui.empty));
    replace(
      entries,
      list
        .slice()
        .reverse()
        .map((e) => h('div', { class: 'entry' }, h('small', {}, `${new Date(e.t).toLocaleString()} · ${e.from}`), h('p', {}, h('b', {}, e.q)), h('p', { class: 'entry-text' }, e.a))),
    );
  }

  function save(promptText, answer, source) {
    const { ok } = journal.add({ prompt: promptText, answer, source, stage: ctx.stage.n });
    status.textContent = ok ? ui.saved : ui.blocked;
    drawEntries();
    return ok;
  }

  function download() {
    const blob = new Blob([journal.toText(ui.export_title)], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = h('a', { download: ui.export_filename });
    a.href = url; // blob: URL, created locally
    document.body.append(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  drawChips();
  drawEntries();

  const section = h(
    'section',
    { class: 'block', 'aria-labelledby': 'journal-h' },
    h('h2', { id: 'journal-h' }, cfg.heading),
    h('p', { class: 'lead' }, ui.private),
    h(
      'div',
      { class: 'card' },
      chips,
      h('label', { for: 'journal-text', class: 'sr-only' }, ui.write_label),
      field,
      h(
        'div',
        { class: 'row' },
        h('button', { class: 'primary', type: 'button', on: { click: () => field.value.trim() && save(prompt, field.value, ui.source_label) && (field.value = '') } }, ui.save),
        h('button', { class: 'ghost', type: 'button', on: { click: download } }, ui.download),
        status,
      ),
      entries,
    ),
  );
  return { section, save };
}
