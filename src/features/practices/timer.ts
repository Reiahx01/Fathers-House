/**
 * A countdown based on timestamps, not tick counting, so it stays accurate when a
 * phone dims the screen or the browser throttles background tabs. Pure: `now` is injectable.
 */

export interface Countdown {
  readonly running: boolean;
  readonly started: boolean;
  start(): void;
  pause(): void;
  remainingSeconds(): number;
  progress(): number;
  done(): boolean;
}

export function createCountdown(totalSeconds: number, now: () => number = () => Date.now()): Countdown {
  if (!(totalSeconds > 0)) throw new Error('timer: duration must be positive');
  const totalMs = totalSeconds * 1000;
  let remainingMs = totalMs;
  let endsAt: number | null = null;

  const api: Countdown = {
    get running() {
      return endsAt !== null;
    },
    get started() {
      return endsAt !== null || remainingMs < totalMs;
    },
    start() {
      if (endsAt === null && remainingMs > 0) endsAt = now() + remainingMs;
    },
    pause() {
      if (endsAt !== null) {
        remainingMs = Math.max(0, endsAt - now());
        endsAt = null;
      }
    },
    remainingSeconds() {
      const ms = endsAt === null ? remainingMs : Math.max(0, endsAt - now());
      return ms / 1000;
    },
    progress() {
      return 1 - api.remainingSeconds() / totalSeconds;
    },
    done() {
      return api.remainingSeconds() <= 0;
    },
  };
  return api;
}
