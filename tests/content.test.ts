// @vitest-environment node
/** Every content file must pass the same checks the browser runs (and a few more). */
import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { checkStage, FOCUS_SLUGS, loadShared, PAGE_SLUGS, STAGE_SLUGS } from '../src/content/load';
import { collectQuotes } from '../src/content/rules';
import { parseClock } from '../src/core/format';
import type { Stage } from '../src/content/types';

// Vitest runs from the repo root.
const root = process.cwd();
const readJson = (rel: string): unknown => JSON.parse(readFileSync(join(root, rel), 'utf8'));
const shared = loadShared();
const stageFiles = readdirSync(join(root, 'content/stages')).filter((f) => f.endsWith('.json'));
const focusFiles = readdirSync(join(root, 'content/focus')).filter((f) => f.endsWith('.json'));
const contentFiles = [...stageFiles.map((f) => `stages/${f}`), ...focusFiles.map((f) => `focus/${f}`)];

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
  it('every focus page is discovered and linked from the menu', () => {
    expect(FOCUS_SLUGS).toEqual(focusFiles.map((f) => f.replace('.json', '')).sort());
    const extras = (shared.site.ui.nav.extras ?? []).map((s) => s.slug);
    for (const slug of FOCUS_SLUGS) expect(extras).toContain(slug);
  });
});

describe('pronunciation clips', () => {
  it('are short, end after they start, and only use public videos', () => {
    const withSay = shared.glossary.filter((e) => e.say);
    expect(withSay.length).toBeGreaterThanOrEqual(10);
    for (const e of withSay) {
      const s = e.say!;
      expect(shared.allowlist.has(s.youtube_id), e.term).toBe(true);
      expect(s.end_s - s.start_s, e.term).toBeGreaterThan(0);
      expect(s.end_s - s.start_s, e.term).toBeLessThanOrEqual(10);
    }
  });
});

describe.each(contentFiles)('%s', (file) => {
  const slug = file.replace(/^.*\//, '').replace('.json', '');
  const raw = readJson(`content/${file}`);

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

describe('"go further" cards', () => {
  // Members sections that a public card may point to (see src/members/route.ts and MembersArea.tsx).
  const MEMBERS_TARGETS = [
    'members/nine', 'members/heaven', 'members/manifestation', 'members/warfare',
    'members/times-seasons', 'members/tongues', 'members/presence', 'members/temple', 'members/energy', 'members/christhood',
  ];
  it.each(contentFiles)('%s points only to real pages, with no duplicates', (file) => {
    const stage = readJson(`content/${file}`) as Stage;
    const links = stage.intro.links ?? [];
    expect(new Set(links.map((l) => l.to)).size).toBe(links.length);
    for (const l of links) {
      if (l.members) expect(MEMBERS_TARGETS, l.to).toContain(l.to);
      else expect(PAGE_SLUGS, l.to).toContain(l.to);
      expect(l.to.startsWith('members/'), l.to).toBe(l.members === true);
    }
  });
  it('no intro still points to pages "in the path menu" or "beside the path" in prose', () => {
    for (const file of contentFiles) {
      const stage = readJson(`content/${file}`) as Stage;
      for (const p of stage.intro.guide) expect(p, file).not.toMatch(/path menu|page beside the path|Mentorship students|, see the .* page|has the flashlight practice/);
    }
  });
});
