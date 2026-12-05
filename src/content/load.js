/** Fetch, validate and guard content before anything renders. */

import { validate } from '../core/validate.js';
import { createAllowlist, findUnlisted } from '../core/sources.js';
import * as schemas from './schemas.js';

export class ContentError extends Error {
  constructor(message, details = []) {
    super(message);
    this.name = 'ContentError';
    this.details = details;
  }
}

async function fetchJSON(url) {
  const res = await fetch(url, { credentials: 'same-origin', cache: 'no-cache' });
  if (!res.ok) throw new ContentError(`Could not load ${url} (${res.status})`);
  try {
    return await res.json();
  } catch {
    throw new ContentError(`${url} is not valid JSON`);
  }
}

function assertValid(name, value, schema) {
  const errors = validate(value, schema, name);
  if (errors.length) throw new ContentError(`${name} failed validation`, errors);
  return value;
}

/**
 * Load everything a stage page needs.
 * @param {string} stageSlug e.g. "stage-0"
 * @param {string} base     content folder URL, relative to the page (e.g. "../content/")
 */
export async function loadStageContent(stageSlug, base = './content/') {
  if (!/^stage-[0-4]$/.test(stageSlug)) throw new ContentError(`Unknown stage "${stageSlug}"`);
  const [site, glossary, sources, stage] = await Promise.all([
    fetchJSON(`${base}site.json`),
    fetchJSON(`${base}glossary.json`),
    fetchJSON(`${base}public-sources.json`),
    fetchJSON(`${base}stages/${stageSlug}.json`),
  ]);
  assertValid('site', site, schemas.site);
  assertValid('glossary', glossary, schemas.glossary);
  assertValid('public-sources', sources, schemas.publicSources);
  assertValid(stageSlug, stage, schemas.stage);

  const allowlist = createAllowlist(sources);
  const unlisted = findUnlisted({ stage, glossary }, allowlist);
  if (unlisted.length) {
    throw new ContentError('Content references videos that are not on the public allowlist', unlisted);
  }
  return { site, glossary, stage, allowlist };
}
