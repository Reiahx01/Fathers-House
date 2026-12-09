/** The healing home: the heart of it, today's affirmation, and the five rooms. */

import { useEffect } from 'react';
import { Section } from '../../components/Section';
import { useStoredState } from '../../hooks/useStoredState';
import { Rich } from '../../members/Rich';
import { useHealVault, useHL } from '../HealingContext';
import { CareLine, Flags, HealNav, Sources, Tick } from '../parts';
import { dayStorageKey, parseDay } from '../practiceLog';
import { healingHref } from '../route';

export function HealingHome() {
  const v = useHealVault();
  const t = useHL();
  const [day, setDay] = useStoredState(dayStorageKey(new Date()), parseDay);
  useEffect(() => {
    document.title = `${t('home_title')} · Father's House`;
  }, [t]);
  return (
    <div className="m-page h-page">
      <HealNav />
      <header className="hero m-hero">
        <div className="m-emoji" aria-hidden="true">
          🌿
        </div>
        <p className="kicker">{v.hero.kicker}</p>
        <h1 tabIndex={-1}>{v.hero.title}</h1>
        <p className="m-key">
          <Rich nodes={v.hero.lead} />
        </p>
        <p className="m-quote">
          <Rich nodes={v.hero.quote} />
        </p>
      </header>
      <CareLine />
      <Section heading={`🔑 ${t('key_heading')}`}>
        <div className="card">
          <p>
            <Rich nodes={v.key} />
          </p>
        </div>
      </Section>
      <Section heading={`🗣️ ${t('aff_heading')}`} lead={t('aff_say')}>
        <div className="card h-aff">
          {v.affirmation.lines.map((l) => (
            <p key={l} className="h-aff-line">
              {l}
            </p>
          ))}
          <p className="small">
            <Rich nodes={v.affirmation.note} />
          </p>
          <Sources src={v.affirmation.src} />
          <Tick checked={Boolean(day.affirm)} onChange={(c) => setDay({ ...day, affirm: c })} label={t('aff_done')} />
        </div>
      </Section>
      <Section heading={t('parts_heading')}>
        <div className="m-wings">
          {v.parts.map((p) => (
            <a key={p.id} className="card m-wing" href={healingHref(p.id)}>
              <span className="m-wing-art" aria-hidden="true">
                {p.emoji}
              </span>
              <h3>{p.title}</h3>
              <p>{p.blurb}</p>
            </a>
          ))}
        </div>
      </Section>
      <Flags />
    </div>
  );
}
