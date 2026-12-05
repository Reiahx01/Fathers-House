/** Small pure helpers. No DOM, no globals: safe to unit test. */

/** "2:00" -> 120. Accepts "m:ss" or "h:mm:ss". */
export function parseClock(text: string): number {
  const parts = String(text)
    .split(':')
    .map((p) => Number.parseInt(p, 10));
  if (parts.length < 2 || parts.some((n) => !Number.isFinite(n) || n < 0)) {
    throw new Error(`format: bad clock value "${text}"`);
  }
  return parts.reduce((total, n) => total * 60 + n, 0);
}

/** 125 -> "02:05". Rounds up so a timer never shows 00:00 early. */
export function formatClock(seconds: number): string {
  const total = Math.max(0, Math.ceil(seconds));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

/** 384 -> "6:24", 3725 -> "1:02:05" (the style used for video start times). */
export function formatStart(seconds: number): string {
  const total = Math.max(0, Math.floor(seconds));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = String(total % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${s}` : `${m}:${s}`;
}

/** template("Step {i} of {n}", { i: 1, n: 5 }) -> "Step 1 of 5". Unknown keys stay as-is. */
export function template(text: string, vars: Readonly<Record<string, string | number>>): string {
  return String(text).replace(/\{(\w+)\}/g, (match, key: string) => (key in vars ? String(vars[key]) : match));
}

/** Local calendar date as YYYY-MM-DD (not UTC, so "today" matches the visitor's day). */
export function localDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
