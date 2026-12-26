/** Tongues & Interpretation: the gift, its levels, aiming it, praying from a dimension and, above all, listening. */

import { useEffect, useState, type CSSProperties } from 'react';
import { Section } from '../../components/Section';
import { ToggleButton } from '../../components/ToggleButton';
import { Rich } from '../Rich';
import { useLabel, useVault } from '../MembersContext';
import { membersHref } from '../route';
import { Disagree, Flags, Hero, MemberNav, NoteLink, Sources, useFilter } from '../parts';
import { WorkButton, WorkPanel } from '../work/WorkPanel';
import type { Titled } from '../types';
import { TBookButton } from '../tbook/TBookModal';

function Cards({ items }: { items: Titled[] }) {
  return (
    <div className="m-grid">
      {items.map((x) => (
        <article className="card" key={x.title}>
          <h3>{x.title}</h3>
          <p>
            <Rich nodes={x.text} />
          </p>
          <Sources src={x.src} />
        </article>
      ))}
    </div>
  );
}

function Levels() {
  const { tongues } = useVault();
  const t = useLabel();
  const [i, setI] = useState(0);
  const lv = tongues.levels[i];
  return (
    <Section heading={t('t_levels')} lead={t('t_levels_lead')}>
      <div className="chips" role="group" aria-label={t('t_levels')}>
        {tongues.levels.map((l, j) => (
          <ToggleButton key={l.n} className="chip" pressed={j === i} onClick={() => setI(j)}>
            {j + 1}. {l.n}
          </ToggleButton>
        ))}
      </div>
      {lv ? (
        <div className="card" aria-live="polite">
          <h3>{lv.title}</h3>
          <p>
            <Rich nodes={lv.text} />
          </p>
          <Sources src={lv.src} />
        </div>
      ) : null}
    </Section>
  );
}

function Dims() {
  const { tongues } = useVault();
  const t = useLabel();
  const { cats, current, setCurrent, shown } = useFilter(tongues.dims, (d) => d.group);
  return (
    <Section heading={t('t_dims')} lead={t('t_dims_lead')}>
      <div className="chips" role="group" aria-label={t('t_dims')}>
        <ToggleButton className="chip" pressed={current === ''} onClick={() => setCurrent('')}>
          {t('all')}
        </ToggleButton>
        {cats.map((c) => (
          <ToggleButton key={c} className="chip" pressed={current === c} onClick={() => setCurrent(c)}>
            {c}
          </ToggleButton>
        ))}
      </div>
      <div className="m-grid">
        {shown.map((d) => (
          <article className="card" key={`${d.group}-${d.name}`}>
            <p className="kicker m-cat">{d.group}</p>
            <h3>{d.name}</h3>
            <p>
              <Rich nodes={d.text} />
            </p>
            <Sources src={d.src} />
            <WorkButton req={{ ctx: 'tongues:dim', label: t('work_spirit_btn', { x: d.name }), intent: '', aim: t('work_spirit_aim', { x: d.name }) }} className="ghost ghost-sm">
              {t('work_spirit_btn', { x: d.name })}
            </WorkButton>
          </article>
        ))}
      </div>
    </Section>
  );
}

export function TonguesPage() {
  const { tongues: tg } = useVault();
  const t = useLabel();
  useEffect(() => {
    document.title = `${t('tongues_title')} · Father's House Members`;
  }, [t]);
  return (
    <div className="m-page" style={{ '--accent': '#e07a5f', '--accent2': '#b45309' } as CSSProperties}>
      <MemberNav trail={[{ label: t('tongues_title') }]} />
      <TBookButton />
      <Hero emoji="🗣️" kicker={t('tongues_kicker')} title={t('tongues_title')} lead={tg.key} chips={tg.chips} line={tg.quote} />
      <WorkPanel ctx={['tongues']} starts={[{ req: { ctx: 'tongues', label: t('work_title'), intent: '' }, label: t('work_start') }]}>
        <p className="m-worklabel">{t('t_aim_lead')}</p>
        <div className="chips">
          {tg.goals.map((g) => (
            <WorkButton key={g} req={{ ctx: 'tongues:goal', label: g, intent: t('work_goal_intent', { x: g }) }} className="chip">
              {g}
            </WorkButton>
          ))}
        </div>
      </WorkPanel>
      <section className="block m-listen" aria-labelledby="m-listen-h">
        <h2 id="m-listen-h">👂 {t('t_listen')}</h2>
        <p className="lead">{t('t_listen_lead')}</p>
        <ul className="m-list">
          {tg.listen.map((l, i) => (
            <li key={i}>
              <Rich nodes={l} />
            </li>
          ))}
        </ul>
        <Sources src={tg.listenSrc} />
      </section>
      <Section heading={t('t_what')}>
        <Cards items={tg.what} />
      </Section>
      <Section heading={t('t_receive')}>
        <ol className="m-steps">
          {tg.receive.map((r) => (
            <li key={r.n}>
              <b>{r.title}.</b> <Rich nodes={r.text} />
            </li>
          ))}
        </ol>
      </Section>
      <Levels />
      <Section heading={t('t_organs')}>
        <Cards items={tg.organs} />
      </Section>
      <Dims />
      <Section heading={t('t_watches')}>
        <div className="tw">
          <table className="m-table">
            <thead>
              <tr>
                <th scope="col">{t('t_time')}</th>
                <th scope="col">{t('t_watch')}</th>
                <th scope="col">{t('t_what_for')}</th>
              </tr>
            </thead>
            <tbody>
              {tg.watches.map((w) => (
                <tr key={w.time}>
                  <th scope="row">{w.time}</th>
                  <td>{w.name}</td>
                  <td>
                    <Rich nodes={w.text} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
      <Section heading={t('t_ministry')}>
        <Cards items={tg.ministry} />
      </Section>
      <Section heading={t('t_notneeded')}>
        <Cards items={tg.notneeded} />
      </Section>
      <Section heading={t('t_kemet')}>
        <Cards items={tg.kemet} />
      </Section>
      <Disagree rows={tg.disagree} />
      <Flags flags={tg.flags} />
      <aside className="card care" aria-label={t('t_safety')}>
        <h2 className="care-title">
          <span aria-hidden="true">🩺 </span>
          {t('t_safety')}
        </h2>
        <p>
          <Rich nodes={tg.safety} />
        </p>
      </aside>
      <section className="block" aria-labelledby="m-tnotes">
        <h2 id="m-tnotes">{t('t_notes')}</h2>
        <ul className="m-quick">
          <li>
            <NoteLink noteId="tongues">Tongues (master note)</NoteLink>
          </li>
          <li>
            <NoteLink noteId="how-to-pray-in-tongues">How to Pray in Tongues</NoteLink>
          </li>
          <li>
            <NoteLink noteId="secrets-of-the-prophetic">Secrets of the Prophetic</NoteLink>
          </li>
        </ul>
        <p>
          <a href={membersHref('pag')}>{t('pag_title')}</a> · <a href={membersHref('faces')}>{t('faces_title')}</a>
        </p>
      </section>
    </div>
  );
}
