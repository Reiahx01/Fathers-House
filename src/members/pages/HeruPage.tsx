/**
 * The Four Sons of Heru (members, interactive): the four canopic jars drawn as a rising path through the
 * four stages of sonship (Nelson's elements, or Khepra Ptah's), Heru the fifth at the top; a saved
 * "where am I on the path?" self-check; a guided walk through one stage ending in timed prayer; the four
 * quarters and the body in the Book of the Dead; organ practices; and the map of the teaching.
 * All words come from the members content; everything saved stays on this device.
 */

import { useEffect, useMemo, type CSSProperties } from 'react';
import { Section } from '../../components/Section';
import { useStoredState } from '../../hooks/useStoredState';
import { template } from '../../core/format';
import { useLabel, useVault } from '../MembersContext';
import { Disagree, Flags, Journal, MemberNav, Sources } from '../parts';
import { TeachingMap } from '../TeachingMap';
import { splitPages } from '../paging';
import { WorkPanel } from '../work/WorkPanel';
import { parseChoice, parseMinutes } from '../heruStore';
import { Who, type Lab } from '../heru/shared';
import { Path, Check } from '../heru/SonPanelParts';
import { Walk, Quarters, Practices } from '../heru/WalkParts';

export function HeruPage() {
  const v = useVault();
  const t = useLabel();
  const d = v.heru!;
  const wing = v.wings['sons-of-heru'];
  const L: Lab = (k, vars) => (vars ? template(d.labels[k] ?? k, vars) : (d.labels[k] ?? k));
  const pages = useMemo(() => (wing ? splitPages(wing.body, t('pg_overview')) : []), [wing, t]);
  const ids = d.sons.map((s) => s.id);
  const [mine, setMine] = useStoredState('m:heru:mine', (r) => parseChoice(r, ids));
  const [mins, setMins] = useStoredState('m:heru:min', (r) => parseMinutes(r, d.walk.minutes, d.walk.minutes[0] ?? 5));
  useEffect(() => {
    document.title = `${d.title} · Father's House`;
  }, [d.title]);
  return (
    <div className="m-page hr-page" style={{ '--accent': '#f2b347' } as CSSProperties}>
      <MemberNav trail={[{ label: d.title }]} />
      <header className="hero m-hero hr-hero">
        <div className="hr-hero-art" aria-hidden="true">
          <span className="hr-sun" />
          <span className="hr-wing hr-l" />
          <span className="hr-wing hr-r" />
          <span className="hr-mini">
            {d.sons.map((s) => (
              <span key={s.id} style={{ '--c': s.css } as CSSProperties} />
            ))}
          </span>
        </div>
        <p className="kicker">{d.kicker}</p>
        <h1 tabIndex={-1}>{d.title}</h1>
        <p className="m-key">{d.lead}</p>
        <p className="m-quote">“{d.quote}”</p>
      </header>
      <Path d={d} L={L} mine={mine} />
      <Check d={d} L={L} mine={mine} setMine={setMine} />
      <Walk d={d} L={L} mine={mine} mins={mins} setMins={setMins} />
      <Who d={d} L={L} />
      <Quarters d={d} L={L} />
      <Practices d={d} L={L} mins={mins} />
      {wing?.starts.length ? (
        <WorkPanel
          ctx={['wing:sons-of-heru']}
          starts={wing.starts.map((s) => ({ req: { ctx: 'wing:sons-of-heru', label: s.label, intent: s.intent, aim: s.aim || undefined }, label: s.label }))}
        />
      ) : null}
      <Journal pageId="sons-of-heru" title={[L('journal_h')]} intro={[L('journal_lead')]} prompts={d.prompts.map((p) => [p])} />
      <Section heading={L('map_h')} lead={L('map_lead')}>
        <TeachingMap wing="sons-of-heru" label={L('map_h')} items={pages.map((p, i) => ({ n: i + 1, title: p.title.replace(/^[^\p{L}\p{N}]+/u, '') }))} />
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
