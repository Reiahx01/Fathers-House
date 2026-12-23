/** Which component draws each kind of picture-book page. TypeScript fails the build if a kind has none. */

import type { ComponentType } from 'react';
import type { DrawnKind } from '../../content/types';
import type { PageProps } from './PageFrame';
import { LetGoPage, LiftedPage, QuestionsPage, WonderPage } from './pages/Beginning1';
import { CandlePage, DarkPage, ListenPage, PresencePage } from './pages/Beginning2';
import { WayInPage } from './pages/WayIn';
import { LampstandPage } from './pages/Lampstand';
import { AdoptionPage, LordPage, WisdomPage } from './pages/Spirits1';
import { ClassInPage, CounselPage, KnowledgePage, UnlearnPage } from './pages/Spirits2';
import { HapiPage, ImsetyPage } from './pages/FourSons1';
import { DuamutefPage, QebehsenuefPage } from './pages/FourSons2';
import { HomePage } from './pages/Home';

export const PAGE_KINDS: Record<DrawnKind, ComponentType<PageProps>> = {
  wonder: WonderPage,
  questions: QuestionsPage,
  letgo: LetGoPage,
  lifted: LiftedPage,
  presence: PresencePage,
  listen: ListenPage,
  dark: DarkPage,
  candle: CandlePage,
  adoption: AdoptionPage,
  wayin: WayInPage,
  lampstand: LampstandPage,
  lord: LordPage,
  wisdom: WisdomPage,
  counsel: CounselPage,
  knowledge: KnowledgePage,
  unlearn: UnlearnPage,
  classin: ClassInPage,
  imsety: ImsetyPage,
  hapi: HapiPage,
  duamutef: DuamutefPage,
  qebehsenuef: QebehsenuefPage,
  home: HomePage,
};
