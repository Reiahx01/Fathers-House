/** Schemas for every content file. Keep in step with types.ts and docs/CONTENT.md. */

import type { Schema } from '../core/validate';
import { YOUTUBE_ID } from '../core/sources';
import { SECTION_IDS } from './sections';

const text: Schema = { type: 'string', min: 1, max: 2000 };
const shortText: Schema = { type: 'string', min: 1, max: 200 };
const clock: Schema = { type: 'string', pattern: /^\d{1,2}(:\d{2}){1,2}$/ };
const slug: Schema = { type: 'string', pattern: /^[a-z0-9-]+$/ };
const videoId: Schema = { type: 'string', pattern: YOUTUBE_ID };

/** An object whose listed keys are all required short strings. */
function labels(keys: readonly string[]): Schema {
  return { type: 'object', props: Object.fromEntries(keys.map((k) => [k, shortText])) };
}

export const quote: Schema = {
  type: 'object',
  props: {
    text,
    video_title: shortText,
    youtube_id: videoId,
    start: clock,
    start_s: { type: 'number', integer: true, min: 0 },
    confirmed: 'boolean',
  },
  extra: false,
};

const step: Schema = {
  type: 'object',
  props: { text, timer: clock, phase: { type: 'enum', values: ['talk', 'listen'] } },
  optional: ['timer', 'phase'],
  extra: false,
};

const version: Schema = {
  type: 'object',
  props: { minutes: { type: 'number', min: 1, max: 120 }, steps: { type: 'array', items: step, min: 1 } },
};

const practice: Schema = {
  type: 'object',
  props: {
    id: slug,
    title: shortText,
    why: text,
    sources: { type: 'array', items: { type: 'object', props: { youtube_id: videoId } } },
    short: version,
    deeper: version,
    what_came: text,
    quote,
    safety: text,
  },
  optional: ['safety'],
};

const card: Schema = { type: 'object', props: { title: shortText, summary: text, quote } };
const care: Schema = { type: 'object', props: { title: shortText, text, help: { type: 'array', items: text, min: 1 } } };
const labelled: Schema = { type: 'object', props: { label: shortText, detail: text } };
const choice: Schema = { type: 'object', props: { id: { type: 'string', pattern: /^[a-z_]+$/ }, label: shortText } };

export const goLink: Schema = {
  type: 'object',
  props: {
    to: { type: 'string', pattern: /^(members\/)?[a-z0-9-]+$/ },
    icon: { type: 'string', min: 1, max: 8 },
    title: shortText,
    text,
    members: 'boolean',
  },
  optional: ['members'],
  extra: false,
};

export const stage: Schema = {
  type: 'object',
  props: {
    n: { type: 'number', integer: true, min: 0, max: 9 },
    slug,
    name: shortText,
    subtitle: shortText,
    color: shortText,
    intro: {
      type: 'object',
      props: {
        his_words: quote,
        guide: { type: 'array', items: text, min: 1 },
        heart_line: quote,
        heart_line_video_open: 'boolean',
        links_label: shortText,
        links: { type: 'array', items: goLink, min: 1, max: 6 },
      },
      optional: ['heart_line', 'heart_line_video_open', 'links_label', 'links'],
    },
    care,
    cards: { type: 'array', items: card },
    practices: { type: 'array', items: practice },
    ready_when: { type: 'array', items: { type: 'object', props: { text, from: quote } } },
    journal_prompts: { type: 'array', items: text, min: 1 },
    safety: text,
    page: {
      type: 'object',
      props: {
        kicker: shortText,
        layout: { type: 'array', items: { type: 'enum', values: SECTION_IDS }, min: 1 },
        sections: { type: 'map', values: 'any' },
        sense_options: { type: 'array', items: { type: 'object', props: { id: shortText, label: shortText, detail: text } } },
        notice_items: { type: 'array', items: labelled },
        fruit: {
          type: 'object',
          props: { items: { type: 'array', items: choice, min: 1 }, states: { type: 'array', items: choice, min: 2 } },
        },
        start_here: labels(['to', 'icon', 'kicker', 'title', 'text', 'cta', 'visited']),
      },
      optional: ['sense_options', 'notice_items', 'fruit', 'start_here'],
    },
  },
  optional: ['subtitle', 'care'],
};

export const glossary: Schema = {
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
      say: {
        type: 'object',
        props: {
          youtube_id: videoId,
          start_s: { type: 'number', integer: true, min: 0 },
          end_s: { type: 'number', integer: true, min: 1 },
          respell: shortText,
        },
        extra: false,
      },
    },
    optional: ['bridges', 'quote', 'match', 'say'],
    extra: false,
  },
};

/** A password screen's words, plus an optional "how to get the password" note (never the password itself). */
const gateUi: Schema = {
  type: 'object',
  props: {
    ...Object.fromEntries(['kicker', 'title', 'lead', 'password_label', 'unlock', 'unlocking', 'wrong', 'error', 'note', 'home_link'].map((k) => [k, shortText])),
    how: {
      type: 'object',
      props: { heading: shortText, text, link_label: shortText, url: { type: 'string', pattern: /^https:\/\/[a-z0-9.-]+(\/[^\s]*)?$/ } },
      extra: false,
    },
  },
  optional: ['how'],
};

export const site: Schema = {
  type: 'object',
  props: {
    version: shortText,
    site_name: shortText,
    teacher: shortText,
    ui: {
      type: 'object',
      props: {
        shell: labels(['skip', 'preview_badge', 'loading', 'error_title', 'error_body', 'not_found_title', 'not_found_body', 'home_link', 'intro_label', 'members_link', 'healing_link']),
        members: gateUi,
        healing: gateUi,
        session: labels([
          'dialog_label', 'next', 'back', 'pause', 'resume', 'skip_timer', 'end', 'end_confirm', 'end_yes', 'end_no',
          'timer_done', 'what_came_title', 'what_came_placeholder', 'save_entry', 'skip_entry', 'offer_deeper',
          'phase_talk', 'phase_listen', 'step_count', 'start_timer', 'finish',
        ]),
        journal: labels([
          'private', 'saved', 'prompts_label', 'write_label', 'placeholder', 'save', 'download', 'blocked', 'empty',
          'source_label', 'export_title', 'export_filename',
        ]),
        account: labels([
          'sign_in',
          'menu_label',
          'picture_label',
          'profile',
          'export',
          'export_filename',
          'downloaded',
          'sign_out',
          'sign_out_clear',
          'dialog_title',
          'dialog_lead',
          'google',
          'or',
          'email_label',
          'email_send',
          'sending',
          'not_now',
          'check_email',
          'check_spam',
          'different_email',
          'close',
          'rate_limited',
          'error',
          'no_password',
          'privacy_link',
          'privacy_footer',
          'journal_device',
          'journal_sign_in',
          'journal_sign_in_rest',
          'journal_account',
          'import_title',
          'import_text',
          'import_note',
          'import_yes',
          'import_adding',
          'import_no',
          'page_title',
          'signed_out_text',
          'signed_in_as',
          'picture_heading',
          'emoji_heading',
          'emoji_group',
          'emoji_custom',
          'emoji_use',
          'emoji_invalid',
          'gif_heading',
          'gif_upload',
          'gif_too_big',
          'gif_not_gif',
          'photo_heading',
          'photo_note',
          'photo_upload',
          'photo_too_big',
          'picture_saved',
          'name_heading',
          'name_label',
          'name_save',
          'name_saved',
          'name_too_long',
          'data_heading',
          'data_text',
          'delete_heading',
          'delete_text',
          'delete_open',
          'delete_confirm_title',
          'delete_confirm_label',
          'delete_word',
          'delete_yes',
          'cancel',
        ]),
        video: labels(['watch', 'hide', 'frame_title']),
        glossary: labels(['close', 'bridge_church', 'bridge_other_path']),
        say: labels(['button', 'stop', 'label', 'frame_title', 'respell_label']),
        footer: text,
        storage_note: text,
        nav: {
          type: 'object',
          props: {
            label: shortText,
            soon: shortText,
            stages: { type: 'array', min: 1, items: { type: 'object', props: { slug, label: shortText }, extra: false } },
            extras: { type: 'array', items: { type: 'object', props: { slug, label: shortText }, extra: false } },
            extras_label: shortText,
          },
          optional: ['extras', 'extras_label'],
        },
        care: labels(['help_label']),
        practice_note_label: shortText,
        music: labels(['label', 'on_label', 'off_label', 'on', 'off', 'volume']),
        support_banner: {
          type: 'object',
          props: { id: slug, text: shortText, donate: shortText, url: { type: 'string', pattern: /^https:\/\// }, read: shortText, label: shortText, dismiss_label: shortText },
        },
        wonder: {
          type: 'object',
          props: {
            label: shortText, kicker: shortText, title: shortText,
            text: { type: 'array', items: text, min: 1 },
            quotes: { type: 'array', min: 1, items: { type: 'object', props: { quote, note: text }, optional: ['note'], extra: false } },
            another: shortText, go: shortText, close: shortText, keep: text, bar_text: shortText, bar_open: shortText,
          },
          extra: false,
        },
        book: { type: 'object', props: { kicker: shortText, title: shortText, text, cta: shortText, resume: shortText, close: shortText }, extra: false },
      },
      optional: ['support_banner', 'music', 'wonder', 'book', 'account'],
    },
    about: {
      type: 'object',
      props: {
        not_official: text,
        how_made: text,
        safety: text,
        links: { type: 'array', items: { type: 'object', props: { label: shortText, url: { type: 'string', pattern: /^https:\/\// } } } },
      },
    },
    privacy: {
      type: 'object',
      props: {
        title: shortText,
        updated: shortText,
        sections: { type: 'array', min: 1, items: { type: 'object', props: { heading: shortText, items: { type: 'array', min: 1, items: text } }, extra: false } },
      },
      extra: false,
    },
  },
  optional: ['privacy'],
};

export const publicSources: Schema = {
  type: 'array',
  min: 1,
  items: { type: 'object', props: { youtube_id: videoId, title: shortText }, extra: false },
};
