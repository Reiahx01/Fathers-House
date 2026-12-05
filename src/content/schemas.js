/** Schemas for every content file. Keep in step with docs/CONTENT.md. */

import { YOUTUBE_ID } from '../core/sources.js';

const text = { type: 'string', min: 1, max: 2000 };
const shortText = { type: 'string', min: 1, max: 200 };
const clock = { type: 'string', pattern: /^\d{1,2}(:\d{2}){1,2}$/ };

export const quote = {
  type: 'object',
  props: {
    text,
    video_title: shortText,
    youtube_id: { type: 'string', pattern: YOUTUBE_ID },
    start: clock,
    start_s: { type: 'number', integer: true, min: 0 },
    confirmed: 'boolean',
  },
};

const step = {
  type: 'object',
  props: { text, timer: clock, phase: { type: 'enum', values: ['talk', 'listen'] } },
  optional: ['timer', 'phase'],
  extra: false,
};

const version = {
  type: 'object',
  props: { minutes: { type: 'number', min: 1, max: 120 }, steps: { type: 'array', items: step, min: 1 } },
};

const practice = {
  type: 'object',
  props: {
    id: { type: 'string', pattern: /^[a-z0-9-]+$/ },
    title: shortText,
    why: text,
    sources: { type: 'array', items: { type: 'object', props: { youtube_id: { type: 'string', pattern: YOUTUBE_ID } } } },
    short: version,
    deeper: version,
    what_came: text,
    quote,
    safety: text,
  },
  optional: ['safety'],
};

const card = { type: 'object', props: { title: shortText, summary: text, quote } };
const care = { type: 'object', props: { title: shortText, text, help: { type: 'array', items: text, min: 1 } } };

/** Section ids a stage page can list in page.layout, in the order they render. */
export const SECTIONS = ['care', 'sense', 'practices', 'fruit', 'notice', 'cards', 'ready', 'journal'];
const labelled = { type: 'object', props: { label: shortText, detail: text } };

export const stage = {
  type: 'object',
  props: {
    n: { type: 'number', integer: true, min: 0, max: 4 },
    slug: { type: 'string', pattern: /^[a-z0-9-]+$/ },
    name: shortText,
    subtitle: shortText,
    color: shortText,
    intro: {
      type: 'object',
      props: { his_words: quote, guide: { type: 'array', items: text, min: 1 }, heart_line: quote },
      optional: ['heart_line'],
    },
    care,
    cards: { type: 'array', items: card, min: 1 },
    practices: { type: 'array', items: practice, min: 1 },
    ready_when: { type: 'array', items: { type: 'object', props: { text, from: quote } }, min: 1 },
    journal_prompts: { type: 'array', items: text, min: 1 },
    safety: text,
    page: {
      type: 'object',
      props: {
        kicker: shortText,
        layout: { type: 'array', items: { type: 'enum', values: SECTIONS }, min: 1 },
        sections: { type: 'map', values: 'any' },
        sense_options: { type: 'array', items: { type: 'object', props: { id: shortText, label: shortText, detail: text } } },
        notice_items: { type: 'array', items: labelled },
        fruit: {
          type: 'object',
          props: {
            items: { type: 'array', items: { type: 'object', props: { id: { type: 'string', pattern: /^[a-z_]+$/ }, label: shortText } }, min: 1 },
            states: { type: 'array', items: { type: 'object', props: { id: { type: 'string', pattern: /^[a-z_]+$/ }, label: shortText } }, min: 2 },
          },
        },
      },
      optional: ['sense_options', 'notice_items', 'fruit'],
    },
  },
  optional: ['subtitle', 'care'],
};

export const glossary = {
  type: 'array',
  min: 1,
  items: {
    type: 'object',
    props: {
      term: shortText,
      plain: text,
      bridges: { type: 'map', values: text },
      quote,
      match: { type: 'array', items: shortText, min: 1 },
    },
    optional: ['bridges', 'quote', 'match'],
    extra: false,
  },
};

export const site = {
  type: 'object',
  props: {
    version: shortText,
    site_name: shortText,
    teacher: shortText,
    ui: { type: 'map', values: 'any' },
    about: {
      type: 'object',
      props: {
        not_official: text,
        how_made: text,
        safety: text,
        links: { type: 'array', items: { type: 'object', props: { label: shortText, url: { type: 'string', pattern: /^https:\/\// } } } },
      },
    },
  },
};

export const publicSources = {
  type: 'array',
  min: 1,
  items: { type: 'object', props: { youtube_id: { type: 'string', pattern: YOUTUBE_ID }, title: shortText }, extra: false },
};
