/** Content rules for the Cloud of Witnesses section (page.sections.witnesses). Pure: used by rules.ts and tests. */

import type { WitnessesCopy } from './types';

const SLUG = /^[a-z0-9-]+$/;
const FILE = /^[a-z0-9-]+\.jpg$/;
const HTTPS = /^https:\/\/[a-z0-9.-]+(\/\S*)?$/;
const ROWS = ['historical', 'biblical', 'living'] as const;
const EVIDENCE = ['own', 'witnesses', 'church', 'legend', 'nelson', 'scripture'] as const;
const MARKS = ['ok', 'no', 'claim', 'his', 'legend'] as const;

/** Problems with the witnesses section; empty means fine. */
export function checkWitnessRules(name: string, cfg: WitnessesCopy): string[] {
  const out: string[] = [];
  const at = `${name}: witnesses`;
  if (!Array.isArray(cfg.people) || cfg.people.length === 0) return [`${at} has no people`];
  for (const r of ROWS) if (!cfg.rows.some((x) => x.id === r)) out.push(`${at}: row "${r}" is missing`);
  for (const e of EVIDENCE) if (!cfg.evidence?.[e]) out.push(`${at}: evidence label "${e}" is missing`);
  for (const m of MARKS) if (!cfg.marks?.[m]) out.push(`${at}: mark label "${m}" is missing`);
  const gifts = new Set(cfg.gift_list.map((g) => g.id));
  if (gifts.size !== cfg.gift_list.length) out.push(`${at}: duplicate gift ids`);
  const slugs = new Set<string>();
  const used = new Set<string>();
  for (const p of cfg.people) {
    const here = `${at}.${p.slug}`;
    if (!SLUG.test(p.slug)) out.push(`${here}: bad slug`);
    if (slugs.has(p.slug)) out.push(`${here}: duplicate slug`);
    slugs.add(p.slug);
    if (!cfg.rows.some((r) => r.id === p.row)) out.push(`${here}: unknown row "${p.row}"`);
    if (!p.name || !p.blurb) out.push(`${here}: needs a name and a blurb`);
    if (p.says.length === 0) out.push(`${here}: needs at least one of his quotes`);
    for (const g of p.gifts) {
      if (!gifts.has(g)) out.push(`${here}: unknown gift "${g}"`);
      used.add(g);
    }
    for (const a of p.abilities) if (!(EVIDENCE as readonly string[]).includes(a.evidence)) out.push(`${here}: unknown evidence "${a.evidence}"`);
    for (const f of p.flags) if (!(MARKS as readonly string[]).includes(f.mark)) out.push(`${here}: unknown mark "${f.mark}"`);
    for (const l of p.deeper) if (!HTTPS.test(l.url)) out.push(`${here}: link must be https: ${l.url}`);
    if (p.portrait) {
      if (!FILE.test(p.portrait.file)) out.push(`${here}: bad portrait file name`);
      if (!HTTPS.test(p.portrait.source)) out.push(`${here}: portrait source must be https`);
      if (!p.portrait.alt || !p.portrait.licence || !p.portrait.author) out.push(`${here}: portrait needs alt text, author and licence`);
    }
    // Living teachers: only Nelson's words. No photos, no ability claims, no biography.
    if (p.row === 'living' && (p.portrait || p.abilities.length || p.story || p.flags.length)) out.push(`${here}: living teachers carry only his quotes and one line`);
  }
  for (const g of gifts) if (!used.has(g)) out.push(`${at}: gift "${g}" is listed but nobody has it`);
  return out;
}
