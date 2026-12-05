/**
 * One interactive study page, used for each of the eight faces and for Presence and Glory.
 * Every block reads from the unlocked members content.
 */

import { useEffect, useState, type CSSProperties } from 'react';
import { Section } from '../../components/Section';
import { ToggleButton } from '../../components/ToggleButton';
import { Rich, plain } from '../Rich';
import { useLabel, useLabelList, useVault } from '../MembersContext';
import { membersHref } from '../route';
import { Accordion, Disagree, Flags, GlanceTable, Hero, Journal, MemberNav, NoteLink, Practices, Sources, Switch, useFilter } from '../parts';
import { PresenceSize, PresenceFill, TrustTracker } from './extras';
import { WorkPanel } from '../work/WorkPanel';
import type { WorkRequest } from '../work/WorkContext';
import type { TopicPageData } from '../types';

export function FaceStrip({ current }: { current?: string }) {
  const v = useVault();
  const t = useLabel();
  return (
    <nav className="m-facestrip" aria-label={t('faces_title')}>
      <ul>
        {[...v.facesHub.crowns, ...v.facesHub.echoes].map((id) => {
          const f = v.faces[id];
          if (!f) return null;
          return (
            <li key={id}>
              {id === current ? (
                <span aria-current="page" className="here">
                  <span aria-hidden="true">{f.emoji}</span> {f.name}
                </span>
              ) : (
                <a href={membersHref(`faces/${id}`)}>
                  <span aria-hidden="true">{f.emoji}</span> {f.name}
                </a>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function Situations({ page }: { page: TopicPageData }) {
  const t = useLabel();
  const [i, setI] = useState(-1);
  const s = page.situations[i];
  if (!page.situations.length) return null;
  return (
    <Section heading={t('situations')} lead={t('situations_lead')}>
      <div className="chips" role="group" aria-label={t('situations')}>
        {page.situations.map((x, j) => (
          <ToggleButton key={j} className="chip" pressed={j === i} onClick={() => setI(j)}>
            {plain(x.q)}
          </ToggleButton>
        ))}
      </div>
      <div className="card" aria-live="polite">
        {s ? (
          <>
            <h3>
              <Rich nodes={s.q} />
            </h3>
            <p>
              <Rich nodes={s.a} />
            </p>
            <Sources src={s.src} />
          </>
        ) : (
          <p className="muted">{t('situations_pick')}</p>
        )}
      </div>
    </Section>
  );
}

function Traditions({ page }: { page: TopicPageData }) {
  const t = useLabel();
  const { cats, current, setCurrent, shown } = useFilter(page.traditions, (x) => x.cat);
  if (!page.traditions.length) return null;
  return (
    <Section heading={t('traditions')}>
      <div className="chips" role="group" aria-label={t('traditions')}>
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
        {shown.map((x, i) => (
          <article className="card" key={`${x.cat}-${i}`}>
            <p className="kicker m-cat">{x.cat}</p>
            <h3>
              <Rich nodes={x.title} />
            </h3>
            <p>
              <Rich nodes={x.text} />
            </p>
            <Sources src={x.src} />
          </article>
        ))}
      </div>
    </Section>
  );
}

function HealthyShadow({ page }: { page: TopicPageData }) {
  const t = useLabel();
  const [side, setSide] = useState<'healthy' | 'shadow'>('healthy');
  const rows = side === 'healthy' ? page.healthy : page.shadow;
  if (!page.healthy.length && !page.shadow.length) return null;
  return (
    <Section heading={t('healthy_shadow')}>
      <Switch label={t('healthy_shadow')} value={side} onChange={setSide} options={[{ id: 'healthy', label: t('healthy') }, { id: 'shadow', label: t('shadow') }]} />
      <ul className={`m-hs m-hs-${side}`} aria-live="polite">
        {rows.map(([h, d], i) => (
          <li key={i} className="card">
            <b>
              <Rich nodes={h} />
            </b>
            <span>
              <Rich nodes={d} />
            </span>
          </li>
        ))}
      </ul>
    </Section>
  );
}

function TopicWork({ page, kind }: { page: TopicPageData; kind: 'face' | 'topic' }) {
  const t = useLabel();
  const people = useLabelList('trust_people');
  let starts: { req: WorkRequest; label: string }[];
  if (kind === 'face') {
    const req = { ctx: `face:${page.id}`, label: t('work_face_btn', { x: page.name }), intent: t('work_face_intent', { x: page.name }), aim: t('work_face_aim', { x: page.name }) };
    starts = [{ req, label: req.label }];
  } else if (page.id === 'glory') {
    starts = people.map((p) => ({ req: { ctx: 'glory', label: t('work_glory_btn', { x: p }), intent: t('work_glory_intent', { x: p }) }, label: t('work_glory_btn', { x: p }) }));
  } else {
    starts = [{ req: { ctx: page.id, label: t('work_ring_btn', { x: page.name.toLowerCase() }), intent: t('work_presence_intent', { x: '…' }) }, label: t('work_start') }];
  }
  return <WorkPanel starts={starts} ctx={[kind === 'face' ? `face:${page.id}` : page.id]} />;
}

export function TopicPage({ page, kind }: { page: TopicPageData; kind: 'face' | 'topic' }) {
  const t = useLabel();
  useEffect(() => {
    document.title = `${page.title} · Father's House Members`;
  }, [page.title]);
  const style = { '--accent': page.color, '--accent2': page.color2 } as CSSProperties;
  const trail = kind === 'face' ? [{ label: t('faces_title'), href: membersHref('faces') }, { label: page.name }] : [{ label: t('pag_title'), href: membersHref('pag') }, { label: page.name }];
  return (
    <div className="m-page" style={style}>
      <MemberNav trail={trail} />
      {kind === 'face' ? <FaceStrip current={page.id} /> : null}
      <Hero emoji={page.emoji} kicker={page.tag} title={page.title} lead={page.key} chips={page.chips} line={page.panelLine} />
      {page.id === 'presence' ? (
        <>
          <PresenceSize />
          <PresenceFill options={page.fillOptions} />
        </>
      ) : null}
      {page.id === 'glory' ? <TrustTracker /> : null}
      <TopicWork page={page} kind={kind} />
      <Section heading={t('glance')}>
        <GlanceTable rows={page.glance} caption={t('glance')} />
      </Section>
      <Section heading={t('teaching')}>
        <Accordion blocks={page.sections} />
      </Section>
      <HealthyShadow page={page} />
      <Situations page={page} />
      <Section heading={t('practices')}>
        <Practices pageId={page.id} blocks={page.practices} />
      </Section>
      <Journal pageId={page.id} title={page.journal.title} intro={page.journal.intro} prompts={page.journal.prompts} />
      <Traditions page={page} />
      <Disagree rows={page.disagree} />
      <Flags flags={page.flags} />
      <p className="m-foot">
        <NoteLink noteId={page.noteId}>{t('read_note')}</NoteLink>
      </p>
    </div>
  );
}
