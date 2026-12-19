/**
 * The eight watches as an illustrated 24-hour dial: four kinds of grace, each twice a day, a live hand,
 * your sleep and work hours shaded, which watches fit your day, overlap times, and a week tracker.
 */

import { useEffect, useId, useState } from 'react';
import { ToggleButton } from '../../components/ToggleButton';
import { useStoredState } from '../../hooks/useStoredState';
import { template } from '../../core/format';
import { hourLabel, watchAt } from '../watchClock';
import { freeHours, overlapHours, parseHours, parseWeek, WATCH_STARTS, watchFit, weekStart } from '../timesStore';
import type { TimesData, WatchClockData } from '../types';

const C = 160;
const deg = (h: number) => (h / 24) * 360;
const pt = (a: number, r: number) => {
  const t = ((a - 90) * Math.PI) / 180;
  return [C + r * Math.cos(t), C + r * Math.sin(t)] as const;
};
function arc(h0: number, h1: number, r1: number, r2: number, gap = 0.6): string {
  const a = deg(h0) + gap;
  const b = deg(h1) - gap;
  const large = b - a > 180 ? 1 : 0;
  const [x1, y1] = pt(a, r2);
  const [x2, y2] = pt(b, r2);
  const [x3, y3] = pt(b, r1);
  const [x4, y4] = pt(a, r1);
  return `M${x1} ${y1} A${r2} ${r2} 0 ${large} 1 ${x2} ${y2} L${x3} ${y3} A${r1} ${r1} 0 ${large} 0 ${x4} ${y4} Z`;
}
const KIND_CLASS: Record<number, string> = { 6: 'k-play', 9: 'k-free', 0: 'k-study', 3: 'k-spirit' };
const HOURS = Array.from({ length: 24 }, (_, h) => h);

export function WatchDial({ clock, d, L }: { clock: WatchClockData; d: TimesData; L: (k: string, v?: Record<string, string | number>) => string }) {
  const base = useId();
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(id);
  }, []);
  const cur = watchAt(clock.kinds, now.getHours(), now.getMinutes());
  const [sel, setSel] = useState<number | null>(null);
  const shown = sel ?? cur.start;
  const kind = watchAt(clock.kinds, shown, 0).kind;
  const [rawSleep, setSleep] = useStoredState<unknown>('m:times:sleep', (r) => r);
  const [rawWork, setWork] = useStoredState<unknown>('m:times:work', (r) => r);
  const sleep = parseHours(rawSleep, [23, 7]);
  const work = parseHours(rawWork, [0, 0]);
  const free = freeHours(sleep, work);
  const week = weekStart(now);
  const [rawWeek, setWeek] = useStoredState<unknown>('m:times:week', (r) => r);
  const done = parseWeek(rawWeek, week);
  const doneN = WATCH_STARTS.filter((s) => done[String(s)]).length;
  const fits = WATCH_STARTS.filter((s) => watchFit(free, s) === 1);
  const overlaps = overlapHours(free);
  const gather = d.gathering.find((g) => g.from === shown % 12);
  const [hx, hy] = pt(deg(now.getHours() + now.getMinutes() / 60), 132);
  const hourSel = (id: string, label: string, val: number, on: (n: number) => void) => (
    <label className="tm-hour" htmlFor={id}>
      <span>{label}</span>
      <select id={id} value={val} onChange={(e) => on(Number(e.target.value))}>
        {HOURS.map((h) => (
          <option key={h} value={h}>
            {hourLabel(h)}
          </option>
        ))}
      </select>
    </label>
  );
  return (
    <div className="card tm-watch">
      <div className="tm-watch-grid">
        <div className="tm-dialwrap">
          <svg className="tm-dial" viewBox="0 0 320 320" aria-hidden="true" focusable="false">
            <defs>
              <radialGradient id="tm-sky">
                <stop offset="0" stopColor="#1d2b5c" />
                <stop offset="1" stopColor="#070b1c" />
              </radialGradient>
            </defs>
            <circle cx={C} cy={C} r={156} fill="url(#tm-sky)" className="tm-face" />
            {HOURS.map((h) => (
              <path key={h} d={arc(h, h + 1, 136, 146, 0.4)} className={free[h] ? 'tm-hr is-free' : 'tm-hr'} />
            ))}
            {WATCH_STARTS.map((s) => {
              const k = watchAt(clock.kinds, s, 0).kind;
              return (
                <path
                  key={s}
                  d={arc(s, s + 3, 74, 130)}
                  className={`tm-seg ${KIND_CLASS[s % 12] ?? ''}${s === cur.start ? ' is-now' : ''}${s === shown ? ' is-sel' : ''}${done[String(s)] ? ' is-done' : ''}`}
                >
                  <title>{k?.name}</title>
                </path>
              );
            })}
            {WATCH_STARTS.map((s) => {
              const [x, y] = pt(deg(s + 1.5), 102);
              return (
                <text key={s} x={x} y={y + 7} textAnchor="middle" className="tm-emoji">
                  {watchAt(clock.kinds, s, 0).kind?.emoji}
                </text>
              );
            })}
            {[0, 6, 12, 18].map((h) => {
              const [x, y] = pt(deg(h), 62);
              return (
                <text key={h} x={x} y={y + 4} textAnchor="middle" className="tm-hlabel">
                  {hourLabel(h)}
                </text>
              );
            })}
            <circle cx={C} cy={C} r={34} className="tm-hub" />
            <text x={C} y={C + 5} textAnchor="middle" className="tm-hub-t">
              {now.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}
            </text>
            <line x1={C} y1={C} x2={hx} y2={hy} className="tm-hand" />
          </svg>
        </div>
        <div className="tm-detail" aria-live="polite">
          <p className="kicker">
            {hourLabel(shown)}–{hourLabel((shown + 3) % 24)}
            {shown === cur.start ? ` · ${template(L('now_left'), { h: Math.floor(cur.left / 60), m: cur.left % 60 })}` : ''}
          </p>
          <h3>
            <span aria-hidden="true">{kind?.emoji} </span>
            {kind?.name}
          </h3>
          <p>{kind?.use}</p>
          {gather ? (
            <p className="small tm-gather">
              <b>{L('gather_label')}</b> {gather.text}
            </p>
          ) : null}
          <ToggleButton className="chip" pressed={done[String(shown)] === true} onClick={() => setWeek({ week, done: { ...done, [String(shown)]: !done[String(shown)] } })}>
            {done[String(shown)] ? `✓ ${L('prayed_it')}` : L('pray_it')}
          </ToggleButton>
        </div>
      </div>
      <div className="chips tm-chips" role="group" aria-label={L('watches_h')}>
        {WATCH_STARTS.map((s) => (
          <ToggleButton key={s} className={`chip${s === cur.start ? ' tm-chip-now' : ''}`} pressed={s === shown} onClick={() => setSel(s)}>
            {done[String(s)] ? '✓ ' : ''}
            {hourLabel(s)}
          </ToggleButton>
        ))}
      </div>
      <div className="tm-week" aria-live="polite">
        <div className="tm-week-bar" aria-hidden="true">
          {WATCH_STARTS.map((s) => (
            <span key={s} className={done[String(s)] ? 'is-done' : ''} />
          ))}
        </div>
        <p className="small">{doneN === WATCH_STARTS.length ? L('week_done') : template(L('week_n'), { n: doneN })}</p>
      </div>
      <h3>{L('myday_h')}</h3>
      <p className="small">{L('myday_lead')}</p>
      <div className="tm-hours">
        {hourSel(`${base}-s0`, L('sleep_from'), sleep[0], (n) => setSleep([n, sleep[1]]))}
        {hourSel(`${base}-s1`, L('sleep_to'), sleep[1], (n) => setSleep([sleep[0], n]))}
        {hourSel(`${base}-w0`, L('work_from'), work[0], (n) => setWork([n, work[1]]))}
        {hourSel(`${base}-w1`, L('work_to'), work[1], (n) => setWork([work[0], n]))}
      </div>
      <p className="small">
        {fits.length ? template(L('fits'), { list: fits.map((s) => hourLabel(s)).join(', ') }) : L('fits_none')}{' '}
        {overlaps.length ? template(L('overlaps'), { list: overlaps.map((b) => `${hourLabel((b + 23) % 24).replace(' ', ':40 ')}–${hourLabel(b).replace(' ', ':20 ')}`).join(', ') }) : ''}
      </p>
      <p className="small">{clock.note}</p>
    </div>
  );
}
