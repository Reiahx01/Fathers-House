/**
 * Diet, Energy & Purple Plates (members, interactive): "diet" as your whole culture, the health trinity as a
 * three-legged triangle, a purple-plate food builder (his view beside the fact checks), a water & rest tally
 * kept per day on this device, rest with a charging phone, a fasting guide by length with a 🩺 safety line on
 * every length, purple plates & BioGeometry, the charging station, practices, and a map of the full teaching.
 * His spiritual teaching, not medical advice: a care note sits at the top and the bottom.
 */

import { useEffect, useMemo, type CSSProperties } from 'react';
import { Section } from '../../components/Section';
import { template } from '../../core/format';
import { useLabel, useVault } from '../MembersContext';
import { Disagree, Flags, Journal, MemberNav, Sources } from '../parts';
import { TeachingMap } from '../TeachingMap';
import { splitPages } from '../paging';
import { WorkPanel } from '../work/WorkPanel';
import { Picker, Care, Culture, Rest, Practices, type Lab } from '../diet/shared';
import { Trinity, Plate, Tracker, Fasting } from '../diet/TrinityParts';
import { Plates, Station } from '../diet/PlatesParts';

export function DietPage() {
  const v = useVault();
  const t = useLabel();
  const d = v.diet!;
  const wing = v.wings['diet'];
  const L: Lab = (k, vars) => (vars ? template(d.labels[k] ?? k, vars) : (d.labels[k] ?? k));
  const pages = useMemo(() => (wing ? splitPages(wing.body, t('pg_overview')) : []), [wing, t]);
  useEffect(() => {
    document.title = `${d.title} · Father's House`;
  }, [d.title]);
  return (
    <div className="m-page dt-page" style={{ '--accent': '#c3a6ff' } as CSSProperties}>
      <MemberNav trail={[{ label: d.title }]} />
      <header className="hero m-hero dt-hero">
        <div className="dt-hero-art" aria-hidden="true">
          <span className="dt-hplate" />
          <span className="dt-hjar"><span className="dt-hwater" /></span>
          <span className="dt-spark dt-s1" />
          <span className="dt-spark dt-s2" />
          <span className="dt-spark dt-s3" />
        </div>
        <p className="kicker">{d.kicker}</p>
        <h1 tabIndex={-1}>{d.title}</h1>
        <p className="m-key">{d.lead}</p>
        <p className="m-quote">“{d.quote}”</p>
      </header>
      <Care text={d.care} title={L('care_top')} top />
      <Culture d={d} L={L} />
      <Trinity d={d} L={L} />
      <Plate d={d} L={L} />
      <Tracker d={d} L={L} />
      <Section heading={L('water_h')} lead={L('water_lead')}>
        <Picker items={d.water} L={L} label={L('water_h')} />
      </Section>
      <Rest d={d} L={L} />
      <Fasting d={d} L={L} />
      <Plates d={d} L={L} />
      <Station d={d} L={L} />
      <Practices d={d} L={L} />
      {wing?.starts.length ? (
        <WorkPanel
          ctx={['wing:diet']}
          starts={wing.starts.map((s) => ({ req: { ctx: 'wing:diet', label: s.label, intent: s.intent, aim: s.aim || undefined }, label: s.label }))}
        />
      ) : null}
      <Journal pageId="diet" title={[L('journal_h')]} intro={[L('journal_lead')]} prompts={d.prompts.map((p) => [p])} />
      <Section heading={L('map_h')} lead={L('map_lead')}>
        <TeachingMap wing="diet" label={L('map_h')} items={pages.map((p, i) => ({ n: i + 1, title: p.title.replace(/^[^\p{L}\p{N}]+/u, '') }))} />
      </Section>
      <Disagree rows={d.disagree.map(([a, b, c]): [string[], string[], string[]] => [[a], [b], [c]])} />
      <Care text={d.care} title={L('care_bottom')} />
      <Flags flags={d.flags.map((f) => [f])} />
      <Sources src={d.src} />
    </div>
  );
}
