/** The healing home: the House of Life doors, the heart of it, today's affirmation by breath, and the garden. */

import { useEffect } from 'react';
import { Section } from '../../components/Section';
import { useStoredState } from '../../hooks/useStoredState';
import { Rich } from '../../members/Rich';
import { useHealVault, useHL } from '../HealingContext';
import { CareLine, Flags, HealNav } from '../parts';
import { dayStorageKey, parseDay } from '../practiceLog';
import { Breath } from '../home/Breath';
import { Doors } from '../home/Doors';
import { Garden } from '../home/Garden';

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
      <header className="hero m-hero h-hero">
        <div className="h-hero-glow" aria-hidden="true">
          <span>🌿</span>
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
      <Section heading={`🚪 ${t('parts_heading')}`} lead={t('doors_lead')}>
        <Doors />
      </Section>
      <Section heading={`🔑 ${t('key_heading')}`}>
        <div className="card h-keycard">
          <p>
            <Rich nodes={v.key} />
          </p>
        </div>
      </Section>
      <Section heading={`🗣️ ${t('aff_heading')}`} lead={t('aff_say')}>
        <Breath said={Boolean(day.affirm)} onSaid={(c) => setDay({ ...day, affirm: c })} />
      </Section>
      <Section heading={`🌱 ${t('garden_heading')}`} lead={t('garden_lead')}>
        <Garden today={day} />
      </Section>
      <Flags />
    </div>
  );
}
