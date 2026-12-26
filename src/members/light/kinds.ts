/** Which component draws each kind of light storybook page. TypeScript fails the build if a kind has none. */

import type { ComponentType } from 'react';
import type { LightKind, LightPageData } from '../types';
import { BreathPage, HiddenPage, StormPage, ThoughtsPage, WholePage } from './Pages1';
import { AtenPage, MorningPage, PlexusPage, RelaxPage, SekhmetPage } from './Pages2';
import { EnochPage, GridPage, HeruPage, KhepraPage, SpiritsPage } from './Pages3';
import { BecomePage, PlayPage, WordsPage } from './Pages4';

export interface LightPageProps {
  page: LightPageData;
}

export const LIGHT_PAGES: Record<LightKind, ComponentType<LightPageProps>> = {
  hidden: HiddenPage,
  whole: WholePage,
  storm: StormPage,
  thoughts: ThoughtsPage,
  breath: BreathPage,
  relax: RelaxPage,
  plexus: PlexusPage,
  morning: MorningPage,
  aten: AtenPage,
  sekhmet: SekhmetPage,
  khepra: KhepraPage,
  heru: HeruPage,
  grid: GridPage,
  spirits: SpiritsPage,
  enoch: EnochPage,
  play: PlayPage,
  words: WordsPage,
  become: BecomePage,
};
