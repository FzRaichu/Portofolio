-- Public profile content only; authentication, inbox and private gifts stay separate.
create table public.site_profile (
  scope text primary key check (scope ~ '^[A-Za-z0-9_.:-]{1,120}$'),
  content jsonb not null check (jsonb_typeof(content) = 'object'),
  version integer not null default 1 check (version > 0),
  updated_at timestamptz not null default now()
);
alter table public.site_profile enable row level security;
revoke all on public.site_profile from public, anon, authenticated;
grant select, insert, update on public.site_profile to service_role;

create function public.save_site_profile(p_scope text, p_version integer, p_patch jsonb, p_initial jsonb)
returns jsonb language plpgsql security invoker set search_path = '' as $$
declare v_row public.site_profile;
begin
  if p_version < 0 or p_version is null or jsonb_typeof(p_patch) is distinct from 'object'
    or jsonb_typeof(p_initial) is distinct from 'object' or p_patch = '{}'::jsonb then
    raise exception 'Invalid profile patch';
  end if;
  if exists(select 1 from jsonb_each(p_patch) as item where
    item.key not in ('name','role','tagline','bio','location','education','studyTitle','studyMajor','workTitle','workType','workOrganization')
    or jsonb_typeof(item.value) <> 'string'
    or char_length(item.value #>> '{}') > case when item.key = 'bio' then 6000 else 500 end
    or (item.key in ('name','role','tagline','bio','location') and btrim(item.value #>> '{}') = '')) then
    raise exception 'Invalid profile fields';
  end if;
  if p_version = 0 then
    insert into public.site_profile(scope,content) values(p_scope,p_initial || p_patch)
      on conflict(scope) do nothing returning * into v_row;
  else
    update public.site_profile set content = content || p_patch, version = version + 1, updated_at = now()
      where scope = p_scope and version = p_version returning * into v_row;
  end if;
  if not found then return null; end if;
  return jsonb_build_object('content',v_row.content,'version',v_row.version,'updated_at',v_row.updated_at);
end;
$$;
revoke all on function public.save_site_profile(text,integer,jsonb,jsonb) from public, anon, authenticated;
grant execute on function public.save_site_profile(text,integer,jsonb,jsonb) to service_role;
