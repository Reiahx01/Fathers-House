/** How to heal: the lit flowchart, the case trainer, the notes, the etiquette deck and clearing the room. */

import { Section } from '../../components/Section';
import { useHealVault, useHL } from '../HealingContext';
import { Blocks } from '../parts';
import { CaseTrainer } from '../how/CaseTrainer';
import { ClearRoom } from '../how/ClearRoom';
import { Deck } from '../how/EtiquetteDeck';
import { Flow } from '../how/Flow';
import { PartShell } from './PartShell';

export function HowToHeal() {
  const v = useHealVault();
  const t = useHL();
  return (
    <PartShell id="how-to-heal">
      <Flow />
      <CaseTrainer />
      <Section heading={`🔍 ${t('h_notes')}`}>
        <Blocks blocks={v.flowNotes} />
      </Section>
      <Deck heading={`🩺 ${t('h_etiquette')}`} blocks={v.etiquette} />
      <ClearRoom />
    </PartShell>
  );
}
