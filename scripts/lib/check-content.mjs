import { readFile, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { validate } from '../../src/core/validate.js';
import { createAllowlist, findUnlisted } from '../../src/core/sources.js';
import * as schemas from '../../src/content/schemas.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const read = async (rel) => JSON.parse(await readFile(path.join(ROOT, rel), 'utf8'));

/** Rules the schema can't express: file name ↔ stage number, and what each layout section needs. */
export function checkStageRules(name, stage) {
  const problems = [];
  const m = /^stage-(\d)$/.exec(name);
  if (!m) problems.push(`${name}: file must be named stage-N.json`);
  else if (Number(m[1]) !== stage.n) problems.push(`${name}: "n" is ${stage.n} but the file says stage ${m[1]}`);
  const layout = stage.page?.layout ?? [];
  if (new Set(layout).size !== layout.length) problems.push(`${name}: a section appears twice in page.layout`);
  const needs = { care: () => stage.care, sense: () => stage.page?.sense_options, notice: () => stage.page?.notice_items, fruit: () => stage.page?.fruit };
  for (const id of layout) {
    if (needs[id] && !needs[id]()) problems.push(`${name}: layout has "${id}" but its content is missing`);
    if (['sense', 'practices', 'fruit', 'notice', 'cards', 'ready', 'journal'].includes(id) && !stage.page?.sections?.[id]) {
      problems.push(`${name}: layout has "${id}" but page.sections.${id} is missing`);
    }
  }
  return problems;
}

/** @returns {Promise<string[]>} human-readable problems; empty means all good */
export async function checkAllContent() {
  const problems = [];
  const site = await read('content/site.json');
  const glossary = await read('content/glossary.json');
  const sources = await read('content/public-sources.json');
  problems.push(...validate(site, schemas.site, 'site'));
  problems.push(...validate(glossary, schemas.glossary, 'glossary'));
  problems.push(...validate(sources, schemas.publicSources, 'public-sources'));
  const allow = createAllowlist(sources);
  for (const id of findUnlisted(glossary, allow)) problems.push(`glossary: video ${id} is not on the public allowlist`);

  const stageFiles = (await readdir(path.join(ROOT, 'content/stages'))).filter((f) => f.endsWith('.json'));
  for (const file of stageFiles) {
    const name = file.replace(/\.json$/, '');
    const stage = await read(`content/stages/${file}`);
    problems.push(...validate(stage, schemas.stage, name));
    for (const id of findUnlisted(stage, allow)) problems.push(`${name}: video ${id} is not on the public allowlist`);
    const ids = stage.practices?.map((p) => p.id) ?? [];
    if (new Set(ids).size !== ids.length) problems.push(`${name}: duplicate practice ids`);
    problems.push(...checkStageRules(name, stage));
  }
  return problems;
}
