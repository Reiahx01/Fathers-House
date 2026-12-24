/** Content rules a schema can't express. Pure: used by the loader (fail closed) and by tests. */

import { formatStart } from '../core/format';
import type { Quote, Stage } from './types';
import { checkWitnessRules } from './witnessRules';

/** Every quote object inside a value, with its path. */
export function collectQuotes(value: unknown, path = '$', out: { path: string; quote: Quote }[] = []): { path: string; quote: Quote }[] {
  if (Array.isArray(value)) {
    value.forEach((v: unknown, i) => collectQuotes(v, `${path}[${i}]`, out));
  } else if (value && typeof value === 'object') {
    const obj = value as Record<string, unknown>;
    if (typeof obj.youtube_id === 'string' && typeof obj.text === 'string' && typeof obj.start_s === 'number') {
      out.push({ path, quote: obj as unknown as Quote });
    }
    for (const [k, v] of Object.entries(obj)) collectQuotes(v, `${path}.${k}`, out);
  }
  return out;
}

/** Problems with a stage file; empty means fine. `name` is the file name without .json. */
export function checkStageRules(name: string, stage: Stage, kind: 'stage' | 'focus' = 'stage'): string[] {
  const problems: string[] = [];
  if (kind === 'stage') {
    const m = /^stage-(\d)$/.exec(name);
    if (!m) problems.push(`${name}: file must be named stage-N.json`);
    else if (Number(m[1]) !== stage.n) problems.push(`${name}: "n" is ${stage.n} but the file says stage ${m[1]}`);
  } else {
    if (/^stage-/.test(name)) problems.push(`${name}: focus pages can't be named like a stage`);
    if (name !== stage.slug) problems.push(`${name}: "slug" is "${stage.slug}" but the file is ${name}.json`);
  }

  const layout = stage.page.layout;
  if (new Set(layout).size !== layout.length) problems.push(`${name}: a section appears twice in page.layout`);
  const needs: Partial<Record<string, unknown>> = {
    care: stage.care,
    sense: stage.page.sense_options,
    notice: stage.page.notice_items,
    fruit: stage.page.fruit,
  };
  // cards, practices and ready-when lists may be empty only when their section isn't on the page.
  const lists: Partial<Record<string, readonly unknown[]>> = { cards: stage.cards, practices: stage.practices, ready: stage.ready_when, journal: stage.journal_prompts };
  for (const id of layout) {
    if (id in needs && !needs[id]) problems.push(`${name}: layout has "${id}" but its content is missing`);
    if (lists[id]?.length === 0) problems.push(`${name}: layout has "${id}" but its list is empty`);
    if (id !== 'care' && !stage.page.sections[id]) problems.push(`${name}: layout has "${id}" but page.sections.${id} is missing`);
  }

  const witnesses = stage.page.sections.witnesses;
  if (witnesses) problems.push(...checkWitnessRules(name, witnesses));

  const ids = stage.practices.map((p) => p.id);
  if (new Set(ids).size !== ids.length) problems.push(`${name}: duplicate practice ids`);

  for (const { path, quote } of collectQuotes(stage, name)) {
    if (!quote.confirmed) problems.push(`${path}: quote is not confirmed`);
    if (formatStart(quote.start_s) !== quote.start) problems.push(`${path}: start "${quote.start}" does not match start_s ${quote.start_s}`);
  }
  return problems;
}
