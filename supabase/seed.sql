-- =====================================================================
-- CONTEÚDO DE DEMONSTRAÇÃO — TOTALMENTE FICTÍCIO
-- Todos os registros abaixo têm is_demo = true e aparecem no site com o
-- selo "Conteúdo fictício de demonstração". Nomes de pessoas, endereços,
-- datas, falas e notícias foram inventados para apresentar o portal.
-- NÃO execute este arquivo no banco de produção.
-- =====================================================================

-- Contas de demonstração (somente ambiente local). Senha de todas: icm-demo-2026
create or replace function pg_temp.demo_user(p_id uuid, p_email text, p_name text)
returns void language plpgsql as $$
begin
  insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
    confirmation_token, email_change, email_change_token_new, recovery_token)
  values ('00000000-0000-0000-0000-000000000000', p_id, 'authenticated', 'authenticated', p_email,
    extensions.crypt('icm-demo-2026', extensions.gen_salt('bf')), now(),
    '{"provider":"email","providers":["email"]}', jsonb_build_object('full_name', p_name), now(), now(), '', '', '', '');
  insert into auth.identities (id, provider_id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
  values (gen_random_uuid(), p_id::text, p_id, jsonb_build_object('sub', p_id::text, 'email', p_email, 'email_verified', true),
    'email', now(), now(), now());
end $$;

select pg_temp.demo_user('00000000-0000-4000-a000-000000000001', 'nacional@demo.icm.br', 'Coordenação Nacional (demo)');
select pg_temp.demo_user('00000000-0000-4000-a000-000000000002', 'sp.admin@demo.icm.br', 'Liderança ICM São Paulo (demo)');
select pg_temp.demo_user('00000000-0000-4000-a000-000000000003', 'sp.editor@demo.icm.br', 'Equipe de Comunicação SP (demo)');
select pg_temp.demo_user('00000000-0000-4000-a000-000000000004', 'cabedelo.admin@demo.icm.br', 'Liderança ICM Cabedelo (demo)');

update public.profiles set is_national_admin = true where id = '00000000-0000-4000-a000-000000000001';

-- ---------------------------------------------------------------------
-- Igrejas (dados fictícios: endereços, lideranças e horários inventados)
-- ---------------------------------------------------------------------
insert into public.churches (id, slug, name, city, state, country, status, tagline, description, history, mission,
  pastoral_leadership, address, latitude, longitude, service_times, email, phone, instagram, youtube, require_approval, is_demo)
values
('10000000-0000-4000-a000-000000000001', 'icm-sao-paulo', 'ICM São Paulo', 'São Paulo', 'SP', 'Brasil', 'ativa',
 'Uma casa de fé no coração da cidade.',
 'Comunidade cristã inclusiva no centro de São Paulo, com celebrações semanais, grupos de estudo bíblico e ações de cuidado com a população em situação de rua.',
 'Texto fictício: a comunidade começou como um pequeno grupo de oração que se reunia em uma sala alugada. Com o tempo, cresceu e passou a acolher famílias, jovens e pessoas que haviam se afastado da fé.',
 'Ser sinal do amor de Deus que não exclui ninguém, celebrando a diversidade e servindo a cidade.',
 'Rev.ª Helena Duarte (nome fictício)', 'Endereço fictício — Rua das Flores, 100, Centro, São Paulo/SP',
 -23.5489, -46.6388,
 '[{"day":"Domingo","time":"18h","label":"Celebração comunitária"},{"day":"Quarta-feira","time":"20h","label":"Estudo bíblico (online)"}]',
 'contato@demo-icmsp.example', '(11) 0000-0000', 'https://instagram.com/', 'https://youtube.com/', true, true),
('10000000-0000-4000-a000-000000000002', 'icm-cabedelo', 'ICM Cabedelo', 'Cabedelo', 'PB', 'Brasil', 'ativa',
 'Fé, mar e acolhimento no litoral paraibano.',
 'Comunidade que celebra a fé de portas abertas, com rodas de conversa sobre espiritualidade e diversidade.',
 'Texto fictício: nascida de encontros em uma varanda à beira-mar, a comunidade reúne pessoas de Cabedelo, João Pessoa e região.',
 'Acolher, celebrar e caminhar junto de quem foi ferido por experiências de exclusão religiosa.',
 'Pastor Rafael Nóbrega (nome fictício)', 'Endereço fictício — Av. Beira-Mar, 200, Cabedelo/PB',
 -6.9811, -34.8339,
 '[{"day":"Sábado","time":"19h","label":"Culto de acolhimento"}]',
 'contato@demo-icmcabedelo.example', '(83) 0000-0000', 'https://instagram.com/', null, false, true),
('10000000-0000-4000-a000-000000000003', 'icm-seforas', 'ICM Séforas', 'Belo Horizonte', 'MG', 'Brasil', 'em_implantacao',
 'Uma comunidade em formação, nascida do cuidado.',
 'Comunidade em processo de implantação. Os encontros acontecem quinzenalmente, com estudos e partilha de vida.',
 'Texto fictício: o nome homenageia Séfora, figura bíblica lembrada pela coragem e pelo cuidado.',
 'Construir um espaço seguro de fé para mulheres, pessoas trans e não binárias e suas famílias.',
 'Rev.ª Ana Clara Moura (nome fictício)', 'Endereço fictício — Belo Horizonte/MG',
 -19.9167, -43.9345,
 '[{"day":"Domingo","time":"17h","label":"Encontro quinzenal"}]',
 'contato@demo-icmseforas.example', null, 'https://instagram.com/', null, false, true),
('10000000-0000-4000-a000-000000000004', 'icm-lisboa', 'ICM Lisboa', 'Lisboa', 'Lisboa', 'Portugal', 'ativa',
 'Rede de comunidades lusófonas.',
 'Comunidade lusófona que acolhe pessoas brasileiras, portuguesas e de outros países de língua portuguesa.',
 'Texto fictício: a comunidade surgiu do encontro de pessoas imigrantes que buscavam uma igreja inclusiva em língua portuguesa.',
 'Ser ponte entre culturas, celebrando a fé sem fronteiras.',
 'Rev. Tiago Albuquerque (nome fictício)', 'Endereço fictício — Lisboa, Portugal',
 38.7223, -9.1393,
 '[{"day":"Domingo","time":"16h","label":"Celebração em português"}]',
 'contato@demo-icmlisboa.example', null, null, 'https://youtube.com/', false, true),
('10000000-0000-4000-a000-000000000005', 'icm-salvador', 'ICM Salvador', 'Salvador', 'BA', 'Brasil', 'ativa',
 'Fé que dança, ancestralidade que inspira.',
 'Comunidade que une espiritualidade cristã, cultura afro-brasileira e compromisso antirracista.',
 'Texto fictício: começou com um grupo de estudos sobre fé e antirracismo.',
 'Anunciar um evangelho de libertação, com alegria e justiça.',
 'Pastora Luana Santos (nome fictício)', 'Endereço fictício — Salvador/BA',
 -12.9777, -38.5016,
 '[{"day":"Domingo","time":"10h","label":"Celebração"}]',
 'contato@demo-icmsalvador.example', null, 'https://instagram.com/', null, false, true),
('10000000-0000-4000-a000-000000000006', 'icm-porto-alegre', 'ICM Porto Alegre', 'Porto Alegre', 'RS', 'Brasil', 'em_implantacao',
 'Caminhando juntes no sul do país.',
 'Grupo em implantação que se reúne mensalmente para oração, partilha e formação.',
 'Texto fictício.',
 'Ser comunidade de cuidado e esperança.',
 'Liderança leiga em formação (fictícia)', 'Endereço fictício — Porto Alegre/RS',
 -30.0346, -51.2177,
 '[{"day":"Último sábado do mês","time":"16h","label":"Encontro mensal"}]',
 null, null, null, null, false, true);

insert into public.church_members (church_id, user_id, role) values
('10000000-0000-4000-a000-000000000001', '00000000-0000-4000-a000-000000000002', 'church_admin'),
('10000000-0000-4000-a000-000000000001', '00000000-0000-4000-a000-000000000003', 'editor'),
('10000000-0000-4000-a000-000000000002', '00000000-0000-4000-a000-000000000004', 'church_admin');

-- ---------------------------------------------------------------------
-- Publicações
-- ---------------------------------------------------------------------
insert into public.posts (church_id, author_id, section, category, format, title, subtitle, slug, excerpt, content_html, author_name, status, published_at, is_featured, is_demo) values
(null, '00000000-0000-4000-a000-000000000001', 'noticias', 'noticia', 'texto',
 'Encontro Nacional 2027 terá como tema “Uma só comunidade, muitas histórias”',
 'Lideranças de todas as regiões se reunirão para celebrar, planejar e fortalecer a rede.',
 'encontro-nacional-2027-tema', 'Notícia fictícia: o encontro reunirá lideranças das comunidades locais para três dias de celebração, formação e planejamento.',
 '<p>Esta é uma <strong>notícia fictícia de demonstração</strong>.</p><p>O Encontro Nacional reunirá lideranças pastorais, equipes de comunicação e pessoas voluntárias de todas as comunidades. A programação inclui celebrações, oficinas de formação, rodas de conversa e momentos de planejamento conjunto.</p><h2>Por que este tema?</h2><p>Cada comunidade tem sua própria história, mas todas compartilham o mesmo compromisso: anunciar um amor que não exclui ninguém.</p><blockquote><p>“Quando nos encontramos, descobrimos que nossas histórias se completam.” (fala fictícia)</p></blockquote>',
 'Comunicação Nacional', 'published', now() - interval '1 day', true, true),
(null, '00000000-0000-4000-a000-000000000001', 'noticias', 'projeto', 'texto',
 'Rede de cuidado lança grupos de escuta em cinco cidades',
 null, 'rede-de-cuidado-grupos-de-escuta',
 'Projeto fictício: grupos de escuta acolhem pessoas que passaram por experiências de exclusão religiosa.',
 '<p>Conteúdo fictício de demonstração.</p><p>Os grupos de escuta são espaços confidenciais, conduzidos por pessoas voluntárias capacitadas, para quem deseja falar sobre fé, família e identidade.</p><ul><li>Encontros quinzenais</li><li>Participação gratuita</li><li>Sigilo e respeito</li></ul>',
 'Comunicação Nacional', 'published', now() - interval '4 days', false, true),
('10000000-0000-4000-a000-000000000001', '00000000-0000-4000-a000-000000000002', 'noticias', 'noticia', 'texto',
 'ICM São Paulo celebra 100ª ação solidária no centro da cidade',
 'Voluntárias e voluntários distribuíram refeições e kits de higiene.',
 'icm-sao-paulo-100-acao-solidaria', 'Notícia fictícia: a comunidade marcou a centésima edição de sua ação mensal de cuidado.',
 '<p>Notícia fictícia de demonstração.</p><p>Desde o início do projeto, a ação mensal reúne voluntárias e voluntários de diferentes idades para preparar refeições, conversar e oferecer cuidado.</p>',
 'Equipe ICM São Paulo', 'published', now() - interval '2 days', true, true),
('10000000-0000-4000-a000-000000000002', '00000000-0000-4000-a000-000000000004', 'noticias', 'noticia', 'texto',
 'Roda de conversa em Cabedelo reúne famílias e jovens LGBTQIAPN+',
 null, 'cabedelo-roda-de-conversa-familias',
 'Notícia fictícia: encontro debateu caminhos de diálogo entre fé, família e diversidade.',
 '<p>Notícia fictícia de demonstração.</p><p>Mães, pais e jovens partilharam experiências e construíram juntos caminhos de escuta e respeito.</p>',
 'Equipe ICM Cabedelo', 'published', now() - interval '6 days', false, true),
('10000000-0000-4000-a000-000000000005', null, 'noticias', 'testemunho', 'texto',
 '“Voltei a cantar na igreja depois de dez anos”',
 'Um testemunho fictício sobre reencontro com a fé.',
 'salvador-testemunho-voltei-a-cantar', 'Testemunho fictício escrito para demonstração do portal.',
 '<p>Testemunho fictício de demonstração.</p><p>“Durante muito tempo achei que precisava escolher entre minha fé e quem eu sou. Quando cheguei à comunidade, alguém me entregou um hinário e disse: aqui você pode cantar inteira.”</p>',
 'Equipe ICM Salvador', 'published', now() - interval '9 days', false, true),
('10000000-0000-4000-a000-000000000004', null, 'noticias', 'noticia', 'texto',
 'ICM Lisboa inicia ciclo de estudos sobre migração e hospitalidade',
 null, 'lisboa-ciclo-migracao-hospitalidade',
 'Notícia fictícia: estudos bíblicos sobre hospitalidade reúnem comunidade lusófona.',
 '<p>Notícia fictícia de demonstração.</p><p>O ciclo percorre textos bíblicos sobre estrangeiros, acolhimento e mesa partilhada.</p>',
 'Equipe ICM Lisboa', 'published', now() - interval '12 days', false, true),
(null, '00000000-0000-4000-a000-000000000001', 'noticias', 'reflexao', 'texto',
 'Advento: esperar com as portas abertas',
 'Mensagem pastoral fictícia para o tempo do Advento.',
 'advento-esperar-com-portas-abertas', 'Reflexão fictícia sobre esperança e acolhimento no tempo do Advento.',
 '<p>Reflexão fictícia de demonstração.</p><p>O Advento nos convida a esperar. Mas não uma espera de portas fechadas: a espera de quem prepara a casa para receber.</p><p>Que nossas comunidades sejam lugares onde ninguém precise bater duas vezes.</p>',
 'Coordenação Pastoral Nacional (fictícia)', 'published', now() - interval '3 days', false, true),
('10000000-0000-4000-a000-000000000001', '00000000-0000-4000-a000-000000000003', 'noticias', 'noticia', 'texto',
 'Rascunho: cobertura do bazar de Natal',
 null, 'sp-rascunho-bazar-natal', 'Rascunho fictício aguardando aprovação.',
 '<p>Rascunho de demonstração enviado para aprovação.</p>', 'Equipe ICM São Paulo', 'pending', null, false, true),

-- Biblioteca: Fé, Diversidade e Espiritualidade
(null, '00000000-0000-4000-a000-000000000001', 'biblioteca', 'biblia-e-diversidade', 'estudo',
 'Lendo a Bíblia com olhos de acolhimento', 'Introdução à leitura inclusiva das Escrituras',
 'lendo-a-biblia-com-olhos-de-acolhimento', 'Material fictício de demonstração: um roteiro de estudo em quatro encontros.',
 '<p>Material fictício de demonstração.</p><h2>Encontro 1: contexto</h2><p>Todo texto nasce em um tempo e em uma cultura. Ler com cuidado é também perguntar quem fala, para quem e por quê.</p><h2>Encontro 2: as margens</h2><p>Muitas histórias bíblicas têm como protagonistas pessoas que estavam à margem.</p>',
 'Equipe de Formação (fictícia)', 'published', now() - interval '20 days', true, true),
(null, '00000000-0000-4000-a000-000000000001', 'biblioteca', 'teologia-queer', 'texto',
 'O que é teologia queer?', null, 'o-que-e-teologia-queer',
 'Texto introdutório fictício sobre teologia queer para grupos de estudo.',
 '<p>Texto fictício de demonstração.</p><p>A teologia queer parte das experiências de pessoas LGBTQIAPN+ para reler a tradição cristã, perguntando o que o Evangelho diz a corpos e vidas historicamente excluídos.</p>',
 'Equipe de Formação (fictícia)', 'published', now() - interval '25 days', false, true),
(null, '00000000-0000-4000-a000-000000000001', 'biblioteca', 'justica-social-e-direitos-humanos', 'video',
 'Fé e direitos humanos: uma conversa', null, 'fe-e-direitos-humanos-conversa',
 'Entrevista fictícia em vídeo (link ilustrativo).',
 '<p>Conteúdo fictício de demonstração. O vídeo abaixo é apenas ilustrativo do formato.</p>',
 'Equipe de Formação (fictícia)', 'published', now() - interval '30 days', false, true),
(null, '00000000-0000-4000-a000-000000000001', 'biblioteca', 'acolhimento-e-saude-emocional', 'podcast',
 'Podcast: espiritualidade depois da exclusão', null, 'podcast-espiritualidade-depois-da-exclusao',
 'Episódio fictício sobre caminhos de cura após experiências de exclusão religiosa.',
 '<p>Episódio fictício de demonstração.</p>', 'Equipe de Formação (fictícia)', 'published', now() - interval '14 days', false, true),
(null, '00000000-0000-4000-a000-000000000001', 'biblioteca', 'formacao-pastoral-e-lideranca', 'download',
 'Guia de acolhimento para equipes locais (PDF)', null, 'guia-de-acolhimento-equipes-locais',
 'Modelo fictício de guia para equipes que recebem pessoas visitantes.',
 '<p>Material fictício de demonstração. Em produção, o arquivo PDF fica disponível para download nesta página.</p>',
 'Equipe de Formação (fictícia)', 'published', now() - interval '40 days', false, true),
(null, '00000000-0000-4000-a000-000000000001', 'biblioteca', 'antirracismo-e-espiritualidade', 'texto',
 'Antirracismo como prática de fé', null, 'antirracismo-como-pratica-de-fe',
 'Reflexão fictícia sobre fé e compromisso antirracista.',
 '<p>Texto fictício de demonstração.</p>', 'Equipe de Formação (fictícia)', 'published', now() - interval '35 days', false, true),
(null, '00000000-0000-4000-a000-000000000001', 'biblioteca', 'historia-da-icm', 'texto',
 'Uma breve história das comunidades metropolitanas', null, 'breve-historia-comunidades-metropolitanas',
 'Texto fictício de demonstração para a categoria História da ICM.',
 '<p>Texto fictício de demonstração. Substitua pelo histórico institucional oficial.</p>', 'Equipe de Formação (fictícia)', 'published', now() - interval '60 days', false, true),

-- Você tem lugar aqui
(null, '00000000-0000-4000-a000-000000000001', 'acolhimento', 'testemunho', 'texto',
 'Minha transição e minha fé caminharam juntas', null, 'transicao-e-fe-caminharam-juntas',
 'Testemunho fictício de uma pessoa trans sobre encontrar uma comunidade de fé.',
 '<p>Testemunho fictício de demonstração.</p><p>“Na primeira celebração, me chamaram pelo meu nome. Pode parecer pouco, mas foi ali que eu entendi que Deus também me chamava assim.”</p>',
 'Relato fictício', 'published', now() - interval '8 days', false, true),
(null, '00000000-0000-4000-a000-000000000001', 'acolhimento', 'familias', 'texto',
 'Famílias LGBTQIAPN+: a mesa é para todo mundo', null, 'familias-lgbtqiapn-a-mesa-e-para-todo-mundo',
 'Texto fictício sobre famílias diversas na comunidade.',
 '<p>Texto fictício de demonstração.</p>', 'Relato fictício', 'published', now() - interval '15 days', false, true),
(null, '00000000-0000-4000-a000-000000000001', 'acolhimento', 'fe-apos-exclusao', 'texto',
 'Fé depois da exclusão: por onde recomeçar?', null, 'fe-depois-da-exclusao-recomecar',
 'Orientações fictícias para quem foi ferido por experiências religiosas.',
 '<p>Texto fictício de demonstração.</p><p>Recomeçar não significa esquecer. Significa encontrar pessoas e espaços seguros para seguir no seu tempo.</p>',
 'Equipe Pastoral (fictícia)', 'published', now() - interval '18 days', false, true);

-- ---------------------------------------------------------------------
-- Eventos (datas relativas a hoje)
-- ---------------------------------------------------------------------
insert into public.events (church_id, author_id, title, slug, category, excerpt, description_html, starts_at, ends_at,
  location_name, city, state, is_online, online_url, registration_url, status, is_featured, is_demo) values
(null, '00000000-0000-4000-a000-000000000001', 'Encontro Nacional ICM Brasil 2027', 'encontro-nacional-2027', 'encontro_nacional',
 'Evento fictício: três dias de celebração, formação e planejamento.', '<p>Evento fictício de demonstração.</p>',
 date_trunc('day', now()) + interval '75 days 9 hours', date_trunc('day', now()) + interval '77 days 18 hours',
 'Local a definir (fictício)', 'São Paulo', 'SP', false, null, 'https://example.org/inscricao', 'published', true, true),
(null, '00000000-0000-4000-a000-000000000001', 'Celebração nacional de Natal (online)', 'celebracao-nacional-natal-online', 'online',
 'Evento fictício: celebração transmitida para todas as comunidades.', '<p>Evento fictício de demonstração.</p>',
 date_trunc('day', now()) + interval '15 days 20 hours', null, 'Transmissão online', null, null, true, 'https://youtube.com/', null, 'published', true, true),
(null, '00000000-0000-4000-a000-000000000001', 'Curso de formação: teologia e diversidade', 'curso-formacao-teologia-diversidade', 'formacao',
 'Evento fictício: curso online em quatro encontros.', '<p>Evento fictício de demonstração.</p>',
 date_trunc('day', now()) + interval '40 days 19 hours 30 minutes', null, 'Online', null, null, true, 'https://example.org/aula', 'https://example.org/inscricao', 'published', false, true),
('10000000-0000-4000-a000-000000000001', '00000000-0000-4000-a000-000000000002', 'Celebração comunitária de domingo', 'sp-celebracao-domingo', 'culto',
 'Evento fictício: celebração semanal da ICM São Paulo.', '<p>Evento fictício de demonstração.</p>',
 date_trunc('week', now()) + interval '6 days 18 hours', null, 'Sede fictícia', 'São Paulo', 'SP', false, null, null, 'published', false, true),
('10000000-0000-4000-a000-000000000001', '00000000-0000-4000-a000-000000000002', 'Bazar solidário de Natal', 'sp-bazar-solidario-natal', 'encontro',
 'Evento fictício: bazar com renda destinada a ações sociais.', '<p>Evento fictício de demonstração.</p>',
 date_trunc('day', now()) + interval '11 days 10 hours', date_trunc('day', now()) + interval '11 days 17 hours', 'Sede fictícia', 'São Paulo', 'SP', false, null, null, 'published', false, true),
('10000000-0000-4000-a000-000000000002', '00000000-0000-4000-a000-000000000004', 'Roda de conversa: fé e famílias', 'cabedelo-roda-fe-familias', 'roda_conversa',
 'Evento fictício: encontro aberto para famílias e jovens.', '<p>Evento fictício de demonstração.</p>',
 date_trunc('day', now()) + interval '5 days 19 hours', null, 'Espaço fictício', 'Cabedelo', 'PB', false, null, null, 'published', false, true),
('10000000-0000-4000-a000-000000000002', '00000000-0000-4000-a000-000000000004', 'Culto de acolhimento', 'cabedelo-culto-acolhimento', 'culto',
 'Evento fictício: culto semanal.', '<p>Evento fictício de demonstração.</p>',
 date_trunc('day', now()) + interval '12 days 19 hours', null, 'Espaço fictício', 'Cabedelo', 'PB', false, null, null, 'published', false, true),
('10000000-0000-4000-a000-000000000005', null, 'Celebração do Dia da Consciência Negra (memória)', 'salvador-consciencia-negra', 'culto',
 'Evento fictício realizado.', '<p>Evento fictício de demonstração.</p>',
 date_trunc('day', now()) - interval '18 days' + interval '10 hours', null, 'Espaço fictício', 'Salvador', 'BA', false, null, null, 'published', false, true),
('10000000-0000-4000-a000-000000000005', null, 'Encontro LGBTQIAPN+ de fé e cultura', 'salvador-encontro-fe-cultura', 'lgbtqiapn',
 'Evento fictício: música, partilha e celebração.', '<p>Evento fictício de demonstração.</p>',
 date_trunc('day', now()) + interval '24 days 16 hours', null, 'Espaço fictício', 'Salvador', 'BA', false, null, null, 'published', true, true),
('10000000-0000-4000-a000-000000000004', null, 'Estudo: hospitalidade na Bíblia', 'lisboa-estudo-hospitalidade', 'formacao',
 'Evento fictício.', '<p>Evento fictício de demonstração.</p>',
 date_trunc('day', now()) + interval '9 days 15 hours', null, 'Espaço fictício', 'Lisboa', 'Lisboa', false, null, null, 'published', false, true),
('10000000-0000-4000-a000-000000000003', null, 'Encontro quinzenal ICM Séforas', 'seforas-encontro-quinzenal', 'roda_conversa',
 'Evento fictício.', '<p>Evento fictício de demonstração.</p>',
 date_trunc('day', now()) + interval '13 days 17 hours', null, 'Espaço fictício', 'Belo Horizonte', 'MG', false, null, null, 'published', false, true),
(null, '00000000-0000-4000-a000-000000000001', 'Conferência: fé, ciência e diversidade', 'conferencia-fe-ciencia-diversidade', 'congresso',
 'Evento fictício.', '<p>Evento fictício de demonstração.</p>',
 date_trunc('day', now()) + interval '110 days 9 hours', null, 'Local a definir (fictício)', 'Recife', 'PE', false, null, null, 'published', false, true);

-- ---------------------------------------------------------------------
-- Comunicados
-- ---------------------------------------------------------------------
insert into public.communiques (author_id, kind, title, slug, excerpt, content_html, is_urgent, is_public, audience, status, published_at, is_demo) values
('00000000-0000-4000-a000-000000000001', 'carta_pastoral', 'Carta pastoral de Advento às comunidades', 'carta-pastoral-advento',
 'Carta fictícia de demonstração.', '<p>Carta fictícia de demonstração.</p><p>Queridas comunidades, neste tempo de espera, renovamos nosso compromisso de ser casa aberta para todas as pessoas.</p>',
 false, true, 'all', 'published', now() - interval '2 days', true),
('00000000-0000-4000-a000-000000000001', 'assembleia', 'Convocação para a Assembleia Nacional', 'convocacao-assembleia-nacional',
 'Comunicado fictício de demonstração.', '<p>Comunicado fictício de demonstração. Pauta, data e local seriam informados aqui.</p>',
 false, true, 'all', 'published', now() - interval '10 days', true),
('00000000-0000-4000-a000-000000000001', 'posicionamento', 'Nota pública sobre dignidade e direitos de pessoas trans', 'nota-dignidade-pessoas-trans',
 'Posicionamento fictício de demonstração.', '<p>Texto fictício de demonstração.</p>',
 true, true, 'all', 'published', now() - interval '1 day', true),
('00000000-0000-4000-a000-000000000001', 'administrativo', 'Atualização dos dados das igrejas no portal (interno)', 'atualizacao-dados-igrejas-interno',
 'Comunicado interno fictício, visível só para lideranças.', '<p>Comunicado interno fictício: pedimos que cada liderança revise endereço, horários e contatos da sua página.</p>',
 false, false, 'all', 'published', now() - interval '5 days', true);

-- ---------------------------------------------------------------------
-- Páginas institucionais (modelos para revisão da liderança nacional)
-- ---------------------------------------------------------------------
insert into public.pages (slug, title, excerpt, content_html) values
('quem-somos', 'Quem somos', 'Uma igreja onde a vida encontra espaço para florescer',
 '<p>As Igrejas da Comunidade Metropolitana (ICM) são uma fraternidade internacional de comunidades cristãs progressistas, comprometidas com uma espiritualidade libertadora, a justiça social e a inclusão radical de todas as pessoas.</p><p>Nossa história nasce da resistência à exclusão religiosa e da convicção de que ninguém deve ser afastado do amor de Deus por sua orientação sexual, identidade de gênero, condição social, origem, raça ou qualquer outra característica de sua existência.</p><p>Acreditamos em um cristianismo que acolhe a diversidade humana, reconhece a dignidade de cada pessoa e compreende que a fé deve produzir liberdade, cuidado, justiça e transformação.</p><p>No Brasil, as Igrejas da Comunidade Metropolitana construíram uma trajetória marcada pela afirmação da dignidade LGBTQIAPN+, pela defesa dos direitos humanos, pelo diálogo inter-religioso e pela construção de espaços comunitários nos quais as pessoas possam viver sua espiritualidade sem precisar esconder quem são.</p><p>Atualmente, a ICM Brasil se organiza por meio de duas redes, reunindo comunidades locais autônomas que compartilham compromissos fundamentais com a inclusão radical, a espiritualidade libertadora e a justiça social.</p><p>Somos comunidades diversas, com diferentes histórias, experiências e expressões de fé, unidas pelo compromisso de construir uma igreja na qual todas as pessoas possam encontrar acolhimento, pertencimento e liberdade.</p><h2>Nossa maneira de ser igreja</h2><p>Entendemos que a igreja não é apenas um edifício, uma instituição ou um conjunto de doutrinas. Igreja acontece quando pessoas se encontram, compartilham a vida, celebram a fé, cuidam umas das outras e se comprometem com a transformação do mundo.</p><p>Acreditamos no sacerdócio de todas as pessoas, na liberdade de consciência, no diálogo e na participação comunitária. Nossa espiritualidade não exige que alguém abandone sua identidade para se aproximar de Deus.</p><p>Na ICM, o corpo também é igreja. A diversidade não é um problema a ser corrigido, mas uma expressão da riqueza da criação.</p><h2>Nossa missão continua</h2><p>Queremos ser uma presença cristã que anuncia boas-novas de liberdade, denuncia as estruturas de opressão e contribui para uma sociedade mais justa, plural e solidária.</p><p>Somos parte de uma história que continua sendo escrita por muitas mãos, muitas vozes e muitas experiências de fé.</p><blockquote><p><strong>ICM Brasil. Fé que acolhe. Amor que transforma.</strong></p></blockquote>'),
('nossa-historia', 'Nossa história', 'Uma só comunidade, muitas histórias.',
 '<p><em>Texto-modelo: substitua pelo histórico oficial da ICM no Brasil, com datas e fontes verificadas.</em></p><p>A história das comunidades metropolitanas é feita de pessoas que se recusaram a escolher entre sua fé e quem são.</p>'),
('privacidade', 'Política de privacidade', 'Como tratamos seus dados pessoais, conforme a LGPD.',
 '<p><em>Modelo inicial. Recomenda-se revisão jurídica antes da publicação oficial.</em></p><h2>Quais dados coletamos</h2><p>Coletamos apenas os dados que você nos envia voluntariamente: nome e e-mail para a newsletter, e as informações que você escolher compartilhar nos formulários de contato.</p><h2>Para que usamos</h2><p>Para responder seu contato e, se você consentir, enviar a newsletter. Não vendemos nem compartilhamos seus dados com terceiros para fins comerciais.</p><h2>Dados sensíveis</h2><p>Informações sobre orientação sexual, identidade de gênero, religião e saúde são dados sensíveis. Mensagens enviadas pelo canal de acolhimento são vistas apenas pela equipe pastoral responsável e nunca são publicadas.</p><h2>Estatísticas</h2><p>Contamos visitas às páginas de forma agregada, sem cookies de rastreamento e sem identificar visitantes.</p><h2>Seus direitos</h2><p>Você pode pedir acesso, correção ou exclusão dos seus dados e cancelar a newsletter a qualquer momento pela página de contato.</p>'),
('termos', 'Termos de uso', 'Regras de uso do portal.',
 '<p><em>Modelo inicial. Recomenda-se revisão jurídica.</em></p><p>O conteúdo publicado pelas igrejas locais é de responsabilidade de cada comunidade, sob as diretrizes da ICM Brasil. Conteúdos inadequados podem ser denunciados pelo link presente em cada publicação.</p>');

-- Os horários acima foram escritos em horário de Brasília (UTC-3)
update public.events set starts_at = starts_at + interval '3 hours', ends_at = ends_at + interval '3 hours';
