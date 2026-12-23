// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { loadShared } from '../../src/content/load';

const raw = JSON.parse(readFileSync(join(process.cwd(), 'content/site.json'), 'utf8')) as unknown;

describe('password screens: how to get the password', () => {
  const { site } = loadShared();
  it('both screens say who they are for and link to caveofmystery.org', () => {
    expect(site.ui.members.how?.text).toMatch(/School of the Empire \(SOTE\)/);
    expect(site.ui.healing.how?.text).toMatch(/Healer Course/);
    for (const how of [site.ui.members.how, site.ui.healing.how]) {
      expect(how?.url).toBe('https://caveofmystery.org');
      expect(how?.text).toMatch(/Discord server/);
    }
  });
  it('has no invite links', () => {
    const text = JSON.stringify([site.ui.members.how, site.ui.healing.how]);
    expect(text).not.toMatch(/discord\.(gg|com)|invite/i);
  });
  it('rejects a note that is not an https link', () => {
    const bad = JSON.parse(JSON.stringify(raw)) as { ui: { members: { how: { url: string } } } };
    bad.ui.members.how.url = 'http://caveofmystery.org';
    expect(() => loadShared({ site: bad, glossary: JSON.parse(readFileSync(join(process.cwd(), 'content/glossary.json'), 'utf8')), sources: JSON.parse(readFileSync(join(process.cwd(), 'content/public-sources.json'), 'utf8')) })).toThrow();
  });
});
