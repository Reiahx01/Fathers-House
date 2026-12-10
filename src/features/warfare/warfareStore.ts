/** Saved warfare-page choices, kept on this device only. Pure: unit tested. */

import { isRecord } from '../../core/guards';

export interface RankEntry {
  at: string;
  tier: string;
}

export const MAX_RANK_LOG = 50;

/** The rank history, cleaned (unknown tiers and junk dropped), newest first. */
export function parseRankLog(raw: unknown, tiers: readonly string[]): RankEntry[] {
  if (!Array.isArray(raw)) return [];
  const ok = new Set(tiers);
  const out: RankEntry[] = [];
  for (const r of raw) {
    if (isRecord(r) && typeof r.at === 'string' && !Number.isNaN(Date.parse(r.at)) && typeof r.tier === 'string' && ok.has(r.tier)) out.push({ at: r.at, tier: r.tier });
  }
  return out.sort((a, b) => b.at.localeCompare(a.at)).slice(0, MAX_RANK_LOG);
}

/** Add a change to the log, unless it's the same tier as the latest entry. */
export function logRank(log: RankEntry[], tier: string, now: Date): RankEntry[] {
  if (log[0]?.tier === tier) return log;
  return [{ at: now.toISOString(), tier }, ...log].slice(0, MAX_RANK_LOG);
}

/** Score for the flip-card game: how many answered, how many right. */
export function scoreOf(answers: Record<string, string>, key: Record<string, string>): { done: number; right: number } {
  let done = 0;
  let right = 0;
  for (const [id, pick] of Object.entries(answers)) {
    if (!(id in key)) continue;
    done += 1;
    if (key[id] === pick) right += 1;
  }
  return { done, right };
}

/** Armor pieces not yet on, in order. */
export const missingPieces = (ids: readonly string[], on: Record<string, boolean>): string[] => ids.filter((id) => !on[id]);
