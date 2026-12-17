-- Immediately revoke one confirmed slot; existing cleanup deletes its private bytes.
create function public.quick_transfer_clear(p_scope text,p_version bigint,p_id uuid) returns jsonb
language plpgsql security invoker set search_path='' as $$
declare v_slot public.quick_transfer_slots; begin
  if p_id is null or p_version is null then raise exception 'Invalid transfer'; end if;
  select * into v_slot from public.quick_transfer_slots where scope=p_scope for update;
  if not found or v_slot.version<>p_version or v_slot.current_id is distinct from p_id then
    return jsonb_build_object('error','conflict');
  end if;
  update public.quick_transfer_items set state='garbage',cleanup_after=now()
    where id=p_id and scope=p_scope;
  update public.quick_transfer_slots set current_id=null,version=version+1 where scope=p_scope;
  return public.quick_transfer_read(p_scope);
end $$;
revoke all on function public.quick_transfer_clear(text,bigint,uuid) from public,anon,authenticated;
grant execute on function public.quick_transfer_clear(text,bigint,uuid) to service_role;
notify pgrst, 'reload schema';
