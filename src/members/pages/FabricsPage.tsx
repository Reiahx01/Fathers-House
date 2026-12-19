/**
 * Fabrics & Garments (members, interactive): how he says fabric works as threads woven into a cloth, his
 * fabric ladder on a meter (his numbers, flagged as not measured science), a "my wardrobe" check saved on
 * this device, a drawn room for bedding and your space, the priests' garments on a figure you tap piece by
 * piece, the Royal Family's colors and cloth, white linen and the curtain, putting on the Spirits and faces
 * like garments, practices, and a map of the full teaching. Everything saved stays on this device.
 */

import { useEffect, useMemo, type CSSProperties } from 'react';
import { Section } from '../../components/Section';
import { template } from '../../core/format';
import { useLabel, useVault } from '../MembersContext';
import { Disagree, Flags, Journal, MemberNav, Sources } from '../parts';
import { TeachingMap } from '../TeachingMap';
import { splitPages } from '../paging';
import { WorkPanel } from '../work/WorkPanel';
import { Practices, type Lab } from '../fabrics/shared';
import { Loom, Ladder, Wardrobe, Room, Priest } from '../fabrics/LoomParts';
import { Royal, White, Wear } from '../fabrics/RoyalParts';

export function FabricsPage() {
  const v = useVault();
  const t = useLabel();
  const d = v.fabrics!;
  const wing = v.wings['fabrics'];
  const L: Lab = (k, vars) => (vars ? template(d.labels[k] ?? k, vars) : (d.labels[k] ?? k));
  const pages = useMemo(() => (wing ? splitPages(wing.body, t('pg_overview')) : []), [wing, t]);
  useEffect(() => {
    document.title = `${d.title} · Father's House`;
  }, [d.title]);
  return (
    <div className="m-page fb-page" style={{ '--accent': '#e9dcc0' } as CSSProperties}>
      <MemberNav trail={[{ label: d.title }]} />
      <header className="hero m-hero fb-hero">
        <div className="fb-weave" aria-hidden="true"><span className="fb-warp" /><span className="fb-weft" /><span className="fb-shuttle" /></div>
        <p className="kicker">{d.kicker}</p>
        <h1 tabIndex={-1}>{d.title}</h1>
        <p className="m-key">{d.lead}</p>
        <p className="m-quote">“{d.quote}”</p>
        <p className="small">{L('hero_note')}</p>
      </header>
      <Loom d={d} L={L} />
      <Ladder d={d} L={L} />
      <Wardrobe d={d} L={L} />
      <Room d={d} L={L} />
      <Priest d={d} L={L} />
      <Royal d={d} L={L} />
      <White d={d} L={L} />
      <Wear d={d} L={L} />
      <Practices d={d} L={L} />
      {wing?.starts.length ? (
        <WorkPanel
          ctx={['wing:fabrics']}
          starts={wing.starts.map((s) => ({ req: { ctx: 'wing:fabrics', label: s.label, intent: s.intent, aim: s.aim || undefined }, label: s.label }))}
        />
      ) : null}
      <Journal pageId="fabrics" title={[L('journal_h')]} intro={[L('journal_lead')]} prompts={d.prompts.map((p) => [p])} />
      <Section heading={L('map_h')} lead={L('map_lead')}>
        <TeachingMap wing="fabrics" label={L('map_h')} items={pages.map((p, i) => ({ n: i + 1, title: p.title.replace(/^[^\p{L}\p{N}]+/u, '') }))} />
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
