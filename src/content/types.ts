/** TypeScript shapes of the files in content/. Keep in step with schemas.ts and docs/CONTENT.md. */

import type { SectionId } from './sections';

export interface Quote {
  text: string;
  video_title: string;
  youtube_id: string;
  start: string;
  start_s: number;
  confirmed: boolean;
}

export type Phase = 'talk' | 'listen';
export type PracticeLength = 'short' | 'deeper';

export interface Step {
  text: string;
  timer?: string;
  phase?: Phase;
}

export interface PracticeVersion {
  minutes: number;
  steps: Step[];
}

export interface Practice {
  id: string;
  title: string;
  why: string;
  sources: { youtube_id: string }[];
  short: PracticeVersion;
  deeper: PracticeVersion;
  what_came: string;
  quote: Quote;
  safety?: string;
}

export interface Card {
  title: string;
  summary: string;
  quote: Quote;
}

export interface Care {
  title: string;
  text: string;
  help: string[];
}

export interface ReadyItem {
  text: string;
  from: Quote;
}

export interface Labelled {
  label: string;
  detail: string;
}

export interface SenseOption {
  id: string;
  label: string;
  detail: string;
}

export interface Choice {
  id: string;
  label: string;
}

export interface FruitConfig {
  items: Choice[];
  states: Choice[];
}

export interface SectionCopy {
  heading: string;
  lead?: string;
}

export interface PracticesCopy extends SectionCopy {
  short: string;
  deeper: string;
  begin: string;
  length_label: string;
}

export interface NoticeCopy extends SectionCopy {
  idle: string;
  stay: string;
}

export interface SenseCopy extends SectionCopy {
  saved: string;
  room_label: string;
  room_caption: string;
  you: string;
  above: string;
  quote: Quote;
  summary: string;
}

export interface FruitCopy extends SectionCopy {
  summary: string;
  thin_prompt: string;
  history: string;
  clear: string;
  saved: string;
  quote: Quote;
}

/** Spiritual warfare page: the open-doors check. */
export interface DoorsCopy extends SectionCopy {
  items: { id: string; label: string; close: string }[];
  summary: string;
  none: string;
  close_heading: string;
  ask: string;
  clear: string;
  saved: string;
  quote: Quote;
}

/** Spiritual warfare page: discernment flip cards. */
export interface DiscernCopy extends SectionCopy {
  cards: { id: string; prompt: string; options: { id: string; label: string }[]; answer: string; why: string; quote?: Quote }[];
  score: string;
  best: string;
  right: string;
  wrong: string;
  next: string;
  again: string;
  done: string;
  card_count: string;
}

/** Spiritual warfare page: put on the armor. */
export interface ArmorCopy extends SectionCopy {
  pieces: { id: string; name: string; place: string; reading: string }[];
  progress: string;
  gap: string;
  whole: string;
  reset: string;
  figure_label: string;
  quote: Quote;
}

/** Spiritual warfare page: the spinning shield exercise. */
export interface ShieldCopy extends SectionCopy {
  steps: string[];
  minutes: number[];
  minutes_label: string;
  min: string;
  start: string;
  pause: string;
  resume: string;
  faster: string;
  speed: string;
  home: string;
  done: string;
  orb_label: string;
  quote: Quote;
}

/** Spiritual warfare page: where am I on the rank chart? */
export interface RankCopy extends SectionCopy {
  tiers: { id: string; label: string; ranks: string; detail: string }[];
  pick_label: string;
  current: string;
  said_label: string;
  faithful_heading: string;
  faithful: string[];
  history_heading: string;
  history_empty: string;
  saved: string;
  quote: Quote;
}

/** Heavens page: the seven-heavens explorer. */
export interface HeavensCopy extends SectionCopy {
  heavens: { n: number; name: string; meaning: string; label: string; what: string; for: string; quote?: Quote }[];
  needs: { id: string; label: string; heaven: number }[];
  pick_label: string;
  need_label: string;
  meaning_label: string;
  what_label: string;
  for_label: string;
  visited: string;
  visited_count: string;
  visited_note: string;
  stack_label: string;
}

/** Heavens page: the first-heaven storehouse compass. */
export interface StorehousesCopy extends SectionCopy {
  gates: { id: string; label: string; houses: { side: string; holds: string }[] }[];
  gate_label: string;
  needs: { id: string; label: string; gate: string; side: string; action: 'open' | 'close' }[];
  need_label: string;
  open: string;
  close: string;
  advice: string;
  quote: Quote;
}

/** Immortality page: the temple's three courts as three paths. */
export interface CourtsCopy extends SectionCopy {
  courts: { id: string; name: string; part: string; rules: string; path: string; what: string; looks: string; how: string[]; quote?: Quote }[];
  pick_label: string;
  part_label: string;
  rules_label: string;
  path_label: string;
  what_label: string;
  looks_label: string;
  how_label: string;
  prophecy: Quote;
  prophecy_label: string;
  choose_heading: string;
  choose_lead: string;
  choose_quote: Quote;
  chosen: string;
  clear: string;
  temple_label: string;
}

/** Immortality page: turn over old readings to see how he rereads them. */
export interface RereadCopy extends SectionCopy {
  cards: { id: string; taught: string; his: string; check?: string; quote?: Quote }[];
  taught_label: string;
  his_label: string;
  check_label: string;
  turn: string;
  turned: string;
  reset: string;
}

/** Immortality page: fear or dominion, a list of fears handed to love. */
export interface FragranceCopy extends SectionCopy {
  add_label: string;
  add_placeholder: string;
  add: string;
  fear_heading: string;
  love_heading: string;
  to_love: string;
  back: string;
  remove: string;
  empty_fear: string;
  empty_love: string;
  meter_label: string;
  meter: string;
  ask: string;
  note: string;
  quote: Quote;
}

/** Times & seasons page: a live dial of the watches of the night and the hours of the day. */
export interface WatchesCopy extends SectionCopy {
  parts: { id: string; from: number; kind: 'night' | 'day'; name: string; note: string; ref: string }[];
  now: string;
  next: string;
  night_label: string;
  day_label: string;
  keep: string;
  kept: string;
  kept_count: string;
  saved: string;
  sunset: string;
}

/** Times & seasons page: the twelve signs on a wheel, with the Hebrew month and tribe tradition pairs with each. */
export interface SkyCopy extends SectionCopy {
  signs: { id: string; name: string; glyph: string; start: [number, number]; dates: string; month: string; tribe: string; note?: string }[];
  ring_label: string;
  now_tag: string;
  birth_tag: string;
  month_label: string;
  tribe_label: string;
  set_birth: string;
  unset_birth: string;
  now_line: string;
  note: string;
}

/** Times & seasons page: the Hebrew calendar, computed: today, the feasts to come, and this year's months. */
export interface MonthsCopy extends SectionCopy {
  /** Month names by number ("1" = Nisan … "13" = Adar II; "12L" = Adar I in a leap year). */
  names: Record<string, string>;
  feasts: { id: string; name: string; month: number; day: number; days: number; note: string; ref: string }[];
  today: string;
  leap: string;
  common: string;
  evening: string;
  feasts_heading: string;
  in_days: string;
  tomorrow: string;
  today_tag: string;
  ongoing: string;
  months_heading: string;
  month_col: string;
  starts_col: string;
  days_col: string;
  this_month: string;
  note: string;
}

/** Spiritual warfare page: walk your home on a floor plan, plus home habits. */
export interface HomeCopy extends SectionCopy {
  plan_label: string;
  spots: { id: string; label: string; kind: 'door' | 'window' | 'room'; x: number; y: number }[];
  progress: string;
  done: string;
  habits_heading: string;
  habits: { id: string; label: string; detail: string }[];
  after_guests: string;
  reset: string;
  saved: string;
  quote: Quote;
}

/** Spiritual warfare page: peel the layers (what shows → the strong man → the open door), then the tells. */
export interface LayersCopy extends SectionCopy {
  layers: { id: string; label: string; text: string }[];
  step: string;
  peel: string;
  back: string;
  start_over: string;
  tells_heading: string;
  tells: { label: string; text: string }[];
  quote: Quote;
}

/** Demons page: the kinds of being under the umbrella word. */
export interface UmbrellaCopy extends SectionCopy {
  word: string;
  kinds: { id: string; label: string; text: string; quote?: Quote }[];
  pick: string;
  seen: string;
}

/** Demons page: what feeds them and what starves them. */
export interface FeedCopy extends SectionCopy {
  states: { id: string; label: string; feeds: boolean }[];
  feeds_label: string;
  starves_label: string;
  idle: string;
  fed: string;
  starving: string;
  even: string;
  reset: string;
  note: string;
  quote: Quote;
}

/** Teaching cards; side pages can show them as a path of stones. */
export interface CardsCopy extends SectionCopy {
  style?: 'path';
  path_label?: string;
  progress?: string;
  step?: string;
  prev?: string;
  next?: string;
  all?: string;
  one?: string;
}

/** Prayer page: the Lord's Prayer as a blueprint, innermost ring outward. */
export interface BlueprintCopy extends SectionCopy {
  rings_label: string;
  rings: { id: string; icon: string; label: string; text: string }[];
  flow: string;
  stop: string;
  quote: Quote;
}

/** Prayer page: reaching up or being picked up. */
export interface LiftedCopy extends SectionCopy {
  slider_label: string;
  left: string;
  right: string;
  stops: { at: number; label: string; text: string }[];
  quote: Quote;
}

/** Seeing page: the ways seeing shows up. */
export interface WaysCopy extends SectionCopy {
  ways: { id: string; label: string; art: string; text: string; quote?: Quote }[];
  works_on: string;
  works_off: string;
  works_tag: string;
  count: string;
  none: string;
}

/** Seeing page: how it grew, step by step. */
export interface GrowthCopy extends SectionCopy {
  steps: { icon: string; label: string; text: string }[];
  step: string;
  back: string;
  next: string;
  again: string;
  quote: Quote;
}

/** Tongues page: tongues and interpretation, and the talk-then-listen round. */
export interface PairCopy extends SectionCopy {
  pick: string;
  parts: Record<'speak' | 'both' | 'hear', { label: string; text: string }>;
  round_heading: string;
  round_idle: string;
  round_talk: string;
  round_listen: string;
  round_done: string;
  round_start: string;
  round_stop: string;
  quote: Quote;
}

/** Tongues page: loose versus aimed. */
export interface AimCopy extends SectionCopy {
  pick: string;
  loose: string;
  focused: string;
  loose_text: string;
  focused_text: string;
  goal_label: string;
  goal_placeholder: string;
  goal_default: string;
  note: string;
  quote: Quote;
}

/** Heavens page: finish line or starting line. */
export interface StartLineCopy extends SectionCopy {
  pick: string;
  old_label: string;
  his_label: string;
  old_text: string;
  his_text: string;
  quote: Quote;
}

/** Immortality page: the Passover doorpost. */
export interface DoorpostCopy extends SectionCopy {
  covered_on: string;
  covered_off: string;
  pass: string;
  idle: string;
  after_covered: string;
  after_open: string;
  quote: Quote;
}

/** Demons page: entities formed by shared thinking. */
export interface FormedCopy extends SectionCopy {
  slider_label: string;
  few: string;
  some: string;
  many: string;
  turn: string;
  turned: string;
  again: string;
  quote: Quote;
}

/** Times page: chronos and kairos. */
export interface KairosCopy extends SectionCopy {
  pick: string;
  chronos_label: string;
  kairos_label: string;
  chronos_text: string;
  kairos_text: string;
  quote: Quote;
}

/** Warfare page: volume or authority. */
export interface VolumeCopy extends SectionCopy {
  slider_label: string;
  speak: string;
  again: string;
  idle_text: string;
  loud_text: string;
  gone_text: string;
  quote: Quote;
}

/** Economy of El: the empire's tiers. */
export interface EmpireCopy extends SectionCopy {
  pick: string;
  tiers: { id: string; icon: string; label: string; style: string; text: string }[];
  flag: string;
  quote: Quote;
}

/** Economy of El: the guided "walk in, look around, thank him" illustration and the thank-you log. */
export interface ThankWalkCopy extends SectionCopy {
  steps: { id: 'quiet' | 'palace' | 'look' | 'thank' | 'release' | 'rest'; icon: string; title: string; text: string; principle: string; timer?: number }[];
  ideas: string[];
  add_label: string;
  add_placeholder: string;
  add: string;
  none_yet: string;
  thank_prefix: string;
  thanked: string;
  say: string;
  let_go: string;
  let_go_done: string;
  how_cards: string[];
  start: string;
  pause: string;
  resume: string;
  timer_label: string;
  done: string;
  step: string;
  back: string;
  next: string;
  again: string;
  finish: string;
  log_heading: string;
  log_lead: string;
  log_empty: string;
  showed: string;
  showed_on: string;
  thanked_on: string;
  remove: string;
  stats: string;
  clear_note: string;
  care: string;
  quote: Quote;
}

/** Economy of El: chasing or resting. */
export interface ChaseCopy extends SectionCopy {
  slider_label: string;
  left: string;
  right: string;
  stops: { at: number; label: string; text: string }[];
  quote: Quote;
}

/** Economy of El: Malachi or Luke 6:38. */
export interface TwoWaysCopy extends SectionCopy {
  pick: string;
  old: { label: string; tag: string; text: string; quote: Quote };
  new: { label: string; tag: string; text: string; quote: Quote };
  both: { label: string; text: string; quote: Quote };
  flags_heading: string;
  flags: string[];
}

/** Economy of El: that, not how. */
export interface ThatHowCopy extends SectionCopy {
  pick: string;
  outcomes: string[];
  hows_label: string;
  hows: string[];
  let_go: string;
  again: string;
  idle: string;
  held: string;
  released: string;
  flag: string;
  quote: Quote;
}

/** Economy of El: this or that. */
export interface ChooseCopy extends SectionCopy {
  pick: string;
  wicked: { label: string; text: string };
  righteous: { label: string; text: string };
  idle: string;
  flag: string;
  quote: Quote;
}

/** Home page: the "New here? Start here" tile (links to a page; shows "visited" once opened). */
export interface StartHereCopy {
  to: string;
  icon: string;
  kicker: string;
  title: string;
  text: string;
  cta: string;
  visited: string;
}

/** Starter Pack: body, soul and spirit, one at a time or all three. */
export interface TrioCopy extends SectionCopy {
  pick: string;
  world_label: string;
  court_label: string;
  door_label: string;
  all: string;
  parts: { id: 'body' | 'soul' | 'spirit'; icon: string; label: string; world: string; court: string; text: string; door: string; quote: Quote }[];
  all_text: string;
  all_quote: Quote;
  flag: string;
}

/** Starter Pack: the temple's three courts as a map of you. */
export interface TempleCopy extends SectionCopy {
  pick: string;
  courts: { id: 'outer' | 'inner' | 'innermost'; label: string; part: string; icon: string; text: string; quote?: Quote }[];
  quote: Quote;
  flag: string;
}

/** Starter Pack: filters in the soul as a web of nets. */
export interface NetsCopy extends SectionCopy {
  slider_label: string;
  left: string;
  right: string;
  stops: { at: number; label: string; text: string }[];
  add_label: string;
  add_placeholder: string;
  add: string;
  ideas: string[];
  mine_heading: string;
  none_yet: string;
  remove: string;
  clear_note: string;
  quote: Quote;
  quote2: Quote;
}

/** Starter Pack: sort everyday moments into body, soul or spirit. */
export interface TouchCopy extends SectionCopy {
  note: string;
  pick: string;
  parts: { body: string; soul: string; spirit: string };
  items: { text: string; answer: 'body' | 'soul' | 'spirit'; why: string }[];
  right: string;
  not_quite: string;
  next: string;
  score: string;
  done: string;
  again: string;
  quote: Quote;
  quote2: Quote;
}

/** Starter Pack: the guided triune exercise and the triune log. */
export interface TriuneCopy extends SectionCopy {
  banner: string;
  not_his: string;
  steps: { id: 'body' | 'soul' | 'spirit' | 'all' | 'back'; icon: string; title: string; text: string; timer: number; quote?: Quote }[];
  start: string;
  pause: string;
  resume: string;
  timer_label: string;
  done: string;
  step: string;
  back: string;
  next: string;
  again: string;
  checkin_heading: string;
  checkin_lead: string;
  options: { id: 'body' | 'soul' | 'spirit' | 'none'; label: string }[];
  note_label: string;
  note_placeholder: string;
  save: string;
  saved: string;
  log_heading: string;
  log_lead: string;
  log_empty: string;
  rows: { body: string; soul: string; spirit: string };
  stats: string;
  day_label: string;
  day_none: string;
  recent_heading: string;
  remove: string;
  clear_note: string;
  care: string;
  quote: Quote;
}

/** Home page: a dismissible notice from Nelson with a donation link (an outside page; the site handles no money). */
export interface SupportCopy {
  id: string;
  kicker: string;
  heading: string;
  from: string;
  message: string[];
  preview: number;
  more: string;
  less: string;
  regions_label: string;
  regions: string[];
  aims_label: string;
  aims: string[];
  next: string;
  url: string;
  donate: string;
  donate_note: string;
  share: string;
  copied: string;
  copy_failed: string;
  share_title: string;
  share_text: string;
  dismiss: string;
  dismiss_label: string;
  show: string;
}

/** The Cloud of Witnesses: which row a person sits in. */
export type WitnessRow = 'historical' | 'biblical' | 'living';
/** Where a story about a gift comes from. */
export type WitnessEvidence = 'own' | 'witnesses' | 'church' | 'legend' | 'nelson' | 'scripture';
/** Fact-check marks: checked, not supported, their claim, Nelson's reading, legend. */
export type WitnessMark = 'ok' | 'no' | 'claim' | 'his' | 'legend';

/** A public-domain or openly licensed portrait in public/art/witnesses/. */
export interface WitnessPortrait {
  file: string;
  alt: string;
  author: string;
  licence: string;
  date: string;
  /** The image's page on Wikimedia Commons. */
  source: string;
  note?: string;
}

export interface WitnessSay {
  quote: Quote;
  /** e.g. "Shown as captioned: …" */
  note?: string;
}

export interface WitnessAbility {
  title: string;
  evidence: WitnessEvidence;
  text: string;
}

export interface WitnessFlag {
  mark: WitnessMark;
  text: string;
}

export interface Witness {
  slug: string;
  row: WitnessRow;
  name: string;
  /** May be empty when unknown (living teachers, Mother Estella Boyd). */
  years: string;
  place: string;
  blurb: string;
  /** Ids from gift_list. */
  gifts: string[];
  portrait?: WitnessPortrait;
  says: WitnessSay[];
  abilities: WitnessAbility[];
  /** A 🩺 line when fasting or health claims come up. */
  health?: string;
  story: string;
  flags: WitnessFlag[];
  deeper: { label: string; url: string }[];
}

export interface WitnessesUi {
  search_label: string;
  search_placeholder: string;
  rows_label: string;
  all_rows: string;
  gifts_label: string;
  all_gifts: string;
  /** "{n} of {total} shown" */
  count: string;
  none: string;
  clear: string;
  read_more: string;
  read_less: string;
  says: string;
  gifts: string;
  story: string;
  flags: string;
  deeper: string;
  evidence_label: string;
  /** "Image: {author}, {date} · {licence}" */
  portrait_by: string;
  source_link: string;
  no_portrait: string;
  copy_link: string;
  link_note: string;
  credits_heading: string;
  credits_lead: string;
  years_unknown: string;
}

/** The Cloud of Witnesses page: mystics Nelson honours, in rows, with expandable cards. */
export interface WitnessesCopy extends SectionCopy {
  ui: WitnessesUi;
  evidence: Record<WitnessEvidence, string>;
  marks: Record<WitnessMark, string>;
  rows: { id: WitnessRow; label: string; lead: string }[];
  gift_list: { id: string; label: string }[];
  people: Witness[];
}

export interface SectionsCopy {
  support?: SupportCopy;
  practices?: PracticesCopy;
  cards?: CardsCopy;
  ready?: SectionCopy;
  journal?: SectionCopy;
  notice?: NoticeCopy;
  sense?: SenseCopy;
  fruit?: FruitCopy;
  doors?: DoorsCopy;
  discern?: DiscernCopy;
  armor?: ArmorCopy;
  shield?: ShieldCopy;
  rank?: RankCopy;
  heavens?: HeavensCopy;
  storehouses?: StorehousesCopy;
  courts?: CourtsCopy;
  reread?: RereadCopy;
  fragrance?: FragranceCopy;
  watches?: WatchesCopy;
  sky?: SkyCopy;
  months?: MonthsCopy;
  home?: HomeCopy;
  layers?: LayersCopy;
  umbrella?: UmbrellaCopy;
  feed?: FeedCopy;
  blueprint?: BlueprintCopy;
  lifted?: LiftedCopy;
  ways?: WaysCopy;
  growth?: GrowthCopy;
  pair?: PairCopy;
  aim?: AimCopy;
  startline?: StartLineCopy;
  doorpost?: DoorpostCopy;
  formed?: FormedCopy;
  kairos?: KairosCopy;
  volume?: VolumeCopy;
  empire?: EmpireCopy;
  thankwalk?: ThankWalkCopy;
  chase?: ChaseCopy;
  twoways?: TwoWaysCopy;
  thathow?: ThatHowCopy;
  choose?: ChooseCopy;
  trio?: TrioCopy;
  temple?: TempleCopy;
  nets?: NetsCopy;
  touch?: TouchCopy;
  triune?: TriuneCopy;
  drawn?: DrawnCopy;
  witnesses?: WitnessesCopy;
}

export interface StagePageConfig {
  kicker: string;
  layout: SectionId[];
  sections: SectionsCopy;
  sense_options?: SenseOption[];
  notice_items?: Labelled[];
  fruit?: FruitConfig;
  /** Home page only: the "New here? Start here" tile shown above the hero. */
  start_here?: StartHereCopy;
}

export interface GoLink {
  /** Route without "#/", e.g. "prayer" or "members/nine". */
  to: string;
  icon: string;
  title: string;
  text: string;
  /** True for a members section (shows the lock tag). */
  members?: boolean;
}

export interface Stage {
  n: number;
  slug: string;
  name: string;
  subtitle?: string;
  color: string;
  intro: {
    his_words: Quote;
    guide: string[];
    heart_line?: Quote;
    heart_line_video_open?: boolean;
    /** Label shown above the "go further" cards. */
    links_label?: string;
    /** Cards to other pages: a page beside the path ("prayer") or a members section ("members/nine"). */
    links?: GoLink[];
  };
  care?: Care;
  cards: Card[];
  practices: Practice[];
  ready_when: ReadyItem[];
  journal_prompts: string[];
  safety: string;
  page: StagePageConfig;
}

export interface GlossaryEntry {
  term: string;
  plain: string;
  bridges?: Record<string, string>;
  quote?: Quote;
  match?: string[];
  /** A few seconds of a public video where he says the word, plus a rough respelling. */
  say?: SayClip;
}

export interface SayClip {
  youtube_id: string;
  start_s: number;
  end_s: number;
  respell: string;
}

export interface NavStage {
  /** route id, e.g. "stage-2" */
  slug: string;
  label: string;
}

export interface SessionUi {
  dialog_label: string;
  next: string;
  back: string;
  pause: string;
  resume: string;
  skip_timer: string;
  end: string;
  end_confirm: string;
  end_yes: string;
  end_no: string;
  timer_done: string;
  what_came_title: string;
  what_came_placeholder: string;
  save_entry: string;
  skip_entry: string;
  offer_deeper: string;
  phase_talk: string;
  phase_listen: string;
  step_count: string;
  start_timer: string;
  finish: string;
}

export interface JournalUi {
  private: string;
  saved: string;
  prompts_label: string;
  write_label: string;
  placeholder: string;
  save: string;
  download: string;
  blocked: string;
  empty: string;
  source_label: string;
  export_title: string;
  export_filename: string;
}

export interface ShellUi {
  skip: string;
  preview_badge: string;
  loading: string;
  error_title: string;
  error_body: string;
  not_found_title: string;
  not_found_body: string;
  home_link: string;
  intro_label: string;
  members_link: string;
  healing_link: string;
}

/** Shown on a password screen before unlocking: who the area is for and where the password is given. */
export interface GateHowUi {
  heading: string;
  text: string;
  link_label: string;
  url: string;
}

export interface MembersGateUi {
  /** Optional "how to get the password" note (never the password, never an invite link). */
  how?: GateHowUi;
  kicker: string;
  title: string;
  lead: string;
  password_label: string;
  unlock: string;
  unlocking: string;
  wrong: string;
  error: string;
  note: string;
  home_link: string;
}

/** Words for accounts: sign-in, the header menu, the journal reminder, the account page. */
export interface AccountUi {
  sign_in: string;
  menu_label: string;
  picture_label: string;
  profile: string;
  export: string;
  export_filename: string;
  downloaded: string;
  sign_out: string;
  sign_out_clear: string;
  dialog_title: string;
  dialog_lead: string;
  google: string;
  or: string;
  email_label: string;
  email_send: string;
  sending: string;
  not_now: string;
  check_email: string;
  check_spam: string;
  different_email: string;
  close: string;
  rate_limited: string;
  error: string;
  no_password: string;
  privacy_link: string;
  privacy_footer: string;
  journal_device: string;
  journal_sign_in: string;
  journal_sign_in_rest: string;
  journal_account: string;
  import_title: string;
  import_text: string;
  import_note: string;
  import_yes: string;
  import_adding: string;
  import_no: string;
  page_title: string;
  signed_out_text: string;
  signed_in_as: string;
  picture_heading: string;
  emoji_heading: string;
  emoji_group: string;
  emoji_custom: string;
  emoji_use: string;
  emoji_invalid: string;
  gif_heading: string;
  gif_upload: string;
  gif_too_big: string;
  gif_not_gif: string;
  photo_heading: string;
  photo_note: string;
  photo_upload: string;
  photo_too_big: string;
  picture_saved: string;
  name_heading: string;
  name_label: string;
  name_save: string;
  name_saved: string;
  name_too_long: string;
  data_heading: string;
  data_text: string;
  delete_heading: string;
  delete_text: string;
  delete_open: string;
  delete_confirm_title: string;
  delete_confirm_label: string;
  delete_word: string;
  delete_yes: string;
  cancel: string;
}

/** The #/privacy page. */
export interface PrivacyCopy {
  title: string;
  updated: string;
  sections: { heading: string; items: string[] }[];
}

export interface SiteUi {
  shell: ShellUi;
  members: MembersGateUi;
  /** The healing area's sign-in (its own password). */
  healing: MembersGateUi;
  session: SessionUi;
  journal: JournalUi;
  /** Accounts (optional sign-in that syncs the journal). */
  account?: AccountUi;
  video: { watch: string; hide: string; frame_title: string };
  glossary: { close: string; bridge_church: string; bridge_other_path: string };
  say: { button: string; stop: string; label: string; frame_title: string; respell_label: string };
  footer: string;
  storage_note: string;
  nav: { label: string; soon: string; stages: NavStage[]; extras?: NavStage[]; extras_label?: string };
  care: { help_label: string };
  practice_note_label: string;
  /** Thin site-wide banner pointing to Nelson's fundraiser (not shown on the home page, which has the full card). */
  /** Labels for the background-music control on timers. */
  music?: { label: string; on_label: string; off_label: string; on: string; off: string; volume: string };
  support_banner?: { id: string; text: string; donate: string; url: string; read: string; label: string; dismiss_label: string };
  /** First-visit "let your mind wonder" modal that becomes a bar at the bottom of the screen. */
  wonder?: WonderCopy;
  /** "Putting it all together": the Home button and the modal that holds the picture book. */
  book?: BookCopy;
}

export interface BookCopy {
  kicker: string;
  title: string;
  text: string;
  cta: string;
  /** Shown on the Home button once the book has been opened on this device. */
  resume: string;
  /** The × button's accessible name. */
  close: string;
}

export interface WonderCopy {
  label: string;
  kicker: string;
  title: string;
  text: string[];
  quotes: { quote: Quote; note?: string }[];
  another: string;
  go: string;
  close: string;
  keep: string;
  bar_text: string;
  bar_open: string;
}

export interface Site {
  version: string;
  site_name: string;
  teacher: string;
  ui: SiteUi;
  about: {
    not_official: string;
    how_made: string;
    safety: string;
    links: { label: string; url: string }[];
  };
  /** The #/privacy page (shown when accounts are set up). */
  privacy?: PrivacyCopy;
}

export interface PublicSource {
  youtube_id: string;
  title: string;
}

/** "The Path, Drawn": the kinds of picture-book page (each has its own drawing and interaction). */
export type DrawnKind =
  | 'wonder' | 'questions' | 'letgo' | 'lifted' | 'presence' | 'listen' | 'dark' | 'candle'
  | 'adoption' | 'wayin' | 'lampstand' | 'lord' | 'wisdom' | 'counsel' | 'knowledge' | 'unlearn' | 'classin'
  | 'imsety' | 'hapi' | 'duamutef' | 'qebehsenuef' | 'home';

export interface DrawnTry {
  title: string;
  text: string;
}

/** One step of "the way in" (into the inner court within). A step shows a quote or a labelled summary. */
export interface DrawnStep {
  heading: string;
  quote?: Quote;
  summary?: string;
  summary_src?: string;
  note?: string;
  try: DrawnTry;
}

/** One lamp on the lampstand. */
export interface DrawnSpirit {
  name: string;
  quote: Quote;
  note?: string;
}

export interface DrawnPage {
  id: DrawnKind;
  /** What the drawing shows, for screen readers. */
  label: string;
  /** Small line above the heading ("page 1 of the beginning"). */
  part: string;
  heading: string;
  /** His words on this page, in order (each verbatim and checked). */
  quotes: Quote[];
  /** A short note under the quotes (e.g. "Shown as captioned."). */
  note?: string;
  try?: DrawnTry;
  care?: string;
  flag?: string;
  /** A link to the stage this page belongs to. */
  link?: { to: string; text: string };
  /** Button and status labels for this page's interaction. */
  ui: Record<string, string>;
  /** Labels drawn in the picture (rocks, weeds, signs…). */
  items?: string[];
  steps?: DrawnStep[];
  spirits?: DrawnSpirit[];
  /** A quote shown only after the visitor's action (e.g. after "Dwell"). */
  after?: Quote;
}

export interface DrawnCopy extends SectionCopy {
  /** "Page {i} of {n}" */
  status: string;
  back: string;
  next: string;
  restart: string;
  pages: DrawnPage[];
}
