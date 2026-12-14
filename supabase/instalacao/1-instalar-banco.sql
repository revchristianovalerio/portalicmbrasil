-- Portal ICM Brasil — instalação do banco (cole tudo no SQL Editor do Supabase e clique em Run)

-- ===== supabase/migrations/20261208000000_schema.sql
-- =====================================================================
-- Portal ICM Brasil — esquema principal
-- Multi-igreja com permissões por igreja aplicadas no banco (RLS).
-- =====================================================================

create extension if not exists unaccent with schema extensions;

-- ---------------------------------------------------------------------
-- Perfis de usuários
-- ---------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  is_national_admin boolean not null default false,
  created_at timestamptz not null default now()
);

-- Cria o perfil automaticamente quando uma conta é criada
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', ''));
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------
-- Igrejas
-- ---------------------------------------------------------------------
create table public.churches (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  name text not null,
  city text not null,
  state text not null,             -- UF (SP, PB...) ou região, para comunidades fora do Brasil
  country text not null default 'Brasil',
  status text not null default 'ativa' check (status in ('ativa', 'em_implantacao', 'inativa')),
  tagline text,
  description text,
  history text,
  mission text,
  pastoral_leadership text,
  address text,
  latitude double precision,
  longitude double precision,
  service_times jsonb not null default '[]'::jsonb,  -- [{ "day": "Domingo", "time": "18h", "label": "Culto" }]
  email text,
  phone text,
  whatsapp text,
  website text,
  instagram text,
  facebook text,
  youtube text,
  logo_url text,
  cover_url text,
  require_approval boolean not null default false, -- editores precisam de aprovação para publicar
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.church_members (
  church_id uuid not null references public.churches(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text not null check (role in ('church_admin', 'editor')),
  created_at timestamptz not null default now(),
  primary key (church_id, user_id)
);
create index on public.church_members (user_id);

-- ---------------------------------------------------------------------
-- Funções de permissão (security definer para evitar recursão de RLS)
-- ---------------------------------------------------------------------
create or replace function public.is_national_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select is_national_admin from public.profiles where id = auth.uid()), false)
$$;

create or replace function public.church_role(cid uuid)
returns text language sql stable security definer set search_path = public as $$
  select role from public.church_members where church_id = cid and user_id = auth.uid()
$$;

-- Pode criar/editar conteúdo: admin nacional; para igrejas, qualquer membro
-- (cid nulo = conteúdo nacional, só admin nacional)
create or replace function public.can_edit_church(cid uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select public.is_national_admin()
      or (cid is not null and public.church_role(cid) is not null)
$$;

-- Pode administrar a igreja (dados, equipe, aprovações, exclusões)
create or replace function public.is_church_admin(cid uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select public.is_national_admin()
      or (cid is not null and public.church_role(cid) = 'church_admin')
$$;

-- Pode publicar diretamente (sem aprovação)
create or replace function public.can_publish(cid uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select public.is_church_admin(cid)
      or (cid is not null and public.church_role(cid) = 'editor'
          and not coalesce((select require_approval from public.churches where id = cid), false))
$$;

-- ---------------------------------------------------------------------
-- Publicações (notícias, artigos, reflexões, biblioteca, acolhimento)
-- ---------------------------------------------------------------------
create table public.posts (
  id uuid primary key default gen_random_uuid(),
  church_id uuid references public.churches(id) on delete cascade, -- nulo = nacional
  author_id uuid references public.profiles(id) on delete set null,
  section text not null default 'noticias' check (section in ('noticias', 'biblioteca', 'acolhimento')),
  category text not null default 'noticia',
  format text not null default 'texto' check (format in ('texto', 'estudo', 'video', 'entrevista', 'podcast', 'download')),
  title text not null,
  subtitle text,
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  excerpt text,
  content_html text not null default '',
  cover_url text,
  cover_alt text,
  video_url text,
  file_url text,
  author_name text,               -- assinatura exibida (ex.: "Rev. Fulana")
  album_id uuid,
  status text not null default 'draft' check (status in ('draft', 'pending', 'published', 'archived')),
  published_at timestamptz,       -- data futura = publicação programada
  is_featured boolean not null default false,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.posts (status, published_at desc);
create index on public.posts (church_id);
create index on public.posts (section, category);

-- ---------------------------------------------------------------------
-- Eventos
-- ---------------------------------------------------------------------
create table public.events (
  id uuid primary key default gen_random_uuid(),
  church_id uuid references public.churches(id) on delete cascade, -- nulo = evento nacional
  author_id uuid references public.profiles(id) on delete set null,
  title text not null,
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  category text not null default 'culto',
  description_html text not null default '',
  excerpt text,
  starts_at timestamptz not null,
  ends_at timestamptz,
  location_name text,
  address text,
  city text,
  state text,
  is_online boolean not null default false,
  online_url text,
  registration_url text,
  cover_url text,
  cover_alt text,
  status text not null default 'draft' check (status in ('draft', 'pending', 'published', 'cancelled')),
  is_featured boolean not null default false,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.events (starts_at);
create index on public.events (church_id);

-- ---------------------------------------------------------------------
-- Biblioteca de mídia
-- ---------------------------------------------------------------------
create table public.media_albums (
  id uuid primary key default gen_random_uuid(),
  church_id uuid references public.churches(id) on delete cascade,
  title text not null,
  description text,
  is_public boolean not null default true,
  created_by uuid references public.profiles(id) on delete set null,
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.media_items (
  id uuid primary key default gen_random_uuid(),
  church_id uuid references public.churches(id) on delete cascade,
  album_id uuid references public.media_albums(id) on delete set null,
  kind text not null check (kind in ('image', 'video', 'document')),
  url text not null,              -- URL pública (storage) ou link de vídeo (YouTube, Vimeo...)
  storage_path text,              -- caminho no bucket, quando for upload
  title text,
  caption text,
  alt text,
  created_by uuid references public.profiles(id) on delete set null,
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);
create index on public.media_items (church_id, kind);
create index on public.media_items (album_id);

alter table public.posts add constraint posts_album_fk
  foreign key (album_id) references public.media_albums(id) on delete set null;

-- ---------------------------------------------------------------------
-- Comunicados nacionais
-- ---------------------------------------------------------------------
create table public.communiques (
  id uuid primary key default gen_random_uuid(),
  author_id uuid references public.profiles(id) on delete set null,
  kind text not null default 'comunicado' check (kind in
    ('comunicado', 'carta_pastoral', 'assembleia', 'administrativo', 'posicionamento', 'documento')),
  title text not null,
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  excerpt text,
  content_html text not null default '',
  file_url text,
  is_urgent boolean not null default false,
  is_public boolean not null default true,     -- falso = só lideranças das igrejas veem no painel
  audience text not null default 'all' check (audience in ('all', 'selected')),
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  published_at timestamptz,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.communique_targets (
  communique_id uuid not null references public.communiques(id) on delete cascade,
  church_id uuid not null references public.churches(id) on delete cascade,
  primary key (communique_id, church_id)
);

create table public.communique_reads (
  communique_id uuid not null references public.communiques(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  read_at timestamptz not null default now(),
  primary key (communique_id, user_id)
);

-- ---------------------------------------------------------------------
-- Páginas institucionais
-- ---------------------------------------------------------------------
create table public.pages (
  slug text primary key check (slug ~ '^[a-z0-9-]+$'),
  title text not null,
  excerpt text,
  content_html text not null default '',
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Dados enviados por visitantes (nunca públicos)
-- ---------------------------------------------------------------------
create table public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  name text,
  consent_text text not null,
  consent_at timestamptz not null default now(),
  unsubscribed_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  kind text not null default 'contato' check (kind in ('contato', 'acolhimento', 'igreja')),
  church_id uuid references public.churches(id) on delete set null,
  name text not null,
  email text,
  phone text,
  preferred_contact text,
  message text not null,
  consent boolean not null default false,
  status text not null default 'nova' check (status in ('nova', 'em_andamento', 'respondida', 'arquivada')),
  created_at timestamptz not null default now()
);

create table public.content_reports (
  id uuid primary key default gen_random_uuid(),
  target_type text not null check (target_type in ('post', 'event', 'church', 'outro')),
  target_id uuid,
  target_url text,
  reason text not null,
  details text,
  contact_email text,
  status text not null default 'aberta' check (status in ('aberta', 'em_analise', 'resolvida', 'descartada')),
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Registro de atividades administrativas
-- ---------------------------------------------------------------------
create table public.activity_log (
  id bigint generated always as identity primary key,
  actor_id uuid references public.profiles(id) on delete set null,
  church_id uuid references public.churches(id) on delete set null,
  action text not null,
  entity text not null,
  entity_id text,
  summary text,
  created_at timestamptz not null default now()
);
create index on public.activity_log (created_at desc);

-- ---------------------------------------------------------------------
-- Estatísticas de acesso (agregadas por dia; sem dados pessoais)
-- ---------------------------------------------------------------------
create table public.page_views (
  day date not null default current_date,
  path text not null,
  church_id uuid references public.churches(id) on delete cascade,
  views integer not null default 0,
  primary key (day, path)
);

create or replace function public.track_view(p_path text, p_church uuid default null)
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_path is null or length(p_path) > 300 or p_path !~ '^/' then return; end if;
  insert into public.page_views (day, path, church_id, views)
  values (current_date, p_path, p_church, 1)
  on conflict (day, path) do update set views = page_views.views + 1;
end $$;

-- =====================================================================
-- Gatilhos: updated_at, regra de aprovação e registro de atividades
-- =====================================================================
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

create trigger t_churches_touch before update on public.churches for each row execute function public.touch_updated_at();
create trigger t_posts_touch before update on public.posts for each row execute function public.touch_updated_at();
create trigger t_events_touch before update on public.events for each row execute function public.touch_updated_at();
create trigger t_comm_touch before update on public.communiques for each row execute function public.touch_updated_at();
create trigger t_pages_touch before update on public.pages for each row execute function public.touch_updated_at();

-- Editores de igrejas com aprovação obrigatória não publicam direto: vira "pending".
create or replace function public.enforce_publish_rules()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then return new; end if; -- scripts/seed com chave de serviço
  if new.status = 'published' and not public.can_publish(new.church_id) then
    if tg_op = 'UPDATE' and old.status = 'published' then
      return new; -- edição de algo já aprovado continua publicado
    end if;
    new.status = 'pending';
  end if;
  if new.status = 'published' and new.published_at is null then
    new.published_at = now();
  end if;
  return new;
end $$;

create trigger t_posts_publish before insert or update on public.posts
  for each row execute function public.enforce_publish_rules();
create trigger t_events_publish before insert or update on public.events
  for each row execute function public.enforce_publish_rules();

create or replace function public.log_activity()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  rec record;
  v_church uuid;
  v_summary text;
  v_entity_id text;
begin
  if auth.uid() is null then return coalesce(new, old); end if;
  if tg_op = 'DELETE' then rec := old; else rec := new; end if;
  v_entity_id := (to_jsonb(rec)->>'id');
  if v_entity_id is null then v_entity_id := (to_jsonb(rec)->>'slug'); end if;
  v_church := case
    when tg_table_name = 'churches' then (to_jsonb(rec)->>'id')::uuid
    else nullif(to_jsonb(rec)->>'church_id', '')::uuid end;
  v_summary := coalesce(to_jsonb(rec)->>'title', to_jsonb(rec)->>'name', to_jsonb(rec)->>'user_id');
  if tg_op = 'UPDATE' and (to_jsonb(old)->>'status') is distinct from (to_jsonb(new)->>'status') then
    v_summary := v_summary || ' (' || coalesce(to_jsonb(old)->>'status', '') || ' → ' || coalesce(to_jsonb(new)->>'status', '') || ')';
  end if;
  insert into public.activity_log (actor_id, church_id, action, entity, entity_id, summary)
  values (auth.uid(), v_church, lower(tg_op), tg_table_name, v_entity_id, left(v_summary, 300));
  return coalesce(new, old);
end $$;

create trigger t_log_churches after insert or update or delete on public.churches for each row execute function public.log_activity();
create trigger t_log_members after insert or update or delete on public.church_members for each row execute function public.log_activity();
create trigger t_log_posts after insert or update or delete on public.posts for each row execute function public.log_activity();
create trigger t_log_events after insert or update or delete on public.events for each row execute function public.log_activity();
create trigger t_log_comm after insert or update or delete on public.communiques for each row execute function public.log_activity();
create trigger t_log_pages after insert or update or delete on public.pages for each row execute function public.log_activity();
create trigger t_log_media after insert or delete on public.media_items for each row execute function public.log_activity();

-- Impede que alguém se promova a admin nacional pelo próprio perfil
create or replace function public.protect_profile()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and new.is_national_admin is distinct from old.is_national_admin
     and not public.is_national_admin() then
    raise exception 'Somente a administração nacional pode alterar este perfil.';
  end if;
  return new;
end $$;
create trigger t_profiles_protect before update on public.profiles
  for each row execute function public.protect_profile();

-- =====================================================================
-- Row Level Security
-- =====================================================================
alter table public.profiles enable row level security;
alter table public.churches enable row level security;
alter table public.church_members enable row level security;
alter table public.posts enable row level security;
alter table public.events enable row level security;
alter table public.media_albums enable row level security;
alter table public.media_items enable row level security;
alter table public.communiques enable row level security;
alter table public.communique_targets enable row level security;
alter table public.communique_reads enable row level security;
alter table public.pages enable row level security;
alter table public.newsletter_subscribers enable row level security;
alter table public.contact_messages enable row level security;
alter table public.content_reports enable row level security;
alter table public.activity_log enable row level security;
alter table public.page_views enable row level security;

-- Perfis: cada pessoa vê o próprio; admins veem colegas de suas igrejas; nacional vê todos
create policy profiles_select on public.profiles for select to authenticated using (
  id = auth.uid() or public.is_national_admin()
  or exists (select 1 from public.church_members m
             where m.user_id = profiles.id and public.is_church_admin(m.church_id))
);
create policy profiles_update on public.profiles for update to authenticated
  using (id = auth.uid() or public.is_national_admin())
  with check (id = auth.uid() or public.is_national_admin());

-- Igrejas: públicas para leitura (exceto inativas); edição pela própria igreja
create policy churches_select on public.churches for select using (
  status <> 'inativa' or public.can_edit_church(id)
);
create policy churches_insert on public.churches for insert to authenticated with check (public.is_national_admin());
create policy churches_update on public.churches for update to authenticated
  using (public.is_church_admin(id)) with check (public.is_church_admin(id));
create policy churches_delete on public.churches for delete to authenticated using (public.is_national_admin());

-- Equipe: admins da igreja gerenciam; cada pessoa vê seus vínculos
create policy members_select on public.church_members for select to authenticated using (
  user_id = auth.uid() or public.is_church_admin(church_id)
);
create policy members_insert on public.church_members for insert to authenticated with check (
  public.is_church_admin(church_id)
);
create policy members_update on public.church_members for update to authenticated
  using (public.is_church_admin(church_id)) with check (public.is_church_admin(church_id));
create policy members_delete on public.church_members for delete to authenticated using (
  public.is_church_admin(church_id)
);

-- Publicações
create policy posts_select on public.posts for select using (
  (status = 'published' and published_at <= now())
  or public.can_edit_church(church_id)
);
create policy posts_insert on public.posts for insert to authenticated with check (
  public.can_edit_church(church_id) and author_id = auth.uid()
);
create policy posts_update on public.posts for update to authenticated
  using (public.can_edit_church(church_id))
  with check (public.can_edit_church(church_id));
create policy posts_delete on public.posts for delete to authenticated using (
  public.is_church_admin(church_id)
  or (author_id = auth.uid() and status in ('draft', 'pending') and public.can_edit_church(church_id))
);

-- Eventos
create policy events_select on public.events for select using (
  status in ('published', 'cancelled') or public.can_edit_church(church_id)
);
create policy events_insert on public.events for insert to authenticated with check (
  public.can_edit_church(church_id) and author_id = auth.uid()
);
create policy events_update on public.events for update to authenticated
  using (public.can_edit_church(church_id))
  with check (public.can_edit_church(church_id));
create policy events_delete on public.events for delete to authenticated using (
  public.is_church_admin(church_id)
  or (author_id = auth.uid() and status in ('draft', 'pending') and public.can_edit_church(church_id))
);

-- Mídia
create policy albums_select on public.media_albums for select using (is_public or public.can_edit_church(church_id));
create policy albums_write on public.media_albums for all to authenticated
  using (public.can_edit_church(church_id)) with check (public.can_edit_church(church_id));
create policy media_select on public.media_items for select using (
  public.can_edit_church(church_id)
  or album_id is null
  or exists (select 1 from public.media_albums a where a.id = album_id and a.is_public)
);
create policy media_write on public.media_items for all to authenticated
  using (public.can_edit_church(church_id)) with check (public.can_edit_church(church_id));

-- Comunicados: públicos para todos; internos só para lideranças das igrejas destinatárias
create or replace function public.can_read_communique(c public.communiques)
returns boolean language sql stable security definer set search_path = public as $$
  select public.is_national_admin()
    or (c.status = 'published' and c.published_at <= now() and (
         c.is_public
         or (c.audience = 'all' and exists (select 1 from public.church_members where user_id = auth.uid()))
         or exists (select 1 from public.communique_targets t
                    join public.church_members m on m.church_id = t.church_id
                    where t.communique_id = c.id and m.user_id = auth.uid())
       ))
$$;
create policy comm_select on public.communiques for select using (public.can_read_communique(communiques));
create policy comm_write on public.communiques for all to authenticated
  using (public.is_national_admin()) with check (public.is_national_admin());
create policy comm_targets_select on public.communique_targets for select to authenticated using (
  public.is_national_admin() or public.can_edit_church(church_id)
);
create policy comm_targets_write on public.communique_targets for all to authenticated
  using (public.is_national_admin()) with check (public.is_national_admin());
create policy comm_reads_own on public.communique_reads for all to authenticated
  using (user_id = auth.uid() or public.is_national_admin()) with check (user_id = auth.uid());

-- Páginas institucionais
create policy pages_select on public.pages for select using (true);
create policy pages_write on public.pages for all to authenticated
  using (public.is_national_admin()) with check (public.is_national_admin());

-- Newsletter: qualquer pessoa se inscreve com consentimento; só o nacional lê
create policy news_insert on public.newsletter_subscribers for insert to anon, authenticated with check (
  consent_text is not null and length(consent_text) > 10 and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'
);
create policy news_admin on public.newsletter_subscribers for select to authenticated using (public.is_national_admin());
create policy news_admin_upd on public.newsletter_subscribers for update to authenticated
  using (public.is_national_admin()) with check (public.is_national_admin());
create policy news_admin_del on public.newsletter_subscribers for delete to authenticated using (public.is_national_admin());

-- Mensagens de contato: privadas. Leitura pelo nacional e pela liderança da igreja destinatária
create policy contact_insert on public.contact_messages for insert to anon, authenticated with check (
  consent = true and status = 'nova' and length(message) between 1 and 5000
);
create policy contact_select on public.contact_messages for select to authenticated using (
  public.is_national_admin() or (church_id is not null and public.is_church_admin(church_id))
);
create policy contact_update on public.contact_messages for update to authenticated
  using (public.is_national_admin() or (church_id is not null and public.is_church_admin(church_id)))
  with check (public.is_national_admin() or (church_id is not null and public.is_church_admin(church_id)));
create policy contact_delete on public.contact_messages for delete to authenticated using (public.is_national_admin());

-- Denúncias
create policy reports_insert on public.content_reports for insert to anon, authenticated with check (
  status = 'aberta' and length(reason) between 1 and 200
);
create policy reports_admin on public.content_reports for select to authenticated using (public.is_national_admin());
create policy reports_admin_upd on public.content_reports for update to authenticated
  using (public.is_national_admin()) with check (public.is_national_admin());

-- Atividades: nacional vê tudo; admin da igreja vê a própria igreja
create policy log_select on public.activity_log for select to authenticated using (
  public.is_national_admin() or (church_id is not null and public.is_church_admin(church_id))
);

-- Estatísticas
create policy views_select on public.page_views for select to authenticated using (
  public.is_national_admin() or (church_id is not null and public.is_church_admin(church_id))
);

-- =====================================================================
-- Permissões de acesso das roles da API
-- =====================================================================
grant usage on schema public to anon, authenticated;
grant select on public.churches, public.posts, public.events, public.media_albums, public.media_items,
  public.communiques, public.pages to anon, authenticated;
grant insert on public.newsletter_subscribers, public.contact_messages, public.content_reports to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant execute on function public.track_view(text, uuid) to anon, authenticated;
revoke execute on function public.handle_new_user() from anon, authenticated, public;

-- =====================================================================
-- Busca geral (respeita RLS: security invoker)
-- =====================================================================
create or replace function public.search_all(q text)
returns table (kind text, title text, excerpt text, href text, meta text, rank real)
language sql stable security invoker set search_path = public, extensions as $$
  with query as (select websearch_to_tsquery('portuguese', unaccent(q)) as tsq, '%' || unaccent(lower(q)) || '%' as pat)
  select * from (
    select 'igreja'::text, c.name, coalesce(c.tagline, c.description),
           '/igrejas/' || c.slug, c.city || ' · ' || c.state,
           ts_rank(to_tsvector('portuguese', unaccent(c.name || ' ' || c.city || ' ' || c.state || ' ' || coalesce(c.description, ''))), query.tsq)
             + case when unaccent(lower(c.name || ' ' || c.city)) like query.pat then 1 else 0 end
    from churches c, query
    where to_tsvector('portuguese', unaccent(c.name || ' ' || c.city || ' ' || c.state || ' ' || coalesce(c.description, ''))) @@ query.tsq
       or unaccent(lower(c.name || ' ' || c.city || ' ' || c.state)) like query.pat
    union all
    select case p.section when 'biblioteca' then 'biblioteca' when 'acolhimento' then 'acolhimento' else 'noticia' end,
           p.title, p.excerpt,
           case p.section when 'biblioteca' then '/espiritualidade/' when 'acolhimento' then '/voce-tem-lugar-aqui/' else '/noticias/' end || p.slug,
           to_char(p.published_at, 'DD/MM/YYYY'),
           ts_rank(to_tsvector('portuguese', unaccent(p.title || ' ' || coalesce(p.excerpt, '') || ' ' || regexp_replace(p.content_html, '<[^>]+>', ' ', 'g'))), query.tsq)
    from posts p, query
    where p.status = 'published' and p.published_at <= now()
      and (to_tsvector('portuguese', unaccent(p.title || ' ' || coalesce(p.excerpt, '') || ' ' || regexp_replace(p.content_html, '<[^>]+>', ' ', 'g'))) @@ query.tsq
           or unaccent(lower(p.title)) like query.pat)
    union all
    select 'evento', e.title, e.excerpt, '/agenda/' || e.slug, to_char(e.starts_at at time zone 'America/Sao_Paulo', 'DD/MM/YYYY HH24:MI'),
           ts_rank(to_tsvector('portuguese', unaccent(e.title || ' ' || coalesce(e.excerpt, '') || ' ' || coalesce(e.city, ''))), query.tsq)
    from events e, query
    where e.status = 'published'
      and (to_tsvector('portuguese', unaccent(e.title || ' ' || coalesce(e.excerpt, '') || ' ' || coalesce(e.city, ''))) @@ query.tsq
           or unaccent(lower(e.title)) like query.pat)
    union all
    select 'comunicado', cm.title, cm.excerpt, '/comunicados/' || cm.slug, to_char(cm.published_at, 'DD/MM/YYYY'),
           ts_rank(to_tsvector('portuguese', unaccent(cm.title || ' ' || coalesce(cm.excerpt, ''))), query.tsq)
    from communiques cm, query
    where cm.status = 'published' and cm.is_public
      and (to_tsvector('portuguese', unaccent(cm.title || ' ' || coalesce(cm.excerpt, ''))) @@ query.tsq
           or unaccent(lower(cm.title)) like query.pat)
  ) r
  order by 6 desc
  limit 50
$$;
grant execute on function public.search_all(text) to anon, authenticated;

-- =====================================================================
-- Armazenamento de arquivos (fotos, PDFs)
-- Caminho: <id-da-igreja | national>/<arquivo>
-- =====================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 15728640,
        array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif', 'application/pdf'])
on conflict (id) do nothing;

create or replace function public.storage_can_write(object_name text)
returns boolean language plpgsql stable security definer set search_path = public as $$
declare folder text := split_part(object_name, '/', 1);
begin
  if folder = 'national' then return public.is_national_admin(); end if;
  begin
    return public.can_edit_church(folder::uuid);
  exception when invalid_text_representation then
    return false;
  end;
end $$;

create policy media_public_read on storage.objects for select using (bucket_id = 'media');
create policy media_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and public.storage_can_write(name));
create policy media_update on storage.objects for update to authenticated
  using (bucket_id = 'media' and public.storage_can_write(name))
  with check (bucket_id = 'media' and public.storage_can_write(name));
create policy media_delete on storage.objects for delete to authenticated
  using (bucket_id = 'media' and public.storage_can_write(name));

-- ===== supabase/migrations/20261208000100_find_user.sql
-- Usado apenas pelo servidor (chave de serviço) para vincular uma conta existente a uma igreja.
create or replace function public.find_user_by_email(p_email text)
returns uuid language sql stable security definer set search_path = public, auth as $$
  select id from auth.users where lower(email) = lower(p_email) limit 1
$$;
revoke execute on function public.find_user_by_email(text) from public, anon, authenticated;
grant execute on function public.find_user_by_email(text) to service_role;

-- ===== supabase/migrations/20261208000200_fix_publish_rules.sql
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
