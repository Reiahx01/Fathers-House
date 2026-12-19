/**
 * Times & seasons: today's date on the Hebrew calendar (computed on this device), the feasts still to come
 * with their civil dates, and this year's months with the day each new moon begins.
 */

import { useStage } from '../../pages/StageContext';
import { Section } from '../../components/Section';
import { template } from '../../core/format';
import { civilOf, hebrewOf, isLeap, rdOf, yearMonths } from '../../core/hebrewCalendar';
import { adarOf, monthKey, upcomingFeasts } from './timeStore';

const fmt = (rd: number, opts: Intl.DateTimeFormatOptions = { weekday: 'short', month: 'short', day: 'numeric' }) => {
  const [y, m, d] = civilOf(rd);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString(undefined, { ...opts, timeZone: 'UTC' });
};

export function MonthsSection() {
  const cfg = useStage().page.sections.months;
  if (!cfg) return null;
  const now = new Date();
  const todayRd = rdOf(now.getFullYear(), now.getMonth() + 1, now.getDate());
  const heb = hebrewOf(now.getFullYear(), now.getMonth() + 1, now.getDate());
  const name = (m: number, y: number) => cfg.names[monthKey(m, y)] ?? '';
  const feasts = upcomingFeasts(cfg.feasts, todayRd, heb.year, 6);
  const months = yearMonths(heb.year);
  const when = (inDays: number, start: number, end: number) => {
    if (inDays > 1) return template(cfg.in_days, { n: inDays });
    if (inDays === 1) return cfg.tomorrow;
    if (inDays === 0) return cfg.today_tag;
    return template(cfg.ongoing, { day: todayRd - start + 1, days: end - start + 1 });
  };
  return (
    <Section heading={cfg.heading} lead={cfg.lead}>
      <div className="card ts-today">
        <p className="kicker">{fmt(todayRd, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</p>
        <p className="ts-hebdate">{template(cfg.today, { day: heb.day, month: name(heb.month, heb.year), year: heb.year })}</p>
        <p className="small">
          {isLeap(heb.year) ? template(cfg.leap, { year: heb.year }) : template(cfg.common, { year: heb.year })} {cfg.evening}
        </p>
      </div>

      <h3>{cfg.feasts_heading}</h3>
      <ul className="ts-feasts">
        {feasts.map((f) => (
          <li key={`${f.feast.id}-${f.start}`} className={`card${f.inDays <= 0 ? ' is-on' : ''}`}>
            <p className="kicker">{when(f.inDays, f.start, f.end)}</p>
            <h4>{f.feast.name}</h4>
            <p className="ts-fdate">
              {fmt(f.start)}
              {f.end > f.start ? ` – ${fmt(f.end)}` : ''}
              {' · '}
              {f.feast.day} {name(adarOf(f.feast.month, f.year), f.year)}
            </p>
            <p>{f.feast.note}</p>
            <p className="small">{f.feast.ref}</p>
          </li>
        ))}
      </ul>

      <h3>{template(cfg.months_heading, { year: heb.year })}</h3>
      <div className="tw">
        <table className="ts-table">
          <thead>
            <tr>
              <th scope="col">{cfg.month_col}</th>
              <th scope="col">{cfg.starts_col}</th>
              <th scope="col">{cfg.days_col}</th>
            </tr>
          </thead>
          <tbody>
            {months.map((m) => {
              const on = todayRd >= m.start && todayRd < m.start + m.days;
              return (
                <tr key={m.month} className={on ? 'is-now' : undefined} aria-current={on ? 'date' : undefined}>
                  <th scope="row">
                    {name(m.month, heb.year)}
                    {on ? ` · ${cfg.this_month}` : ''}
                  </th>
                  <td>{fmt(m.start)}</td>
                  <td>{m.days}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="small">{cfg.note}</p>
    </Section>
  );
}
