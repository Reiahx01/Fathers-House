/** Today's gathering ticks for the energies page. Pure: unit tested. Stored as "YYYY-MM-DD|world|i" → true. */

const KEEP_DAYS = 14;

export function dayKey(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

const tickKey = (day: string, world: string, i: number) => `${day}|${world}|${i}`;

export function isTicked(ticks: Record<string, boolean>, day: string, world: string, i: number): boolean {
  return ticks[tickKey(day, world, i)] === true;
}

export function countFor(ticks: Record<string, boolean>, day: string, world: string): number {
  const prefix = `${day}|${world}|`;
  return Object.keys(ticks).filter((k) => k.startsWith(prefix) && ticks[k] === true).length;
}

/** Set or clear one tick, and drop ticks older than KEEP_DAYS. */
export function setTick(ticks: Record<string, boolean>, day: string, world: string, i: number, on: boolean, now: Date): Record<string, boolean> {
  const oldest = new Date(now.getTime() - KEEP_DAYS * 86400000);
  const cutoff = dayKey(oldest);
  const next: Record<string, boolean> = {};
  for (const [k, v] of Object.entries(ticks)) if (v === true && k.slice(0, 10) >= cutoff) next[k] = true;
  const key = tickKey(day, world, i);
  if (on) next[key] = true;
  else delete next[key];
  return next;
}

/** 0..1: how full the scene glows. */
export function fillOf(count: number, total: number): number {
  return total > 0 ? Math.min(1, Math.max(0, count / total)) : 0;
}
