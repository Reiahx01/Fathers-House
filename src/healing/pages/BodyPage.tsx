/** Body, chakras and diet: the balance triangle, the chakra figure, what fed you today, water, and fasting. */

import { Balance } from '../body/Balance';
import { ChakraBody } from '../body/ChakraBody';
import { DietToday } from '../body/DietToday';
import { Fasting } from '../body/Fasting';
import { PartShell } from './PartShell';

export function BodyPage() {
  return (
    <PartShell id="body">
      <Balance />
      <ChakraBody />
      <DietToday />
      <Fasting />
    </PartShell>
  );
}
