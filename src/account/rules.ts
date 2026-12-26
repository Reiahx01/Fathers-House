/** Pure checks for account input (names, emoji, avatar images). Unit tested. */

import { isRecord } from '../core/guards';

export const MAX_NAME_CHARS = 40;
export const MAX_GIF_BYTES = 512 * 1024;
/** Longest avatar data URL the database accepts (keep in step with the migration). */
export const MAX_AVATAR_URL_CHARS = 720_000;
export const DEFAULT_EMOJI = '🕊️';

export type AvatarKind = 'emoji' | 'gif' | 'photo';

export interface Profile {
  display_name: string | null;
  avatar_kind: AvatarKind;
  avatar_value: string;
}

export const DEFAULT_PROFILE: Profile = { display_name: null, avatar_kind: 'emoji', avatar_value: DEFAULT_EMOJI };

/** Trimmed name with control characters removed; null when empty; undefined when too long. */
export function cleanDisplayName(raw: string): string | null | undefined {
  const v = raw.replace(/[\p{Cc}\p{Cf}]/gu, '').replace(/\s+/g, ' ').trim();
  if (!v) return null;
  return [...v].length > MAX_NAME_CHARS ? undefined : v;
}

/** Exactly one emoji (one grapheme, pictographic or a flag), with no letters, digits or markup. */
export function isSingleEmoji(value: string): boolean {
  const v = value.trim();
  if (!v || v.length > 16 || /[A-Za-z0-9<>&"']/.test(v)) return false;
  const parts = [...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(v)];
  return parts.length === 1 && /\p{Extended_Pictographic}|\p{Regional_Indicator}/u.test(v);
}

/** True when the first bytes are a GIF signature ("GIF87a" / "GIF89a"). */
export function isGifHeader(bytes: Uint8Array): boolean {
  return String.fromCharCode(...bytes.slice(0, 6)).startsWith('GIF8');
}

const IMAGE_URL = /^data:image\/(gif|webp|png|jpeg);base64,[A-Za-z0-9+/]+={0,2}$/;

/** A data: URL safe to use as an image source (only base64 images, size-limited). */
export function isAvatarDataUrl(value: string): boolean {
  return value.length <= MAX_AVATAR_URL_CHARS && IMAGE_URL.test(value);
}

/** Checks a profile row from the database; anything odd falls back to the default picture. */
export function parseProfile(raw: unknown): Profile {
  if (!isRecord(raw)) return DEFAULT_PROFILE;
  const name = typeof raw.display_name === 'string' ? cleanDisplayName(raw.display_name) ?? null : null;
  const kind = raw.avatar_kind;
  const value = typeof raw.avatar_value === 'string' ? raw.avatar_value : '';
  if (kind === 'emoji' && isSingleEmoji(value)) return { display_name: name, avatar_kind: 'emoji', avatar_value: value };
  if ((kind === 'gif' || kind === 'photo') && isAvatarDataUrl(value)) return { display_name: name, avatar_kind: kind, avatar_value: value };
  return { ...DEFAULT_PROFILE, display_name: name };
}
