/**
 * The Temple: body, soul and spirit as three courts. A floor plan you can explore, the courts side by
 * side, each court in depth, "where do I function from?", his guided walk, benefits and practices.
 */

import { useEffect, useId, useState, type CSSProperties } from 'react';
import { Section } from '../../components/Section';
import { ToggleButton } from '../../components/ToggleButton';
import { useStoredState } from '../../hooks/useStoredState';
import { useChimeTimer } from '../../hooks/useChimeTimer';
import { formatClock } from '../../core/format';
import { Rich } from '../Rich';
import { useLabel, useVault } from '../MembersContext';
import { Disagree, Flags, Hero, MemberNav, NoteLink, Practices, Sources, Switch } from '../parts';
import { WorkButton, WorkPanel } from '../work/WorkPanel';
import type { CourtData, Item } from '../types';

type CourtId = CourtData['id'];
const COURTS: CourtId[] = ['outer', 'inner', 'holiest'];
const COLOR: Record<CourtId, string> = { outer: '#c08a4a', inner: '#e0b84d', holiest: '#f5e6a8' };

/** Where each piece of furniture sits on the plan (percent of the plan box), by court and row. */
const SPOTS: Record<CourtId, [number, number][]> = {
  outer: [[68, 28], [68, 80], [86, 54]],
  inner: [[45, 80], [45, 20], [36, 50]],
  holiest: [[15, 50]],
};

type Sel = { court: CourtId; furn: number | null };

function Items({ items }: { items: Item[] }) {
  return (
    <ul className="m-list">
      {items.map((x, i) => (
        <li key={i}>
          <Rich nodes={x.text} />
          <Sources src={x.src} />
        </li>
      ))}
    </ul>
  );
}

function Plan({ sel, onSel }: { sel: Sel; onSel: (s: Sel) => void }) {
  const { temple } = useVault();
  const t = useLabel();
  const holiest = temple.courts[2];
  return (
    <div className="m-plan" role="group" aria-label={t('t_plan_label')}>
      <svg viewBox="0 0 300 150" aria-hidden="true" focusable="false" preserveAspectRatio="none">
        <rect x="2" y="2" width="296" height="146" rx="4" className={`m-c m-c-outer${sel.court === 'outer' ? ' on' : ''}`} />
        <rect x="20" y="30" width="150" height="90" rx="2" className={`m-c m-c-inner${sel.court === 'inner' ? ' on' : ''}`} />
        <rect x="20" y="30" width="50" height="90" rx="2" className={`m-c m-c-holiest${sel.court === 'holiest' ? ' on' : ''}`} />
        <line x1="70" y1="30" x2="70" y2="120" className="m-veil" />
        <line x1="298" y1="55" x2="298" y2="95" className="m-gate" />
      </svg>
      {temple.courts.map((c) =>
        (c.id === 'holiest' ? [{ name: holiest?.furniture[0]?.name ?? 'Ark' }] : c.furniture).map((f, i) => {
          const p = SPOTS[c.id][i];
          if (!p) return null;
          return (
            <ToggleButton
              key={`${c.id}-${i}`}
              className="m-furn"
              pressed={sel.court === c.id && sel.furn === i}
              onClick={() => onSel({ court: c.id, furn: i })}
              style={{ left: `${p[0]}%`, top: `${p[1]}%`, '--c': COLOR[c.id] } as CSSProperties}
            >
              {f.name.replace(/\s*\(.*\)$/, '').replace(/^Altar of incense$/, 'Incense altar')}
            </ToggleButton>
          );
        }),
      )}
      <span className="m-plan-east" aria-hidden="true">
        E →
      </span>
    </div>
  );
}

function PlanCard({ sel }: { sel: Sel }) {
  const { temple } = useVault();
  const t = useLabel();
  const ci = COURTS.indexOf(sel.court);
  const c = temple.courts[ci];
  if (!c) return null;
  const f = sel.furn !== null ? c.furniture[sel.furn] : undefined;
  const ark = sel.court === 'holiest' && sel.furn !== null;
  return (
    <div className="card m-ringcard" aria-live="polite">
      <p className="kicker">
        {f || ark ? t('t_furniture') : t('t_court')} · {c.name} · {c.part}
      </p>
      {f ? (
        <>
          <h2>{f.name}</h2>
          {f.cells.map((cell, i) =>
            cell.length ? (
              <p key={i}>
                {c.furnHead[i] ? <b>{c.furnHead[i]}: </b> : null}
                <Rich nodes={cell} />
              </p>
            ) : null,
          )}
        </>
      ) : ark ? (
        <>
          <h2>The Ark</h2>
          <p>
            <Rich nodes={c.bullets[0]?.text} />
          </p>
          <Sources src={c.bullets[0]?.src ?? []} />
        </>
      ) : (
        <>
          <h2>{c.head}</h2>
          <p>
            <Rich nodes={c.intro.text} />
          </p>
          <dl className="m-dl">
            {temple.map.rows.slice(0, 7).map((row) => (
              <div key={row.label}>
                <dt>{row.label}</dt>
                <dd>
                  <Rich nodes={row.cells[ci]} />
                </dd>
              </div>
            ))}
          </dl>
        </>
      )}
      <WorkButton req={{ ctx: `temple:${c.id}`, label: t('work_court_btn', { x: c.name.toLowerCase() }), intent: t('work_court_intent', { x: c.name.toLowerCase() }), aim: t('work_court_aim', { x: c.name.toLowerCase() }) }}>
        {t('work_court_btn', { x: c.name.toLowerCase() })}
      </WorkButton>
    </div>
  );
}

function Compare({ sel, onSel }: { sel: CourtId; onSel: (c: CourtId) => void }) {
  const { temple } = useVault();
  const t = useLabel();
  const col = COURTS.indexOf(sel);
  return (
    <Section heading={t('t_compare')} lead={t('t_compare_lead')}>
      <div className="tw">
        <table className="m-table m-compare">
          <thead>
            <tr>
              <td />
              {temple.courts.map((c) => (
                <th scope="col" key={c.id} className={c.id === sel ? 'on' : undefined}>
                  <ToggleButton className="m-colbtn" pressed={c.id === sel} onClick={() => onSel(c.id)}>
                    {c.name}
                  </ToggleButton>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {temple.map.rows.map((row) => (
              <tr key={row.label}>
                <th scope="row">{row.label}</th>
                {row.cells.map((cell, j) => (
                  <td key={j} className={j === col ? 'on' : undefined}>
                    <Rich nodes={cell} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Sources src={temple.map.src} />
      <div className="card">
        <h3>{t('t_preview')}</h3>
        <p>
          <Rich nodes={temple.map.preview.text} />
        </p>
        <Sources src={temple.map.preview.src} />
      </div>
    </Section>
  );
}

function CourtDepth({ sel }: { sel: CourtId }) {
  const { temple } = useVault();
  const t = useLabel();
  const c = temple.courts[COURTS.indexOf(sel)];
  if (!c) return null;
  return (
    <Section heading={t('t_depth', { name: c.name.toLowerCase() })}>
      <div className="card" style={{ '--accent': COLOR[c.id] } as CSSProperties}>
        <p className="m-key-sm">
          <Rich nodes={c.intro.text} />
        </p>
        <Sources src={c.intro.src} />
        {c.furniture.length ? (
          <div className="tw">
            <table className="m-table">
              <thead>
                <tr>
                  <th scope="col">{t('t_furniture')}</th>
                  {c.furnHead.map((h) => (
                    <th scope="col" key={h}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {c.furniture.map((f) => (
                  <tr key={f.name}>
                    <th scope="row">{f.name}</th>
                    {f.cells.map((cell, i) => (
                      <td key={i}>
                        <Rich nodes={cell} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
        <h3>{t('t_in_court')}</h3>
        <Items items={c.bullets} />
      </div>
    </Section>
  );
}

const whereOf = (raw: unknown): string => (typeof raw === 'string' && (COURTS as string[]).includes(raw) ? raw : '');

function Where() {
  const { temple } = useVault();
  const t = useLabel();
  const [where, setWhere] = useStoredState('m:temple:where', whereOf);
  return (
    <Section heading={t('t_where_title')} lead={t('t_where_lead')}>
      <div className="card">
        <p className="m-worklabel">{t('t_where_q')}</p>
        <div className="seg" role="group" aria-label={t('t_where_q')}>
          {temple.courts.map((c) => (
            <ToggleButton key={c.id} pressed={where === c.id} onClick={() => setWhere(c.id)}>
              {c.name} · {c.part}
            </ToggleButton>
          ))}
        </div>
        <p className="small">{t('t_where_saved')}</p>
      </div>
    </Section>
  );
}

function StayTimer() {
  const t = useLabel();
  const { remaining, running, toggle } = useChimeTimer(120);
  return (
    <div className="row row-center">
      <button className="ghost" type="button" onClick={toggle}>
        {running ? t('t_walk_pause') : t('t_walk_stay')}
      </button>
      <span className="clock m-clock" role="timer" aria-live="off">
        {formatClock(remaining)}
      </span>
    </div>
  );
}

function Walk() {
  const { temple } = useVault();
  const t = useLabel();
  const steps = temple.walk.steps;
  const [i, setI] = useState(-1);
  const [notes, setNotes] = useStoredState('m:temple:walk', (raw) => {
    const out: Record<string, string> = {};
    if (raw && typeof raw === 'object' && !Array.isArray(raw)) for (const [k, val] of Object.entries(raw)) if (typeof val === 'string') out[k] = val;
    return out;
  });
  const base = useId();
  return (
    <Section heading={`🧘 ${t('t_walk')}`} lead={t('t_walk_lead')}>
      <div className="card m-tryon m-walk" aria-live="polite">
        {i < 0 ? (
          <>
            <h3>{t('t_walk_before')}</h3>
            <p className="m-walk-text">
              <Rich nodes={temple.walk.before} />
            </p>
            <p className="small">
              <Rich nodes={temple.walk.note} />
            </p>
            <button className="primary" type="button" onClick={() => setI(0)}>
              {t('t_walk_begin')}
            </button>
          </>
        ) : i >= steps.length ? (
          <>
            <p className="m-walk-text">{t('t_walk_done')}</p>
            {(['outer', 'inner', 'holiest'] as const).map((k) => (
              <div className="m-prompt" key={k}>
                <label htmlFor={`${base}-${k}`}>{t(`t_walk_${k}`)}</label>
                <textarea id={`${base}-${k}`} maxLength={3000} value={notes[k] ?? ''} onChange={(e) => setNotes({ ...notes, [k]: e.target.value })} />
              </div>
            ))}
            <p className="small">{t('journal_saved')}</p>
            <div className="row row-center">
              <button className="ghost" type="button" onClick={() => setI(-1)}>
                {t('t_walk_again')}
              </button>
              <WorkButton req={{ ctx: 'temple:throne', label: t('work_throne_btn'), intent: t('work_throne_intent'), aim: t('work_throne_aim') }} className="primary">
                {t('work_throne_btn')}
              </WorkButton>
            </div>
          </>
        ) : (
          <>
            <p className="small">{t('t_walk_step', { i: i + 1, n: steps.length })}</p>
            <ol className="m-work-bar" aria-hidden="true">
              {steps.map((_, j) => (
                <li key={j} className={j === i ? 'now' : j < i ? 'past' : undefined}>
                  {j + 1}
                </li>
              ))}
            </ol>
            <p className="m-walk-text">
              <Rich nodes={steps[i]} />
            </p>
            <StayTimer key={i} />
            <div className="row row-center">
              <button className="ghost" type="button" onClick={() => setI(i - 1)}>
                {t('back')}
              </button>
              <button className="primary" type="button" onClick={() => setI(i + 1)}>
                {i === steps.length - 1 ? t('tryon_done') : t('tryon_next').replace(/face/i, 'step')}
              </button>
            </div>
          </>
        )}
      </div>
      <details className="card m-detail">
        <summary>{t('t_walk_notes')}</summary>
        <Items items={temple.walk.notes} />
      </details>
    </Section>
  );
}

function Benefits() {
  const { temple } = useVault();
  const t = useLabel();
  const [cat, setCat] = useState(temple.benefits[0]?.name ?? '');
  const cur = temple.benefits.find((b) => b.name === cat);
  return (
    <Section heading={`✨ ${t('t_benefits')}`} lead={t('t_benefits_lead')}>
      <div className="chips" role="group" aria-label={t('t_benefits')}>
        {temple.benefits.map((b) => (
          <ToggleButton key={b.name} className="chip" pressed={b.name === cat} onClick={() => setCat(b.name)}>
            {b.name} ({b.items.length})
          </ToggleButton>
        ))}
      </div>
      <div className="card" aria-live="polite">
        <h3>{cur?.name}</h3>
        <Items items={cur?.items ?? []} />
      </div>
    </Section>
  );
}

export function TemplePage() {
  const { temple: tp } = useVault();
  const t = useLabel();
  const [sel, setSel] = useState<Sel>({ court: 'holiest', furn: null });
  const [depth, setDepth] = useState<CourtId>('holiest');
  useEffect(() => {
    document.title = `${t('temple_title')} · Father's House Members`;
  }, [t]);
  const pick = (c: CourtId) => {
    setSel({ court: c, furn: null });
    setDepth(c);
  };
  return (
    <div className="m-page" style={{ '--accent': COLOR[sel.court], '--accent2': '#b45309' } as CSSProperties}>
      <MemberNav trail={[{ label: t('temple_title') }]} />
      <Hero emoji="🏛️" kicker={t('temple_kicker')} title={t('temple_title')} lead={tp.key} />
      <Sources src={tp.keySrc} />
      <Section heading={t('t_plan')} lead={t('t_plan_lead')}>
        <Switch label={t('t_court')} value={sel.court} onChange={pick} options={tp.courts.map((c) => ({ id: c.id, label: c.name }))} />
        <div className="m-split m-split-plan">
          <Plan
            sel={sel}
            onSel={(s) => {
              setSel(s);
              setDepth(s.court);
            }}
          />
          <PlanCard sel={sel} />
        </div>
      </Section>
      <Where />
      <WorkPanel
        ctx={['temple']}
        starts={[
          { req: { ctx: 'temple:throne', label: t('work_throne_btn'), intent: t('work_throne_intent'), aim: t('work_throne_aim') }, label: t('work_throne_btn') },
          ...tp.courts.map((c) => ({
            req: { ctx: `temple:${c.id}`, label: t('work_court_btn', { x: c.name.toLowerCase() }), intent: t('work_court_intent', { x: c.name.toLowerCase() }), aim: t('work_court_aim', { x: c.name.toLowerCase() }) },
            label: t('work_court_btn', { x: c.name.toLowerCase() }),
          })),
        ]}
      />
      <Walk />
      <Compare sel={depth} onSel={pick} />
      <Switch label={t('t_court')} value={depth} onChange={pick} options={tp.courts.map((c) => ({ id: c.id, label: c.name }))} />
      <CourtDepth sel={depth} />
      <Section heading={t('t_what_is')}>
        <Items items={tp.what} />
      </Section>
      <Benefits />
      <Section heading={t('t_practices')}>
        <Practices pageId="temple" blocks={tp.practices} />
      </Section>
      <Section heading={t('t_traditions')}>
        <Items items={tp.traditions} />
      </Section>
      <Disagree rows={tp.disagree.map((r) => [r[0] ?? [], r[1] ?? [], r[2] ?? []] as [typeof r[0], typeof r[0], typeof r[0]])} />
      {tp.disagreeNotes.length ? <Items items={tp.disagreeNotes} /> : null}
      <Flags flags={tp.flags} />
      <section className="block" aria-labelledby="m-tmpl-notes">
        <h2 id="m-tmpl-notes">{t('t_notes')}</h2>
        <ul className="m-quick">
          <li>
            <NoteLink noteId="the-temple">The Temple (master note)</NoteLink>
          </li>
          <li>
            <NoteLink noteId="the-temple-realms-and-functions">The Temple: Realms &amp; Functions</NoteLink>
          </li>
          <li>
            <NoteLink noteId="energies-of-the-3-worlds">Energies of the 3 Worlds</NoteLink>
          </li>
          <li>
            <NoteLink noteId="understanding-altars-and-ritual">Understanding Altars &amp; Ritual</NoteLink>
          </li>
          <li>
            <NoteLink noteId="cave-of-mystery-the-temple">Cave of Mystery: The Temple (2022)</NoteLink>
          </li>
        </ul>
      </section>
    </div>
  );
}
