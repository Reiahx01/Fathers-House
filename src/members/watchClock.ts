/** Which of the eight watches a time falls in. Pure: unit tested. */

export interface WatchKind {
  from: number;
  name: string;
}

/** The kind whose 3-hour window (a.m. or p.m.) contains `hour`, plus minutes left in it. */
export function watchAt<T extends WatchKind>(kinds: readonly T[], hour: number, minute: number): { kind: T | undefined; left: number; start: number } {
  const h = ((hour % 24) + 24) % 24;
  for (const k of kinds) {
    for (const s of [k.from % 24, (k.from + 12) % 24]) {
      const off = (h - s + 24) % 24;
      if (off < 3) return { kind: k, left: (3 - off) * 60 - minute, start: s };
    }
  }
  return { kind: undefined, left: 0, start: h };
}

/** "6 p.m." style label for an hour 0-23. */
export function hourLabel(h: number): string {
  const x = ((h % 24) + 24) % 24;
  const n = x % 12 === 0 ? 12 : x % 12;
  return `${n} ${x < 12 ? 'a.m.' : 'p.m.'}`;
}

/** Is this the first watch of the Hebrew day (6-9 p.m.)? */
export const isFirstWatch = (start: number): boolean => start === 18;
