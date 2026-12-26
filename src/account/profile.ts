/** Reading and saving the signed-in person's profile, exporting their data, and deleting the account. */

import { getDb } from './client';
import { parseProfile, type Profile } from './rules';

export async function loadProfile(userId: string): Promise<Profile> {
  const db = await getDb();
  const { data, error } = await db.from('profiles').select('display_name,avatar_kind,avatar_value').eq('id', userId).maybeSingle();
  if (error) throw new Error(error.message);
  return parseProfile(data);
}

export async function saveProfile(userId: string, patch: Partial<Profile>): Promise<void> {
  const db = await getDb();
  const { error } = await db.from('profiles').update({ ...patch, updated_at: new Date().toISOString() }).eq('id', userId);
  if (error) throw new Error(error.message);
}

/** Everything saved to the account, as JSON text for a download. */
export async function exportAccount(email: string | undefined): Promise<string> {
  const db = await getDb();
  const [profile, entries] = await Promise.all([
    db.from('profiles').select('display_name,avatar_kind,created_at').maybeSingle(),
    db.from('journal_entries').select('t,q,a,src,stage,created_at').order('t', { ascending: true }),
  ]);
  if (profile.error) throw new Error(profile.error.message);
  if (entries.error) throw new Error(entries.error.message);
  return JSON.stringify({ exported_at: new Date().toISOString(), email, profile: profile.data, journal: entries.data }, null, 2);
}

/** Deletes the account; the profile and every journal row go with it (on delete cascade). */
export async function deleteAccount(): Promise<void> {
  const db = await getDb();
  const { error } = await db.rpc('delete_my_account');
  if (error) throw new Error(error.message);
}
