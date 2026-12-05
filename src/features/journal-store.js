/**
 * Journal data: validated, size-limited, kept in the visitor's browser only.
 * Pure apart from the injected store, so it is unit tested.
 */

export const JOURNAL_KEY = 'journal';
export const MAX_ENTRY_CHARS = 5000;
export const MAX_ENTRIES = 1000;

function isEntry(e) {
  return e && typeof e === 'object' && Number.isFinite(e.t) && typeof e.q === 'string' && typeof e.a === 'string';
}

export function createJournalStore(store, now = () => Date.now()) {
  const list = () => (Array.isArray(store.get(JOURNAL_KEY, [])) ? store.get(JOURNAL_KEY, []).filter(isEntry) : []);
  return {
    list,
    /** @returns {{ok: boolean, entry?: object}} */
    add({ prompt, answer, source, stage }) {
      const a = String(answer || '').trim().slice(0, MAX_ENTRY_CHARS);
      if (!a) return { ok: false };
      const entry = { t: now(), q: String(prompt || ''), a, from: String(source || ''), stage: Number(stage) || 0 };
      const next = [...list(), entry].slice(-MAX_ENTRIES);
      return { ok: store.set(JOURNAL_KEY, next), entry };
    },
    /** Plain-text export for the "Download my journal" button. */
    toText(title, formatDate = (t) => new Date(t).toLocaleString()) {
      const body = list().map((e) => `${formatDate(e.t)} · ${e.from}\n${e.q}\n${e.a}\n`).join('\n');
      return `${title}\n\n${body}`;
    },
  };
}
