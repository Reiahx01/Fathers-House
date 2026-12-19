/** The look of each "world" an exercise works in (a UI choice, not his teaching). */

const ART: Record<string, { emoji: string; hue: string }> = {
  Natural: { emoji: '⚡', hue: '#f2c46b' },
  Soul: { emoji: '💗', hue: '#ff8fb1' },
  Spirit: { emoji: '🕊️', hue: '#9ad1ff' },
  Any: { emoji: '🌀', hue: '#6fcf97' },
};

export const worldArt = (world: string): { emoji: string; hue: string } => ART[world] ?? { emoji: '✨', hue: '#c3a6ff' };

/** The worlds in first-seen order. */
export const worldsOf = (list: { world: string }[]): string[] => [...new Set(list.map((e) => e.world))];

/** "2–5 min" from an exercise's minute choices. */
export const minuteRange = (m: number[]): string => {
  if (!m.length) return '';
  const lo = Math.min(...m);
  const hi = Math.max(...m);
  return lo === hi ? `${lo}` : `${lo}–${hi}`;
};
