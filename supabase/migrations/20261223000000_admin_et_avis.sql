-- À coller dans Supabase → SQL Editor → Run. Peut être relancé sans risque.

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  role text not null default '',
  project text not null,
  rating smallint not null check (rating between 1 and 5),
  quote text not null,
  status text not null default 'pending' check (status in ('pending', 'published', 'rejected')),
  created_at timestamptz not null default now(),
  published_at timestamptz
);
create index if not exists reviews_status_idx on public.reviews (status, published_at desc);

-- Sessions de l'espace admin. Seule l'empreinte du jeton est gardée : la base ne permet pas de rejouer une session.
create table if not exists public.admin_sessions (
  id uuid primary key default gen_random_uuid(),
  token_hash text not null unique,
  stage text not null check (stage in ('code', 'full')),
  auth_token text,
  factor_id text,
  attempts smallint not null default 0,
  ip text not null,
  user_agent text not null,
  created_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  expires_at timestamptz not null
);

-- Journal de sécurité, qui sert aussi à limiter les tentatives.
create table if not exists public.admin_events (
  id bigint generated always as identity primary key,
  kind text not null,
  ip text not null,
  user_agent text not null,
  created_at timestamptz not null default now()
);
create index if not exists admin_events_kind_idx on public.admin_events (kind, created_at desc);

-- Aucune règle d'accès volontairement : l'API publique de Supabase ne peut rien lire ni écrire.
-- Seul le serveur du site passe, par la connexion directe DATABASE_URL.
alter table public.reviews enable row level security;
alter table public.admin_sessions enable row level security;
alter table public.admin_events enable row level security;
revoke all on public.reviews, public.admin_sessions, public.admin_events from anon, authenticated;
