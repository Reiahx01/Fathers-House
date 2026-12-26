/**
 * Shape of the members content after it's unlocked. The content itself never lives in the
 * repo in readable form: src/members/vault.enc.json holds only the encrypted version.
 */

/** Safe rich text: plain strings and whitelisted tags only (rendered by <Rich>, never as HTML). */
export type RichNode = string | { t: string; c?: RichNode[]; h?: string; id?: string };
export type Rich = RichNode[];

/** A source reference. `h` is set when the source is a page inside the members area. */
export interface SrcRef {
  l: string;
  h?: string;
}

export interface Block {
  h: Rich;
  p: Rich[];
  src: SrcRef[];
}

export interface TopicPageData {
  id: string;
  name: string;
  emoji: string;
  color: string;
  color2: string;
  tag: string;
  title: string;
  noteId: string;
  key: Rich;
  chips: string[];
  panelLine: Rich;
  glance: [Rich, Rich][];
  sections: Block[];
  healthy: [Rich, Rich][];
  shadow: [Rich, Rich][];
  situations: { q: Rich; face: string; a: Rich; src: SrcRef[] }[];
  journal: { title: Rich; intro: Rich; prompts: Rich[] };
  practices: Block[];
  traditions: { cat: string; title: Rich; text: Rich; src: SrcRef[] }[];
  disagree: [Rich, Rich, Rich][];
  flags: Rich[];
  fillOptions: string[];
}

export interface AnointingData {
  key: Rich;
  chips: string[];
  glance: [Rich, Rich][];
  rings: { name: string; text: Rich }[];
  ingredients: { n: string; ic: string; t: Rich }[];
  spirits: { name: string; color: string; colorName: string; text: Rich }[];
  spiritsNote: Rich;
  levels: { n: string; ic: string; short: Rich; look: Rich; up: Rich; ex: Rich; src: SrcRef[] }[];
  emperors: { name: string; text: Rich }[];
  theA: [Rich, Rich][];
  receive: Block[];
  practices: Block[];
  does: { ic: string; title: Rich; text: Rich; src: SrcRef[] }[];
  kemet: { name: string; text: Rich }[];
  kemetSrc: SrcRef[];
  disagree: [Rich, Rich, Rich][];
  flags: Rich[];
  safety: Rich[];
}

export interface NoteData {
  title: string;
  toc: [number, string, string][];
  body: Rich;
}

export interface PagData {
  intro: Rich;
  rings: { name: string; text: Rich }[];
  compare: { label: Rich; cells: Rich[] }[];
  colors: Record<string, string>;
}

export interface FacesHubData {
  intro: Rich;
  crowns: string[];
  echoes: string[];
  nature: Record<string, string>;
  sequence: string[];
}

export interface Titled {
  title: string;
  text: Rich;
  src: SrcRef[];
}

export interface TonguesData {
  key: Rich;
  quote: Rich;
  chips: string[];
  what: Titled[];
  receive: { n: string; title: string; text: Rich }[];
  levels: { n: string; title: string; text: Rich; src: SrcRef[] }[];
  organs: Titled[];
  goals: string[];
  dims: { group: string; name: string; text: Rich; src: SrcRef[] }[];
  listen: Rich[];
  listenSrc: SrcRef[];
  watches: { time: string; name: string; text: Rich }[];
  ministry: Titled[];
  notneeded: Titled[];
  kemet: Titled[];
  disagree: [Rich, Rich, Rich][];
  flags: Rich[];
  safety: Rich;
}

/** The intend → tongues → interpret → release steps, shared by every "Put it to work" session. */
export interface WorkData {
  steps: { n: string; title: string; text: Rich; src: SrcRef[] }[];
  focus: Rich;
  ask: Rich;
  listen: Rich;
  alt: Rich;
  altSrc: SrcRef[];
  kinds: string[];
}

/** A teaching line with its sources ("→ ..."). */
export interface Item {
  text: Rich;
  src: SrcRef[];
}

export interface CourtData {
  id: 'outer' | 'inner' | 'holiest';
  name: string;
  part: string;
  head: string;
  intro: Item;
  furnHead: string[];
  furniture: { name: string; cells: Rich[] }[];
  bullets: Item[];
}

export interface TempleData {
  key: Rich;
  keySrc: SrcRef[];
  what: Item[];
  courts: CourtData[];
  map: { rows: { label: string; cells: Rich[] }[]; src: SrcRef[]; preview: Item };
  benefitsIntro: Item | null;
  benefits: { name: string; items: Item[] }[];
  walk: { note: Rich; before: Rich; steps: Rich[]; notes: Item[] };
  practices: Block[];
  traditions: Item[];
  disagreeNotes: Item[];
  disagree: Rich[][];
  flags: Rich[];
}

/** A study wing: a master note shown a section per page. */
export interface WingData {
  id: string;
  title: string;
  emoji: string;
  color: string;
  kicker: string;
  group: string;
  blurb: string;
  body: Rich;
  starts: { label: string; intent: string; aim: string }[];
  /** Pronunciations for directory entries, keyed by entry title. */
  say?: Record<string, { respell: string; speak: string }>;
  /** Optional live watch clock (times, seasons & prayer). */
  clock?: WatchClockData;
  /** Optional Mazzaroth wheel, shown on the page whose title contains `page`. */
  wheel?: WheelData;
  /** Optional being workshop, shown on the page whose title contains `page`. */
  builder?: BuilderData;
}

export interface BuilderTemplate {
  name: string;
  job: string;
  realms: string[];
  form: string;
  ball: boolean;
  personality: string;
  abilities: string;
  from: string;
}

export interface BuilderData {
  page: string;
  heading: string;
  lead: string;
  realms: { id: string; name: string; energy: string; caution: string }[];
  jobs: string[];
  versions: { id: string; label: string; steps: string[] }[];
  templates: BuilderTemplate[];
  statuses: { id: string; label: string }[];
  labels: Record<string, string>;
}

/** The twelve houses of the Mazzaroth. `start` is the [month, day] the sign begins (tropical). */
export interface WheelHouse {
  id: string;
  name: string;
  glyph: string;
  start: [number, number];
  dates: string;
  tribe: string;
  themes: string;
  neter: string;
  salt: string;
  note?: string;
}

export interface WheelData {
  page: string;
  heading: string;
  lead: string;
  houses: WheelHouse[];
  center: { name: string; glyph: string; text: string; quote: string };
  labels: Record<string, string>;
  /** Hebrew months: names by number ("12L" = Adar I in a leap year) and the sign each pairs with. */
  months?: { names: Record<string, string>; signs: Record<string, string>; notes?: Record<string, string> };
}

/** The eight watches: four kinds, each twice a day. `from` is the starting hour (0-23) of the a.m. one. */
export interface WatchClockData {
  heading: string;
  lead: string;
  kinds: { from: number; name: string; emoji: string; use: string }[];
  now: string;
  next: string;
  first: string;
  note: string;
}

/** The Royal Family across cultures: roles, and each culture's names for them. */
export interface FamilyRole {
  id: string;
  name: string;
  emoji: string;
  /** Who this is in his teaching. */
  who: string;
}

export interface CultureData {
  id: string;
  name: string;
  region: string;
  emoji: string;
  intro: string[];
  /** role id -> names this culture uses */
  names: Record<string, string[]>;
  /** role id -> what his teaching adds or where it differs */
  notes: Record<string, string>;
  flags?: string[];
  src: SrcRef[];
}

/** The Divinity Chart: a fill-in worksheet, one row per force / level of being. */
export interface DivinityForce {
  id: string;
  name: string;
  tier: string;
  emoji: string;
  /** spirit, soul or body */
  part: string;
  what: string[];
  /** "What kind of god am I?" */
  ask: string;
  /** member id (mother/father/son) -> candidate names to discern against */
  cands: Record<string, string[]>;
  open?: string;
}

export interface DivinityData {
  lead: string[];
  ladder: string;
  forces: DivinityForce[];
  steps: string[];
  examples: [string, string, string][];
  teach: { title: string; items: string[] }[];
  src: SrcRef[];
}

export interface CulturesData {
  lead: string;
  roles: FamilyRole[];
  list: CultureData[];
}

/** Accessing heaven: his four exercises as a guided, saved journey. */
export interface HeavenWay {
  id: 'step' | 'eagle' | 'ram' | 'gates';
  name: string;
  emoji: string;
  tag: string;
  text: string;
  from?: string;
  steps: string[];
  minutes: number;
}

export interface HeavenData {
  kicker: string;
  title: string;
  lead: string;
  quote: string;
  before: { heading: string; lead: string; points: string[] };
  ways: HeavenWay[];
  dests: string[];
  heavens: { n: number; name: string; meaning: string; line: string }[];
  heavensSrc: SrcRef[];
  gate: { name: string; prompt: string }[];
  focus: { heading: string; quote: string; points: string[] };
  care: string;
  flags: string[];
  src: SrcRef[];
  labels: Record<string, string>;
}

/** The nine parts of the self: a wheel, a move-awareness practice, spells to speak, Norse cards. */
export interface EnergyWay {
  text: string;
  /** Where he teaches it (plain label). */
  src?: string;
}

export interface EnergyWorld {
  id: 'natural' | 'astral' | 'spirit';
  name: string;
  part: string;
  court: string;
  emoji: string;
  /** File in public/art/energy/. */
  art: string;
  alt: string;
  energy: string;
  quote: string;
  feel: string;
  gather: EnergyWay[];
  practice: { name: string; steps: string[]; src: string };
  work: { intent: string; aim: string };
  src: SrcRef[];
}

export interface EnergyChakra {
  id: string;
  name: string;
  color: string;
  /** Height on the soul painting, percent from the top. */
  y: number;
  text: string;
  /** Astral planet he pairs it with (natural name), if any. */
  planet?: string;
  /** CSS colour of the drawn planet. */
  planetColor?: string;
}

export interface EnergyData {
  kicker: string;
  title: string;
  lead: string;
  quote: string;
  worlds: EnergyWorld[];
  chakras: EnergyChakra[];
  more: { heading: string; text: string; src: SrcRef[] }[];
  disagree: [string, string, string][];
  care: string;
  flags: string[];
  src: SrcRef[];
  labels: Record<string, string>;
}

export interface ChristNode {
  id: string;
  /** Position on the cube: 'center' or a clock slot. */
  slot: 'center' | 'top' | 'ur' | 'lr' | 'bottom' | 'll' | 'ul';
  label: string;
  who: string;
  branch: string;
  domains: string;
  names: string[];
  symbols?: string;
}

export interface ChristQuiz {
  q: string;
  options: string[];
  answer: number;
  why: string;
}

export interface ChristData {
  kicker: string;
  title: string;
  lead: string;
  quote: string;
  what: { heading: string; points: string[] };
  court: { lead: string; nodes: ChristNode[]; access: string[]; src: SrcRef[] };
  steps: { title: string; text: string; src: string }[];
  signs: string[];
  quiz: ChristQuiz[];
  figures: { name: string; text: string }[];
  prompts: string[];
  disagree: [string, string, string][];
  care: string;
  flags: string[];
  src: SrcRef[];
  labels: Record<string, string>;
}

export interface NinePart {
  id: string;
  name: string;
  glyph: string;
  translit: string;
  short: string;
  world: 'body' | 'soul' | 'spirit';
  egypt: string;
  bod: string;
  nelson: string;
  practice: string;
  flag?: string;
}

export interface NineData {
  kicker: string;
  title: string;
  lead: string;
  quote: string;
  parts: NinePart[];
  center: { name: string; glyph: string; text: string[] };
  practice: { lead: string; steps: string[]; minutes: number };
  spells: { id: string; num: string; part: string; title: string; about: string; lines: string[]; note: string }[];
  norse: { id: string; name: string; meaning: string; egypt: string; note: string }[];
  care: string;
  flags: string[];
  src: SrcRef[];
  labels: Record<string, string>;
}

/** The interactive Manifestation page (#/members/manifestation). Every word comes from the vault. */
export interface ManifestQuote {
  text: string;
  src: string;
}

export interface ManifestData {
  kicker: string;
  title: string;
  lead: string;
  quote: ManifestQuote;
  journey: { heading: string; lead: string; worlds: { id: string; name: string; glyph: string; office: string; law: string; currency: string; what: string; quote: ManifestQuote }[] };
  studio: {
    heading: string;
    lead: string;
    kinds: { id: string; label: string }[];
    steps: { id: string; title: string; emoji: string; teach: string; quote: ManifestQuote; course?: boolean }[];
    capacity: { low: string; mid: string; high: string };
    decree_tpl: string;
    minutes: number[];
  };
  garden: { heading: string; lead: string; stages: { id: string; label: string; emoji: string; hint: string }[] };
  why: { heading: string; lead: string; causes: { id: string; label: string; says: string; tryThis: string; src: string }[] };
  practices: { heading: string; lead: string; items: { id: string; name: string; who: string; steps: string[]; minutes: number; src: string; note?: string }[] };
  teaching: { heading: string; lead: string; pages: { n: number; title: string; emoji: string }[] };
  care: string;
  flags: string[];
  src: SrcRef[];
  labels: Record<string, string>;
}

/** The interactive Spiritual Warfare page (#/members/warfare). Every word comes from the vault. */
export interface WarData {
  kicker: string;
  title: string;
  lead: string;
  quote: string;
  care: string;
  worldsLead: string;
  worlds: { id: string; name: string; body: string; what: string; ruled: string; note: string }[];
  tiers: { id: string; tier: string; color: 'red' | 'yellow' | 'blue' | 'top'; ranks: string; does: string }[];
  powers: { id: string; greek: string; is: string; grows: string; blocked: string }[];
  deliver: { id: string; title: string; text: string; ask: string }[];
  protocol: { id: string; title: string; text: string; quote: string }[];
  tribes: { id: string; name: string; emoji: string; animal: string; method: string; ref: string }[];
  empire: { rank: string; name: string; note: string }[];
  empireRules: string[];
  exercises: { id: string; name: string; emoji: string; steps: string[]; minutes: number; src: string; note?: string; record?: string }[];
  quiz: { q: string; options: string[]; answer: number; why: string }[];
  teaching: { n: number; title: string; emoji: string }[];
  prompts: string[];
  disagree: [string, string, string][];
  flags: string[];
  src: SrcRef[];
  labels: Record<string, string>;
}

/** The interactive Times, Seasons & Prayer page (#/members/times-seasons). Every word comes from the vault. */
export interface TimesData {
  kicker: string;
  title: string;
  lead: string;
  quote: string;
  care: string;
  worlds: { id: string; name: string; rel: string; where: 'over' | 'level' | 'under'; text: string }[];
  gap: { steps: { id: string; title: string; text: string }[]; quote: string };
  gathering: { from: number; text: string }[];
  positions: { id: string; title: string; text: string }[];
  aquila: { scorpio: string; aquila: string; quote: string };
  stages: { n: number; name: string; kind: 'ascetical' | 'mystical'; text: string }[];
  tenth: { name: string; text: string };
  triunion: { id: string; name: string; circles: [string, string, string]; steps: string[]; minutes: number; note?: string }[];
  journey: { steps: string[]; stay: number; minutes: number };
  practices: { id: string; name: string; emoji: string; text: string; src: string }[];
  prompts: string[];
  disagree: [string, string, string][];
  flags: string[];
  src: SrcRef[];
  labels: Record<string, string>;
}

export type MembersUi = Record<string, string | string[]>;

/** The members storybook on breaking free from gravity (#/members/flight). Every word comes from the vault. */
export type FlightKind =
  | 'dream' | 'attach' | 'lord' | 'frequency' | 'focus' | 'maat' | 'wings' | 'hammock'
  | 'joseph' | 'teresa' | 'catherine' | 'laghima' | 'raw' | 'spalding' | 'home';

/** Where a quote comes from (shown as a small badge): public video, class recording, Patreon or Spalding. */
export type FlightSourceKind = 'video' | 'class' | 'patreon' | 'spalding';

export interface FlightQuote {
  text: string;
  src: string;
  kind: FlightSourceKind;
}

export interface FlightPageData {
  id: FlightKind;
  part: string;
  heading: string;
  /** What the drawing shows (its accessible name). */
  label: string;
  quotes: FlightQuote[];
  note?: string;
  try?: { title: string; text: string };
  care?: string;
  flag?: string;
  /** Words for the page's own buttons and status lines. */
  ui: Record<string, string>;
  items?: string[];
}

export interface FlightData {
  kicker: string;
  title: string;
  lead: string;
  care: { title: string; text: string };
  pages: FlightPageData[];
  flags: string[];
  src: SrcRef[];
  labels: Record<string, string>;
}

/** The members storybook on solarization and the Aten (#/members/light). Every word comes from the vault. */
export type LightKind =
  | 'hidden' | 'whole' | 'storm' | 'thoughts' | 'breath' | 'relax' | 'plexus' | 'morning' | 'aten'
  | 'sekhmet' | 'khepra' | 'heru' | 'grid' | 'spirits' | 'enoch' | 'play' | 'words' | 'become';

/** Whose words a quote is (shown as a small badge): Nelson, his guest Khepra Ptah, Spalding, or 3 Enoch. */
export type LightSourceKind = 'nelson' | 'khepra' | 'spalding' | 'enoch';

export interface LightQuote {
  text: string;
  src: string;
  kind: LightSourceKind;
}

export interface LightPageData {
  id: LightKind;
  part: string;
  heading: string;
  /** What the drawing shows (its accessible name). */
  label: string;
  quotes: LightQuote[];
  note?: string;
  try?: { title: string; text: string };
  care?: string;
  flag?: string;
  /** Words for the page's own buttons and status lines. */
  ui: Record<string, string>;
  items?: string[];
  /** The "ways the light shows" grid: a neter and his line for it. */
  tiles?: { name: string; quote: LightQuote }[];
}

export interface LightData {
  kicker: string;
  title: string;
  lead: string;
  care: { title: string; text: string };
  pages: LightPageData[];
  flags: string[];
  src: SrcRef[];
  labels: Record<string, string>;
}

/** The members storybook on tongues and interpretation, opened as a modal (#/members/tongues/book). */
export type TBookKind =
  | 'what' | 'receive' | 'babble' | 'spirit' | 'within' | 'kinds' | 'daily'
  | 'mystery' | 'ask' | 'listen' | 'impress' | 'write' | 'ekklesia' | 'end';

/** Where a quote comes from (shown as a small badge): a YouTube teaching or a class recording. */
export type TBookSourceKind = 'video' | 'class';

export interface TBookQuote {
  text: string;
  src: string;
  kind: TBookSourceKind;
}

export interface TBookPageData {
  id: TBookKind;
  part: string;
  heading: string;
  /** What the drawing shows (its accessible name). */
  label: string;
  quotes: TBookQuote[];
  note?: string;
  try?: { title: string; text: string };
  care?: string;
  flag?: string;
  /** Words for the page's own buttons and status lines. */
  ui: Record<string, string>;
  items?: string[];
}

export interface TBookData {
  kicker: string;
  title: string;
  lead: string;
  care: { title: string; text: string };
  pages: TBookPageData[];
  flags: string[];
  src: SrcRef[];
  labels: Record<string, string>;
}

export interface MembersVault {
  v: 1;
  made: string;
  ui: MembersUi;
  notes: Record<string, NoteData>;
  faces: Record<string, TopicPageData>;
  topics: Record<string, TopicPageData>;
  anointing: AnointingData;
  pag: PagData;
  facesHub: FacesHubData;
  tongues: TonguesData;
  work: WorkData;
  temple: TempleData;
  wings: Record<string, WingData>;
  cultures?: CulturesData;
  divinity?: DivinityData;
  heaven?: HeavenData;
  nine?: NineData;
  energy?: EnergyData;
  christ?: ChristData;
  manifest?: ManifestData;
  war?: WarData;
  times?: TimesData;
  energies?: EnergiesData;
  heru?: HeruData;
  spirits?: SpiritsData;
  royal?: RoyalData;
  kingdom?: KingdomData;
  herbs?: HerbsData;
  crystals?: CrystalsData;
  fabrics?: FabricsData;
  diet?: DietData;
  neteru?: NeteruData;
  flight?: FlightData;
  light?: LightData;
  tonguesBook?: TBookData;
}

export type EnergiesWorldId = 'natural' | 'astral' | 'spirit';

export interface EnergiesData {
  kicker: string;
  title: string;
  lead: string;
  quote: string;
  care: string;
  flows: {
    id: EnergiesWorldId;
    name: string;
    emoji: string;
    symbol: string;
    quote: string;
    rows: { k: string; v: string }[];
    points: { text: string; src: string }[];
  }[];
  relations: { title: string; text: string; src: string }[];
  freq: {
    laws: { id: string; title: string; text: string; src: string }[];
    /** Low → high along the dial. */
    zones: { id: string; label: string; text: string }[];
    /** "My day" ticks: what he says raises (up) or lowers (down) your frequency. */
    items: { id: string; dir: 'up' | 'down'; text: string; src: string }[];
  };
  tones: { list: { hz: number; meaning: string; word?: boolean }[]; notes: string[]; src: SrcRef[] };
  exercises: {
    id: string;
    name: string;
    emoji: string;
    world: EnergiesWorldId | 'any' | 'all';
    /** Length of the helper timer after the last step (not from his teaching). */
    minutes: number;
    steps: string[];
    note?: string;
    src: string;
  }[];
  feel: { title: string; text: string; src: string }[];
  mastery: {
    quote: string;
    paths: { id: EnergiesWorldId; part: string; way: string }[];
    points: { text: string; src: string }[];
  };
  prompts: string[];
  disagree: [string, string, string][];
  flags: string[];
  src: SrcRef[];
  labels: Record<string, string>;
}

export interface HeruElement {
  element: string;
  elEmoji: string;
  elId: 'earth' | 'air' | 'fire' | 'water' | 'ether';
}

export interface HeruSon extends HeruElement {
  id: string;
  /** Stage of sonship, 1-4. */
  n: number;
  name: string;
  also: string;
  head: string;
  headId: 'man' | 'baboon' | 'jackal' | 'falcon';
  organ: string;
  organNote?: string;
  color: string;
  /** CSS colour of the drawn jar. */
  css: string;
  represents: string;
  stage: string;
  tag: string;
  short: string;
  dirHis: string;
  dirEg: string;
  goddess: string;
  /** Public stage page, e.g. '#/stage-1'. */
  href: string;
  asks: string[];
  quotes: string[];
  intent: string;
  aim: string;
  signs: { id: string; text: string }[];
  /** Khepra Ptah's mapping (guest, Metatron Codes 2). */
  khepra: HeruElement & { meaning: string; practice: string };
}

export interface HeruData {
  kicker: string;
  title: string;
  lead: string;
  quote: string;
  care: string;
  sons: HeruSon[];
  heru: { name: string; head: string; element: string; elEmoji: string; text: string; quote: string; proverb: string; proverbNote: string };
  khepra: { lead: string; points: string[]; src: SrcRef[] };
  check: { quote: string; note: string };
  walk: { minutes: number[] };
  who: { title: string; text: string; quote?: string }[];
  botd: {
    body: { text: string; quote: string; limbs: { id: string; name: string; sons: string[] }[] };
    cards: { id: string; title: string; text: string; quote?: string }[];
    src: SrcRef[];
  };
  practices: { id: string; son: string; emoji: string; name: string; text: string; src: string; timed: boolean }[];
  prompts: string[];
  disagree: [string, string, string][];
  flags: string[];
  src: SrcRef[];
  labels: Record<string, string>;
}

export interface SpiritInfo {
  id: string;
  n: number;
  short: string;
  name: string;
  call: string;
  /** CSS colour of its lamp / band. */
  color: string;
  colorName: string;
  gender: string;
  domain: string;
  example: string;
  pair: string;
  quote: string;
  points: string[];
  gifts: string[];
  /** What people report when praying in tongues out of it, if anything. */
  tongues?: string;
  src: SrcRef[];
}

/** A guided run through the seven: steps before, one step per Spirit ({name} = its call), steps after. */
export interface SpiritsRun {
  id: string;
  name: string;
  emoji: string;
  intro: string;
  before: string[];
  each: string;
  after: string[];
  /** Show each Spirit's `tongues` note on its step. */
  showNotes: boolean;
  src: string;
}

/** The interactive Seven Spirits page (#/members/seven-spirits). Every word comes from the vault. */
export interface SpiritsData {
  kicker: string;
  title: string;
  lead: string;
  quote: string;
  care: string;
  what: {
    gift: string[];
    spirit: string[];
    facts: { id: string; title: string; text: string }[];
    origins: { id: string; title: string; text: string; src: string }[];
  };
  spirits: SpiritInfo[];
  /** The teams by Spirit id: the Lord alone, then the three pairs. */
  teams: string[][];
  prism: { white: string; points: string[]; src: SrcRef[] };
  school: {
    adoption: string[];
    credit: string;
    path: { id: string; title: string; text: string }[];
    faq: { q: string; a: string }[];
    src: SrcRef[];
  };
  /** The walk to the menorah: steps ({name} filled), the index of the listening step that has the timer, timer options. */
  meet: { steps: string[]; stay: number; minutes: number[]; points: string[]; src: SrcRef[] };
  runs: SpiritsRun[];
  runMinutes: number[];
  baptism: { points: string[]; src: SrcRef[] };
  practices: { id: string; name: string; emoji: string; text: string; src: string }[];
  others: { name: string; text: string; src: string }[];
  texts: { name: string; text: string; src: string }[];
  prompts: string[];
  disagree: [string, string, string][];
  flags: string[];
  src: SrcRef[];
  labels: Record<string, string>;
}

export interface RoyalMember {
  id: string;
  name: string;
  emoji: string;
  /** Other names he gives this member (may be ''). */
  aka: string;
  /** One-line office / place in the family. */
  role: string;
  text: string;
  /** His words, verbatim. */
  quotes: string[];
  /** Names in other cultures, one line (the full map lives on the cultures page). */
  elsewhere?: string;
  /** Drawn under this member's id in the tree. */
  parent?: string;
  /** Id of the wife drawn beside this member. */
  wife?: string;
  /** For beginners: Mom, Dad, Yeshua (and the Seven) come first. */
  first?: boolean;
}

export interface RoyalSide {
  name: string;
  emoji: string;
  tag: string;
}

export interface RoyalPair {
  id: string;
  label: string;
  a: RoyalSide;
  b: RoyalSide;
  rows: { k: string; a: string; b: string }[];
  list?: { h: string; rows: [string, string][] };
  notes: string[];
}

export interface RoyalData {
  kicker: string;
  title: string;
  lead: string;
  quote: string;
  care: string;
  creation: {
    steps: { id: string; title: string; text: string; quote?: string; alt?: string }[];
    worlds: { id: string; name: string; a: string; b: string }[];
  };
  family: { members: RoyalMember[] };
  compare: RoyalPair[];
  empire: {
    why: string;
    tiers: { id: string; rank: string; name: string; text: string; points: string[] }[];
    /** [point, kingdom, empire] */
    vs: [string, string, string][];
  };
  refine: {
    steps: { id: string; title: string; text: string; quote?: string }[];
    restore: string[];
    remove: string[];
    quotes: string[];
  };
  seat: { steps: { id: string; title: string; text: string }[]; ask: string[] };
  impart: { steps: string[]; close: string; stay: number; minutes: number[] };
  practices: { id: string; name: string; emoji: string; text: string; src: string }[];
  quiz: { q: string; options: string[]; answer: number; why: string }[];
  prompts: string[];
  disagree: [string, string, string][];
  flags: string[];
  src: SrcRef[];
  labels: Record<string, string>;
}

//   royal?: RoyalData;

export interface KingdomGuide {
  id: string;
  name: string;
  emoji: string;
  lead: string;
  steps: string[];
  stay: number;
  minutes: number;
  src: string;
  note?: string;
}

/** A tappable place on the kingdom map. `x`/`y` are percent positions on the drawing. */
export interface KingdomPlace {
  id: string;
  layer: 'yours' | 'his';
  name: string;
  glyph: string;
  x: number;
  y: number;
  text: string;
  quote?: string;
  src?: string;
  locked?: boolean;
}

export interface KingdomTerraItem {
  id: string;
  title: string;
  text: string;
}

/** The interactive Kingdom Within & Creating Beings page (#/members/kingdom-within). Every word comes from the vault. */
export interface KingdomData {
  kicker: string;
  title: string;
  lead: string;
  quote: string;
  care: string;
  offices: {
    id: 'king' | 'priest' | 'prophet';
    name: string;
    court: string;
    part: string;
    rule: string;
    coach: string;
    gap: string;
    def: string[];
    symbol?: string;
    payoff?: string;
    points: string[];
    quote?: string;
    src: string;
  }[];
  democracy: {
    chain: string[];
    fails: string[];
    protocols: { id: string; level: string; text: string; quote?: string }[];
    src: string;
  };
  map: { layers: { id: 'yours' | 'his'; name: string; lead: string }[]; places: KingdomPlace[] };
  /** The guided visit to his territory; `places` names the map place lit at each step. */
  visit: KingdomGuide & { places: string[] };
  terra: { lead: string; steps: KingdomTerraItem[]; choices: KingdomTerraItem[]; notes: string[]; quote: string; src: string };
  empire: { id: string; name: string; points: string[]; quote: string; src: string }[];
  outside: { points: string[]; quote: string; src: string };
  beings: {
    quote: string;
    limits: { id: string; q: string; v: 'yes' | 'no' | 'unlikely'; why: string }[];
    limitsSrc: string;
    principles: { title: string; text: string; quote?: string; src: string }[];
    mine: { id: string; name: string; kind: string; text: string; quote?: string; src: string }[];
  };
  belief: {
    points: string[];
    quote: string;
    signs: { id: string; sign: string; who: 'jesus' | 'yeshua' }[];
    /** How many poured thoughts make the tub "dense" (an illustration only). */
    dense: number;
    fix: string;
    src: string;
  };
  guides: KingdomGuide[];
  practices: { id: string; name: string; emoji: string; text: string; src: string }[];
  prompts: string[];
  disagree: [string, string, string][];
  flags: string[];
  src: SrcRef[];
  labels: Record<string, string>;
}

export interface HerbsPoint {
  title: string;
  text: string;
  /** His words, verbatim. */
  quote?: string;
  src: string;
}

export interface HerbsSide {
  name: string;
  emoji: string;
  text: string;
  quote?: string;
  flag?: string;
  src?: string;
}

/** A two-sided toggle drawn in CSS (`id` picks the drawing: scale, smoke or path). */
export interface HerbsDuo {
  id: 'scale' | 'smoke' | 'path';
  label: string;
  a: HerbsSide;
  b: HerbsSide;
}

export type HerbArt = 'flower' | 'leaf' | 'spike' | 'drop' | 'stick' | 'tree' | 'palm' | 'fruit' | 'grape' | 'root' | 'beads' | 'grain' | 'heart' | 'mush';

/** One card in the plant finder. */
export interface HerbPlant {
  id: string;
  name: string;
  /** Which CSS drawing to use. */
  art: HerbArt;
  /** CSS colour of the drawing. */
  color: string;
  /** Use ids (see HerbsData.uses). */
  uses: string[];
  /** Member ids (see HerbsData.members) the text links to this plant. */
  who: string[];
  /** One line on the card. */
  tag: string;
  /** His view as taught. */
  text: string;
  /** His words, verbatim. */
  quotes: string[];
  src: string;
  /** His oil number (MHz), if he gives one. */
  mhz?: number;
  /** The number is approximate ("~96"). */
  approx?: boolean;
  flag?: string;
  /** Key into HerbsData.safety. */
  safe?: string;
  /** This library's own line (not his words). */
  mine?: string;
}

/** The interactive Herbs & Plants page (#/members/herbs). Every word comes from the vault. */
export interface HerbsData {
  kicker: string;
  title: string;
  lead: string;
  quote: string;
  care: string;
  careTop: string[];
  stance: { quote: string; text: string; duo: HerbsDuo; points: HerbsPoint[] };
  uses: { id: string; label: string; emoji: string }[];
  members: { id: string; name: string; color: string; note: string; quote?: string }[];
  likes: { text: string; quote: string; src: string };
  plants: HerbPlant[];
  safety: Record<string, string>;
  oils: { body: number; note: string; unnumbered: string[]; src: string };
  anoint: {
    steps: { id: string; title: string; text: string; quote?: string }[];
    /** `at` = [x, y] percent positions of the markers on the drawn figure. */
    spots: { id: string; name: string; at: [number, number][]; text: string }[];
    quotes: string[];
    points: HerbsPoint[];
    link: { l: string; h: string };
  };
  smoke: { duo: HerbsDuo; points: HerbsPoint[] };
  food: {
    ladder: { id: string; name: string; text: string; quote?: string }[];
    rainbow: { title: string; text: string; src: string };
    points: HerbsPoint[];
  };
  paths: { duo: HerbsDuo; points: HerbsPoint[] };
  practices: { id: string; name: string; emoji: string; text: string; src: string }[];
  prompts: string[];
  disagree: [string, string, string][];
  flags: string[];
  src: SrcRef[];
  labels: Record<string, string>;
}

export interface CrystalFact {
  kind: 'science' | 'claim';
  text: string;
}

/** A stone in the finder. `css1`/`css2` colour the drawn gem (artwork only, not teaching). */
export interface CrystalStone {
  id: string;
  name: string;
  /** One-line tag shown above the name in the detail card. */
  tag: string;
  css1: string;
  css2: string;
  /** Shape of the drawn gem. */
  cut: 'point' | 'round' | 'tumble' | 'bead';
  /** "Among the most powerful" (his words). */
  power: boolean;
  /** Use ids (see CrystalsData.uses). */
  uses: string[];
  /** Five-fold office ids it's charted under. */
  offices: string[];
  /** What he says it's for; '' when it's only on the five-fold chart. */
  text: string;
  /** His words, verbatim. */
  quote?: string;
  /** A story or example he gives. */
  story?: string;
  /** Its place among the Royal Family's stones. */
  family?: string;
  facts: CrystalFact[];
  src: string;
}

/** A chakra colour band on the spectrum, crown first. `stones` are the ones he names for it. */
export interface CrystalBand {
  id: string;
  name: string;
  color: string;
  css1: string;
  css2: string;
  stones: string[];
  note?: string;
}

/** The interactive Crystals & Stones page (#/members/crystals). Every word comes from the vault. */
export interface CrystalsData {
  kicker: string;
  title: string;
  lead: string;
  quote: string;
  care: string;
  keyQuotes: string[];
  how: { id: string; title: string; text: string; quote?: string; facts: CrystalFact[]; src: string }[];
  bands: CrystalBand[];
  stones: CrystalStone[];
  uses: { id: string; label: string }[];
  offices: { id: string; name: string; emoji: string }[];
  officesNote: string;
  familyNote: string;
  space: { items: { id: string; label: string; emoji: string }[]; quote: string; note: string };
  metals: {
    list: { id: string; name: string; css1: string; css2: string; text: string; points: string[]; quote?: string; facts: CrystalFact[]; src: string }[];
    points: { text: string; src: string }[];
  };
  /** Tappable points on the drawn body; `x`/`y` are percent positions on the drawing. */
  body: { id: string; name: string; x: number; y: number; text: string; points: string[]; quote?: string; facts: CrystalFact[]; src: string }[];
  scripture: {
    /** Art colours for the twelve drawn breastplate stones (their ancient identities are debated). */
    plate: string[];
    plateText: string;
    plateHis: string;
    items: { id: string; emoji: string; title: string; text: string; quote?: string; points: string[]; facts: CrystalFact[]; src: string }[];
  };
  practices: { id: string; name: string; emoji: string; text: string; src: string }[];
  prompts: string[];
  disagree: [string, string, string][];
  flags: string[];
  src: SrcRef[];
  labels: Record<string, string>;
}

export interface FabricsPoint {
  text: string;
  quote?: string;
  src: string;
  /** e.g. "Testimony". */
  tag?: string;
}

/** One rung of his fabric ladder. `num` is his number as given; `val` places it on the meter. */
export interface FabricsFabric {
  id: string;
  name: string;
  num: string;
  val: number;
  /** In his "cotton, linen, wool" group. */
  favor: boolean;
  says: string;
  quotes: string[];
  /** Fact check shown with the rung. */
  fact?: string;
  note?: string;
  src: string;
}

/** The interactive Fabrics & Garments page (#/members/fabrics). Every word comes from the vault. */
export interface FabricsData {
  kicker: string;
  title: string;
  lead: string;
  quote: string;
  care: string;
  how: { id: string; title: string; text: string; quotes: string[]; src: string }[];
  fabrics: FabricsFabric[];
  /** The healthy body he compares fabric to (a dashed mark on each meter). */
  body: { val: number; text: string; link: { l: string; h: string } };
  simple: string;
  /** "My wardrobe check" (page design): slots to fill, and the id of the wool + linen rung. */
  wardrobe: { slots: { id: string; label: string }[]; mix: string; quote: string };
  /** Tappable spots on the drawn room; `x`/`y` are percent positions. */
  room: { spots: { id: string; name: string; glyph: string; x: number; y: number; points: FabricsPoint[] }[] };
  priest: {
    pieces: { id: string; name: string; refs: string; text: string; quote?: string; scripture?: string; src: string }[];
    /** Piece that shows the "robes off" toggle. */
    offPiece: string;
    offText: string;
  };
  royal: {
    src: string;
    members: {
      id: string;
      name: string;
      colors: { name: string; css?: string; print?: boolean }[];
      dress: string;
      dressQuote?: string;
      points: FabricsPoint[];
    }[];
    more: { text: string; src: string; flag?: boolean }[];
  };
  white: { points: FabricsPoint[]; curtain: FabricsPoint; scripture: { ref: string; text: string }[] };
  wear: {
    intro: string[];
    steps: { id: string; name: string; kind: 'spirit' | 'face'; glyph: string; text: string; red?: boolean }[];
    close: string;
    src: string;
  };
  pictures: { id: string; title: string; text: string; quote?: string; ref?: string; src: string }[];
  practices: { id: string; name: string; emoji: string; text: string; src: string }[];
  prompts: string[];
  disagree: [string, string, string][];
  flags: string[];
  src: SrcRef[];
  labels: Record<string, string>;
}

export interface DietCard {
  id: string;
  title: string;
  emoji?: string;
  text: string;
  /** His words, verbatim. */
  quote?: string;
  /** Where he teaches it (plain label). */
  src: string;
  /** Fact flag from the wing (kept apart from his view). */
  fact?: string;
  /** 🩺 safety line (the page's, not his). */
  safe?: string;
}

/** A food on the purple-plate builder. `color` is the CSS colour of its plate slice; `rank` is his 1-3 ranking. */
export interface DietFood extends DietCard {
  color: string;
  rank?: number;
}

/** A version of the health trinity, with its three legs. */
export interface DietTrio extends DietCard {
  legs: string[];
}

/** A fasting length he names. `hours` places it on the drawn timeline; `warn` styles it as higher risk. */
export interface DietLength extends DietCard {
  span: string;
  hours: number;
  warn?: boolean;
}

export interface DietList {
  points: string[];
  src: string;
  fact?: string;
}

/** The interactive Diet, Energy & Purple Plates page (#/members/diet). Every word comes from the vault. */
export interface DietData {
  kicker: string;
  title: string;
  lead: string;
  quote: string;
  care: string;
  insight: { points: string[]; who: string; quote: string };
  culture: DietCard[];
  trinity: { versions: DietTrio[]; move: DietList; rest: DietList };
  plate: { foods: DietFood[]; notes: DietCard[] };
  water: DietCard[];
  /** The per-day tally's ticks (no targets). */
  tracker: { ticks: { id: string; emoji: string; label: string }[] };
  rest: { quote: string; fact: string; cards: DietCard[] };
  fast: {
    care: string;
    what: string[];
    whatSrc: string;
    marks: { hours: number; label: string }[];
    /** Hours at the right end of the timeline. */
    max: number;
    lengths: DietLength[];
    why: DietCard[];
    notes: DietCard[];
  };
  plates: { story: string[]; storySrc: string; storyFact: string; claim: string; fact: string; uses: DietCard[]; bg: DietCard[] };
  toolkit: { rows: { tool: string; short: string; l: string; h?: string }[]; fact: string };
  station: {
    quote: string;
    said: string;
    text: string;
    src: string;
    items: { id: string; emoji: string; label: string }[];
    env: DietCard;
    rock: DietCard;
  };
  practices: { id: string; name: string; emoji: string; text: string; src: string; care?: string }[];
  prompts: string[];
  disagree: [string, string, string][];
  flags: string[];
  src: SrcRef[];
  labels: Record<string, string>;
}

export interface NeteruCard {
  id: string;
  /** Entry number in the wing (1-71). */
  n: number;
  /** The entry title exactly as in the wing, e.g. '1. Ra (Re)' (the key into wing.say). */
  title: string;
  name: string;
  /** pdf = his encyclopedia (1-27), new = the new neteru (28-64), bod = from the Book of the Dead (65-71). */
  group: 'pdf' | 'new' | 'bod';
  /** Representative medu neter signs (may be ''; the card then shows the name's first letter). */
  glyph: string;
  /** Transliteration. */
  medu: string;
  means: string;
  /** "What it is" (Book of the Dead entries only). */
  what: string;
  /** Nelson's entry from his PDF (his view as taught). */
  his: string;
  /** Nelson's domains, verbatim from his list. */
  domains: string[];
  /** His teaching (SOTE readings), kept apart from the Kemetic context. */
  teach: string[];
  /** Royal Family role from the grid ('' if unassigned) and its note. */
  role: string;
  roleNote: string;
  /** Element (Air / Water / Earth / Ether) from the grid ('' if unassigned) and its note. */
  element: string;
  elementNote: string;
  /** NeteruData.families ids this neter belongs to. */
  family: string[];
  /** Kemetic context (Egyptology), short. */
  ctx: string;
  bod: string;
  /** Deification of the Members (Ch. 42) line. */
  member: string;
  flags: string[];
  /** Card colour hue (0-359). */
  hue: number;
}

/** The interactive Neteru Encyclopedia page (#/members/neteru). Every word comes from the vault. */
export interface NeteruData {
  kicker: string;
  title: string;
  lead: string;
  quote: string;
  care: string;
  /** `page` = start of the chapter-page title that holds these entries in full. */
  groups: { id: NeteruCard['group']; name: string; page: string; lead: string }[];
  families: { id: string; name: string; text: string }[];
  cards: NeteruCard[];
  /** Deification of the Members: `card` is a NeteruCard id; x / y are percent positions on the drawn figure. */
  body: {
    zones: { id: string; name: string }[];
    parts: { id: string; part: string; zone: string; card: string; line: string; x: number; y: number }[];
  };
  /** On his list but not in this encyclopedia (the four element-sons). */
  also: { name: string; domains: string }[];
  /** Questions per quiz round, and how many domains each question shows. */
  quiz: { count: number; domains: number };
  practices: { id: string; name: string; emoji: string; text: string; src: string }[];
  prompts: string[];
  disagree: [string, string, string][];
  flags: string[];
  src: SrcRef[];
  labels: Record<string, string>;
}
