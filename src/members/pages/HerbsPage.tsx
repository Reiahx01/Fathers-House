/**
 * Herbs & Plants (members, interactive): his stance up top (herbalism is "a course on its own" he hasn't
 * taught) with a strong care note, gifts vs. middlemen on a CSS balance, an illustrated plant finder you filter
 * by use and by Royal Family member / Spirit / Neter (tap a card for his view, the fact flag and the care line),
 * "my apothecary" (have / want), his oil numbers as a flagged bar chart, where he says to anoint on a drawn
 * figure, two smokes, the food ladder, the quicker vs. stronger path, practices, and a map of the full teaching.
 * Everything saved stays on this device.
 */

import { useEffect, useMemo, type CSSProperties } from 'react';
import { Section } from '../../components/Section';
import { template } from '../../core/format';
import { useLabel, useVault } from '../MembersContext';
import { Disagree, Flags, Journal, MemberNav, Sources } from '../parts';
import { TeachingMap } from '../TeachingMap';
import { splitPages } from '../paging';
import { WorkPanel } from '../work/WorkPanel';
import { Points, type Lab } from '../herbs/shared';
import { Duo, Finder, Oils } from '../herbs/DuoParts';
import { Anoint, Food, Practices } from '../herbs/AnointParts';

export function HerbsPage() {
  const v = useVault();
  const t = useLabel();
  const d = v.herbs!;
  const wing = v.wings['herbs'];
  const L: Lab = (k, vars) => (vars ? template(d.labels[k] ?? k, vars) : (d.labels[k] ?? k));
  const pages = useMemo(() => (wing ? splitPages(wing.body, t('pg_overview')) : []), [wing, t]);
  useEffect(() => {
    document.title = `${d.title} · Father's House`;
  }, [d.title]);
  return (
    <div className="m-page hb-page" style={{ '--accent': '#8fd19e' } as CSSProperties}>
      <MemberNav trail={[{ label: d.title }]} />
      <header className="hero m-hero hb-hero">
        <div className="hb-sprig" aria-hidden="true">
          <span className="hb-pot" />
          <span className="hb-stem" />
          <span className="hb-leaf hb-leaf-1" />
          <span className="hb-leaf hb-leaf-2" />
          <span className="hb-leaf hb-leaf-3" />
          <span className="hb-bloom" />
        </div>
        <p className="kicker">{d.kicker}</p>
        <h1 tabIndex={-1}>{d.title}</h1>
        <p className="m-key">{d.lead}</p>
        <p className="m-quote">“{d.quote}”</p>
      </header>
      <div className="card hb-stance" role="note">
        <p className="kicker">{L('stance_kicker')}</p>
        <p className="hb-stance-h">{L('stance_h')}</p>
        <p className="m-quote">“{d.stance.quote}”</p>
        <p>{d.stance.text}</p>
      </div>
      <div className="card hv-care hb-care" role="note">
        <p className="hb-care-h">
          <span aria-hidden="true">🩺 </span>
          {L('care_top_h')}
        </p>
        <ul>
          {d.careTop.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
      </div>
      <Section heading={L('stance_sec_h')} lead={L('stance_sec_lead')}>
        <Duo duo={d.stance.duo} L={L} />
        <Points items={d.stance.points} />
      </Section>
      <Finder d={d} L={L} />
      <Oils d={d} L={L} />
      <Anoint d={d} L={L} />
      <Section heading={L('smoke_h')} lead={L('smoke_lead')}>
        <Duo duo={d.smoke.duo} L={L} />
        <Points items={d.smoke.points} />
      </Section>
      <Food d={d} L={L} />
      <Section heading={L('paths_h')} lead={L('paths_lead')}>
        <Duo duo={d.paths.duo} L={L} />
        <Points items={d.paths.points} />
      </Section>
      <Practices d={d} L={L} />
      {wing?.starts.length ? (
        <WorkPanel
          ctx={['wing:herbs']}
          starts={wing.starts.map((s) => ({ req: { ctx: 'wing:herbs', label: s.label, intent: s.intent, aim: s.aim || undefined }, label: s.label }))}
        />
      ) : null}
      <Journal pageId="herbs" title={[L('journal_h')]} intro={[L('journal_lead')]} prompts={d.prompts.map((p) => [p])} />
      <Section heading={L('map_h')} lead={L('map_lead')}>
        <TeachingMap wing="herbs" label={L('map_h')} items={pages.map((p, i) => ({ n: i + 1, title: p.title.replace(/^[^\p{L}\p{N}]+/u, '') }))} />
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
