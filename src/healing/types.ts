/**
 * Shape of the healing content after it's unlocked. Like the members area, the content never lives in
 * the repo in readable form: src/healing/vault.enc.json holds only the encrypted version, with its own password.
 */

import type { Block, Rich, SrcRef } from '../members/types';

export type { Block, Rich, SrcRef };

export interface PartInfo {
  id: string;
  emoji: string;
  title: string;
  blurb: string;
}

export interface FlowPath {
  id: string;
  name: string;
  desc: Rich;
  steps: { title: string; text: Rich }[];
}

export interface Exercise {
  id: string;
  world: string;
  name: string;
  why: Rich;
  steps: Rich[];
  minutes: number[];
  tip?: Rich;
  src: SrcRef[];
}

export interface Principle {
  name: string;
  emoji: string;
  what: Rich;
  points: Rich[];
}

export interface Chakra {
  name: string;
  color: string;
  hex: string;
  place: string;
  governs: Rich;
  harmed: Rich;
  body: Rich;
}

export interface CultureItem {
  id: string;
  label: string;
  detail: Rich;
}

export interface HealingVault {
  v: 1;
  made: string;
  ui: Record<string, string | string[]>;
  hero: { kicker: string; title: string; lead: Rich; quote: Rich };
  care: Rich;
  key: Rich;
  affirmation: { lines: string[]; note: Rich; src: SrcRef[] };
  parts: PartInfo[];
  foundations: Block[];
  principles: { intro: Rich; src: SrcRef[]; items: Principle[] };
  station: Block[];
  flow: { intro: Rich; src: SrcRef[]; paths: FlowPath[] };
  flowNotes: Block[];
  etiquette: Block[];
  outs: Rich[];
  sayNo: Rich[];
  outsSrc: SrcRef[];
  exercises: Exercise[];
  exercisesIntro: Rich;
  exercisesSrc: SrcRef[];
  trinity: Block[];
  chakras: { intro: Rich; src: SrcRef[]; items: Chakra[] };
  diet: Block[];
  fasting: Block[];
  culture: { intro: Rich; src: SrcRef[]; items: CultureItem[] };
  inspiration: Block[];
  reading: Block[];
  blessing: { text: Rich; src: SrcRef[] };
  journal: { title: Rich; intro: Rich; prompts: Rich[] };
  flags: Rich[];
}
