/** The anointing: its ingredients, the Seven Spirits, the priest → king → emperor ladder and more. */

import { useEffect, useState, type CSSProperties } from 'react';
import { Section } from '../../components/Section';
import { ToggleButton } from '../../components/ToggleButton';
import { useStoredState } from '../../hooks/useStoredState';
import { booleanRecord } from '../../core/guards';
import { Rich } from '../Rich';
import { useLabel, useVault } from '../MembersContext';
import { membersHref } from '../route';
import { Accordion, Disagree, Flags, GlanceTable, Hero, MemberNav, NoteLink, Practices, Sources } from '../parts';
import { WorkButton, WorkPanel } from '../work/WorkPanel';

const RING_ROUTE: Record<string, string> = { Presence: 'presence', Anointing: 'anointing', Glory: 'glory' };

function SevenSpirits() {
  const { anointing: a } = useVault();
  const t = useLabel();
  const [on, setOn] = useStoredState('m:anointing:spirits', booleanRecord);
  const [focus, setFocus] = useState(0);
  const engaged = a.spirits.filter((s) => on[s.name]);
  const all = engaged.length === a.spirits.length;
  const cur = a.spirits[focus];
  return (
    <Section heading={t('anoint_spirits')} lead={t('anoint_spirits_lead')}>
      <div className="card m-spirits">
        <svg className="m-spirit-viz" viewBox="-100 -100 200 200" aria-hidden="true" focusable="false">
          {all ? <circle r={92} className="m-white" /> : null}
          {engaged.map((s, i) => (
            <circle key={s.name} r={92 - i * 9} fill="none" stroke={s.color} strokeWidth={7} strokeOpacity={0.75} />
          ))}
          <circle cy={-34} r={14} className="m-figure" />
          <path d="M -26 42 Q -24 -12 0 -14 Q 24 -12 26 42 Z" className="m-figure" />
        </svg>
        <div>
          <p className="m-count" aria-live="polite">
            {all ? t('anoint_white') : t('anoint_engaged', { n: engaged.length })}
          </p>
          <div className="chips" role="group" aria-label={t('anoint_spirits')}>
            {a.spirits.map((s, i) => (
              <ToggleButton
                key={s.name}
                className="chip m-spirit-chip"
                style={{ '--dot': s.color } as CSSProperties}
                pressed={Boolean(on[s.name])}
                onClick={() => {
                  setOn({ ...on, [s.name]: !on[s.name] });
                  setFocus(i);
                }}
              >
                {s.name}
              </ToggleButton>
            ))}
          </div>
          {cur ? (
            <p>
              <b>
                {cur.name} · {cur.colorName}.
              </b>{' '}
              <Rich nodes={cur.text} />
            </p>
          ) : null}
          {cur ? (
            <WorkButton req={{ ctx: 'anointing:spirit', label: t('work_spirit_btn', { x: cur.name }), intent: t('work_spirit_intent', { x: cur.name }), aim: t('work_spirit_aim', { x: cur.name }) }}>
              {t('work_spirit_btn', { x: cur.name })}
            </WorkButton>
          ) : null}
          <p className="small">
            <Rich nodes={a.spiritsNote} />
          </p>
          <button className="ghost ghost-sm" type="button" onClick={() => setOn({})}>
            {t('anoint_reset')}
          </button>
        </div>
      </div>
    </Section>
  );
}

function Ladder() {
  const { anointing: a } = useVault();
  const t = useLabel();
  const [i, setI] = useState(0);
  const lv = a.levels[i];
  return (
    <Section heading={t('anoint_levels')} lead={t('anoint_levels_lead')}>
      <div className="m-ladder" role="group" aria-label={t('anoint_levels')}>
        {a.levels.map((l, j) => (
          <ToggleButton key={l.n} className="pick m-rung" pressed={j === i} onClick={() => setI(j)}>
            <b>
              <span aria-hidden="true">{l.ic}</span> {l.n}
            </b>
            <span>
              <Rich nodes={l.short} />
            </span>
          </ToggleButton>
        ))}
      </div>
      {lv ? (
        <div className="card" aria-live="polite">
          <h3>
            <span aria-hidden="true">{lv.ic}</span> {lv.n}
          </h3>
          <p>
            <b>{t('anoint_look')}:</b> <Rich nodes={lv.look} />
          </p>
          <p>
            <b>{t('anoint_up')}:</b> <Rich nodes={lv.up} />
          </p>
          {lv.ex.length ? (
            <p>
              <b>{t('anoint_ex')}:</b> <Rich nodes={lv.ex} />
            </p>
          ) : null}
          <Sources src={lv.src} />
        </div>
      ) : null}
    </Section>
  );
}

export function AnointingPage() {
  const { anointing: a } = useVault();
  const t = useLabel();
  useEffect(() => {
    document.title = `The Anointing · Father's House Members`;
  }, []);
  return (
    <div className="m-page" style={{ '--accent': '#d4a017', '--accent2': '#a16207' } as CSSProperties}>
      <MemberNav trail={[{ label: t('pag_title'), href: membersHref('pag') }, { label: 'Anointing' }]} />
      <Hero emoji="🫒" kicker="Organ of the Spirit · The Middle Ring · Dominion oil" title="The Anointing" lead={a.key} chips={a.chips} />
      <WorkPanel
        ctx={['anointing']}
        starts={[{ req: { ctx: 'anointing', label: t('work_anoint_btn'), intent: t('work_anoint_intent') }, label: t('work_anoint_btn') }]}
      />
      <Section heading={t('glance')}>
        <GlanceTable rows={a.glance} caption={t('glance')} />
      </Section>
      <Section heading={t('rings_title')}>
        <div className="m-grid">
          {a.rings.map((r) => (
            <a key={r.name} className="card m-linkcard" href={membersHref(RING_ROUTE[r.name] ?? 'pag')}>
              <h3>{r.name}</h3>
              <p>
                <Rich nodes={r.text} />
              </p>
            </a>
          ))}
        </div>
      </Section>
      <Section heading={t('anoint_ingredients')}>
        <div className="m-acc">
          {a.ingredients.map((x, i) => (
            <details key={x.n} className="card m-detail" open={i === 0}>
              <summary>
                <span aria-hidden="true">{x.ic}</span> {x.n}
              </summary>
              <p>
                <Rich nodes={x.t} />
              </p>
            </details>
          ))}
        </div>
      </Section>
      <SevenSpirits />
      <Ladder />
      <Section heading={t('anoint_emperors')}>
        <ul className="m-list">
          {a.emperors.map((e) => (
            <li key={e.name}>
              <b>{e.name}.</b> <Rich nodes={e.text} />
            </li>
          ))}
        </ul>
      </Section>
      <Section heading={t('anoint_thea')}>
        <div className="m-grid">
          {a.theA.map(([k, v], i) => (
            <article className="card" key={i}>
              <h3>
                <Rich nodes={k} />
              </h3>
              <p>
                <Rich nodes={v} />
              </p>
            </article>
          ))}
        </div>
      </Section>
      <Section heading={t('anoint_receive')}>
        <Accordion blocks={a.receive} />
      </Section>
      <Section heading={t('practices')}>
        <Practices pageId="anointing" blocks={a.practices} />
      </Section>
      <Section heading={t('anoint_does')}>
        <div className="m-grid">
          {a.does.map((d, i) => (
            <article className="card" key={i}>
              <h3>
                <span aria-hidden="true">{d.ic}</span> <Rich nodes={d.title} />
              </h3>
              <p>
                <Rich nodes={d.text} />
              </p>
              <Sources src={d.src} />
            </article>
          ))}
        </div>
      </Section>
      <Section heading={t('anoint_kemet')}>
        <ul className="m-list">
          {a.kemet.map((k) => (
            <li key={k.name}>
              <b>{k.name}.</b> <Rich nodes={k.text} />
            </li>
          ))}
        </ul>
        <Sources src={a.kemetSrc} />
      </Section>
      <Disagree rows={a.disagree} />
      <Flags flags={a.flags} />
      {a.safety.length ? (
        <aside className="card care" aria-label={t('anoint_safety')}>
          <h2 className="care-title">
            <span aria-hidden="true">🩺 </span>
            {t('anoint_safety')}
          </h2>
          <ul className="care-help">
            {a.safety.map((s, i) => (
              <li key={i}>
                <Rich nodes={s} />
              </li>
            ))}
          </ul>
        </aside>
      ) : null}
      <p className="m-foot">
        <NoteLink noteId="anointing">{t('read_note')}</NoteLink>
      </p>
    </div>
  );
}
