/** Made-up sample members content for UI tests (the real content is encrypted and not in the repo). */
import type { MembersVault, TopicPageData } from '../../src/members/types';

function page(id: string, name: string, emoji: string): TopicPageData {
  return {
    id, name, emoji, color: '#d4a017', color2: '#b45309', tag: 'Sample tag', title: `The ${name}`, noteId: id,
    key: ['A ', { t: 'b', c: ['sample'] }, ' key line.'], chips: ['One', 'Two'], panelLine: [{ t: 'q', c: ['A sample line.'] }],
    glance: [[['Nature'], ['Sample']]],
    sections: [{ h: ['A section'], p: [['First paragraph.']], src: [{ l: 'Sample note', h: `#/members/notes/${id}` }, { l: 'Elsewhere' }] }],
    healthy: [[['Good'], ['Healthy sample.']]], shadow: [[['Not so good'], ['Shadow sample.']]],
    situations: [{ q: ['I need a sample'], face: name, a: ['Here is one.'], src: [] }],
    journal: { title: ['Sample journal'], intro: ['Write here.'], prompts: [['What came?']] },
    practices: [{ h: ['A practice'], p: [['Do this.']], src: [] }],
    traditions: [{ cat: 'Scripture', title: ['A tradition'], text: ['Text.'], src: [] }],
    disagree: [[['Point'], ['One'], ['Other']]], flags: [['A flag ✓']], fillOptions: ['Peace', 'Joy'],
  };
}

const faces = Object.fromEntries(
  [['lion', 'Lion', '🦁'], ['man', 'Man', '🧑'], ['ox', 'Ox', '🐂'], ['eagle', 'Eagle', '🦅'], ['lamb', 'Lamb', '🐑'], ['ram', 'Ram', '🐏'], ['dove', 'Dove', '🕊️'], ['serpent', 'Serpent', '🐍']].map(([id, n, e]) => [id, page(id as string, n as string, e as string)]),
);

export const sampleVault: MembersVault = {
  v: 1,
  made: '2026-12-05',
  ui: {
    trust_people: ['The Father', 'Mom', 'Yeshua'],
    trust_levels: ['Not yet', 'A little', 'Fully'],
    work_presence_btn: 'Place {x} in my presence',
    work_presence_intent: 'I put {x} in my presence.',
    work_next: 'Next',
    work_save: 'Save and finish',
    pg_page: '{i} of {n}',
    pg_prev: 'Previous',
    pg_next: 'Next',
    pg_jump: 'Jump to a section',
    pg_sections: 'Sections of {x}',
    pg_search_rows: 'Search {n} rows',
    pg_search_entries: 'Search {n} entries',
    say_hear: 'Hear it',
    say_label: 'Hear how {term} is pronounced',
  },
  notes: {
    lion: { title: 'The Lion (sample note)', toc: [[2, 'one', 'One']], body: [{ t: 'h2', id: 'one', c: ['One'] }, { t: 'p', c: ['Body text with ', { t: 'a', h: '@one', c: ['an anchor'] }, '.'] }] },
    'presence-anointing-glory': { title: 'Chart', toc: [], body: [{ t: 'p', c: ['Chart.'] }] },
    'eight-faces': { title: 'Eight faces', toc: [], body: [{ t: 'p', c: ['Hub.'] }] },
  },
  faces,
  topics: { presence: page('presence', 'Presence', '✨'), glory: page('glory', 'Glory', '👑') },
  anointing: {
    key: ['The oil.'], chips: ['Oil'], glance: [[['Density'], ['Liquid']]],
    rings: [{ name: 'Presence', text: ['Outer.'] }, { name: 'Anointing', text: ['Middle.'] }, { name: 'Glory', text: ['Core.'] }],
    ingredients: [{ n: 'Light', ic: '✨', t: ['Light.'] }],
    spirits: [{ name: 'Wisdom', color: '#ea580c', colorName: 'Orange', text: ['Clarity.'] }, { name: 'Might', color: '#16a34a', colorName: 'Green', text: ['Power.'] }],
    spiritsNote: ['Seven separate entities.'],
    levels: [{ n: 'Priest', ic: '🙏', short: ['Serve'], look: ['Look.'], up: ['Up.'], ex: [], src: [] }, { n: 'King', ic: '👑', short: ['Govern'], look: ['Look.'], up: ['Up.'], ex: ['Example.'], src: [] }],
    emperors: [{ name: 'Someone', text: ['A story.'] }], theA: [[['The anointing'], ['Unlimited.']]],
    receive: [{ h: ['Who to ask'], p: [['Ask.']], src: [] }], practices: [{ h: ['Practice'], p: [['Do.']], src: [] }],
    does: [{ ic: '🦺', title: ['Shield'], text: ['Protects.'], src: [] }], kemet: [{ name: 'Anpu', text: ['Judge.'] }], kemetSrc: [],
    disagree: [[['Range'], ['A'], ['B']]], flags: [['Flag.']], safety: [['Be careful.']],
  },
  pag: {
    intro: ['Three organs, nested like rings.'],
    rings: [{ name: 'Presence', text: ['Outer.'] }, { name: 'Anointing', text: ['Middle.'] }, { name: 'Glory', text: ['Core.'] }],
    compare: [{ label: ['Density'], cells: [['Gas'], ['Liquid'], ['Solid']] }],
    colors: { Presence: '#3b82f6', Anointing: '#d4a017', Glory: '#f59e0b' },
  },
  tongues: {
    key: ['The gift of languages.'], quote: [{ t: 'q', c: ['A sample quote.'] }], chips: ['Gift'],
    what: [{ title: 'What', text: ['Text.'], src: [] }], receive: [{ n: '1', title: 'Ask', text: ['Ask.'] }],
    levels: [{ n: 'Noise', title: 'Noise', text: ['Text.'], src: [] }, { n: 'Real', title: 'A real language', text: ['Text.'], src: [] }],
    organs: [{ title: 'The heart', text: ['Text.'], src: [] }], goals: ['Healing', 'Love'],
    dims: [{ group: 'Spirit', name: 'Wisdom', text: ['Text.'], src: [] }, { group: 'Face', name: 'Lion', text: ['Text.'], src: [] }],
    listen: [['Talk, then listen.']], listenSrc: [], watches: [{ time: '6–9', name: 'Practice', text: ['Text.'] }],
    ministry: [{ title: 'Ministry', text: ['Text.'], src: [] }], notneeded: [{ title: 'Healing', text: ['Text.'], src: [] }],
    kemet: [{ title: 'Djehuty', text: ['Text.'], src: [] }], disagree: [[['Needed?'], ['Yes'], ['No']]], flags: [['Flag.']], safety: ['Drink water.'],
  },
  work: {
    steps: [
      { n: '1', title: 'Intend', text: ['Say it.'], src: [] },
      { n: '2', title: 'Tongues', text: ['Pray with focus.'], src: [] },
      { n: '3', title: 'Interpret', text: ['Listen.'], src: [] },
      { n: '4', title: 'Release', text: ['Release.'], src: [] },
    ],
    focus: [{ t: 'q', c: ['Focus.'] }], ask: [{ t: 'q', c: ['Ask.'] }], listen: ['Listen.'], alt: ['Not the only way.'], altSrc: [],
    kinds: ['Words', 'Nothing yet'],
  },
  temple: {
    key: ['You are the temple.'], keySrc: [],
    what: [{ text: ['An altar of altars.'], src: [] }],
    courts: [
      { id: 'outer', name: 'Outer court', part: 'Body', head: 'Outer court', intro: { text: ['Everyone can enter.'], src: [] }, furnHead: ['What it does'], furniture: [{ name: 'Laver (water)', cells: [['Cleanses.']] }], bullets: [{ text: ['Yeshua is here.'], src: [] }] },
      { id: 'inner', name: 'Inner court', part: 'Soul', head: 'Inner court', intro: { text: ['Priests.'], src: [] }, furnHead: ['What it does'], furniture: [{ name: 'Menorah', cells: [['Light.']] }], bullets: [{ text: ['Mother is here.'], src: [] }] },
      { id: 'holiest', name: 'Holy of Holies', part: 'Spirit', head: 'Holy of Holies', intro: { text: ['Kings.'], src: [] }, furnHead: [], furniture: [], bullets: [{ text: ['The ark is a throne.'], src: [] }] },
    ],
    map: { rows: [{ label: 'Part of you', cells: [['Body'], ['Soul'], ['Spirit']] }], src: [], preview: { text: ['Altars preview the next realm.'], src: [] } },
    benefitsIntro: null,
    benefits: [{ name: 'Healing', items: [{ text: ['Healing.'], src: [] }] }],
    walk: { note: ['Combined.'], before: ['Get comfortable.'], steps: [['Sit on your throne.'], ['Look to your side.']], notes: [{ text: ['Gold.'], src: [] }] },
    practices: [{ h: ['Find three governors'], p: [['Ask Yeshua.']], src: [] }],
    traditions: [{ text: ['The Exodus.'], src: [] }],
    disagreeNotes: [], disagree: [[['Topic'], ['One'], ['Other']]], flags: [['Flag.']],
  },
  wings: {
    sample: {
      id: 'sample', title: 'Sample wing', emoji: '⚡', color: '#38bdf8', kicker: 'Sample', group: 'Study wings', blurb: 'A sample.',
      starts: [{ label: 'Work with it', intent: 'I work with it.', aim: '' }],
      say: { 'Entry 0': { respell: 'EN-tree', speak: 'en-tree' } },
      body: [
        { t: 'p', c: ['What this is.'] },
        { t: 'h2', id: 'one', c: ['1. Directory'] },
        ...Array.from({ length: 9 }, (_, i) => [{ t: 'h3', id: `e${i}`, c: [`Entry ${i}`] }, { t: 'p', c: [`Text ${i}.`] }]).flat(),
        { t: 'h2', id: 'two', c: ['2. Big table'] },
        { t: 'table', c: [{ t: 'thead', c: [{ t: 'tr', c: [{ t: 'th', c: ['Name'] }, { t: 'th', c: ['Use'] }] }] }, { t: 'tbody', c: Array.from({ length: 14 }, (_, i) => ({ t: 'tr', c: [{ t: 'td', c: [`Row ${i}`] }, { t: 'td', c: ['Use'] }] })) }] },
      ],
    },
  },
  facesHub: {
    intro: [{ t: 'li', c: ['The four Crowns and the four Echoes.'] }],
    crowns: ['lion', 'man', 'ox', 'eagle'], echoes: ['lamb', 'ram', 'dove', 'serpent'],
    nature: { lion: 'Honor', man: 'Love', ox: 'Faith', eagle: 'Desire', lamb: 'Selflessness', ram: 'Ascension', dove: 'Messenger', serpent: 'Change' },
    sequence: ['lion', 'ox', 'eagle', 'man', 'lamb', 'ram', 'dove', 'serpent'],
  },
  cultures: {
    lead: 'Sample lead.',
    roles: [{ id: 'son', name: 'Supreme Son', emoji: '👑', who: 'Sample who.' }, { id: 'father', name: 'The Father', emoji: '🌌', who: 'Sample father.' }],
    list: [
      { id: 'alpha', name: 'Alpha', region: 'Region A', emoji: '🅰️', intro: ['Intro one.', 'Intro two.'], names: { son: ['Name A'] }, notes: { son: 'A note.' }, flags: ['A flag'], src: [{ l: 'Sample' }] },
      { id: 'beta', name: 'Beta', region: 'Region B', emoji: '🅱️', intro: ['Intro.'], names: { son: ['Name B'], father: ['Name C'] }, notes: {}, src: [] },
    ],
  },
  heaven: {
    kicker: 'Kicker', title: 'Sample heaven', lead: 'Lead.', quote: 'Quote.',
    before: { heading: 'Before', lead: 'Lead.', points: ['One.'] },
    ways: [
      { id: 'step', name: 'Step', emoji: '👣', tag: 'Tag', text: 'Text.', steps: ['A.', 'B.'], minutes: 1 },
      { id: 'ram', name: 'Ram', emoji: '🐏', tag: 'Tag', text: 'Text.', steps: ['Rise.'], minutes: 1 },
      { id: 'gates', name: 'Gates', emoji: '🚪', tag: 'Tag', text: 'Text.', steps: [], minutes: 1 },
    ],
    dests: ['Place A'],
    heavens: [1, 2, 3, 4, 5, 6, 7].map((n) => ({ n, name: `H${n}`, meaning: 'Meaning', line: 'Line.' })),
    heavensSrc: [{ l: 'Sample' }],
    gate: [{ name: 'Gate', prompt: 'Look.' }, { name: 'Middle', prompt: 'Go in.' }],
    focus: { heading: 'Focus', quote: 'Quote.', points: ['Point.'] },
    care: 'Care.', flags: ['Flag.'], src: [{ l: 'Sample' }],
    labels: { ways_h: 'Ways', dest_h: 'Destination', dest_own: 'My destination', go_h: 'Go', heavens_h: 'Heavens', log_h: 'Journeys', begin: 'Begin', next: 'Next', back: 'Back', finish: 'Back home', came_label: 'What came', save: 'Save', ram_ladder: 'Ladder', describe: 'Describe', flags_h: 'Flags', work_btn: 'Work', stay: 'Stay', pause: 'Pause' },
  },
  divinity: {
    lead: ['Lead one.', 'Lead two.'],
    ladder: 'Ladder lead.',
    forces: [
      { id: 'spirit', name: 'Spirit', tier: 'Primordial', emoji: '✨', part: 'Spirit', what: ['What.'], ask: 'What kind of primordial am I?', cands: { mother: ['Nammu'] } },
      { id: 'titan', name: 'Subconscious', tier: 'Titan', emoji: '🌑', part: 'Soul', what: ['What.'], ask: 'Ask?', cands: {}, open: 'Open.' },
      { id: 'god', name: 'Conscious', tier: 'God', emoji: '☀️', part: 'Soul', what: ['What.'], ask: 'What kind of god am I?', cands: { son: ['Vishnu'] } },
    ],
    steps: ['One.', 'Two.'],
    examples: [['Teaching', 'Lilies', 'Comment']],
    teach: [{ title: 'Codes', items: ['Item.'] }],
    src: [{ l: 'Sample' }],
  },
};
