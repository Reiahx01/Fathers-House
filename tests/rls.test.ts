// @vitest-environment node
/**
 * Row-level security check against a throwaway local Supabase (never production):
 * one person must never read, change or spoof another person's journal or profile.
 * Skipped unless SUPABASE_URL, SUPABASE_ANON_KEY and SUPABASE_SERVICE_ROLE_KEY are set
 * (locally: `supabase start`, then the values from `supabase status`).
 */
import { describe, expect, it, beforeAll } from 'vitest';
import { GoTrueClient } from '@supabase/auth-js';
import { PostgrestClient } from '@supabase/postgrest-js';

const url = process.env.SUPABASE_URL ?? '';
const anon = process.env.SUPABASE_ANON_KEY ?? '';
const service = process.env.SUPABASE_SERVICE_ROLE_KEY ?? '';
const ready = Boolean(url && anon && service);

function db(token?: string) {
  return new PostgrestClient(`${url}/rest/v1`, { headers: { apikey: anon, ...(token ? { Authorization: `Bearer ${token}` } : {}) } });
}

async function person(email: string): Promise<{ id: string; db: ReturnType<typeof db> }> {
  const admin = new GoTrueClient({ url: `${url}/auth/v1`, headers: { apikey: service, Authorization: `Bearer ${service}` }, persistSession: false });
  const password = `pw-${crypto.randomUUID()}`;
  const made = await admin.admin.createUser({ email, password, email_confirm: true });
  if (made.error || !made.data.user) throw made.error ?? new Error('no user');
  const client = new GoTrueClient({ url: `${url}/auth/v1`, headers: { apikey: anon }, persistSession: false });
  const signed = await client.signInWithPassword({ email, password });
  const token = signed.data.session?.access_token;
  if (!token) throw signed.error ?? new Error('no session');
  return { id: made.data.user.id, db: db(token) };
}

describe.skipIf(!ready)('journal row-level security', () => {
  let alice: Awaited<ReturnType<typeof person>>;
  let bob: Awaited<ReturnType<typeof person>>;

  beforeAll(async () => {
    const tag = Date.now();
    alice = await person(`alice-${tag}@example.test`);
    bob = await person(`bob-${tag}@example.test`);
    const { error } = await alice.db.from('journal_entries').insert({ t: 1, q: 'Q', a: 'private words', src: 'Journal', stage: 0 });
    expect(error).toBeNull();
  });

  it('the owner can read their entry', async () => {
    const { data } = await alice.db.from('journal_entries').select('a');
    expect(data).toEqual([{ a: 'private words' }]);
  });
  it('another person cannot read it', async () => {
    const { data } = await bob.db.from('journal_entries').select('a');
    expect(data).toEqual([]);
  });
  it('a visitor who is not signed in gets nothing', async () => {
    const { data } = await db().from('journal_entries').select('a');
    expect(data ?? []).toEqual([]);
  });
  it('another person cannot delete it or write into their account', async () => {
    await bob.db.from('journal_entries').delete().eq('t', 1);
    const spoof = await bob.db.from('journal_entries').insert({ user_id: alice.id, t: 2, q: 'Q', a: 'spoof' });
    expect(spoof.error).not.toBeNull();
    const { data } = await alice.db.from('journal_entries').select('a');
    expect(data).toEqual([{ a: 'private words' }]);
  });
  it('another person cannot read or change their profile', async () => {
    const read = await bob.db.from('profiles').select('*').eq('id', alice.id);
    expect(read.data).toEqual([]);
    await bob.db.from('profiles').update({ display_name: 'hacked' }).eq('id', alice.id);
    const mine = await alice.db.from('profiles').select('display_name').eq('id', alice.id);
    expect(mine.data).toEqual([{ display_name: null }]);
  });
});
