/**
 * A countdown based on timestamps, not tick counting, so it stays accurate when a
 * phone dims the screen or the browser throttles background tabs.
 * Pure: `now` is injectable for tests.
 */
export function createCountdown(totalSeconds, now = () => Date.now()) {
  if (!(totalSeconds > 0)) throw new Error('timer: duration must be positive');
  const totalMs = totalSeconds * 1000;
  let remainingMs = totalMs;
  let endsAt = null;

  const api = {
    get running() {
      return endsAt !== null;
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
