/** Christhood page helpers. Pure: unit tested. */

/** Percent positions of the seven court slots on the cube (matches the SVG geometry). */
export const SLOTS: Readonly<Record<string, { x: number; y: number }>> = {
  center: { x: 50, y: 50 },
  top: { x: 50, y: 16.7 },
  ur: { x: 78.9, y: 33.3 },
  lr: { x: 78.9, y: 66.7 },
  bottom: { x: 50, y: 83.3 },
  ll: { x: 21.1, y: 66.7 },
  ul: { x: 21.1, y: 33.3 },
};

/** Count of true flags among the given ids. */
export function countOf(flags: Record<string, boolean>, ids: readonly string[]): number {
  return ids.filter((id) => flags[id] === true).length;
}

/** 0..1 progress, clamped. */
export function progress(done: number, total: number): number {
  return total > 0 ? Math.min(1, Math.max(0, done / total)) : 0;
}

/** Score answers (question index -> chosen option) against the answer key. */
export function score(answers: Record<string, string>, key: readonly number[]): number {
  return key.reduce((n, a, i) => (answers[String(i)] === String(a) ? n + 1 : n), 0);
}
