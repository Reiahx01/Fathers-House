/** Body, chakras and diet: the health trinity, a chakra explorer, the metaphysical diet and fasting. */

import { useState, type CSSProperties } from 'react';
import { Section } from '../../components/Section';
import { ToggleButton } from '../../components/ToggleButton';
import { Rich } from '../../members/Rich';
import { useHealVault, useHL } from '../HealingContext';
import { Blocks, Sources } from '../parts';
import { PartShell } from './PartShell';

function Chakras() {
  const { chakras } = useHealVault();
  const t = useHL();
  const [cur, setCur] = useState(3);
  const c = chakras.items[cur];
  return (
    <Section heading={`🌈 ${t('b_chakras')}`} lead={<Rich nodes={chakras.intro} />}>
      <div className="chips" role="group" aria-label={t('chakra_pick')}>
        {chakras.items.map((x, i) => (
          <ToggleButton key={x.name} className="chip h-chakra-btn" pressed={i === cur} onClick={() => setCur(i)} style={{ '--dot': x.hex } as CSSProperties}>
            <span className="h-dot" aria-hidden="true" />
            {x.name}
          </ToggleButton>
        ))}
      </div>
      {c ? (
        <div className="card h-chakra" style={{ '--dot': c.hex } as CSSProperties} aria-live="polite">
          <h3>
            <span className="h-dot" aria-hidden="true" /> {c.name}
          </h3>
          <p className="small">{c.color}</p>
          <dl className="h-dl">
            <dt>{t('place')}</dt>
            <dd>{c.place}</dd>
            <dt>{t('governs')}</dt>
            <dd>
              <Rich nodes={c.governs} />
            </dd>
            <dt>{t('harmed')}</dt>
            <dd>
              <Rich nodes={c.harmed} />
            </dd>
            <dt>{t('body')}</dt>
            <dd>
              <Rich nodes={c.body} />
            </dd>
          </dl>
        </div>
      ) : null}
      <Sources src={chakras.src} />
    </Section>
  );
}

export function BodyPage() {
  const v = useHealVault();
  const t = useHL();
  return (
    <PartShell id="body">
      <Section heading={`⚖️ ${t('b_trinity')}`} lead={t('b_trinity_lead')}>
        <Blocks blocks={v.trinity} openFirst />
      </Section>
      <Chakras />
      <Section heading={`🍇 ${t('b_diet')}`}>
        <Blocks blocks={v.diet} />
      </Section>
      <Section heading={`💧 ${t('b_fasting')}`}>
        <Blocks blocks={v.fasting} />
      </Section>
    </PartShell>
  );
}
