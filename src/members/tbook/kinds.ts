/** Which component draws each kind of tongues storybook page. TypeScript fails the build if a kind has none. */

import type { ComponentType } from 'react';
import type { TBookKind, TBookPageData } from '../types';
import { BabblePage, ReceivePage, SpiritPage, WhatPage, WithinPage } from './Pages1';
import { AskPage, DailyPage, KindsPage, ListenPage, MysteryPage } from './Pages2';
import { EkklesiaPage, EndPage, ImpressPage, WritePage } from './Pages3';

export interface TBookPageProps {
  page: TBookPageData;
}

export const TBOOK_PAGES: Record<TBookKind, ComponentType<TBookPageProps>> = {
  what: WhatPage,
  receive: ReceivePage,
  babble: BabblePage,
  spirit: SpiritPage,
  within: WithinPage,
  kinds: KindsPage,
  daily: DailyPage,
  mystery: MysteryPage,
  ask: AskPage,
  listen: ListenPage,
  impress: ImpressPage,
  write: WritePage,
  ekklesia: EkklesiaPage,
  end: EndPage,
};
