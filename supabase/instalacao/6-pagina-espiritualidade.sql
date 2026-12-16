-- Portal ICM do Brasil: permite editar as frases e as imagens da página Espiritualidade pelo painel.
-- Cole no Supabase → SQL Editor → Run. Pode rodar mais de uma vez.

-- Conteúdos editáveis de páginas especiais (ex.: frases e imagens da página Espiritualidade)
create table if not exists public.site_content (
  key text primary key check (key ~ '^[a-z0-9-]+$'),
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.site_content enable row level security;
drop policy if exists "site_content leitura pública" on public.site_content;
create policy "site_content leitura pública" on public.site_content for select using (true);
drop policy if exists "site_content edição nacional" on public.site_content;
create policy "site_content edição nacional" on public.site_content for all to authenticated
  using (public.is_national_admin()) with check (public.is_national_admin());
grant select on public.site_content to anon, authenticated;
grant insert, update, delete on public.site_content to authenticated;
drop trigger if exists t_site_content_touch on public.site_content;
create trigger t_site_content_touch before update on public.site_content for each row execute function public.touch_updated_at();
