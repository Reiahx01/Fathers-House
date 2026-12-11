/** A study wing: its master note one section per page, with "Put it to work" on the first page. */

import { useEffect, useMemo, type CSSProperties } from 'react';
import { Hero, MemberNav } from '../parts';
import { PagedContent } from '../PagedContent';
import { splitPages } from '../paging';
import { useLabel } from '../MembersContext';
import { membersHref } from '../route';
import { WorkPanel } from '../work/WorkPanel';
import type { WingData } from '../types';
import { SayContext } from '../SpeakButton';
import { WatchClock } from '../WatchClock';
import { MazzarothWheel } from '../MazzarothWheel';
import { BeingWorkshop } from '../BeingWorkshop';

export function WingPage({ wing, page }: { wing: WingData; page: number }) {
  const t = useLabel();
  const pages = useMemo(() => splitPages(wing.body, t('pg_overview')), [wing.body, t]);
  const cur = Math.min(Math.max(1, page), pages.length);
  useEffect(() => {
    document.title = `${wing.title}${cur > 1 ? ` · ${pages[cur - 1]?.title ?? ''}` : ''} · Father's House Members`;
  }, [wing.title, cur, pages]);
  const hrefFor = (n: number) => membersHref(n > 1 ? `${wing.id}/${n}` : wing.id);
  return (
    <div className="m-page" style={{ '--accent': wing.color } as CSSProperties}>
      <MemberNav trail={[{ label: wing.title, href: cur > 1 ? hrefFor(1) : undefined }, ...(cur > 1 ? [{ label: pages[cur - 1]?.title ?? '' }] : [])]} />
      {cur === 1 ? (
        <Hero emoji={wing.emoji} kicker={wing.kicker} title={wing.title} lead={[]} />
      ) : (
        <header className="m-wing-head">
          <p className="kicker">
            <span aria-hidden="true">{wing.emoji} </span>
            {wing.title}
          </p>
          <h1 tabIndex={-1}>{pages[cur - 1]?.title}</h1>
        </header>
      )}
      {cur === 1 && wing.clock ? <WatchClock data={wing.clock} /> : null}
      {wing.wheel && (pages[cur - 1]?.title ?? '').includes(wing.wheel.page) ? <MazzarothWheel data={wing.wheel} /> : null}
      {wing.builder && (pages[cur - 1]?.title ?? '').includes(wing.builder.page) ? <BeingWorkshop data={wing.builder} /> : null}
      {wing.say ? <p className="small m-say-note">{t('say_note')}</p> : null}
      <SayContext.Provider value={wing.say ?? null}>
        <PagedContent pages={pages} page={cur} hrefFor={hrefFor} label={t('pg_sections', { x: wing.title })} />
      </SayContext.Provider>
      {cur === 1 && wing.starts.length ? (
        <WorkPanel
          ctx={[`wing:${wing.id}`]}
          starts={wing.starts.map((s) => ({
            req: { ctx: `wing:${wing.id}`, label: s.label, intent: s.intent, aim: s.aim || undefined },
            label: s.label,
          }))}
        />
      ) : null}
    </div>
  );
}
