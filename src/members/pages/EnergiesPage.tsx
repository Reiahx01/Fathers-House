/**
 * The Energies (members, interactive): the three energies as three rising flows (water, fire, smoke) you tap
 * to explore, how they fit together, a card to the "Gathering the energies" page, a frequency dial with a
 * "my day" check, one Solfeggio tone at a time, his exercises as guided practices with a timer, a mastery
 * meter for the three worlds, and a map of the full teaching. Everything saved stays on this device.
 */

import { useEffect, useMemo, type CSSProperties } from 'react';
import { Section } from '../../components/Section';
import { useStoredState } from '../../hooks/useStoredState';
import { booleanRecord } from '../../core/guards';
import { template } from '../../core/format';
import { useLabel, useVault } from '../MembersContext';
import { Disagree, Flags, Journal, MemberNav, Sources } from '../parts';
import { membersHref } from '../route';
import { TeachingMap } from '../TeachingMap';
import { splitPages } from '../paging';
import { WorkPanel } from '../work/WorkPanel';
import { WORLDS } from '../energiesStore';
import { DROPS, type Lab } from '../energies/shared';
import { Flows, Dial, Tones } from '../energies/FlowsParts';
import { Exercises, Mastery } from '../energies/ExercisesParts';

export function EnergiesPage() {
  const v = useVault();
  const t = useLabel();
  const d = v.energies!;
  const wing = v.wings['energies'];
  const L: Lab = (k, vars) => (vars ? template(d.labels[k] ?? k, vars) : (d.labels[k] ?? k));
  const pages = useMemo(() => (wing ? splitPages(wing.body, t('pg_overview')) : []), [wing, t]);
  const [tried, setTried] = useStoredState('m:energies:tried', booleanRecord);
  useEffect(() => {
    document.title = `${d.title} · Father's House`;
  }, [d.title]);
  return (
    <div className="m-page eg-page" style={{ '--accent': '#7fd6c2' } as CSSProperties}>
      <MemberNav trail={[{ label: d.title }]} />
      <header className="hero m-hero eg-hero">
        <div className="eg-hero-art" aria-hidden="true">
          {WORLDS.map((w) => (
            <span key={w} className={`eg-col eg-${w}`}>
              {DROPS.slice(0, 3).map((k) => (
                <span key={k} />
              ))}
            </span>
          ))}
        </div>
        <p className="kicker">{d.kicker}</p>
        <h1 tabIndex={-1}>{d.title}</h1>
        <p className="m-key">{d.lead}</p>
        <p className="m-quote">“{d.quote}”</p>
      </header>
      <Flows d={d} L={L} />
      <Section heading={L('gather_h')} lead={L('gather_lead')}>
        <a className="card eg-link" href={membersHref('energy')}>
          <span className="eg-link-art" aria-hidden="true">
            {WORLDS.map((w) => (
              <span key={w} className={`eg-${w}`} />
            ))}
          </span>
          <span className="eg-link-t">
            <b>{L('gather_title')}</b>
            <span className="small">{L('gather_text')}</span>
          </span>
          <span aria-hidden="true">→</span>
        </a>
      </Section>
      <Dial d={d} L={L} />
      <Tones d={d} L={L} />
      <Exercises d={d} L={L} tried={tried} setTried={setTried} />
      <Mastery d={d} L={L} tried={tried} />
      {wing?.starts.length ? (
        <WorkPanel
          ctx={['wing:energies']}
          starts={wing.starts.map((s) => ({ req: { ctx: 'wing:energies', label: s.label, intent: s.intent, aim: s.aim || undefined }, label: s.label }))}
        />
      ) : null}
      <Journal pageId="energies" title={[L('journal_h')]} intro={[L('journal_lead')]} prompts={d.prompts.map((p) => [p])} />
      <Section heading={L('map_h')} lead={L('map_lead')}>
        <TeachingMap wing="energies" label={L('map_h')} items={pages.map((p, i) => ({ n: i + 1, title: p.title.replace(/^[^\p{L}\p{N}]+/u, '') }))} />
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
