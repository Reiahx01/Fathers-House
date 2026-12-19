/** My healing practice: the growing plant, the healing log and chart, the journal deck, inspiration, the blessing. */

import { Section } from '../../components/Section';
import { useHealVault, useHL } from '../HealingContext';
import { Blocks } from '../parts';
import { Blessing } from '../practice/Blessing';
import { HealLog } from '../practice/HealLog';
import { JournalDeck } from '../practice/JournalDeck';
import { Today } from '../practice/Today';
import { PartShell } from './PartShell';

export function PracticePage() {
  const v = useHealVault();
  const t = useHL();
  return (
    <PartShell id="practice">
      <Today />
      <HealLog />
      <JournalDeck />
      <Section heading={`🔥 ${t('p_inspiration')}`}>
        <Blocks blocks={v.inspiration} />
      </Section>
      <Blessing />
      <Section heading={`📚 ${t('reading')}`}>
        <Blocks blocks={v.reading} />
      </Section>
    </PartShell>
  );
}
