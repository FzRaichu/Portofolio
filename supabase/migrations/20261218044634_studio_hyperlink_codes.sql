-- Hyperlink management only. Owner/gift routes remain read-only in Studio.
alter table public.code_routes add column version integer not null default 1 check (version > 0);

create function public.code_routes_bump_version()
returns trigger language plpgsql security invoker set search_path = '' as $$
begin
  new.version := old.version + 1;
  new.updated_at := clock_timestamp();
  return new;
end;
$$;
revoke all on function public.code_routes_bump_version() from public, anon, authenticated;
grant execute on function public.code_routes_bump_version() to service_role;
create trigger code_routes_version before update on public.code_routes
for each row execute function public.code_routes_bump_version();

create function public.studio_hyperlink_write(
  p_operation text, p_input jsonb, p_id uuid default null, p_version integer default null
) returns jsonb language plpgsql security invoker set search_path = '' as $$
declare
  v_route public.code_routes;
  v_code text;
  v_title text;
  v_url text;
  v_expiry timestamptz;
begin
  if p_operation not in ('create', 'update', 'delete') or p_operation is null then
    return jsonb_build_object('error', 'invalid');
  end if;
  if p_operation <> 'create' then
    select * into v_route from public.code_routes where id = p_id for update;
    if not found then return jsonb_build_object('error', 'missing'); end if;
    if v_route.type <> 'hyperlink' or v_route.code = 'FER' or
      exists(select 1 from public.gift_pages where route_id = p_id) then
      return jsonb_build_object('error', 'protected');
    end if;
    if p_version is null or p_version <> v_route.version then
      return jsonb_build_object('error', 'conflict');
    end if;
  end if;
  if p_operation = 'delete' then
    delete from public.code_routes where id = p_id;
    return jsonb_build_object('deleted', true);
  end if;

  if p_input is null or jsonb_typeof(p_input) <> 'object' then return jsonb_build_object('error', 'invalid'); end if;
  if (p_input - array['code','title','destination_url','is_active','expires_at']) <> '{}'::jsonb or
    not (p_input ?& array['code','title','destination_url','is_active','expires_at']) or
    jsonb_typeof(p_input->'code') <> 'string' or jsonb_typeof(p_input->'title') <> 'string' or
    jsonb_typeof(p_input->'destination_url') <> 'string' or jsonb_typeof(p_input->'is_active') <> 'boolean' or
    jsonb_typeof(p_input->'expires_at') not in ('null','string') then
    return jsonb_build_object('error', 'invalid');
  end if;
  v_code := p_input->>'code';
  v_title := p_input->>'title';
  v_url := p_input->>'destination_url';
  if v_code = 'FER' or v_code !~ '^[A-Z0-9][A-Z0-9_-]{1,30}[A-Z0-9]$' or
    char_length(btrim(v_title)) not between 1 and 120 or
    char_length(v_url) > 2048 or v_url !~* '^https://[^/?#]+' or
    v_url ~ '[[:space:][:cntrl:]]' or v_url ~* '^https://[^/?#]*@' then
    return jsonb_build_object('error', 'invalid');
  end if;
  begin
    v_expiry := (p_input->>'expires_at')::timestamptz;
    if v_expiry is not null and not isfinite(v_expiry) then return jsonb_build_object('error', 'invalid'); end if;
  exception when invalid_datetime_format or datetime_field_overflow then
    return jsonb_build_object('error', 'invalid');
  end;
  if p_operation = 'create' then
    insert into public.code_routes(code,type,title,destination_url,is_active,expires_at)
      values(v_code,'hyperlink',v_title,v_url,(p_input->>'is_active')::boolean,v_expiry)
      returning * into v_route;
  else
    update public.code_routes set code=v_code,title=v_title,destination_url=v_url,
      is_active=(p_input->>'is_active')::boolean,expires_at=v_expiry
      where id=p_id returning * into v_route;
  end if;
  return to_jsonb(v_route);
exception when unique_violation then
  return jsonb_build_object('error', 'duplicate');
end;
$$;
revoke all on function public.studio_hyperlink_write(text,jsonb,uuid,integer) from public, anon, authenticated;
grant execute on function public.studio_hyperlink_write(text,jsonb,uuid,integer) to service_role;
