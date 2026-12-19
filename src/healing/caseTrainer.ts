/** Case trainer scoring. Pure: unit tested. */

import type { HealCase } from './types';

/** One answer per question: the option first picked (its index) and whether it was right. */
export interface CaseAnswer {
  first: number;
  firstOk: boolean;
}

/** How many questions were answered right on the first try. */
export const firstTryScore = (answers: (CaseAnswer | undefined)[]): number => answers.filter((a) => a?.firstOk).length;

/** A case is usable if every question has at least one right option. */
export const isPlayable = (c: HealCase): boolean => c.steps.length > 0 && c.steps.every((s) => s.options.some((o) => o.ok));
