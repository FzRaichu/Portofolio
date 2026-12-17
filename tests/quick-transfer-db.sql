-- Run only against the isolated local Supabase test stack. Transaction rolls back.
begin;
do $$
declare v_scope text:='quick-transfer-db-test'; v_first jsonb; v_second jsonb; v_intent jsonb; v_id uuid;
begin
  assert (public.quick_transfer_read(v_scope)->>'version')::integer=0;
  v_first:=public.quick_transfer_commit(v_scope,0,null,null,'https://example.com/first');
  assert (v_first->>'version')::integer=1;
  assert v_first->'active'->>'title' is null;
  assert abs(extract(epoch from ((v_first->'active'->>'expiresAt')::timestamptz-(v_first->'active'->>'createdAt')::timestamptz))-86400)<1;
  v_id:=(v_first->'active'->>'id')::uuid;
  assert public.quick_transfer_access('other-scope',v_id) is null;
  assert public.quick_transfer_commit(v_scope,0,null,null,'https://example.com/stale')->>'error'='conflict';
  v_intent:=public.quick_transfer_prepare(v_scope,1,null,'fixture.txt',7);
  assert (public.quick_transfer_read(v_scope)->'active'->>'id')::uuid=v_id;
  perform public.quick_transfer_abandon(v_scope,(v_intent->>'id')::uuid);
  assert (public.quick_transfer_read(v_scope)->'active'->>'id')::uuid=v_id;
  v_second:=public.quick_transfer_commit(v_scope,1,null,'Replacement','https://example.com/second');
  assert (v_second->>'version')::integer=2;
  assert public.quick_transfer_access(v_scope,v_id) is null;
  v_id:=(v_second->'active'->>'id')::uuid;
  update public.quick_transfer_items set expires_at=clock_timestamp()-interval '1 second' where id=v_id;
  assert public.quick_transfer_read(v_scope)->'active'='null'::jsonb;
  assert public.quick_transfer_access(v_scope,v_id) is null;
  assert not has_table_privilege('anon','public.quick_transfer_items','SELECT');
  assert not has_table_privilege('authenticated','public.quick_transfer_slots','SELECT');
  assert not has_function_privilege('anon','public.quick_transfer_read(text)','EXECUTE');
  assert not has_function_privilege('authenticated','public.quick_transfer_access(text,uuid)','EXECUTE');
  assert not has_function_privilege('service_role','private.cleanup_quick_transfer()','EXECUTE');
end $$;
rollback;
