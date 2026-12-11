/** A live clock for the eight watches: which watch it is now on this device, what it's for, and what's next. */

import { useEffect, useState } from 'react';
import { template } from '../core/format';
import { hourLabel, isFirstWatch, watchAt } from './watchClock';
import type { WatchClockData } from './types';

export function WatchClock({ data }: { data: WatchClockData }) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(id);
  }, []);
  const cur = watchAt(data.kinds, now.getHours(), now.getMinutes());
  const nextStart = (cur.start + 3) % 24;
  const next = watchAt(data.kinds, nextStart, 0).kind;
  const h = Math.floor(cur.left / 60);
  const m = cur.left % 60;
  return (
    <section className="card wc" aria-labelledby="wc-h">
      <h2 id="wc-h">{data.heading}</h2>
      <p className="small">{data.lead}</p>
      <div className="wc-dial" role="list">
        {[18, 21, 0, 3, 6, 9, 12, 15].map((s) => {
          const k = watchAt(data.kinds, s, 0).kind;
          const on = s === cur.start;
          return (
            <div key={s} role="listitem" className={`wc-seg${on ? ' on' : ''}`} aria-current={on ? 'true' : undefined}>
              <span className="wc-time">
                {hourLabel(s)}–{hourLabel((s + 3) % 24)}
              </span>
              <span className="wc-name">
                <span aria-hidden="true">{k?.emoji} </span>
                {k?.name}
              </span>
            </div>
          );
        })}
      </div>
      {cur.kind ? (
        <div className="wc-now" aria-live="polite">
          <p className="kicker">{template(data.now, { from: hourLabel(cur.start), to: hourLabel(nextStart), h, m })}</p>
          <p className="wc-big">
            <span aria-hidden="true">{cur.kind.emoji} </span>
            {cur.kind.name}
          </p>
          <p>{cur.kind.use}</p>
          {isFirstWatch(cur.start) ? <p className="small">{data.first}</p> : null}
          {next ? <p className="small">{template(data.next, { name: next.name, at: hourLabel(nextStart) })}</p> : null}
        </div>
      ) : null}
      <p className="small">{data.note}</p>
    </section>
  );
}
