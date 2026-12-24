import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { cardId, filterPeople, fold, isFiltered, matches, NO_FILTER, toggleOpen } from '../../src/features/witnesses/witnessesStore';
import { checkWitnessRules } from '../../src/content/witnessRules';
import { parseHash, witnessFromHash, witnessHref } from '../../src/app/router';
import { checkStageRules } from '../../src/content/rules';
import type { Stage, Witness, WitnessesCopy } from '../../src/content/types';

const page = JSON.parse(readFileSync(join(process.cwd(), 'content/focus/witnesses.json'), 'utf8')) as Stage;
const cfg = page.page.sections.witnesses as WitnessesCopy;
const labels = new Map(cfg.gift_list.map((g) => [g.id, g.label]));

const person = (over: Partial<Witness>): Witness => ({
  slug: 'x', row: 'historical', name: 'Teresa of Ávila', years: '1515–1582', place: 'Ávila, Spain', blurb: 'Raptures.',
  gifts: ['trance', 'levitation'], says: [], abilities: [], story: '', flags: [], deeper: [], ...over,
});

describe('witnesses search and filters', () => {
  it('folds accents and punctuation', () => {
    expect(fold('Ávila!  Spain')).toBe('avila spain');
  });
  it('matches every word of the search, in any order, without accents', () => {
    const t = person({});
    expect(matches(t, { ...NO_FILTER, query: 'avila teresa' }, labels)).toBe(true);
    expect(matches(t, { ...NO_FILTER, query: 'teresa wesley' }, labels)).toBe(false);
  });
  it('searches gift labels too', () => {
    expect(matches(person({}), { ...NO_FILTER, query: 'levitation' }, labels)).toBe(true);
  });
  it('filters by row and by gift', () => {
    const all = cfg.people;
    const living = filterPeople(all, { ...NO_FILTER, row: 'living' }, labels);
    expect(living.map((p) => p.slug)).toEqual(['ian-clayton', 'nancy-coen', 'justin-abraham', 'bruce-allen']);
    const animals = filterPeople(all, { ...NO_FILTER, gift: 'animals' }, labels).map((p) => p.slug);
    expect(animals).toContain('francis-of-assisi');
    expect(animals).toContain('martin-de-porres');
    expect(filterPeople(all, NO_FILTER, labels)).toHaveLength(all.length);
  });
  it('knows when a filter is on', () => {
    expect(isFiltered(NO_FILTER)).toBe(false);
    expect(isFiltered({ ...NO_FILTER, query: '  ' })).toBe(false);
    expect(isFiltered({ ...NO_FILTER, gift: 'fire' })).toBe(true);
  });
  it('toggles open cards without changing the old set', () => {
    const a = new Set<string>();
    const b = toggleOpen(a, 'enoch');
    expect(a.size).toBe(0);
    expect(b.has('enoch')).toBe(true);
    expect(toggleOpen(b, 'enoch').has('enoch')).toBe(false);
    expect(cardId('enoch')).toBe('w-enoch');
  });
});

describe('witness deep links', () => {
  const slugs = ['stage-0', 'witnesses', 'prayer'];
  it('builds and reads "#/witnesses/<slug>"', () => {
    expect(witnessHref('elijah')).toBe('#/witnesses/elijah');
    expect(witnessFromHash('#/witnesses/elijah')).toBe('elijah');
    expect(witnessFromHash('#/witnesses/elijah/')).toBe('elijah');
    expect(witnessFromHash('#/witnesses')).toBeNull();
    expect(witnessFromHash('#/witnesses/Bad Slug')).toBeNull();
  });
  it('routes a card link to the witnesses page, and nothing else', () => {
    expect(parseHash('#/witnesses/elijah', slugs)).toEqual({ kind: 'stage', slug: 'witnesses' });
    expect(parseHash('#/witnesses', slugs)).toEqual({ kind: 'stage', slug: 'witnesses' });
    expect(parseHash('#/prayer/elijah', slugs)).toEqual({ kind: 'not-found' });
    expect(parseHash('#/witnesses/a/b', slugs)).toEqual({ kind: 'not-found' });
  });
});

describe('witnesses content', () => {
  it('passes the page rules', () => {
    expect(checkStageRules('witnesses', page, 'focus')).toEqual([]);
  });
  it('has the three rows and unique slugs', () => {
    expect(cfg.rows.map((r) => r.id)).toEqual(['historical', 'biblical', 'living']);
    const slugs = cfg.people.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });
  it('has a file for every portrait', () => {
    for (const p of cfg.people) {
      if (p.portrait) expect(existsSync(join(process.cwd(), 'public/art/witnesses', p.portrait.file)), p.slug).toBe(true);
    }
  });
  it('gives historical and biblical witnesses detailed gifts with an evidence label', () => {
    for (const p of cfg.people.filter((x) => x.row !== 'living')) {
      expect(p.abilities.length, p.slug).toBeGreaterThanOrEqual(3);
      for (const a of p.abilities) expect(cfg.evidence[a.evidence], `${p.slug} ${a.title}`).toBeTruthy();
    }
  });
  it('keeps living teachers to his words', () => {
    for (const p of cfg.people.filter((x) => x.row === 'living')) {
      expect(p.portrait, p.slug).toBeUndefined();
      expect(p.abilities, p.slug).toEqual([]);
      expect(p.says.length, p.slug).toBeGreaterThan(0);
    }
  });
  it('catches a broken section', () => {
    const bad: WitnessesCopy = { ...cfg, people: [{ ...cfg.people[0]!, gifts: ['nope'], deeper: [{ label: 'x', url: 'http://example.org' }] }] };
    const problems = checkWitnessRules('witnesses', bad).join(' ');
    expect(problems).toMatch(/unknown gift "nope"/);
    expect(problems).toMatch(/must be https/);
    const living: WitnessesCopy = { ...cfg, people: [{ ...cfg.people[0]!, row: 'living' }] };
    expect(checkWitnessRules('witnesses', living).join(' ')).toMatch(/living teachers carry only/);
  });
});
