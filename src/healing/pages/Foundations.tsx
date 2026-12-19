/** The healer's foundation: a flip deck, the three worlds, power or authority, the wheel of the mind, the radio. */

import { useHealVault, useHL } from '../HealingContext';
import { FlipDeck } from '../found/FlipDeck';
import { Radio } from '../found/Radio';
import { Sorter } from '../found/Sorter';
import { Wheel } from '../found/Wheel';
import { Worlds } from '../found/Worlds';
import { PartShell } from './PartShell';

export function Foundations() {
  const v = useHealVault();
  const t = useHL();
  return (
    <PartShell id="foundations">
      <FlipDeck heading={`🌅 ${t('f_found')}`} blocks={v.foundations} />
      <Worlds />
      <Sorter />
      <Wheel />
      <Radio heading={`📻 ${t('f_station')}`} lead={t('f_station_lead')} blocks={v.station} />
    </PartShell>
  );
}
