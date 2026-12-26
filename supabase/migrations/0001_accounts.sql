-- Father's House accounts: profiles, journal sync, delete-my-account.
-- Standard protection: every row can only be read or written by its owner (row-level security).
-- Apply once: Supabase dashboard → SQL editor → paste and run (or `supabase db push`).

-- ───────── Profiles ─────────
create table public.profiles (
  id            uuid primary key references auth.users(id) on delete cascade,
  display_name  text check (display_name is null or char_length(display_name) between 1 and 40),
  avatar_kind   text not null default 'emoji' check (avatar_kind in ('emoji', 'gif', 'photo')),
  avatar_value  text not null default '🕊️',
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  constraint avatar_value_ok check (
    (avatar_kind = 'emoji' and char_length(avatar_value) <= 16 and avatar_value !~ '[A-Za-z0-9<>&"'']')
    or (avatar_kind = 'gif'   and char_length(avatar_value) <= 720000 and avatar_value ~ '^data:image/gif;base64,[A-Za-z0-9+/]+={0,2}$')
    or (avatar_kind = 'photo' and char_length(avatar_value) <= 720000 and avatar_value ~ '^data:image/(webp|png|jpeg);base64,[A-Za-z0-9+/]+={0,2}$')
  )
);

alter table public.profiles enable row level security;
revoke all on public.profiles from anon, authenticated;
grant select, update (display_name, avatar_kind, avatar_value, updated_at) on public.profiles to authenticated;

create policy "profiles: owner reads" on public.profiles for select to authenticated
  using (id = (select auth.uid()));
create policy "profiles: owner updates" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- A profile is created automatically at sign-up.
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id) values (new.id);
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ───────── Journal ─────────
-- Matches src/features/journal/journalStore.ts: t = time written (ms), q = prompt, a = entry,
-- src = where it came from, stage = stage number. Entries are append-only.
create table public.journal_entries (
  id          bigint generated always as identity primary key,
  user_id     uuid not null default auth.uid() references auth.users(id) on delete cascade,
  t           bigint not null check (t > 0),
  q           text not null check (char_length(q) <= 2000),
  a           text not null check (char_length(a) between 1 and 5000),
  src         text not null default '' check (char_length(src) <= 200),
  stage       smallint not null default 0 check (stage between 0 and 99),
  created_at  timestamptz not null default now(),
  unique (user_id, t, q)
);

create index journal_entries_user_created on public.journal_entries (user_id, created_at);

alter table public.journal_entries enable row level security;
revoke all on public.journal_entries from anon, authenticated;
grant select, insert (t, q, a, src, stage), delete on public.journal_entries to authenticated;

create policy "journal: owner reads" on public.journal_entries for select to authenticated
  using (user_id = (select auth.uid()));
create policy "journal: owner adds" on public.journal_entries for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "journal: owner deletes" on public.journal_entries for delete to authenticated
  using (user_id = (select auth.uid()));

-- ───────── Delete my account ─────────
-- Profile and journal rows go with the account (on delete cascade).
create function public.delete_my_account() returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  delete from auth.users where id = auth.uid();
end $$;

revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
