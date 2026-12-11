-- Xale Yi : à coller une seule fois dans Supabase → SQL Editor → Run.

-- 1) La progression de chaque utilisateur (favoris, leçons finies, série…)
create table if not exists public.user_state (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.user_state enable row level security;

-- Le projet n'ouvre pas les nouvelles tables à l'API automatiquement : on le fait ici
grant select, insert, update on public.user_state to authenticated;
revoke all on public.user_state from anon;

drop policy if exists "lire sa progression" on public.user_state;
create policy "lire sa progression" on public.user_state
  for select using (auth.uid() = user_id);

drop policy if exists "créer sa progression" on public.user_state;
create policy "créer sa progression" on public.user_state
  for insert with check (auth.uid() = user_id);

drop policy if exists "modifier sa progression" on public.user_state;
create policy "modifier sa progression" on public.user_state
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- 2) « Supprimer mon compte » (obligatoire pour l'App Store et le Play Store)
create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    raise exception 'non connecté';
  end if;
  delete from auth.users where id = auth.uid();
end;
$$;

revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
