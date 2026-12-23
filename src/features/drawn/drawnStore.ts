/**
 * "The Path, Drawn" picture book: what's kept on this device (the page you're on, the seven
 * lamps you've lit, and whether the book has been opened) plus small drawing helpers.
 * Pure: no React, no DOM. Unit tested in tests/unit/drawn.test.ts.
 */

import type { DrawnKind } from '../../content/types';

/** Every kind of page the book can draw (kinds.ts maps each to its component). */
export const DRAWN_KINDS: readonly DrawnKind[] = [
  'wonder', 'questions', 'letgo', 'lifted', 'presence', 'listen', 'dark', 'candle',
  'adoption', 'wayin', 'lampstand', 'lord', 'wisdom', 'counsel', 'knowledge', 'unlearn', 'classin',
  'imsety', 'hapi', 'duamutef', 'qebehsenuef', 'home',
];

export const PAGE_KEY = 'drawn:page';
export const LAMPS_KEY = 'drawn:lamps';
export const VISITED_KEY = 'drawn:visited';

/** The book's own colour key for the seven lamps (not his teaching), in Isaiah 11:2 order. */
export const SPIRIT_COLOURS: readonly string[] = ['#e0393e', '#f28a2e', '#f5cf3a', '#4cb35a', '#3d7fd6', '#5a4bb0', '#9b5bd1'];
export const LAMP_COUNT = 7;

/** A page number kept inside 0 … count-1 (junk becomes 0). */
export function clampPage(n: unknown, count: number): number {
  if (typeof n !== 'number' || !Number.isFinite(n) || count < 1) return 0;
  return Math.min(count - 1, Math.max(0, Math.trunc(n)));
}

/** Whatever is stored becomes exactly seven booleans (anything that isn't `true` is unlit). */
export function parseLamps(raw: unknown): boolean[] {
  const list = Array.isArray(raw) ? raw : [];
  return Array.from({ length: LAMP_COUNT }, (_, i) => list[i] === true);
}

/** Light one lamp (out-of-range indexes change nothing). Returns a new list. */
export function lightLamp(lamps: readonly boolean[], i: number): boolean[] {
  const next = parseLamps(lamps);
  if (Number.isInteger(i) && i >= 0 && i < LAMP_COUNT) next[i] = true;
  return next;
}

export const litCount = (lamps: readonly boolean[]): number => lamps.filter((x) => x === true).length;

export const parseVisited = (raw: unknown): boolean => raw === true;

/** Which way a page turn slides in: forward (or wrapping back to page 1 from the end) is "next". */
export function turnDirection(from: number, to: number, count: number): 'next' | 'back' {
  if (count > 1 && from === count - 1 && to === 0) return 'next';
  return to < from ? 'back' : 'next';
}

/** The stored page, as a number (or 0). Clamped again once the page count is known. */
export const parsePage = (raw: unknown): number => (typeof raw === 'number' && Number.isFinite(raw) && raw >= 0 ? Math.trunc(raw) : 0);

/** A small seeded random generator, so drawings look hand-placed but stay the same every visit. */
export function seeded(seed: number): () => number {
  let s = Math.max(1, Math.trunc(seed)) % 2147483647;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

/** A wobbly five-pointed star path centred on (cx, cy). */
export function starPath(cx: number, cy: number, r: number, rnd: () => number): string {
  let d = '';
  for (let i = 0; i < 10; i++) {
    const a = (Math.PI / 5) * i - Math.PI / 2;
    const rr = (i % 2 ? r * 0.45 : r) * (0.85 + rnd() * 0.3);
    d += `${i ? 'L' : 'M'}${(cx + rr * Math.cos(a)).toFixed(1)} ${(cy + rr * Math.sin(a)).toFixed(1)}`;
  }
  return `${d}Z`;
}

/** A candle-flame path whose base sits at (x, y); `sc` scales it (1 = 54 units tall). */
export function flamePath(x: number, y: number, sc = 1): string {
  return `M${x} ${y} C${x - 14 * sc} ${y - 16 * sc} ${x - 8 * sc} ${y - 36 * sc} ${x} ${y - 54 * sc} C${x + 8 * sc} ${y - 36 * sc} ${x + 14 * sc} ${y - 16 * sc} ${x} ${y}Z`;
}

export type Point = readonly [number, number];

/** A point on a quadratic Bézier curve p0 → p2 (control p1) at t in 0 … 1. */
export function quadPoint(p0: Point, p1: Point, p2: Point, t: number): [number, number] {
  const u = 1 - t;
  return [u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]];
}

/** A point along a polyline at t in 0 … 1 (equal time per segment). */
export function alongPoints(pts: readonly Point[], t: number): [number, number] {
  const first = pts[0];
  if (!first) return [0, 0];
  if (pts.length < 2) return [first[0], first[1]];
  const n = pts.length - 1;
  const k = Math.min(1, Math.max(0, t)) * n;
  const i = Math.min(n - 1, Math.floor(k));
  const a = pts[i] ?? first;
  const b = pts[i + 1] ?? a;
  const f = k - i;
  return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
}

/** Ease-out (cubic): fast start, gentle landing. */
export const easeOut = (t: number): number => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);

/** Linear blend of two numbers. */
export const mix = (a: number, b: number, t: number): number => a + (b - a) * t;

/** Whole seconds left on a countdown (never below 0). */
export const secondsLeft = (durationMs: number, elapsedMs: number): number => Math.max(0, Math.ceil((durationMs - elapsedMs) / 1000));
