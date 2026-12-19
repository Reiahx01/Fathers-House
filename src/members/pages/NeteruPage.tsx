/**
 * Neteru Encyclopedia (members, interactive): his encyclopedia as a deck of CSS-drawn neter cards with search
 * and filters (part of the list, family, Royal Family role, element, my neteru), each card opening its entry
 * (his view as taught, Kemetic context, fact flags, a chakra to discern) with pronunciations; the Deification
 * of the Members as a tappable body map; flashcards and a domains quiz; study practices; a map of the full
 * teaching. Everything saved stays on this device.
 */

import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { Section } from '../../components/Section';
import { useStoredState } from '../../hooks/useStoredState';
import { template } from '../../core/format';
import { useLabel, useVault } from '../MembersContext';
import { Disagree, Flags, Journal, MemberNav, Sources } from '../parts';
import { SayContext } from '../SpeakButton';
import { TeachingMap } from '../TeachingMap';
import { splitPages } from '../paging';
import { membersHref } from '../route';
import { WorkPanel } from '../work/WorkPanel';
import { countStatus, pageIndex, parseStatus } from '../neteruStore';
import { Practices, type Lab } from '../neteru/shared';
import { Encyclopedia, BodyMap } from '../neteru/EntryParts';
import { Study } from '../neteru/StudyParts';

export function NeteruPage() {
  const v = useVault();
  const t = useLabel();
  const d = v.neteru!;
  const wing = v.wings['neteru'];
  const L: Lab = (k, vars) => (vars ? template(d.labels[k] ?? k, vars) : (d.labels[k] ?? k));
  const pages = useMemo(() => (wing ? splitPages(wing.body, t('pg_overview')) : []), [wing, t]);
  const titles = useMemo(() => pages.map((p) => p.title), [pages]);
  const [sel, setSel] = useState(d.cards[0]?.id ?? '');
  const [status, setStatus] = useStoredState('m:neteru:mine', parseStatus);
  const enc = useRef<HTMLDivElement>(null);
  const count = countStatus(status, d.cards.map((c) => c.id));
  const hrefFor = (group: string) => {
    const n = pageIndex(titles, d.groups.find((g) => g.id === group)?.page ?? '');
    return n ? membersHref(`neteru/${n}`) : '';
  };
  const open = (id: string) => {
    setSel(id);
    enc.current?.scrollIntoView?.({ block: 'start' });
  };
  useEffect(() => {
    document.title = `${d.title} · Father's House`;
  }, [d.title]);
  return (
    <div className="m-page nt-page" style={{ '--accent': '#f2c46b' } as CSSProperties}>
      <MemberNav trail={[{ label: d.title }]} />
      <header className="hero m-hero nt-hero">
        <div className="nt-sun" aria-hidden="true">
          <span className="nt-wing nt-wing-l" />
          <span className="nt-disk" />
          <span className="nt-wing nt-wing-r" />
        </div>
        <p className="kicker">{d.kicker}</p>
        <h1 tabIndex={-1}>{d.title}</h1>
        <p className="m-key">{d.lead}</p>
        <p className="m-quote">“{d.quote}”</p>
        <p className="small">{L('quote_src')}</p>
        <p className="small nt-count" aria-live="polite">{L('mine_count', { met: count.met, studying: count.studying, total: count.total })} {L('device_only')}</p>
      </header>
      <SayContext.Provider value={wing?.say ?? null}>
        <div ref={enc}>
          <Encyclopedia d={d} L={L} sel={sel} onPick={setSel} status={status} setStatus={setStatus} hrefFor={hrefFor} />
        </div>
      </SayContext.Provider>
      <BodyMap d={d} L={L} onOpen={open} />
      <Study d={d} L={L} status={status} />
      <Practices d={d} L={L} />
      {wing?.starts.length ? (
        <WorkPanel
          ctx={['wing:neteru']}
          starts={wing.starts.map((s) => ({ req: { ctx: 'wing:neteru', label: s.label, intent: s.intent, aim: s.aim || undefined }, label: s.label }))}
        />
      ) : null}
      <Journal pageId="neteru" title={[L('journal_h')]} intro={[L('journal_lead')]} prompts={d.prompts.map((p) => [p])} />
      <Section heading={L('map_h')} lead={L('map_lead')}>
        <TeachingMap wing="neteru" label={L('map_h')} items={pages.map((p, i) => ({ n: i + 1, title: p.title.replace(/^[^\p{L}\p{N}]+/u, '') }))} />
      </Section>
      <Disagree rows={d.disagree.map(([a, b, c]): [string[], string[], string[]] => [[a], [b], [c]])} />
      <div className="card hv-care" role="note">
        <p>🩺 {d.care}</p>
      </div>
      <Flags flags={d.flags.map((f) => [f])} />
      <Sources src={d.src} />
    </div>
  );
}
