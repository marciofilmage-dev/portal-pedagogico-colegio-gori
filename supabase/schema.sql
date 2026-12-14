create extension if not exists pgcrypto;
create table if not exists public.activities (
 id uuid primary key default gen_random_uuid(),
 title text not null,
 stage text not null,
 grade text not null,
 subject text not null,
 term text not null check(term in ('1º trimestre','2º trimestre','3º trimestre')),
 topic text not null,
 skill text,
 support_text text,
 questions text not null,
 answer_key text,
 activity_type text not null default 'Fixação',
 published boolean not null default false,
 created_by uuid references auth.users(id),
 created_at timestamptz not null default now()
);
alter table public.activities enable row level security;
create policy "read_published_activities" on public.activities for select to anon, authenticated using (published = true);
create policy "staff_insert_activities" on public.activities for insert to authenticated with check (auth.uid() = created_by);
create policy "staff_update_own_activities" on public.activities for update to authenticated using (auth.uid() = created_by) with check (auth.uid() = created_by);
