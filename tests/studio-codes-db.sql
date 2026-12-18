-- Only the isolated local database. All fixture changes are rolled back.
begin;
do $$
declare v jsonb; v_input jsonb := '{"code":"DB-TEST-HYPERLINK","title":"Synthetic database test","destination_url":"https://example.com/fixture","is_active":false,"expires_at":null}'; v_id uuid; v_owner uuid; v_gift uuid;
begin
  assert not has_function_privilege('anon', 'public.studio_hyperlink_write(text,jsonb,uuid,integer)', 'execute');
  assert not has_function_privilege('authenticated', 'public.studio_hyperlink_write(text,jsonb,uuid,integer)', 'execute');
  assert has_function_privilege('service_role', 'public.studio_hyperlink_write(text,jsonb,uuid,integer)', 'execute');
  assert not has_table_privilege('anon','public.code_routes','select');
  assert not has_table_privilege('authenticated','public.gift_pages','select');
  v := public.studio_hyperlink_write('create',v_input);
  v_id := (v->>'id')::uuid;
  assert v->>'version' = '1';
  assert public.studio_hyperlink_write('create',v_input)->>'error' = 'duplicate';
  v := public.studio_hyperlink_write('update',v_input || '{"is_active":true}',v_id,1);
  assert v->>'version' = '2' and (v->>'is_active')::boolean;
  assert public.studio_hyperlink_write('update',v_input,v_id,1)->>'error' = 'conflict';
  assert public.studio_hyperlink_write('delete','{}',v_id,1)->>'error' = 'conflict';
  update public.code_routes set title='External update' where id=v_id;
  assert (select version=3 from public.code_routes where id=v_id);
  assert public.studio_hyperlink_write('delete','{}',v_id,2)->>'error' = 'conflict';
  assert public.studio_hyperlink_write('create',v_input || '{"code":"FER"}')->>'error' = 'invalid';
  assert public.studio_hyperlink_write('create',v_input || '{"type":"owner"}')->>'error' = 'invalid';
  assert public.studio_hyperlink_write('create',v_input || '{"destination_url":"https://user:pass@example.com"}')->>'error' = 'invalid';
  select id into v_owner from public.code_routes where type='owner';
  assert public.studio_hyperlink_write('delete','{}',v_owner,1)->>'error' = 'protected';
  assert public.studio_hyperlink_write('update',v_input,v_owner,1)->>'error' = 'protected';
  insert into public.code_routes(code,type,title) values('DB-TEST-GIFT','gift','Synthetic route') returning id into v_gift;
  assert public.studio_hyperlink_write('delete','{}',v_gift,1)->>'error' = 'protected';
  assert public.studio_hyperlink_write('update',v_input,v_gift,1)->>'error' = 'protected';
  assert public.studio_hyperlink_write('delete','{}',v_id,3)->>'deleted' = 'true';
  assert public.studio_hyperlink_write('delete','{}',v_id,3)->>'error' = 'missing';
end;
$$;
rollback;
