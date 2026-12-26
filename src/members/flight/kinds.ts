/** Which component draws each kind of flight storybook page. TypeScript fails the build if a kind has none. */

import type { ComponentType } from 'react';
import type { FlightKind } from '../types';
import type { FlightPageProps } from './Frame';
import { AttachPage, DreamPage, FrequencyPage, LordPage } from './Pages1';
import { FocusPage, HammockPage, MaatPage, WingsPage } from './Pages2';
import { CatherinePage, JosephPage, LaghimaPage, TeresaPage } from './Pages3';
import { HomePage, RawPage, SpaldingPage } from './Pages4';

export const FLIGHT_PAGES: Record<FlightKind, ComponentType<FlightPageProps>> = {
  dream: DreamPage,
  attach: AttachPage,
  lord: LordPage,
  frequency: FrequencyPage,
  focus: FocusPage,
  maat: MaatPage,
  wings: WingsPage,
  hammock: HammockPage,
  joseph: JosephPage,
  teresa: TeresaPage,
  catherine: CatherinePage,
  laghima: LaghimaPage,
  raw: RawPage,
  spalding: SpaldingPage,
  home: HomePage,
};
