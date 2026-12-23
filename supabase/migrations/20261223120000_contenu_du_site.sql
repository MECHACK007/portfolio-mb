-- À coller dans Supabase → SQL Editor → Run, après le fichier précédent. Peut être relancé sans risque.

-- Contenu du site modifié depuis l'espace admin : une ligne par rubrique.
create table if not exists public.site_content (
  key text primary key,
  value jsonb not null,
  version integer not null default 1,
  updated_at timestamptz not null default now()
);

-- Versions précédentes, pour pouvoir revenir en arrière.
create table if not exists public.site_content_history (
  id bigint generated always as identity primary key,
  key text not null,
  value jsonb not null,
  version integer not null,
  created_at timestamptz not null
);
create index if not exists site_content_history_key_idx on public.site_content_history (key, id desc);

-- Photos et CV envoyés depuis l'espace admin.
create table if not exists public.media (
  id uuid primary key default gen_random_uuid(),
  mime text not null check (mime in ('image/webp', 'application/pdf')),
  name text not null,
  data bytea not null,
  created_at timestamptz not null default now()
);

-- Aucune règle d'accès volontairement : seul le serveur du site lit et écrit, par DATABASE_URL.
alter table public.site_content enable row level security;
alter table public.site_content_history enable row level security;
alter table public.media enable row level security;
revoke all on public.site_content, public.site_content_history, public.media from anon, authenticated;
