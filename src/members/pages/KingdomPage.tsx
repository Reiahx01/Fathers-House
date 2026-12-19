/**
 * The Kingdom Within & Creating Beings (members, interactive): the three offices as a switch with
 * drawn emblems, the inner democracy (two-thirds agree), an illustrated map of your kingdom and of his
 * territory with the guided visit lit along the route, a saved terraforming checklist that greens your
 * lands, kingdom vs empire, inside-out, the ceiling of what beings can do, the beings he and his
 * students made, the being workshop, the belief tub and his checklist, guided practice, practices,
 * and the map of the teaching. Everything saved stays on this device.
 */

import { useEffect, useMemo, type CSSProperties } from 'react';
import { Section } from '../../components/Section';
import { useStoredState } from '../../hooks/useStoredState';
import { template } from '../../core/format';
import { BeingWorkshop } from '../BeingWorkshop';
import { useLabel, useVault } from '../MembersContext';
import { Disagree, Flags, Journal, MemberNav, Sources } from '../parts';
import { TeachingMap } from '../TeachingMap';
import { splitPages } from '../paging';
import { WorkPanel } from '../work/WorkPanel';
import { knownTicks, progressOf } from '../kingdomStore';
import { bits, Practices, type Lab } from '../kingdom/shared';
import { Offices, Democracy, Guides } from '../kingdom/OfficesParts';
import { KingdomMap, Terraform, Empire, Outside } from '../kingdom/KingdomMapParts';
import { Ceiling, Gallery, GroupProject } from '../kingdom/CeilingParts';

export function KingdomPage() {
  const v = useVault();
  const t = useLabel();
  const d = v.kingdom!;
  const wing = v.wings['kingdom-within'];
  const L: Lab = (k, vars) => (vars ? template(d.labels[k] ?? k, vars) : (d.labels[k] ?? k));
  const pages = useMemo(() => (wing ? splitPages(wing.body, t('pg_overview')) : []), [wing, t]);
  const terraIds = [...d.terra.steps, ...d.terra.choices].map((s) => s.id);
  const [terra, setTerra] = useStoredState('m:kingdom:terra', (r) => knownTicks(r, terraIds));
  const green = progressOf(terra, terraIds);
  useEffect(() => {
    document.title = `${d.title} · Father's House`;
  }, [d.title]);
  return (
    <div className="m-page kg-page" style={{ '--accent': '#f2d38a' } as CSSProperties}>
      <MemberNav trail={[{ label: d.title }]} />
      <header className="hero m-hero kg-hero">
        <div className="kg-crown" aria-hidden="true">
          {bits(5)}
        </div>
        <p className="kicker">{d.kicker}</p>
        <h1 tabIndex={-1}>{d.title}</h1>
        <p className="m-key">{d.lead}</p>
        <p className="m-quote">“{d.quote}”</p>
      </header>
      <Offices d={d} L={L} />
      <Democracy d={d} L={L} />
      <KingdomMap d={d} L={L} green={green} />
      <Terraform d={d} L={L} done={terra} save={setTerra} />
      <Empire d={d} L={L} />
      <Outside d={d} L={L} />
      <Ceiling d={d} L={L} />
      <Gallery d={d} L={L} />
      {wing?.builder ? <BeingWorkshop data={wing.builder} /> : null}
      <GroupProject d={d} L={L} />
      <Guides d={d} L={L} />
      <Practices d={d} L={L} />
      {wing?.starts.length ? (
        <WorkPanel
          ctx={['wing:kingdom-within']}
          starts={wing.starts.map((s) => ({ req: { ctx: 'wing:kingdom-within', label: s.label, intent: s.intent, aim: s.aim || undefined }, label: s.label }))}
        />
      ) : null}
      <Journal pageId="kingdom-within" title={[L('journal_h')]} intro={[L('journal_lead')]} prompts={d.prompts.map((p) => [p])} />
      <Section heading={L('map_h')} lead={L('map_lead')}>
        <TeachingMap wing="kingdom-within" label={L('map_h')} items={pages.map((p, i) => ({ n: i + 1, title: p.title.replace(/^[^\p{L}\p{N}]+/u, '') }))} />
      </Section>
      <Disagree rows={d.disagree.map(([a, b, c]): [string[], string[], string[]] => [[a], [b], [c]])} />
      <div className="card hv-care" role="note">
        <p>
          <span aria-hidden="true">🩺 </span>
          {d.care}
        </p>
      </div>
      <Flags flags={d.flags.map((f) => [f])} />
      <Sources src={d.src} />
    </div>
  );
}
