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
  ui: { trust_people: ['The Father', 'Mom', 'Yeshua'], trust_levels: ['Not yet', 'A little', 'Fully'] },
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
  facesHub: {
    intro: [{ t: 'li', c: ['The four Crowns and the four Echoes.'] }],
    crowns: ['lion', 'man', 'ox', 'eagle'], echoes: ['lamb', 'ram', 'dove', 'serpent'],
    nature: { lion: 'Honor', man: 'Love', ox: 'Faith', eagle: 'Desire', lamb: 'Selflessness', ram: 'Ascension', dove: 'Messenger', serpent: 'Change' },
    sequence: ['lion', 'ox', 'eagle', 'man', 'lamb', 'ram', 'dove', 'serpent'],
  },
};
