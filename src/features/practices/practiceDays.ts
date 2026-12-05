/** Remember which local days the visitor finished a practice (for a future "My progress" view). */

import type { Store } from '../../core/storage';
import { isStringArray } from '../../core/guards';
import { localDateKey } from '../../core/format';

export const DAYS_KEY = 'days';

export function readPracticeDays(store: Store): string[] {
  const raw = store.get(DAYS_KEY);
  return isStringArray(raw) ? raw : [];
}

export function logPracticeDay(store: Store, today: Date = new Date()): boolean {
  const days = readPracticeDays(store);
  const key = localDateKey(today);
  if (days.includes(key)) return true;
  return store.set(DAYS_KEY, [...days, key].slice(-400));
}
