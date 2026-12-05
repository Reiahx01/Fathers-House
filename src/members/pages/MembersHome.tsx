/** The members library home. */

import { useEffect } from 'react';
import { useLabel, useVault } from '../MembersContext';
import { membersHref } from '../route';
import { MemberNav } from '../parts';

export function MembersHome() {
  const v = useVault();
  const t = useLabel();
  useEffect(() => {
    document.title = `${t('home_title')} · Father's House`;
  }, [t]);
  const topics = [
    { href: 'presence', emoji: v.topics.presence?.emoji ?? '✨', name: v.topics.presence?.name ?? 'Presence' },
    { href: 'anointing', emoji: '🫒', name: 'Anointing' },
    { href: 'glory', emoji: v.topics.glory?.emoji ?? '👑', name: v.topics.glory?.name ?? 'Glory' },
    { href: 'tongues', emoji: '🗣️', name: 'Tongues' },
    { href: 'temple', emoji: '🏛️', name: 'The Temple' },
  ];
  const noteIds = ['presence-anointing-glory', 'presence', 'anointing', 'glory', 'tongues', 'how-to-pray-in-tongues', 'secrets-of-the-prophetic', 'the-temple', 'cave-of-mystery-the-temple', 'the-temple-realms-and-functions', 'understanding-altars-and-ritual', 'energies-of-the-3-worlds', 'eight-faces', ...v.facesHub.crowns, ...v.facesHub.echoes];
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
          <a className="card m-wing m-wing-pag" href={membersHref('pag')}>
            <span className="m-wing-art" aria-hidden="true">
              ◎
            </span>
            <h3>{t('pag_card')}</h3>
            <p>{t('pag_card_text')}</p>
          </a>
          <a className="card m-wing m-wing-faces" href={membersHref('faces')}>
            <span className="m-wing-art" aria-hidden="true">
              ✺
            </span>
            <h3>{t('faces_card')}</h3>
            <p>{t('faces_card_text')}</p>
          </a>
          <a className="card m-wing m-wing-temple" href={membersHref('temple')}>
            <span className="m-wing-art" aria-hidden="true">
              🏛️
            </span>
            <h3>{t('temple_card')}</h3>
            <p>{t('temple_card_text')}</p>
          </a>
          <a className="card m-wing m-wing-tongues" href={membersHref('tongues')}>
            <span className="m-wing-art" aria-hidden="true">
              🗣️
            </span>
            <h3>{t('tongues_card')}</h3>
            <p>{t('tongues_card_text')}</p>
          </a>
        </div>
        <ul className="m-quick">
          {topics.map((x) => (
            <li key={x.href}>
              <a href={membersHref(x.href)}>
                <span aria-hidden="true">{x.emoji}</span> {x.name}
              </a>
            </li>
          ))}
          {[...v.facesHub.crowns, ...v.facesHub.echoes].map((id) => {
            const f = v.faces[id];
            return f ? (
              <li key={id}>
                <a href={membersHref(`faces/${id}`)}>
                  <span aria-hidden="true">{f.emoji}</span> {f.name}
                </a>
              </li>
            ) : null;
          })}
        </ul>
      </section>
      <section className="block" aria-labelledby="m-notes">
        <h2 id="m-notes">{t('notes_heading')}</h2>
        <p className="lead">{t('notes_lead')}</p>
        <ul className="m-notes">
          {noteIds.map((id) => {
            const n = v.notes[id];
            return n ? (
              <li key={id}>
                <a href={membersHref(`notes/${id}`)}>{n.title}</a>
              </li>
            ) : null;
          })}
        </ul>
      </section>
      <p className="small m-flagsnote">{t('flags_note')}</p>
    </div>
  );
}
