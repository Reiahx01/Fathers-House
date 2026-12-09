/** Healing sub-routes: "#/healing" (home) and "#/healing/<part>". Pure: unit tested. */

export const HEALING_PARTS = ['foundations', 'how-to-heal', 'exercises', 'body', 'practice'] as const;
export type HealingPart = (typeof HEALING_PARTS)[number];

export type HealingRoute = { page: 'home' } | { page: 'part'; id: HealingPart } | { page: 'missing' };

const isPart = (x: string): x is HealingPart => (HEALING_PARTS as readonly string[]).includes(x);

export function parseHealingPath(path: string): HealingRoute {
  const parts = path.split('/').filter(Boolean);
  if (!parts.length) return { page: 'home' };
  const [a] = parts;
  if (parts.length === 1 && a && isPart(a)) return { page: 'part', id: a };
  return { page: 'missing' };
}

export const healingHref = (part = ''): string => (part ? `#/healing/${part}` : '#/healing');
