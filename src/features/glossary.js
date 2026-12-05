/** Tap-to-explain terms: pure tokenizer + a small accessible popover. */

import { h, replace } from '../core/dom.js';

const WORD = /[\p{L}\p{N}_]/u;

function isBoundary(text, i) {
  return i < 0 || i >= text.length || !WORD.test(text[i]);
}

/**
 * Split text into plain segments and glossary-term segments.
 * Each term is linked once (its first whole-word match); matches never overlap.
 * Pure function: unit tested in tests/glossary.test.mjs.
 * @returns {{text: string, term?: string}[]}
 */
export function tokenize(text, entries) {
  const hits = [];
  for (const entry of entries) {
    for (const needle of entry.match || []) {
      let from = 0;
      let found = -1;
      while ((found = text.indexOf(needle, from)) !== -1) {
        if (isBoundary(text, found - 1) && isBoundary(text, found + needle.length)) break;
        from = found + 1;
      }
      if (found !== -1) {
        hits.push({ start: found, end: found + needle.length, term: entry.term });
        break;
      }
    }
  }
  hits.sort((a, b) => a.start - b.start || b.end - a.end);
  const segments = [];
  let cursor = 0;
  for (const hit of hits) {
    if (hit.start < cursor) continue; // overlap: keep the earlier, longer match
    if (hit.start > cursor) segments.push({ text: text.slice(cursor, hit.start) });
    segments.push({ text: text.slice(hit.start, hit.end), term: hit.term });
    cursor = hit.end;
  }
  if (cursor < text.length) segments.push({ text: text.slice(cursor) });
  return segments;
}

/**
 * @param {object[]} entries glossary.json
 * @param {object} ui        site.ui.glossary labels
 */
export function createGlossary(entries, ui) {
  const byTerm = new Map(entries.map((e) => [e.term, e]));
  let lastTrigger = null;

  const panel = h('div', { class: 'pop', role: 'dialog', 'aria-modal': 'false', 'aria-labelledby': 'pop-title', hidden: true });
  document.body.append(panel);

  function close() {
    if (panel.hidden) return;
    panel.hidden = true;
    lastTrigger?.focus();
  }

  function open(term, trigger) {
    const e = byTerm.get(term);
    if (!e) return;
    lastTrigger = trigger;
    const bridges = Object.entries(e.bridges || {}).map(([lens, line]) =>
      h('p', { class: 'pop-bridge' }, `${ui[`bridge_${lens}`] || lens}: ${line}`),
    );
    const closeBtn = h('button', { class: 'pop-close', type: 'button', 'aria-label': ui.close, on: { click: close } }, '×');
    replace(
      panel,
      closeBtn,
      h('h4', { id: 'pop-title' }, e.term),
      h('p', {}, e.plain),
      bridges,
      e.quote ? h('p', { class: 'pop-bridge' }, `“${e.quote.text}” · ${e.quote.video_title}`) : null,
    );
    panel.hidden = false;
    closeBtn.focus();
  }

  document.addEventListener('keydown', (ev) => ev.key === 'Escape' && close());
  document.addEventListener('click', (ev) => {
    if (!panel.hidden && !panel.contains(ev.target) && !ev.target.closest('.term')) close();
  });

  /** Text with glossary terms turned into buttons. */
  function rich(text) {
    return tokenize(String(text), entries).map((seg) =>
      seg.term
        ? h('button', { class: 'term', type: 'button', on: { click: (ev) => open(seg.term, ev.currentTarget) } }, seg.text)
        : seg.text,
    );
  }

  return { rich, open, close };
}
