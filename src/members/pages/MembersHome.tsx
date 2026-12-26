/** The members library home: the interactive wings, the study wings, and the full notes (paged). */

import { useEffect, useState } from 'react';
import { useLabel, useVault } from '../MembersContext';
import { membersHref } from '../route';
import { MemberNav } from '../parts';
import { Pager } from '../Pager';
import { pageCount, pageOf } from '../paging';

const NOTES_PER_PAGE = 8;

export function MembersHome() {
  const v = useVault();
  const t = useLabel();
  const [notesPage, setNotesPage] = useState(1);
  useEffect(() => {
    document.title = `${t('home_title')} · Father's House`;
  }, [t]);
  const interactive = [
    ...(v.light ? [{ href: 'light', art: '☀️', title: v.light.title, text: v.light.labels.home_card ?? '' }] : []),
    ...(v.tonguesBook ? [{ href: 'tongues/book', art: '🗣️', title: v.tonguesBook.title, text: v.tonguesBook.labels.home_card ?? '' }] : []),
    ...(v.flight ? [{ href: 'flight', art: '🕊️', title: v.flight.title, text: v.flight.labels.home_card ?? '' }] : []),
    { href: 'pag', art: '◎', title: t('pag_card'), text: t('pag_card_text') },
    { href: 'faces', art: '✺', title: t('faces_card'), text: t('faces_card_text') },
    { href: 'temple', art: '🏛️', title: t('temple_card'), text: t('temple_card_text') },
    { href: 'tongues', art: '🗣️', title: t('tongues_card'), text: t('tongues_card_text') },
    ...(v.divinity ? [{ href: 'divinity', art: '🌌', title: t('div_card'), text: t('div_card_text') }] : []),
    ...(v.manifest ? [{ href: 'manifestation', art: '✨', title: v.manifest.title, text: v.manifest.labels.home_card ?? '' }] : []),
    ...(v.times ? [{ href: 'times-seasons', art: '⏳', title: v.times.title, text: v.times.labels.home_card ?? '' }] : []),
    ...(v.war ? [{ href: 'warfare', art: '⚔️', title: v.war.title, text: v.war.labels.home_card ?? '' }] : []),
    ...(v.energies ? [{ href: 'energies', art: '⚡', title: v.energies.title, text: v.energies.labels.home_card ?? '' }] : []),
    ...(v.heru ? [{ href: 'sons-of-heru', art: '🦅', title: v.heru.title, text: v.heru.labels.home_card ?? '' }] : []),
    ...(v.spirits ? [{ href: 'seven-spirits', art: '🌈', title: v.spirits.title, text: v.spirits.labels.home_card ?? '' }] : []),
    ...(v.royal ? [{ href: 'royal-family', art: '👑', title: v.royal.title, text: v.royal.labels.home_card ?? '' }] : []),
    ...(v.kingdom ? [{ href: 'kingdom-within', art: '🏰', title: v.kingdom.title, text: v.kingdom.labels.home_card ?? '' }] : []),
    ...(v.herbs ? [{ href: 'herbs', art: '🌿', title: v.herbs.title, text: v.herbs.labels.home_card ?? '' }] : []),
    ...(v.crystals ? [{ href: 'crystals', art: '💎', title: v.crystals.title, text: v.crystals.labels.home_card ?? '' }] : []),
    ...(v.fabrics ? [{ href: 'fabrics', art: '🧵', title: v.fabrics.title, text: v.fabrics.labels.home_card ?? '' }] : []),
    ...(v.diet ? [{ href: 'diet', art: '🍇', title: v.diet.title, text: v.diet.labels.home_card ?? '' }] : []),
    ...(v.neteru ? [{ href: 'neteru', art: '📜', title: v.neteru.title, text: v.neteru.labels.home_card ?? '' }] : []),
    ...(v.christ ? [{ href: 'christhood', art: '👑', title: v.christ.title, text: v.christ.labels.home_card ?? '' }] : []),
    ...(v.energy ? [{ href: 'energy', art: '⚡', title: v.energy.title, text: v.energy.labels.home_card ?? '' }] : []),
    ...(v.nine ? [{ href: 'nine', art: '𓂓', title: t('nine_card'), text: t('nine_card_text') }] : []),
    ...(v.heaven ? [{ href: 'heaven', art: '🚪', title: t('heaven_card'), text: t('heaven_card_text') }] : []),
    ...(v.cultures ? [{ href: 'family', art: '👑', title: t('family_card'), text: t('family_card_text') }] : []),
  ];
  const wings = Object.values(v.wings).filter((w) => !(v.manifest && w.id === 'manifestation') && !(v.war && w.id === 'warfare') && !(v.times && w.id === 'times-seasons') && !(v.diet && w.id === 'diet') && !(v.neteru && w.id === 'neteru') && !(v.herbs && w.id === 'herbs') && !(v.crystals && w.id === 'crystals') && !(v.fabrics && w.id === 'fabrics') && !(v.energies && w.id === 'energies') && !(v.heru && w.id === 'sons-of-heru') && !(v.spirits && w.id === 'seven-spirits') && !(v.royal && w.id === 'royal-family') && !(v.kingdom && w.id === 'kingdom-within'));
  const groups = [...new Set(wings.map((w) => w.group))];
  const noteIds = Object.keys(v.notes).sort((a, b) => (v.notes[a]?.title ?? '').localeCompare(v.notes[b]?.title ?? '', undefined, { sensitivity: 'base' }));
  const notesCount = pageCount(noteIds.length, NOTES_PER_PAGE);
  return (
    <div className="m-page">
      <MemberNav />
      <header className="hero m-hero">
        <div className="orb" aria-hidden="true" />
        <p className="kicker">{t('home_kicker')}</p>
        <h1 tabIndex={-1}>{t('home_title')}</h1>
        <p className="m-key">{t('home_lead')}</p>
      </header>
      <section className="block" aria-labelledby="m-wings">
        <h2 id="m-wings">{t('home_wings')}</h2>
        <div className="m-wings">
          {interactive.map((w) => (
            <a key={w.href} className="card m-wing" href={membersHref(w.href)}>
              <span className="m-wing-art" aria-hidden="true">
                {w.art}
              </span>
              <h3>{w.title}</h3>
              <p>{w.text}</p>
            </a>
          ))}
        </div>
      </section>
      {groups.map((g) => (
        <section className="block" key={g} aria-labelledby={`m-g-${g}`}>
          <h2 id={`m-g-${g}`}>{g}</h2>
          <div className="m-wings m-wings-sm">
            {wings
              .filter((w) => w.group === g)
              .map((w) => (
                <a key={w.id} className="card m-wing" href={membersHref(w.id)}>
                  <span className="m-wing-art" aria-hidden="true">
                    {w.emoji}
                  </span>
                  <h3>{w.title}</h3>
                  <p>{w.blurb}</p>
                </a>
              ))}
          </div>
        </section>
      ))}
      <section className="block" aria-labelledby="m-notes">
        <h2 id="m-notes">{t('notes_heading')}</h2>
        <p className="lead">{t('notes_lead')}</p>
        <ul className="m-notes">
          {pageOf(noteIds, notesPage, NOTES_PER_PAGE).map((id) => (
            <li key={id}>
              <a href={membersHref(`notes/${id}`)}>{v.notes[id]?.title}</a>
            </li>
          ))}
        </ul>
        <Pager page={notesPage} count={notesCount} onChange={setNotesPage} label={t('notes_heading')} compact />
      </section>
      <p className="small m-flagsnote">{t('flags_note')}</p>
    </div>
  );
}
