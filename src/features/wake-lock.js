/** Keep the screen on during a timed step, where the browser supports it. */

export function createWakeLock(nav = globalThis.navigator) {
  let lock = null;
  let wanted = false;

  async function acquire() {
    if (!wanted || lock || !nav?.wakeLock) return;
    try {
      lock = await nav.wakeLock.request('screen');
      lock.addEventListener('release', () => (lock = null));
    } catch {
      lock = null;
    }
  }

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') acquire();
  });

  return {
    on() {
      wanted = true;
      acquire();
    },
    off() {
      wanted = false;
      lock?.release().catch(() => {});
      lock = null;
    },
  };
}
