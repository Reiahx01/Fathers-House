/**
 * Section id (from a stage's page.layout) -> component. To add a new kind of section:
 * 1. build it in src/features/<name>/ (it reads its data with useStage()),
 * 2. add its id to SECTION_IDS in src/content/sections.ts,
 * 3. add it here. TypeScript fails the build if an id has no component.
 */

import type { ComponentType } from 'react';
import type { SectionId } from '../content/sections';
import { CareNote } from '../features/care/CareNote';
import { SenseSection } from '../features/sense/SenseSection';
import { PracticesSection } from '../features/practices/PracticesSection';
import { FruitSection } from '../features/fruit/FruitSection';
import { NoticeSection } from '../features/notice/NoticeSection';
import { CardsSection } from '../features/cards/CardsSection';
import { ReadySection } from '../features/ready/ReadySection';
import { JournalSection } from '../features/journal/JournalSection';
import { DoorsSection } from '../features/warfare/DoorsSection';
import { DiscernSection } from '../features/warfare/DiscernSection';
import { ArmorSection } from '../features/warfare/ArmorSection';
import { ShieldSection } from '../features/warfare/ShieldSection';
import { RankSection } from '../features/warfare/RankSection';
import { HeavensSection } from '../features/heavens/HeavensSection';
import { StorehousesSection } from '../features/heavens/StorehousesSection';
import { CourtsSection } from '../features/immortality/CourtsSection';
import { RereadSection } from '../features/immortality/RereadSection';
import { FragranceSection } from '../features/immortality/FragranceSection';
import { WatchesSection } from '../features/times/WatchesSection';
import { SkySection } from '../features/times/SkySection';
import { MonthsSection } from '../features/times/MonthsSection';
import { HomeSection } from '../features/warfare/HomeSection';
import { LayersSection } from '../features/warfare/LayersSection';
import { UmbrellaSection } from '../features/demons/UmbrellaSection';
import { FeedSection } from '../features/demons/FeedSection';
import { BlueprintSection } from '../features/prayer/BlueprintSection';
import { LiftedSection } from '../features/prayer/LiftedSection';
import { WaysSection } from '../features/seeing/WaysSection';
import { GrowthSection } from '../features/seeing/GrowthSection';
import { PairSection } from '../features/tongues/PairSection';
import { AimSection } from '../features/tongues/AimSection';
import { StartLineSection } from '../features/heavens/StartLineSection';
import { DoorpostSection } from '../features/immortality/DoorpostSection';
import { FormedSection } from '../features/demons/FormedSection';
import { KairosSection } from '../features/times/KairosSection';
import { VolumeSection } from '../features/warfare/VolumeSection';
import { EmpireSection } from '../features/economy/EmpireSection';
import { ThankWalkSection } from '../features/economy/ThankWalkSection';
import { ChaseSection } from '../features/economy/ChaseSection';
import { TwoWaysSection } from '../features/economy/TwoWaysSection';
import { ThatHowSection } from '../features/economy/ThatHowSection';
import { ChooseSection } from '../features/economy/ChooseSection';
import { TrioSection } from '../features/starter/TrioSection';
import { TempleSection } from '../features/starter/TempleSection';
import { NetsSection } from '../features/starter/NetsSection';
import { TouchSection } from '../features/starter/TouchSection';
import { TriuneSection } from '../features/starter/TriuneSection';
import { DrawnBook } from '../features/drawn/DrawnBook';
import { WitnessesSection } from '../features/witnesses/WitnessesSection';

export const SECTION_COMPONENTS: Record<SectionId, ComponentType> = {
  care: CareNote,
  sense: SenseSection,
  practices: PracticesSection,
  fruit: FruitSection,
  notice: NoticeSection,
  cards: CardsSection,
  ready: ReadySection,
  journal: JournalSection,
  doors: DoorsSection,
  discern: DiscernSection,
  armor: ArmorSection,
  shield: ShieldSection,
  rank: RankSection,
  heavens: HeavensSection,
  storehouses: StorehousesSection,
  courts: CourtsSection,
  reread: RereadSection,
  fragrance: FragranceSection,
  watches: WatchesSection,
  sky: SkySection,
  months: MonthsSection,
  home: HomeSection,
  layers: LayersSection,
  umbrella: UmbrellaSection,
  feed: FeedSection,
  blueprint: BlueprintSection,
  lifted: LiftedSection,
  ways: WaysSection,
  growth: GrowthSection,
  pair: PairSection,
  aim: AimSection,
  startline: StartLineSection,
  doorpost: DoorpostSection,
  formed: FormedSection,
  kairos: KairosSection,
  volume: VolumeSection,
  empire: EmpireSection,
  thankwalk: ThankWalkSection,
  chase: ChaseSection,
  twoways: TwoWaysSection,
  thathow: ThatHowSection,
  choose: ChooseSection,
  trio: TrioSection,
  temple: TempleSection,
  nets: NetsSection,
  touch: TouchSection,
  triune: TriuneSection,
  drawn: DrawnBook,
  witnesses: WitnessesSection,
};
