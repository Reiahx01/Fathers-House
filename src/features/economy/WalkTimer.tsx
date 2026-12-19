/** A small chiming timer for the quiet and rest steps of the walk. */

import { useState } from 'react';
import { formatClock } from '../../core/format';
import { useChimeTimer } from '../../hooks/useChimeTimer';
import { useWakeLock } from '../../hooks/useWakeLock';

export function WalkTimer({ seconds, labels }: { seconds: number; labels: { start: string; pause: string; resume: string; timer_label: string; done: string } }) {
  const [done, setDone] = useState(false);
  const { remaining, running, started, toggle } = useChimeTimer(seconds, () => setDone(true));
  useWakeLock(running);
  return (
    <>
      <div className="row row-center">
        <span className="clock" role="timer" aria-label={labels.timer_label}>
          {formatClock(remaining)}
        </span>
        <button className="ghost" type="button" onClick={toggle}>
          {running ? labels.pause : started ? labels.resume : labels.start}
        </button>
      </div>
      <p className="small h-center" role="status">
        {done ? labels.done : ''}
      </p>
    </>
  );
}
