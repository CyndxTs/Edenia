-- Edenia · tablas de la app. Se aplica DESPUÉS de las tablas de Better Auth (user, session, account, verification).
create extension if not exists citext;
create extension if not exists pg_trgm;

create table profiles (
  id uuid primary key default gen_random_uuid(),
  auth_user_id text unique not null references "user"(id) on delete cascade,
  username citext unique not null check (username::text ~ '^[a-z0-9_]{3,20}$'),
  is_active boolean not null default true,             -- el usuario puede deshabilitar su cuenta
  display_name text not null,
  headline text not null default '', bio text not null default '', location text not null default '',
  avatar_key text, avatar_color text,                  -- sin foto: inicial sobre avatar_color
  links jsonb not null default '[]', skills text[] not null default '{}',
  open_to_work boolean not null default false,
  theme jsonb not null default '{}',
  is_published boolean not null default false,         -- solo los publicados aparecen en la búsqueda
  published_at timestamptz, published_data jsonb,      -- versión pública (snapshot); el borrador vive en las tablas
  created_at timestamptz not null default now()
);
create table username_history (old_username citext primary key, profile_id uuid not null references profiles on delete cascade, changed_at timestamptz not null default now());
create table invitations (
  id uuid primary key default gen_random_uuid(),
  email citext not null, token_hash text not null, invited_by text references "user"(id) on delete set null,
  expires_at timestamptz not null, accepted_at timestamptz, created_at timestamptz not null default now()
);
create table sections (
  id uuid primary key default gen_random_uuid(), profile_id uuid not null references profiles on delete cascade,
  name text not null, color text not null default '#6d4dff', font text,
  layout text not null default 'grid' check (layout in ('grid','list','featured')), position int not null default 0
);
create table projects (
  id uuid primary key default gen_random_uuid(), profile_id uuid not null references profiles on delete cascade,
  section_id uuid not null references sections on delete restrict, slug text not null, name text not null,
  summary text not null default '', readme_md text not null default '', readme_source_url text,
  platform text not null check (platform in ('web','mobile','desktop','cli')), runtime text not null check (runtime in ('cloud','on_device')),
  repo_url text, live_url text,
  preview_paths text[] not null default '{"/"}' check (cardinality(preview_paths) between 1 and 3),
  icon_mode text not null default 'auto' check (icon_mode in ('auto','none')),
  palette text[] not null default '{}', accent text not null default '#6d4dff', title_font text, tech text[] not null default '{}',
  position int not null default 0, unique (profile_id, slug)
);
create table project_media (
  id uuid primary key default gen_random_uuid(), project_id uuid not null references projects on delete cascade,
  kind text not null check (kind in ('image','video','gif')), object_key text not null, caption text not null default '',
  size_bytes bigint not null default 0, position int not null default 0
);
create table app_settings (key text primary key, value jsonb not null);
insert into app_settings values
  ('invite_only','true'), ('max_projects','20'), ('max_storage_mb_per_user','100'), ('max_file_mb','10'),
  ('reserved_usernames','["administrador","admin","api","login","signup","u","assets","buscar","cuenta","terminos","privacidad"]'), ('maintenance','false');

create index on profiles using gin ((username::text) gin_trgm_ops);
create index on profiles using gin ((published_data->>'name') gin_trgm_ops);
create index on sections (profile_id, position);
create index on projects (profile_id, position);
create index on project_media (project_id, position);
