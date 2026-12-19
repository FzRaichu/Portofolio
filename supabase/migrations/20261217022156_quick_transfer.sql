create extension if not exists http with schema extensions;
create extension if not exists pg_cron;
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table public.quick_transfer_items (
  id uuid primary key default gen_random_uuid(),
  scope text not null check (scope ~ '^[A-Za-z0-9_.:-]{1,120}$'),
  kind text not null check (kind in ('file','link')),
  state text not null default 'pending' check (state in ('pending','active','garbage')),
  title text check (char_length(title) between 1 and 120),
  file_name text check (char_length(file_name) between 1 and 180),
  byte_size bigint check (byte_size between 1 and 26214400),
  object_path text,
  target_url text check (char_length(target_url) <= 2048 and target_url ~ '^https://'),
  base_version bigint not null check (base_version >= 0),
  created_at timestamptz not null default now(),
  expires_at timestamptz,
  upload_deadline timestamptz not null default (now() + interval '10 minutes'),
  replay_until timestamptz not null default (now() + interval '125 minutes'),
  cleanup_after timestamptz not null default now(),
  cleanup_attempts integer not null default 0,
  check ((kind='file' and file_name is not null and byte_size is not null and object_path=id::text and target_url is null)
    or (kind='link' and target_url is not null and file_name is null and byte_size is null and object_path is null)),
  check (state <> 'active' or expires_at is not null)
);
create index quick_transfer_cleanup_idx on public.quick_transfer_items(state,cleanup_after);
create index quick_transfer_scope_idx on public.quick_transfer_items(scope);
create unique index quick_transfer_single_active on public.quick_transfer_items(scope) where state='active';
create table public.quick_transfer_slots (
  scope text primary key check (scope ~ '^[A-Za-z0-9_.:-]{1,120}$'),
  version bigint not null default 0,
  current_id uuid references public.quick_transfer_items(id) on delete set null
);
alter table public.quick_transfer_items enable row level security;
alter table public.quick_transfer_slots enable row level security;
revoke all on public.quick_transfer_items, public.quick_transfer_slots from public, anon, authenticated;
grant select,insert,update,delete on public.quick_transfer_items, public.quick_transfer_slots to service_role;

create function public.quick_transfer_read(p_scope text) returns jsonb
language sql security invoker set search_path='' as $$
  select jsonb_build_object('version',coalesce(s.version,0),'serverNow',clock_timestamp(),'active',
    (select jsonb_build_object('id',i.id,'kind',i.kind,'title',i.title,'fileName',i.file_name,'size',i.byte_size,
      'url',i.target_url,'createdAt',i.created_at,'expiresAt',i.expires_at)
     from public.quick_transfer_items i where i.id=s.current_id and i.scope=p_scope
       and i.state='active' and i.expires_at>clock_timestamp()))
  from (select 1) dummy left join public.quick_transfer_slots s on s.scope=p_scope;
$$;

create function public.quick_transfer_prepare(p_scope text,p_version bigint,p_title text,p_file_name text,p_size bigint) returns jsonb
language plpgsql security invoker set search_path='' as $$
declare v_version bigint; v_id uuid := gen_random_uuid(); begin
  if p_file_name is null or p_size is null then raise exception 'Invalid upload'; end if;
  insert into public.quick_transfer_slots(scope) values(p_scope) on conflict do nothing;
  select version into v_version from public.quick_transfer_slots where scope=p_scope for update;
  if v_version<>p_version then return jsonb_build_object('error','conflict'); end if;
  if (select count(*) from public.quick_transfer_items where scope=p_scope and state='pending' and upload_deadline>now())>=3 then
    return jsonb_build_object('error','busy'); end if;
  insert into public.quick_transfer_items(id,scope,kind,title,file_name,byte_size,object_path,base_version)
    values(v_id,p_scope,'file',p_title,p_file_name,p_size,v_id::text,p_version);
  return jsonb_build_object('id',v_id,'path',v_id::text);
end $$;

create function public.quick_transfer_intent(p_scope text,p_id uuid) returns jsonb
language sql security invoker set search_path='' as $$
  select jsonb_build_object('id',id,'path',object_path,'size',byte_size,'version',base_version)
  from public.quick_transfer_items where scope=p_scope and id=p_id and kind='file'
    and ((state='pending' and upload_deadline>clock_timestamp()) or
      (state='active' and expires_at>clock_timestamp() and id=(select current_id from public.quick_transfer_slots where scope=p_scope)));
$$;

create function public.quick_transfer_commit(p_scope text,p_version bigint,p_id uuid,p_title text,p_url text) returns jsonb
language plpgsql security invoker set search_path='' as $$
declare v_slot public.quick_transfer_slots; v_item public.quick_transfer_items; v_id uuid; begin
  insert into public.quick_transfer_slots(scope) values(p_scope) on conflict do nothing;
  select * into v_slot from public.quick_transfer_slots where scope=p_scope for update;
  if p_id is not null and v_slot.current_id=p_id then return public.quick_transfer_read(p_scope); end if;
  if v_slot.version<>p_version then return jsonb_build_object('error','conflict'); end if;
  if p_id is not null then
    select * into v_item from public.quick_transfer_items where id=p_id and scope=p_scope for update;
    if not found or v_item.kind<>'file' or v_item.state<>'pending' or v_item.upload_deadline<=clock_timestamp()
      or v_item.base_version<>p_version then return jsonb_build_object('error','expired'); end if;
    v_id := p_id;
  else
    if p_url is null then raise exception 'Invalid link'; end if;
    insert into public.quick_transfer_items(scope,kind,title,target_url,base_version,replay_until)
      values(p_scope,'link',p_title,p_url,p_version,now()) returning id into v_id;
  end if;
  update public.quick_transfer_items set state='garbage',cleanup_after=now() where id=v_slot.current_id;
  update public.quick_transfer_items set state='active',created_at=clock_timestamp(),expires_at=clock_timestamp()+interval '24 hours' where id=v_id;
  update public.quick_transfer_slots set current_id=v_id,version=version+1 where scope=p_scope;
  return public.quick_transfer_read(p_scope);
end $$;

create function public.quick_transfer_access(p_scope text,p_id uuid) returns jsonb
language sql security invoker set search_path='' as $$
  select jsonb_build_object('kind',i.kind,'path',i.object_path,'fileName',i.file_name,'url',i.target_url,'size',i.byte_size)
  from public.quick_transfer_items i join public.quick_transfer_slots s on s.current_id=i.id and s.scope=i.scope
  where i.scope=p_scope and i.id=p_id and i.state='active' and i.expires_at>clock_timestamp();
$$;

create function public.quick_transfer_abandon(p_scope text,p_id uuid) returns boolean
language plpgsql security invoker set search_path='' as $$ begin
  update public.quick_transfer_items set state='garbage',cleanup_after=now() where id=p_id and scope=p_scope and state='pending';
  return true;
end $$;

-- Configuration is installed privately from the existing local server credential.
-- Neither secrets nor decrypted values are returned by this service-only RPC.
create function public.quick_transfer_configure_cleanup(p_url text,p_key text) returns boolean
language plpgsql security invoker set search_path='' as $$
declare v_id uuid; begin
  if (p_url !~ '^https://[a-z0-9]+[.]supabase[.]co$' and p_url !~ '^http://(kong|supabase_kong_[A-Za-z0-9_-]+):8000$')
    or length(p_key)<40 then raise exception 'Invalid cleanup configuration'; end if;
  select id into v_id from vault.secrets where name='quick_transfer_storage_url';
  if found then perform vault.update_secret(v_id,p_url); else perform vault.create_secret(p_url,'quick_transfer_storage_url'); end if;
  select id into v_id from vault.secrets where name='quick_transfer_storage_key';
  if found then perform vault.update_secret(v_id,p_key); else perform vault.create_secret(p_key,'quick_transfer_storage_key'); end if;
  return true;
end $$;

create function private.cleanup_quick_transfer() returns integer
language plpgsql security invoker set search_path='' as $$
declare v_url text; v_key text; v_headers extensions.http_header[]; v_item public.quick_transfer_items; v_status integer; v_count integer:=0; v_slot record;
begin
  if not pg_try_advisory_xact_lock(hashtext('quick-transfer-cleanup')) then return 0; end if;
  -- Lock slot before item, matching commit's order. Expiry never depends on cron.
  for v_slot in select s.scope,s.current_id from public.quick_transfer_slots s join public.quick_transfer_items i on i.id=s.current_id
    where i.expires_at<=clock_timestamp() for update of s skip locked loop
    update public.quick_transfer_slots set current_id=null where scope=v_slot.scope;
    update public.quick_transfer_items set state='garbage',cleanup_after=now() where id=v_slot.current_id;
  end loop;
  update public.quick_transfer_items set state='garbage' where state='pending' and upload_deadline<=clock_timestamp();
  select decrypted_secret into v_url from vault.decrypted_secrets where name='quick_transfer_storage_url';
  select decrypted_secret into v_key from vault.decrypted_secrets where name='quick_transfer_storage_key';
  if v_url is null or v_key is null then return 0; end if;
  v_headers := array[extensions.http_header('apikey',v_key)];
  if v_key like 'eyJ%' then v_headers:=array_append(v_headers,extensions.http_header('Authorization','Bearer '||v_key)); end if;
  perform extensions.http_set_curlopt('CURLOPT_TIMEOUT_MS','2000');
  for v_item in select * from public.quick_transfer_items where state='garbage' and cleanup_after<=now()
    order by cleanup_after limit 10 for update skip locked loop
    begin
      if v_item.kind='file' then
        select status into v_status from extensions.http(('DELETE',v_url||'/storage/v1/object/quick-transfer-private',v_headers,
          'application/json',jsonb_build_object('prefixes',jsonb_build_array(v_item.object_path))::text)::extensions.http_request);
      else v_status:=200; end if;
      if v_status between 200 and 299 or v_status=404 then
        if v_item.replay_until<=clock_timestamp() then delete from public.quick_transfer_items where id=v_item.id;
        else update public.quick_transfer_items set cleanup_after=now()+interval '5 minutes' where id=v_item.id; end if;
        v_count:=v_count+1;
      else update public.quick_transfer_items set cleanup_attempts=cleanup_attempts+1,cleanup_after=now()+interval '1 minute' where id=v_item.id; end if;
    exception when others then
      update public.quick_transfer_items set cleanup_attempts=cleanup_attempts+1,cleanup_after=now()+interval '1 minute' where id=v_item.id;
    end;
  end loop;
  return v_count;
end $$;
revoke all on function private.cleanup_quick_transfer() from public,anon,authenticated,service_role;

revoke all on function public.quick_transfer_read(text) from public,anon,authenticated;
revoke all on function public.quick_transfer_prepare(text,bigint,text,text,bigint) from public,anon,authenticated;
revoke all on function public.quick_transfer_intent(text,uuid) from public,anon,authenticated;
revoke all on function public.quick_transfer_commit(text,bigint,uuid,text,text) from public,anon,authenticated;
revoke all on function public.quick_transfer_access(text,uuid) from public,anon,authenticated;
revoke all on function public.quick_transfer_abandon(text,uuid) from public,anon,authenticated;
revoke all on function public.quick_transfer_configure_cleanup(text,text) from public,anon,authenticated;
grant execute on function public.quick_transfer_read(text),public.quick_transfer_prepare(text,bigint,text,text,bigint),
  public.quick_transfer_intent(text,uuid),public.quick_transfer_commit(text,bigint,uuid,text,text),
  public.quick_transfer_access(text,uuid),public.quick_transfer_abandon(text,uuid),public.quick_transfer_configure_cleanup(text,text) to service_role;

select cron.schedule('quick-transfer-private-cleanup','* * * * *','select private.cleanup_quick_transfer();');
