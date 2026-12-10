/** One culture's version of the Royal Family: a flip card per family member, his teaching on the back. */

import { useEffect, useState } from 'react';
import { ToggleButton } from '../../components/ToggleButton';
import { useLabel, useVault } from '../MembersContext';
import { Hero, MemberNav, Sources } from '../parts';
import { membersHref } from '../route';

export function CulturePage({ id }: { id: string }) {
  const v = useVault();
  const t = useLabel();
  const c = v.cultures!;
  const idx = c.list.findIndex((x) => x.id === id);
  const cul = c.list[idx]!;
  const [flipped, setFlipped] = useState<Record<string, boolean>>({});
  useEffect(() => {
    document.title = `${cul.name} · ${t('family_title')} · Father's House Members`;
  }, [cul.name, t]);
  const prev = c.list[(idx - 1 + c.list.length) % c.list.length]!;
  const next = c.list[(idx + 1) % c.list.length]!;
  const allOpen = c.roles.every((r) => flipped[r.id]);
  return (
    <div className="m-page fm-page">
      <MemberNav trail={[{ label: t('family_title'), href: membersHref('family') }, { label: cul.name }]} />
      <Hero emoji={cul.emoji} kicker={cul.region} title={cul.name} lead={cul.intro[0] ? [cul.intro[0]] : []} />
      {cul.intro.slice(1).map((p) => (
        <p key={p} className="lead">
          {p}
        </p>
      ))}
      <div className="row">
        <button className="ghost" type="button" onClick={() => setFlipped(allOpen ? {} : Object.fromEntries(c.roles.map((r) => [r.id, true])))}>
          {allOpen ? t('family_flip_none') : t('family_flip_all')}
        </button>
      </div>
      <div className="fm-grid">
        {c.roles.map((r) => {
          const names = cul.names[r.id] ?? [];
          const note = cul.notes[r.id];
          const on = Boolean(flipped[r.id]);
          return (
            <div key={r.id} className={`fm-card${on ? ' is-flipped' : ''}${names.length ? '' : ' is-blank'}`}>
              <ToggleButton className="fm-inner" pressed={on} onClick={() => setFlipped({ ...flipped, [r.id]: !on })}>
                <span className="fm-face fm-front" aria-hidden={on}>
                  <span className="fm-emoji" aria-hidden="true">
                    {r.emoji}
                  </span>
                  <span className="fm-role">{r.name}</span>
                  <span className="fm-names">{names.length ? names.join(' · ') : t('family_blank')}</span>
                  {note ? <span className="fm-dot">✨ {t('family_has_note')}</span> : null}
                  <span className="fm-hint">{t('family_flip')}</span>
                </span>
                <span className="fm-face fm-back" aria-hidden={!on}>
                  <span className="fm-role">{r.name}</span>
                  <span className="fm-who-txt">{r.who}</span>
                  {note ? (
                    <span className="fm-note">
                      <b>{t('family_his')}</b> {note}
                    </span>
                  ) : null}
                </span>
              </ToggleButton>
            </div>
          );
        })}
      </div>
      {cul.flags?.length ? (
        <details className="card m-flags">
          <summary>⚠️ {t('flags')}</summary>
          <ul>
            {cul.flags.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </details>
      ) : null}
      <Sources src={cul.src} />
      <nav className="row fm-pn" aria-label={t('family_title')}>
        <a className="ghost m-btnlink" href={membersHref(`family/${prev.id}`)}>
          ‹ {prev.emoji} {prev.name}
        </a>
        <a className="ghost m-btnlink" href={membersHref('family')}>
          👑 {t('family_all')}
        </a>
        <a className="ghost m-btnlink" href={membersHref(`family/${next.id}`)}>
          {next.emoji} {next.name} ›
        </a>
      </nav>
    </div>
  );
}
