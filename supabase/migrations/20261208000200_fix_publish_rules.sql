-- Eventos não têm published_at: só preenche a data em publicações.
create or replace function public.enforce_publish_rules()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then return new; end if;
  if new.status = 'published' and not public.can_publish(new.church_id) then
    if not (tg_op = 'UPDATE' and old.status = 'published') then
      new.status = 'pending';
    end if;
  end if;
  if tg_table_name = 'posts' then
    if new.status = 'published' and new.published_at is null then
      new.published_at = now();
    end if;
  end if;
  return new;
end $$;
