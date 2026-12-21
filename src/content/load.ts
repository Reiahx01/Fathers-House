/**
 * Loads and checks content before anything renders. Shared files are bundled at build time;
 * each stage is its own lazily loaded chunk. Anything invalid throws ContentError (fail closed).
 */

import siteJson from '../../content/site.json';
import glossaryJson from '../../content/glossary.json';
import sourcesJson from '../../content/public-sources.json';
import { validate, type Schema } from '../core/validate';
import { createAllowlist, findUnlisted, type Allowlist } from '../core/sources';
import * as schemas from './schemas';
import { checkStageRules, collectQuotes } from './rules';
import { formatStart } from '../core/format';
import type { GlossaryEntry, PublicSource, Site, Stage } from './types';

export class ContentError extends Error {
  readonly details: readonly string[];
  constructor(message: string, details: readonly string[] = []) {
    super(message);
    this.name = 'ContentError';
    this.details = details;
  }
}

function assertValid<T>(name: string, value: unknown, schema: Schema): T {
  const errors = validate(value, schema, name);
  if (errors.length) throw new ContentError(`${name} failed validation`, errors);
  return value as T;
}

const stageLoaders = import.meta.glob<unknown>('../../content/stages/stage-*.json', { import: 'default' });

/** "../../content/stages/stage-2.json" -> "stage-2" */
function slugOf(path: string): string {
  return path.replace(/^.*\/(stage-\d+)\.json$/, '$1');
}

const focusLoaders = import.meta.glob<unknown>('../../content/focus/*.json', { import: 'default' });

/** "../../content/focus/tongues.json" -> "tongues" */
function focusSlugOf(path: string): string {
  return path.replace(/^.*\/([a-z0-9-]+)\.json$/, '$1');
}

const loaderBySlug = new Map(Object.entries(stageLoaders).map(([path, load]) => [slugOf(path), load]));
const focusLoaderBySlug = new Map(Object.entries(focusLoaders).map(([path, load]) => [focusSlugOf(path), load]));

/** Stage ids that have a content file, in order: ["stage-0", "stage-1", …] */
export const STAGE_SLUGS: readonly string[] = [...loaderBySlug.keys()].sort((a, b) => Number(a.slice(6)) - Number(b.slice(6)));

/** Focus pages beside the path (same parts as a stage): ["tongues"]. Routed at "#/<slug>". */
export const FOCUS_SLUGS: readonly string[] = [...focusLoaderBySlug.keys()].sort();

/** Every routable content page. */
export const PAGE_SLUGS: readonly string[] = [...STAGE_SLUGS, ...FOCUS_SLUGS];

export interface SharedContent {
  site: Site;
  glossary: GlossaryEntry[];
  sources: PublicSource[];
  allowlist: Allowlist;
  stageSlugs: readonly string[];
  pageSlugs: readonly string[];
}

/** Validate the site-wide files. Throws ContentError. */
export function loadShared(raw: { site: unknown; glossary: unknown; sources: unknown } = { site: siteJson, glossary: glossaryJson, sources: sourcesJson }): SharedContent {
  const site = assertValid<Site>('site', raw.site, schemas.site);
  const glossary = assertValid<GlossaryEntry[]>('glossary', raw.glossary, schemas.glossary);
  const sources = assertValid<PublicSource[]>('public-sources', raw.sources, schemas.publicSources);
  const allowlist = createAllowlist(sources);
  const unlisted = findUnlisted(glossary, allowlist);
  if (unlisted.length) throw new ContentError('glossary references videos that are not on the public allowlist', unlisted);
  const wonderUnlisted = findUnlisted(site.ui.wonder, allowlist);
  if (wonderUnlisted.length) throw new ContentError('the wonder welcome references videos that are not on the public allowlist', wonderUnlisted);
  const wonderBad = collectQuotes(site.ui.wonder, 'site.ui.wonder').filter(({ quote }) => !quote.confirmed || formatStart(quote.start_s) !== quote.start);
  if (wonderBad.length) throw new ContentError('the wonder welcome has unconfirmed or mistimed quotes', wonderBad.map((x) => x.path));
  return { site, glossary, sources, allowlist, stageSlugs: STAGE_SLUGS, pageSlugs: PAGE_SLUGS };
}

/** Check one stage's raw JSON. Throws ContentError. */
export function checkStage(slug: string, raw: unknown, allowlist: Allowlist): Stage {
  const stage = assertValid<Stage>(slug, raw, schemas.stage);
  const problems = checkStageRules(slug, stage, FOCUS_SLUGS.includes(slug) || !slug.startsWith('stage-') ? 'focus' : 'stage');
  if (problems.length) throw new ContentError(`${slug} breaks content rules`, problems);
  const unlisted = findUnlisted(stage, allowlist);
  if (unlisted.length) throw new ContentError(`${slug} references videos that are not on the public allowlist`, unlisted);
  return stage;
}

/** Load (lazily) and check one stage. */
export async function loadStage(slug: string, allowlist: Allowlist): Promise<Stage> {
  const load = loaderBySlug.get(slug) ?? focusLoaderBySlug.get(slug);
  if (!load) throw new ContentError(`Unknown stage "${slug}"`);
  return checkStage(slug, await load(), allowlist);
}
