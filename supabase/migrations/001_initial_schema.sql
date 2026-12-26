-- Sylvan Initial Schema
-- Separates scientific biodiversity records from fictional social-layer content.

create extension if not exists "pgcrypto";

-- 1. Scientific Layer: Species
create table if not exists public.species (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  common_name text not null,
  scientific_name text not null,
  organism_group text not null default 'Flowering Plant',
  description text,
  taxonomy jsonb not null default '{}'::jsonb,
  habitat text,
  distribution text,
  ecological_role text,
  conservation_status text, -- NULL means Unknown; never fabricated
  image_url text,
  image_attribution text,
  gbif_taxon_key integer,
  source_url text not null,
  created_at timestamptz not null default now()
);

-- 2. Scientific Layer: Documented Ecological Interactions
create table if not exists public.interactions (
  id uuid primary key default gen_random_uuid(),
  source_species_id uuid not null references public.species(id) on delete cascade,
  target_species_id uuid references public.species(id) on delete set null,
  target_organism_name text not null,
  interaction_type text not null check (
    interaction_type in ('pollination', 'herbivory', 'seed_dispersal', 'host_parasite', 'mutualism')
  ),
  evidence_source text not null,
  source_url text not null,
  notes text,
  created_at timestamptz not null default now()
);

-- 3. Communities (Habitat & Ecological Groups)
create table if not exists public.communities (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text not null,
  cover_image text,
  image_attribution text,
  created_at timestamptz not null default now()
);

create table if not exists public.community_species (
  community_id uuid not null references public.communities(id) on delete cascade,
  species_id uuid not null references public.species(id) on delete cascade,
  primary key (community_id, species_id)
);

-- 4. Social Layer: Posts, Comments, Likes, Memberships
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  species_id uuid not null references public.species(id) on delete cascade,
  community_id uuid references public.communities(id) on delete set null,
  post_type text not null check (post_type in ('anthropomorphic', 'educational')),
  caption text not null,
  scientific_fact text,
  created_at timestamptz not null default now()
);

create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  author_name text not null default 'Sylvan Explorer',
  content text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.likes (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  session_id text not null,
  created_at timestamptz not null default now(),
  unique (post_id, session_id)
);

create table if not exists public.community_members (
  community_id uuid not null references public.communities(id) on delete cascade,
  session_id text not null,
  created_at timestamptz not null default now(),
  primary key (community_id, session_id)
);

-- Indexes for common lookups
create index if not exists idx_interactions_source on public.interactions(source_species_id);
create index if not exists idx_interactions_target on public.interactions(target_species_id);
create index if not exists idx_posts_species on public.posts(species_id);
create index if not exists idx_comments_post on public.comments(post_id);

-- Grants for Supabase API roles
grant usage on schema public to anon, authenticated, service_role;
grant all on all tables in schema public to service_role;
grant select on all tables in schema public to anon, authenticated;
grant insert, update, delete on public.posts, public.comments, public.likes, public.community_members to anon, authenticated;

-- Row-Level Security (public read for MVP; anonymous session_id writes for social interactions)
alter table public.species enable row level security;
alter table public.interactions enable row level security;
alter table public.communities enable row level security;
alter table public.community_species enable row level security;
alter table public.posts enable row level security;
alter table public.comments enable row level security;
alter table public.likes enable row level security;
alter table public.community_members enable row level security;

create policy "Public read species" on public.species for select using (true);
create policy "Public read interactions" on public.interactions for select using (true);
create policy "Public read communities" on public.communities for select using (true);
create policy "Public read community_species" on public.community_species for select using (true);
create policy "Public read posts" on public.posts for select using (true);
create policy "Public insert posts" on public.posts for insert with check (true);
create policy "Public read comments" on public.comments for select using (true);
create policy "Public insert comments" on public.comments for insert with check (true);
create policy "Public read likes" on public.likes for select using (true);
create policy "Public insert likes" on public.likes for insert with check (true);
create policy "Public delete likes" on public.likes for delete using (true);
create policy "Public read community_members" on public.community_members for select using (true);
create policy "Public insert community_members" on public.community_members for insert with check (true);
create policy "Public delete community_members" on public.community_members for delete using (true);
