/**
 * Crystals & Stones (members, interactive): how stones work in his view with a fact check on each card,
 * a tappable chakra spectrum feeding a finder of CSS-faceted gems (filter by colour, use and five-fold office),
 * your collection (have / want / note), a space that gives more than it takes, the metals shelf, the
 * crystalline body, the breastplate and stones in the spirit, practices, and a map of the full teaching.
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
import { gemStyle, Practices, type Lab } from '../crystals/shared';
import { How, Finder, Space } from '../crystals/HowParts';
import { Metals, Body, Scripture } from '../crystals/MetalsParts';

export function CrystalsPage() {
  const v = useVault();
  const t = useLabel();
  const d = v.crystals!;
  const wing = v.wings['crystals'];
  const L: Lab = (k, vars) => (vars ? template(d.labels[k] ?? k, vars) : (d.labels[k] ?? k));
  const pages = useMemo(() => (wing ? splitPages(wing.body, t('pg_overview')) : []), [wing, t]);
  useEffect(() => {
    document.title = `${d.title} · Father's House`;
  }, [d.title]);
  return (
    <div className="m-page cy-page" style={{ '--accent': '#c3a6ff' } as CSSProperties}>
      <MemberNav trail={[{ label: d.title }]} />
      <header className="hero m-hero cy-hero">
        <div className="cy-cluster" aria-hidden="true">
          <span className="cy-gem cy-cut-point cy-h1" style={gemStyle('#9b59d0', '#d9b8ff')} />
          <span className="cy-gem cy-cut-point cy-h2" style={gemStyle('#eef6ff', '#b9d4ee')} />
          <span className="cy-gem cy-cut-point cy-h3" style={gemStyle('#e8607f', '#ffb3c1')} />
          {[1, 2, 3].map((k) => (
            <span key={k} className={`cy-spark cy-s${k}`} />
          ))}
        </div>
        <p className="kicker">{d.kicker}</p>
        <h1 tabIndex={-1}>{d.title}</h1>
        <p className="m-key">{d.lead}</p>
        <p className="m-quote">“{d.quote}”</p>
        {d.keyQuotes.map((q) => (
          <p key={q} className="small cy-hero-q">
            “{q}”
          </p>
        ))}
      </header>
      <How d={d} L={L} />
      <Finder d={d} L={L} />
      <Space d={d} L={L} />
      <Metals d={d} L={L} />
      <Body d={d} L={L} />
      <Scripture d={d} L={L} />
      <Practices d={d} L={L} />
      {wing?.starts.length ? (
        <WorkPanel
          ctx={['wing:crystals']}
          starts={wing.starts.map((s) => ({ req: { ctx: 'wing:crystals', label: s.label, intent: s.intent, aim: s.aim || undefined }, label: s.label }))}
        />
      ) : null}
      <Journal pageId="crystals" title={[L('journal_h')]} intro={[L('journal_lead')]} prompts={d.prompts.map((p) => [p])} />
      <Section heading={L('map_h')} lead={L('map_lead')}>
        <TeachingMap wing="crystals" label={L('map_h')} items={pages.map((p, i) => ({ n: i + 1, title: p.title.replace(/^[^\p{L}\p{N}]+/u, '') }))} />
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
