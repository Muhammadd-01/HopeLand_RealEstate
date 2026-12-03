-- Table privileges for the API roles.
-- Newer Supabase projects no longer grant these automatically on tables
-- created in `public`. Privileges only decide which statements a role may
-- attempt — Row Level Security (see the initial migration) still decides
-- which rows each role can actually read or change.

-- Visitors (anon) may only read the public catalogue. Leads, subscribers,
-- profiles and media are never readable anonymously; public form submissions
-- are written server-side with the service role after validation.
grant usage on schema public to anon, authenticated, service_role;

grant select on
  public.properties,
  public.property_images,
  public.property_categories,
  public.locations,
  public.amenities,
  public.property_amenities,
  public.services,
  public.testimonials,
  public.website_settings
to anon;

-- Signed-in users: full statements, filtered by RLS (only admins pass the
-- "admin all" policies; everyone else only sees published rows / own profile).
grant select, insert, update, delete on all tables in schema public to authenticated;

-- Server-side service role (bypasses RLS; never exposed to the browser).
grant all on all tables in schema public to service_role;

grant execute on function public.is_admin() to anon, authenticated, service_role;
