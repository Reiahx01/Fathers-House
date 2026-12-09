/** The healer's foundation: teaching blocks, the four principles of the mind, and changing the station. */

import { useState } from 'react';
import { Section } from '../../components/Section';
import { ToggleButton } from '../../components/ToggleButton';
import { Rich } from '../../members/Rich';
import { useHealVault, useHL } from '../HealingContext';
import { Blocks, RichList, Sources } from '../parts';
import { PartShell } from './PartShell';

function Principles() {
  const { principles } = useHealVault();
  const t = useHL();
  const [cur, setCur] = useState(0);
  const p = principles.items[cur];
  return (
    <Section heading={`🧠 ${t('f_principles')}`} lead={<Rich nodes={principles.intro} />}>
      <div className="chips" role="group" aria-label={t('principle_pick')}>
        {principles.items.map((x, i) => (
          <ToggleButton key={x.name} className="chip" pressed={i === cur} onClick={() => setCur(i)}>
            <span aria-hidden="true">{x.emoji} </span>
            {x.name}
          </ToggleButton>
        ))}
      </div>
      {p ? (
        <div className="card" aria-live="polite">
          <h3>{p.name}</h3>
          <p>
            <Rich nodes={p.what} />
          </p>
          <RichList items={p.points} />
        </div>
      ) : null}
      <Sources src={principles.src} />
    </Section>
  );
}

export function Foundations() {
  const v = useHealVault();
  const t = useHL();
  return (
    <PartShell id="foundations">
      <Section heading={`🌅 ${t('f_found')}`}>
        <Blocks blocks={v.foundations} openFirst />
      </Section>
      <Principles />
      <Section heading={`📻 ${t('f_station')}`} lead={t('f_station_lead')}>
        <Blocks blocks={v.station} />
      </Section>
    </PartShell>
  );
}
