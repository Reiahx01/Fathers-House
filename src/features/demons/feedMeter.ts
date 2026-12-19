/** Size of the shadow on the "Feed it or starve it" card: grows with what feeds it, shrinks with what starves it. Pure: unit tested. */

export function shadowSize(fed: number, starved: number): number {
  const s = 1 + 0.22 * Math.max(0, fed) - 0.18 * Math.max(0, starved);
  return Math.round(Math.min(2.2, Math.max(0.15, s)) * 100) / 100;
}
