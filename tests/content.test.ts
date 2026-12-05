/** Every content file must pass the same checks the browser runs (and a few more). */
import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkStage, loadShared, STAGE_SLUGS } from '../src/content/load';
import { collectQuotes } from '../src/content/rules';
import { parseClock } from '../src/core/format';
import type { Stage } from '../src/content/types';

const root = fileURLToPath(new URL('..', import.meta.url));
const readJson = (rel: string): unknown => JSON.parse(readFileSync(join(root, rel), 'utf8'));
const shared = loadShared();
const stageFiles = readdirSync(join(root, 'content/stages')).filter((f) => f.endsWith('.json'));

describe('shared content', () => {
  it('site, glossary and allowlist are valid', () => {
    expect(shared.site.site_name).toBeTruthy();
    expect(shared.allowlist.size).toBeGreaterThan(0);
  });
  it('the allowlist has no duplicates', () => {
    const ids = shared.sources.map((s) => s.youtube_id);
    expect(new Set(ids).size).toBe(ids.length);
  });
  it('every stage file is discovered and in the menu', () => {
    expect(STAGE_SLUGS).toEqual(stageFiles.map((f) => f.replace('.json', '')).sort());
    const navSlugs = shared.site.ui.nav.stages.map((s) => s.slug);
    for (const slug of STAGE_SLUGS) expect(navSlugs).toContain(slug);
  });
});

describe.each(stageFiles)('%s', (file) => {
  const slug = file.replace('.json', '');
  const raw = readJson(`content/stages/${file}`);

  it('passes schema, rules and the public-source allowlist', () => {
    expect(() => checkStage(slug, raw, shared.allowlist)).not.toThrow();
  });

  it('uses each quoted video title as listed in public-sources.json', () => {
    const titles = new Map(shared.sources.map((s) => [s.youtube_id, s.title]));
    for (const { path, quote } of collectQuotes(raw, slug)) {
      expect(titles.get(quote.youtube_id), path).toBe(quote.video_title);
    }
  });

  it('has practices whose step timers fit their stated length', () => {
    const stage = raw as Stage;
    for (const p of stage.practices) {
      for (const key of ['short', 'deeper'] as const) {
        const secs = p[key].steps.reduce((t, s) => t + (s.timer ? parseClock(s.timer) : 0), 0);
        expect(secs / 60, `${slug} ${p.id} ${key}`).toBeLessThanOrEqual(p[key].minutes * 1.25 + 1);
      }
    }
  });
});
