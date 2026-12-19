/**
 * The Seven Spirits (members, interactive): a spirit vs a gift, where they come from, a tap-a-lamp menorah
 * (who each one is), the prism (what each governs, the seven eyes, the white prismic state, your aura),
 * the school (adoption, Yeshua's path, questions), your encounter tracker with a first-week plan, a guided
 * walk to the menorah with a timer, run the seven (baptisms, tongues, cloaks), practices, other sevens,
 * and a map of the full teaching. Everything saved stays on this device.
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
import { parseSpiritLog, type SpiritLog } from '../spiritsStore';
import { Flame, Practices, type Lab } from '../spirits/shared';
import { Basics, Menorah, Prism } from '../spirits/BasicsParts';
import { School, Tracker } from '../spirits/SchoolParts';
import { Meet, Runs, Others } from '../spirits/MeetParts';

export function SpiritsPage() {
  const v = useVault();
  const t = useLabel();
  const d = v.spirits!;
  const wing = v.wings['seven-spirits'];
  const L: Lab = (k, vars) => (vars ? template(d.labels[k] ?? k, vars) : (d.labels[k] ?? k));
  const pages = useMemo(() => (wing ? splitPages(wing.body, t('pg_overview')) : []), [wing, t]);
  const ids = useMemo(() => d.spirits.map((x) => x.id), [d.spirits]);
  const [log, setLog] = useStoredState<SpiritLog>('m:spirits:log', (r) => parseSpiritLog(r, ids));
  useEffect(() => {
    document.title = `${d.title} · Father's House`;
  }, [d.title]);
  return (
    <div className="m-page ss-page" style={{ '--accent': '#f2b347' } as CSSProperties}>
      <MemberNav trail={[{ label: d.title }]} />
      <header className="hero m-hero ss-hero">
        <div className="ss-hero-row" aria-hidden="true">
          {d.spirits.map((x, i) => (
            <span key={x.id} className="ss-hero-lamp" style={{ '--c': x.color, '--i': i } as CSSProperties}>
              <Flame c={x.color} lit />
            </span>
          ))}
        </div>
        <p className="kicker">{d.kicker}</p>
        <h1 tabIndex={-1}>{d.title}</h1>
        <p className="m-key">{d.lead}</p>
        <p className="m-quote">“{d.quote}”</p>
      </header>
      <Basics d={d} L={L} />
      <Menorah d={d} L={L} log={log} />
      <Prism d={d} L={L} log={log} />
      <School d={d} L={L} />
      <Tracker d={d} L={L} log={log} setLog={setLog} />
      <Meet d={d} L={L} log={log} setLog={setLog} />
      <Runs d={d} L={L} />
      <Practices d={d} L={L} />
      <Others d={d} L={L} />
      {wing?.starts.length ? (
        <WorkPanel
          ctx={['wing:seven-spirits']}
          starts={wing.starts.map((s) => ({ req: { ctx: 'wing:seven-spirits', label: s.label, intent: s.intent, aim: s.aim || undefined }, label: s.label }))}
        />
      ) : null}
      <Journal pageId="seven-spirits" title={[L('journal_h')]} intro={[L('journal_lead')]} prompts={d.prompts.map((p) => [p])} />
      <Section heading={L('map_h')} lead={L('map_lead')}>
        <TeachingMap wing="seven-spirits" label={L('map_h')} items={pages.map((p, i) => ({ n: i + 1, title: p.title.replace(/^[^\p{L}\p{N}]+/u, '') }))} />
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
