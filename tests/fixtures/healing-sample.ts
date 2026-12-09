/** Made-up sample healing content for UI tests (the real content is encrypted and not in the repo). */
import type { HealingVault } from '../../src/healing/types';

const block = (h: string) => ({ h: [h], p: [['A ', { t: 'b', c: ['sample'] }, ' paragraph.']], src: [{ l: 'Sample source' }] });

export const sampleHealing: HealingVault = {
  v: 1,
  made: '2026-12-09',
  ui: {
    home: 'Healing home', lock: 'Lock', nav: 'Healing pages', next: 'Next', back: 'Back', again: 'Start over',
    flow_step: 'Step {i} of {n}', minutes: '{n} min', did_today: 'I did this today', aff_done: 'I said it today',
    log_add: 'Add to my log', log_who: 'Who or what', log_before: 'Before', log_after: 'After', log_what: 'What you did',
    log_kind: 'What was it?', log_change: '{b} → {a}', log_remove: 'Remove', kind_self: 'Myself', kind_injury: 'Injury',
    kind_oppression: 'Oppression', kind_unsure: 'Not sure', timer_label: 'Timer', start: 'Start', begin: 'Guide me', show_all: 'Show all',
    chakra_pick: 'Pick a chakra', principle_pick: 'Pick a principle', flow_pick: 'What are you dealing with?',
  },
  hero: { kicker: 'Healing', title: 'Healing', lead: ['Sample lead.'], quote: ['A sample quote.'] },
  care: ['A sample care line.'],
  key: ['The ', { t: 'b', c: ['key'] }, ' line.'],
  affirmation: { lines: ['I am one.', 'I am two.'], note: ['Note.'], src: [{ l: 'Sample' }] },
  parts: [
    { id: 'foundations', emoji: '🌅', title: 'Foundation', blurb: 'One.' },
    { id: 'how-to-heal', emoji: '🧭', title: 'How', blurb: 'Two.' },
    { id: 'exercises', emoji: '✋', title: 'Exercises', blurb: 'Three.' },
    { id: 'body', emoji: '🌿', title: 'Body', blurb: 'Four.' },
    { id: 'practice', emoji: '📓', title: 'Practice', blurb: 'Five.' },
  ],
  foundations: [block('First'), block('Second')],
  principles: { intro: ['Four.'], src: [], items: [{ name: 'Love', emoji: '❤️', what: ['Care.'], points: [['One point.']] }, { name: 'Faith', emoji: '👁️', what: ['Sight.'], points: [] }] },
  station: [block('Radio')],
  flow: {
    intro: ['Discern first.'],
    src: [{ l: 'Sample' }],
    paths: [
      { id: 'injury', name: 'Injury', desc: ['Damage.'], steps: [{ title: 'Discern', text: ['Look.'] }, { title: 'Heal', text: ['Release.'] }] },
      { id: 'oppression', name: 'Oppression', desc: ['A spirit.'], steps: [{ title: 'Discern', text: ['Look.'] }, { title: 'Yoke', text: ['Break it.'] }, { title: 'Out', text: ['Leave.'] }] },
    ],
  },
  flowNotes: [block('Clarity')],
  etiquette: [block('Approach')],
  outs: [['An out.']],
  sayNo: [['A no.']],
  outsSrc: [],
  exercises: [
    { id: 'warmup', world: 'Natural', name: 'Warm-up', why: ['Why.'], steps: [['Clap.'], ['Hold.']], minutes: [1, 2], src: [] },
    { id: 'mindless', world: 'Soul', name: 'Mindless', why: ['Why.'], steps: [['Sit.']], minutes: [15], tip: ['A tip.'], src: [] },
  ],
  exercisesIntro: ['Intent.'],
  exercisesSrc: [],
  trinity: [block('Work')],
  chakras: { intro: ['Organs.'], src: [], items: [{ name: 'Crown', color: 'Violet', hex: '#b388ff', place: 'Top', governs: ['A'], harmed: ['B'], body: ['C'] }] },
  diet: [block('Oil')],
  fasting: [block('What')],
  culture: { intro: ['Culture.'], src: [], items: [{ id: 'affirm', label: 'Affirmation', detail: ['Say it.'] }, { id: 'exercise', label: 'Exercises', detail: ['Do them.'] }] },
  inspiration: [block('Testimonies')],
  reading: [block('Books')],
  blessing: { text: ['A blessing.'], src: [] },
  journal: { title: ['Questions'], intro: ['Write.'], prompts: [['What came?']] },
  flags: [['A flag ✓']],
};
