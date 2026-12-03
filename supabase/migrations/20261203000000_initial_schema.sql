-- =====================================================================
-- Hopeland Real Estate — initial schema
-- PostgreSQL / Supabase. Bilingual text is stored as JSONB {"en": "...", "ar": "..."}.
-- Public (anon) access: read-only, published/approved content only.
-- Mutations: admins only (profiles.role = 'admin'), enforced by RLS.
-- Public form submissions are inserted server-side with the service role
-- after validation + spam checks, so anon has NO insert rights.
-- =====================================================================

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

create or replace function public.is_localized(value jsonb)
returns boolean language sql immutable as $$
  select jsonb_typeof(value) = 'object'
     and value ? 'en'
     and jsonb_typeof(value -> 'en') = 'string'
$$;

-- ---------------------------------------------------------------------
-- profiles (1:1 with auth.users)
-- ---------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text not null default '',
  role text not null default 'user' check (role in ('admin', 'editor', 'user')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data ->> 'full_name', ''))
  on conflict (id) do nothing;
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles where id = auth.uid() and role = 'admin'
  )
$$;

-- Prevent users from promoting themselves: only admins may change roles.
create or replace function public.guard_profile_role()
returns trigger language plpgsql as $$
begin
  if new.role is distinct from old.role and not public.is_admin() then
    raise exception 'Only administrators can change roles';
  end if;
  return new;
end $$;
create trigger profiles_role_guard before update on public.profiles
  for each row execute function public.guard_profile_role();

-- ---------------------------------------------------------------------
-- Taxonomy
-- ---------------------------------------------------------------------
create table public.property_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name jsonb not null check (public.is_localized(name)),
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.locations (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name jsonb not null check (public.is_localized(name)),
  description jsonb not null default '{"en":"","ar":""}' check (public.is_localized(description)),
  image_url text not null default '',
  featured boolean not null default false,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.amenities (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name jsonb not null check (public.is_localized(name)),
  icon text not null default 'check',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Properties
-- ---------------------------------------------------------------------
create table public.properties (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  reference text not null unique,
  title jsonb not null check (public.is_localized(title)),
  summary jsonb not null default '{"en":"","ar":""}' check (public.is_localized(summary)),
  description jsonb not null default '{"en":"","ar":""}' check (public.is_localized(description)),
  listing_type text not null check (listing_type in ('sale', 'rent')),
  category_id uuid not null references public.property_categories (id) on delete restrict,
  location_id uuid not null references public.locations (id) on delete restrict,
  address jsonb not null default '{"en":"","ar":""}' check (public.is_localized(address)),
  price numeric(14, 2) not null check (price >= 0),
  price_period text check (price_period in ('month', 'year')),
  bedrooms smallint not null default 0 check (bedrooms between 0 and 50),
  bathrooms smallint not null default 0 check (bathrooms between 0 and 50),
  area numeric(10, 2) not null default 0 check (area >= 0),
  parking smallint not null default 0 check (parking between 0 and 100),
  furnished boolean not null default false,
  availability text not null default 'available'
    check (availability in ('available', 'reserved', 'rented', 'sold')),
  featured boolean not null default false,
  published boolean not null default false,
  is_demo boolean not null default false,
  features jsonb not null default '{"en":[],"ar":[]}',
  latitude double precision check (latitude between -90 and 90),
  longitude double precision check (longitude between -180 and 180),
  location_verified boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint rent_has_period check (listing_type = 'sale' or price_period is not null)
);
create index properties_public_idx on public.properties (published, listing_type, created_at desc);
create index properties_category_idx on public.properties (category_id);
create index properties_location_idx on public.properties (location_id);
create index properties_price_idx on public.properties (price);
create index properties_featured_idx on public.properties (featured) where featured;

create table public.property_images (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties (id) on delete cascade,
  url text not null,
  alt jsonb not null default '{"en":"","ar":""}',
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
create index property_images_property_idx on public.property_images (property_id, sort_order);

create table public.property_amenities (
  property_id uuid not null references public.properties (id) on delete cascade,
  amenity_id uuid not null references public.amenities (id) on delete cascade,
  primary key (property_id, amenity_id)
);
create index property_amenities_amenity_idx on public.property_amenities (amenity_id);

-- ---------------------------------------------------------------------
-- Content
-- ---------------------------------------------------------------------
create table public.services (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  icon text not null default 'sparkles',
  title jsonb not null check (public.is_localized(title)),
  summary jsonb not null default '{"en":"","ar":""}',
  description jsonb not null default '{"en":"","ar":""}',
  benefits jsonb not null default '{"en":[],"ar":[]}',
  image_url text not null default '',
  verified boolean not null default false,
  published boolean not null default false,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.testimonials (
  id uuid primary key default gen_random_uuid(),
  author_name text not null check (char_length(author_name) between 1 and 120),
  author_meta text not null default '',
  text text not null check (char_length(text) between 1 and 4000),
  rating smallint not null check (rating between 1 and 5),
  review_date date,
  date_approximate boolean not null default false,
  source text not null default 'client' check (source in ('google', 'client')),
  source_url text not null default '',
  owner_reply text not null default '',
  approved boolean not null default false,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.website_settings (
  id smallint primary key default 1 check (id = 1),
  data jsonb not null,
  updated_at timestamptz not null default now()
);

create table public.media (
  id uuid primary key default gen_random_uuid(),
  url text not null,
  name text not null,
  size bigint not null default 0,
  content_type text not null default '',
  storage_path text not null default '',
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Leads
-- ---------------------------------------------------------------------
create table public.enquiries (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('property', 'contact')),
  name text not null check (char_length(name) between 2 and 120),
  email text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  phone text not null default '' check (char_length(phone) <= 30),
  subject text not null default '' check (char_length(subject) <= 200),
  message text not null check (char_length(message) between 1 and 4000),
  property_id uuid references public.properties (id) on delete set null,
  property_reference text,
  property_title text,
  locale text not null default 'en' check (locale in ('en', 'ar')),
  status text not null default 'new' check (status in ('new', 'in_progress', 'closed', 'spam')),
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index enquiries_kind_status_idx on public.enquiries (kind, status, created_at desc);

create table public.viewing_requests (
  id uuid primary key default gen_random_uuid(),
  property_id uuid references public.properties (id) on delete set null,
  property_reference text not null default '',
  property_title text not null default '',
  name text not null check (char_length(name) between 2 and 120),
  email text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  phone text not null check (char_length(phone) between 6 and 30),
  preferred_date date not null,
  preferred_time text not null default '',
  message text not null default '' check (char_length(message) <= 2000),
  locale text not null default 'en' check (locale in ('en', 'ar')),
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'completed', 'cancelled')),
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index viewing_requests_status_idx on public.viewing_requests (status, created_at desc);

create table public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  locale text not null default 'en' check (locale in ('en', 'ar')),
  created_at timestamptz not null default now()
);
create unique index newsletter_email_unique on public.newsletter_subscribers (lower(email));

-- updated_at triggers
do $$
declare t text;
begin
  foreach t in array array[
    'property_categories', 'locations', 'amenities', 'properties', 'services',
    'testimonials', 'enquiries', 'viewing_requests', 'website_settings'
  ] loop
    execute format(
      'create trigger %I before update on public.%I for each row execute function public.set_updated_at()',
      t || '_updated_at', t
    );
  end loop;
end $$;

-- ---------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.property_categories enable row level security;
alter table public.locations enable row level security;
alter table public.amenities enable row level security;
alter table public.properties enable row level security;
alter table public.property_images enable row level security;
alter table public.property_amenities enable row level security;
alter table public.services enable row level security;
alter table public.testimonials enable row level security;
alter table public.website_settings enable row level security;
alter table public.media enable row level security;
alter table public.enquiries enable row level security;
alter table public.viewing_requests enable row level security;
alter table public.newsletter_subscribers enable row level security;

-- profiles: users see themselves; admins see and manage everyone.
create policy "profiles: read own" on public.profiles
  for select using (id = auth.uid() or public.is_admin());
create policy "profiles: admin manage" on public.profiles
  for all using (public.is_admin()) with check (public.is_admin());

-- Public reference data
create policy "categories: public read" on public.property_categories for select using (true);
create policy "locations: public read" on public.locations for select using (true);
create policy "amenities: public read" on public.amenities for select using (true);
create policy "settings: public read" on public.website_settings for select using (true);

-- Published-only content
create policy "properties: public read published" on public.properties
  for select using (published or public.is_admin());
create policy "property_images: public read published" on public.property_images
  for select using (
    exists (select 1 from public.properties p where p.id = property_id and (p.published or public.is_admin()))
  );
create policy "property_amenities: public read published" on public.property_amenities
  for select using (
    exists (select 1 from public.properties p where p.id = property_id and (p.published or public.is_admin()))
  );
create policy "services: public read published" on public.services
  for select using (published or public.is_admin());
create policy "testimonials: public read approved" on public.testimonials
  for select using (approved or public.is_admin());

-- Admin-only mutations (and admin-only reads for leads/media)
do $$
declare t text;
begin
  foreach t in array array[
    'property_categories', 'locations', 'amenities', 'properties', 'property_images',
    'property_amenities', 'services', 'testimonials', 'website_settings', 'media',
    'enquiries', 'viewing_requests', 'newsletter_subscribers'
  ] loop
    execute format(
      'create policy %I on public.%I for all using (public.is_admin()) with check (public.is_admin())',
      t || ': admin all', t
    );
  end loop;
end $$;

-- ---------------------------------------------------------------------
-- Storage: public-read "media" bucket, admin-only writes
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 8388608, array['image/jpeg', 'image/png', 'image/webp', 'image/avif'])
on conflict (id) do nothing;

create policy "media: public read" on storage.objects
  for select using (bucket_id = 'media');
create policy "media: admin insert" on storage.objects
  for insert with check (bucket_id = 'media' and public.is_admin());
create policy "media: admin update" on storage.objects
  for update using (bucket_id = 'media' and public.is_admin());
create policy "media: admin delete" on storage.objects
  for delete using (bucket_id = 'media' and public.is_admin());
