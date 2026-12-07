-- Edenia · tablas de la app. Se aplica DESPUÉS de las tablas de Better Auth (user, session, account, verification).
create extension if not exists citext;
create extension if not exists pg_trgm;

create table profiles (
  id uuid primary key default gen_random_uuid(),
  auth_user_id text unique not null references "user"(id) on delete cascade,
  username citext unique not null check (username::text ~ '^[a-z0-9_]{3,20}$'),
  is_active boolean not null default true,             -- el propio usuario puede ocultar su cuenta
  display_name text not null,                          -- nombre para mostrar (cuenta, en vivo)
  headline text not null default '' check (char_length(headline) <= 40),
  bio text not null default '',
  avatar_key text, avatar_color text,                  -- sin foto: inicial sobre avatar_color (en vivo)
  links jsonb not null default '[]',                   -- [{app, user}] en el orden elegido
  theme jsonb not null default '{}',
  is_published boolean not null default false,
  published_at timestamptz, published_data jsonb,      -- versión pública (snapshot)
  created_at timestamptz not null default now()
);
create table username_history (old_username citext primary key, profile_id uuid not null references profiles on delete cascade, changed_at timestamptz not null default now());

create table invitations (
  id uuid primary key default gen_random_uuid(),
  email citext not null, token_hash text not null unique,  -- sha256 del token del enlace
  invited_by text references "user"(id) on delete set null,
  expires_at timestamptz not null, accepted_at timestamptz, created_at timestamptz not null default now()
);
-- Cambio de correo: código al correo nuevo y enlace de recuperación al anterior.
create table email_changes (
  id uuid primary key default gen_random_uuid(),
  user_id text not null references "user"(id) on delete cascade,
  old_email citext not null, new_email citext not null,
  code_hash text not null, attempts int not null default 0,
  expires_at timestamptz not null, confirmed_at timestamptz,
  recovery_hash text unique, recovery_expires_at timestamptz, recovered_at timestamptz,
  created_at timestamptz not null default now()
);

create table sections (
  id uuid primary key default gen_random_uuid(), profile_id uuid not null references profiles on delete cascade,
  name text not null, layout text not null default 'grid' check (layout in ('grid','list','featured')),
  style jsonb not null default '{}', position int not null default 0
);
create table projects (
  id uuid primary key default gen_random_uuid(), profile_id uuid not null references profiles on delete cascade,
  section_id uuid not null references sections on delete restrict, slug text not null, name text not null,
  summary text not null default '', readme_md text not null default '', readme_source_url text,
  platforms text[] not null default '{web}', tech text[] not null default '{}', langs text[] not null default '{}',
  repo_url text, live_url text,
  preview_paths text[] not null default '{"/"}' check (cardinality(preview_paths) between 1 and 3),
  media jsonb not null default '[]',                    -- hasta 3: [{kind, url}]
  style jsonb not null default '{}',                    -- acento, fuente, icono, paleta y tarjeta
  position int not null default 0, unique (profile_id, slug)
);

create table catalog (kind text not null check (kind in ('tech','lang')), name text not null, primary key (kind, name));
create table app_settings (key text primary key, value jsonb not null);
insert into app_settings values
  ('invite_only','true'), ('send_invitations','true'), ('invitation_hours','24'),
  ('max_projects','15'), ('max_sections','10'), ('max_technologies','5'), ('max_languages','5');

create index on profiles using gin ((username::text) gin_trgm_ops);
create index on sections (profile_id, position);
create index on projects (profile_id, position);
create index on email_changes (user_id);
