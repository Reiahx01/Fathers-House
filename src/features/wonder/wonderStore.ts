/** The "let your mind wonder" welcome: shown once as a modal, then kept as a bar at the bottom. Pure: unit tested. */

export const WONDER_KEY = 'wonder:seen';

/** Only a stored `true` means the welcome was already closed on this device. */
export const parseSeen = (raw: unknown): boolean => raw === true;

/** Next quote index, wrapping round. */
export const nextQuote = (i: number, n: number): number => (n > 0 ? (i + 1) % n : 0);

/** Star positions for the sky art: deterministic (same every visit), x/y in 0–1, r in px, some twinkle. */
export function starField(count: number, seed = 7): { x: number; y: number; r: number; twinkle: boolean; delay: number }[] {
  let s = seed >>> 0 || 1;
  const rnd = () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
  const out: { x: number; y: number; r: number; twinkle: boolean; delay: number }[] = [];
  for (let k = 0; k < count; k++) {
    const x = rnd();
    const y = Math.pow(rnd(), 1.4); // a few more stars high in the sky
    const big = rnd();
    out.push({ x, y, r: big > 0.93 ? 1.9 : big > 0.7 ? 1.25 : 0.75, twinkle: rnd() > 0.6, delay: Math.round(rnd() * 4000) });
  }
  return out;
}
