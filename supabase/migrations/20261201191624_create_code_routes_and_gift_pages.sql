-- Snapshot of the migration already applied to project iuwkqlmkmvuhmlvadmkb.
-- Keep this file in Git so a fresh database can reproduce the hosted schema.

create table public.code_routes (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  type text not null check (type in ('owner', 'hyperlink', 'gift')),
  title text not null check (char_length(btrim(title)) between 1 and 120),
  destination_url text,
  is_active boolean not null default false,
  expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint code_routes_code_format
    check (code ~ '^[A-Z0-9][A-Z0-9_-]{1,30}[A-Z0-9]$'),
  constraint code_routes_destination_match
    check (
      (type = 'hyperlink' and destination_url is not null
        and char_length(destination_url) <= 2048
        and destination_url ~* '^https://'
        and destination_url !~ '[[:space:]]')
      or (type <> 'hyperlink' and destination_url is null)
    )
);

create unique index code_routes_single_owner
  on public.code_routes (type) where type = 'owner';

create table public.gift_pages (
  route_id uuid primary key references public.code_routes(id) on delete cascade,
  recipient_name text not null
    check (char_length(btrim(recipient_name)) between 1 and 120),
  pin_hash text not null check (char_length(pin_hash) >= 20),
  title text not null check (char_length(btrim(title)) between 1 and 160),
  message text not null default '',
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index gift_pages_recipient_name_unique
  on public.gift_pages (lower(btrim(recipient_name)));

alter table public.code_routes enable row level security;
alter table public.gift_pages enable row level security;

-- No browser-facing policies: code lookup, redirects and gift verification
-- must happen in trusted server code with rate limiting.
revoke all on table public.code_routes, public.gift_pages from anon, authenticated;
grant all on table public.code_routes, public.gift_pages to service_role;
