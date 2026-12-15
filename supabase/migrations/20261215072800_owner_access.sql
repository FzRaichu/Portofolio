-- No password, raw session token, or private gift content belongs in this migration.
create table public.owner_sessions (
  token_hash text primary key check (token_hash ~ '^[a-f0-9]{64}$'),
  scope text not null check (char_length(scope) between 1 and 120),
  credential_version text not null check (credential_version ~ '^[a-f0-9]{64}$'),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '24 hours'),
  last_seen_at timestamptz not null default now(),
  revoked_at timestamptz
);
create index owner_sessions_scope_idx on public.owner_sessions(scope);

create table public.owner_login_limits (
  bucket text primary key,
  started_at timestamptz not null,
  attempts integer not null check (attempts > 0)
);
alter table public.owner_sessions enable row level security;
alter table public.owner_login_limits enable row level security;
revoke all on public.owner_sessions, public.owner_login_limits from public, anon, authenticated;
grant select, insert, update, delete on public.owner_sessions, public.owner_login_limits to service_role;

create function public.owner_session_create(p_token_hash text, p_scope text, p_version text)
returns boolean language plpgsql security invoker set search_path = '' as $$
begin
  delete from public.owner_sessions where scope = p_scope and
    (expires_at <= now() or last_seen_at <= now() - interval '30 minutes' or revoked_at is not null);
  insert into public.owner_sessions(token_hash, scope, credential_version)
    values(p_token_hash, p_scope, p_version);
  return true;
end;
$$;

create function public.owner_session_check(p_token_hash text, p_scope text, p_version text)
returns boolean language plpgsql security invoker set search_path = '' as $$
begin
  update public.owner_sessions set last_seen_at = now()
  where token_hash = p_token_hash and scope = p_scope and credential_version = p_version
    and revoked_at is null and expires_at > now()
    and last_seen_at > now() - interval '30 minutes';
  return found;
end;
$$;

create function public.owner_session_revoke(p_token_hash text, p_scope text, p_version text, p_all boolean default false)
returns boolean language plpgsql security invoker set search_path = '' as $$
begin
  if p_all then
    -- Lock and verify the authorizing session before revoking its scope.
    perform 1 from public.owner_sessions where token_hash = p_token_hash and scope = p_scope
      and credential_version = p_version and revoked_at is null and expires_at > now()
      and last_seen_at > now() - interval '30 minutes' for update;
    if not found then return false; end if;
    update public.owner_sessions set revoked_at = now() where scope = p_scope and revoked_at is null;
  else
    update public.owner_sessions set revoked_at = now()
      where token_hash = p_token_hash and scope = p_scope and credential_version = p_version and revoked_at is null;
  end if;
  return true;
end;
$$;

create function public.owner_login_attempt(p_identity text, p_scope text)
returns boolean language plpgsql security invoker set search_path = '' as $$
declare
  v_bucket text;
  v_count integer;
  v_global integer;
begin
  if p_identity !~ '^[a-f0-9]{64}$' or char_length(p_scope) not between 1 and 120 then return false; end if;
  -- Shared, atomic fixed windows: 30 attempts/scope and 5/IP per five minutes.
  -- Always lock global then IP to keep concurrent requests in a consistent order.
  v_bucket := p_scope || ':all';
  insert into public.owner_login_limits as limits values(v_bucket, now(), 1)
    on conflict(bucket) do update set
      attempts = case when limits.started_at <= now() - interval '5 minutes' then 1 else least(limits.attempts + 1, 1000000) end,
      started_at = case when limits.started_at <= now() - interval '5 minutes' then now() else limits.started_at end
    returning attempts into v_global;
  if v_global > 30 then return false; end if;
  v_bucket := p_scope || ':ip:' || p_identity;
  insert into public.owner_login_limits as limits values(v_bucket, now(), 1)
    on conflict(bucket) do update set
      attempts = case when limits.started_at <= now() - interval '5 minutes' then 1 else least(limits.attempts + 1, 1000000) end,
      started_at = case when limits.started_at <= now() - interval '5 minutes' then now() else limits.started_at end
    returning attempts into v_count;
  delete from public.owner_login_limits where started_at < now() - interval '1 day';
  return v_count <= 5;
end;
$$;

revoke all on function public.owner_session_create(text,text,text) from public, anon, authenticated;
revoke all on function public.owner_session_check(text,text,text) from public, anon, authenticated;
revoke all on function public.owner_session_revoke(text,text,text,boolean) from public, anon, authenticated;
revoke all on function public.owner_login_attempt(text,text) from public, anon, authenticated;
grant execute on function public.owner_session_create(text,text,text) to service_role;
grant execute on function public.owner_session_check(text,text,text) to service_role;
grant execute on function public.owner_session_revoke(text,text,text,boolean) to service_role;
grant execute on function public.owner_login_attempt(text,text) to service_role;

-- Preserve existing rows; conflicting owner/code records must be resolved manually.
insert into public.code_routes(code, type, title, is_active)
select 'FER', 'owner', 'Owner login', true
where not exists(select 1 from public.code_routes where code = 'FER' or type = 'owner');
