/**
 * The Royal Family & the Empire (members, interactive): the creation story as an animated split (the All →
 * Father and Mother → the Supreme Son → the worlds → Adam → the forgetting), a tappable CSS family tree,
 * flip cards for Yeshua vs. "Jesus", El vs. Yahweh, Abel vs. Cain and the two kingdoms, the Empire of El
 * tier by tier, the lake of fire as metallurgy, your forgotten seat in the council, his impartation with a
 * timer, practices, a quiz, and a map of the full teaching. Everything saved stays on this device.
 */

import { useEffect, useMemo, type CSSProperties } from 'react';
import { Section } from '../../components/Section';
import { template } from '../../core/format';
import { useLabel, useVault } from '../MembersContext';
import { Disagree, Flags, Journal, MemberNav, Sources } from '../parts';
import { TeachingMap } from '../TeachingMap';
import { splitPages } from '../paging';
import { WorkPanel } from '../work/WorkPanel';
import { Practices, type Lab } from '../royal/shared';
import { Creation, Tree } from '../royal/CreationParts';
import { Compare, Empire } from '../royal/CompareParts';
import { Refine, Seat, Impart } from '../royal/RefineParts';
import { Quiz } from '../royal/QuizParts';

export function RoyalPage() {
  const v = useVault();
  const t = useLabel();
  const d = v.royal!;
  const wing = v.wings['royal-family'];
  const L: Lab = (k, vars) => (vars ? template(d.labels[k] ?? k, vars) : (d.labels[k] ?? k));
  const pages = useMemo(() => (wing ? splitPages(wing.body, t('pg_overview')) : []), [wing, t]);
  useEffect(() => {
    document.title = `${d.title} · Father's House`;
  }, [d.title]);
  return (
    <div className="m-page ry-page" style={{ '--accent': '#f2d38a' } as CSSProperties}>
      <MemberNav trail={[{ label: d.title }]} />
      <header className="hero m-hero ry-hero">
        <div className="ry-crown" aria-hidden="true">
          <span className="ry-orb ry-o-f" />
          <span className="ry-orb ry-o-m" />
          <span className="ry-orb ry-o-s" />
        </div>
        <p className="kicker">{d.kicker}</p>
        <h1 tabIndex={-1}>{d.title}</h1>
        <p className="m-key">{d.lead}</p>
        <p className="m-quote">“{d.quote}”</p>
        <p className="small ry-hero-note">{L('hero_note')}</p>
      </header>
      <Creation d={d} L={L} />
      <Tree d={d} L={L} />
      <Compare d={d} L={L} />
      <Empire d={d} L={L} />
      <Refine d={d} L={L} />
      <Seat d={d} L={L} />
      <Impart d={d} L={L} />
      <Practices d={d} L={L} />
      <Quiz d={d} L={L} />
      {wing?.starts.length ? (
        <WorkPanel
          ctx={['wing:royal-family']}
          starts={wing.starts.map((s) => ({ req: { ctx: 'wing:royal-family', label: s.label, intent: s.intent, aim: s.aim || undefined }, label: s.label }))}
        />
      ) : null}
      <Journal pageId="royal-family" title={[L('journal_h')]} intro={[L('journal_lead')]} prompts={d.prompts.map((p) => [p])} />
      <Section heading={L('map_h')} lead={L('map_lead')}>
        <TeachingMap wing="royal-family" label={L('map_h')} items={pages.map((p, i) => ({ n: i + 1, title: p.title.replace(/^[^\p{L}\p{N}]+/u, '') }))} />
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
