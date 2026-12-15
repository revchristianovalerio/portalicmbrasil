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
('missao-visao-valores', 'Nossa missão, visão e valores', 'Nossa identidade nasce da convicção de que a espiritualidade deve contribuir para a libertação das pessoas, fortalecer os vínculos comunitários e transformar as estruturas que produzem exclusão e desigualdade.',
 '<p>É a partir dessa compreensão que orientamos nossa presença e nossa atuação como Igrejas da Comunidade Metropolitana no Brasil.</p><h2>Nossa missão</h2><p>Promover a oportunidade de conexão das pessoas com Deus, com as outras pessoas e consigo mesmas, a partir de uma espiritualidade libertadora em sintonia com a diversidade que nelas habita, e do espírito comunitário fortalecido pela luta coletiva por justiça social, no âmbito das Igrejas da Comunidade Metropolitana do Brasil.</p><h2>Nossa visão</h2><p>Consolidar a voz profética das Igrejas da Comunidade Metropolitana em todas as unidades federativas do Brasil até 2030, sendo ela reconhecida pela ousadia de denunciar as estruturas sociais de opressão e de anunciar as boas-novas de forma afirmativa, progressista e libertária.</p><h2>Nossos valores</h2><h3>Amor e inclusão radical</h3><p>Afirmamos que todas as pessoas são dignas de amor, respeito e pertencimento. Não estabelecemos condições para reconhecer a dignidade humana.</p><h3>Diversidade</h3><p>Celebramos a pluralidade de identidades, corpos, culturas, histórias, experiências e expressões de espiritualidade.</p><h3>Justiça social</h3><p>Compreendemos que a fé também se manifesta no compromisso com a transformação das estruturas que produzem desigualdade, violência e exclusão.</p><h3>Comunidade</h3><p>Construímos relações de cuidado, solidariedade, participação e responsabilidade compartilhada.</p><h3>Liberdade e diálogo</h3><p>Valorizamos a liberdade de consciência, o pensamento crítico, o diálogo ecumênico e inter-religioso e o respeito às diferentes experiências de fé.</p><h3>Participação</h3><p>Reconhecemos a importância da participação de todas as pessoas na vida comunitária e na construção dos caminhos institucionais.</p><h3>Cuidado e dignidade</h3><p>Promovemos espaços seguros, acolhedores e comprometidos com a dignidade e o bem-estar das pessoas.</p><h3>Esperança e transformação</h3><p>Acreditamos na possibilidade de construir novos futuros e de fazer florescer vida, justiça e liberdade mesmo em contextos de adversidade.</p><p><em>Os valores acima constituem uma formulação editorial proposta para apresentar a identidade da ICM Brasil no portal, devendo ser validados institucionalmente antes de sua publicação como declaração oficial.</em></p>'),
('nossa-historia', 'Nossa história', 'Borboletas tropicais: uma história brasileira de fé, resistência e liberdade',
 '<p>A história das Igrejas da Comunidade Metropolitana no Brasil é feita de encontros, sonhos, desafios, rupturas, recomeços e, sobretudo, de pessoas que ousaram acreditar que a fé cristã poderia ser vivida sem exclusões.</p><p>Nossa caminhada não começou de uma única vez, nem seguiu uma trajetória linear. Foi sendo construída por diferentes pessoas, grupos e comunidades que, em diversos momentos e lugares do país, abriram caminhos para uma experiência cristã afirmativa e inclusiva.</p><p>A metáfora das borboletas tropicais expressa essa trajetória: uma história de transformação, coragem e liberdade, na qual cada comunidade e cada pessoa contribuiu para colorir o jardim da inclusão.</p><h2>Os primeiros movimentos</h2><div data-timeline="1"><div data-timeline-item="1"><h3>1980 | Uma primeira tentativa</h3><p>O livro <em>Borboletas Tropicais: O caminho brasileiro das Igrejas da Comunidade Metropolitana</em>, organizado por Léo Rossetti, registra uma primeira tentativa de iniciar o trabalho da ICM no Brasil, associada à visita do pastor Mojica.</p></div><div data-timeline-item="1"><h3>1991 | Brasília</h3><p>A Reverenda Isabel Pires de Amorim inicia em Brasília uma atuação voltada à organização de pessoas LGBTQIAPN+ na luta por direitos, em um contexto que também abrigava um pequeno grupo ligado à ICM.</p></div><div data-timeline-item="1"><h3>1996 | Rio de Janeiro</h3><p>Raymundo Pereira convida Roberto González, que havia participado da ICM de Buenos Aires, e Thomas Hanks para colaborar na articulação de uma experiência da Comunidade Metropolitana no Rio de Janeiro.</p></div><div data-timeline-item="1"><h3>1997 | São Paulo</h3><p>Tem início o trabalho do grupo Outras Ovelhas, em São Paulo, após atividades desenvolvidas na Universidade de São Paulo pelo padre José Trasferetti e pelo reverendo Nehemias Marien.</p></div><div data-timeline-item="1"><h3>1998 | Novas lideranças</h3><p>Victor Orellana e Luiz Fernando Guarupe são ordenados. Guarupe inicia a ICM Emaús, enquanto Orellana começa a experiência da Igreja Cristã Acalanto.</p></div></div><h2>A presença da ICM ganha força no Brasil</h2><div data-timeline="1"><div data-timeline-item="1"><h3>2003 | A primeira Conferência Nacional</h3><p>A realização da primeira Conferência Nacional da ICM, no Othon Palace, em Copacabana, no Rio de Janeiro, com a presença do bispo Armando Sanchez, representa um marco para a articulação da fraternidade no Brasil.</p><p>Nesse período também surgem experiências e grupos em diferentes localidades, ampliando as possibilidades de implantação da ICM no país.</p></div><div data-timeline-item="1"><h3>2004 | A segunda Conferência Nacional</h3><p>A segunda conferência conta com a presença de Troy Perry e do bispo Donald Eastman, fortalecendo os vínculos entre as comunidades brasileiras e a fraternidade internacional.</p></div><div data-timeline-item="1"><h3>2005 | A primeira comunidade oficialmente afiliada</h3><p>Em 27 de novembro de 2005, a ICM Niterói realiza sua cerimônia de filiação oficial à Fraternidade. Esse acontecimento constitui um marco importante na presença institucional da ICM no Brasil.</p></div><div data-timeline-item="1"><h3>2006 | Expansão e formação</h3><p>O ano é marcado pela presença das lideranças internacionais Darlene Garner e Nancy Wilson no Brasil, pelo fortalecimento da ICM Betel e pelo surgimento de comunidades e grupos em diferentes regiões.</p><p>Vitória, Belo Horizonte, São Paulo, Fortaleza e Teresina passam a integrar esse movimento de expansão. Também surgem grupos em Salvador, São Luís e Brasília.</p><p>Entre novembro e dezembro, São Paulo recebe a primeira Jornada de Formação de Lideranças da ICM Brasil, com participação de lideranças nacionais e internacionais. A iniciativa representa um passo fundamental para a consolidação da presença da fraternidade no país.</p></div><div data-timeline-item="1"><h3>2007 | Caminhos e experiências diferentes</h3><p>A história da ICM brasileira também foi marcada por mudanças institucionais. A Comunidade Betel, no Rio de Janeiro, interrompe seu processo de filiação à fraternidade e passa a desenvolver suas atividades de forma independente, mantendo proximidade teológica e programática com a proposta inclusiva da ICM.</p><p>Em São Paulo, a comunidade amplia sua atuação pública em defesa dos direitos LGBTQIAPN+, participando de mobilizações e atividades relacionadas à igualdade.</p></div></div><h2>Fé, direitos e presença pública</h2><div data-timeline="1"><div data-timeline-item="1"><h3>2008 | Casamento igualitário e consolidação</h3><p>Em 24 de maio, a ICM São Paulo realiza uma celebração coletiva de casamentos no Sindicato dos Químicos, tornando visível a reivindicação pelo reconhecimento dos vínculos afetivos entre pessoas do mesmo sexo.</p><p>No mesmo ano, a ICM São Paulo e a ICM Belo Horizonte são oficialmente filiadas à fraternidade. A filiação da comunidade paulistana acontece junto à ordenação do Rev. Cristiano Valério, que assume a coordenação nacional de implantação da ICM no Brasil.</p><p>Também acontece a segunda Jornada de Formação de Lideranças, em Sabará, Minas Gerais.</p></div><div data-timeline-item="1"><h3>2009 | Formação, celebração e mobilização</h3><p>As comunidades ampliam sua participação em eventos públicos, palestras, paradas LGBTQIA+ e atividades de formação teológica. São Paulo realiza uma nova edição do casamento coletivo e promove seminários sobre Teologia Inclusiva.</p><p>O Retiro de Páscoa também começa a se consolidar como espaço de encontro e integração entre as comunidades brasileiras.</p></div><div data-timeline-item="1"><h3>2010 | Uma caminhada nacional</h3><p>O Retiro de Páscoa assume caráter nacional, fortalecendo a integração entre as igrejas.</p><p>A ICM amplia sua presença no debate público sobre diversidade sexual e direitos humanos. Em São Paulo, representantes da comunidade passam a integrar o Conselho de Atenção à Diversidade Sexual do município.</p><p>A ICM Betel retorna ao processo de filiação, e a ICM Fortaleza também se integra oficialmente à fraternidade.</p></div><div data-timeline-item="1"><h3>2011 | Organização e novos ministérios</h3><p>O Retiro Nacional de Páscoa acontece em Ribeirão Pires e reúne lideranças de diferentes comunidades. O período também é marcado pelo fortalecimento da articulação nacional e pela criação de iniciativas voltadas à população negra e à promoção da justiça social.</p><p>A ICM São Paulo realiza novas celebrações coletivas de casamento, e surgem experiências de missão e cuidado comunitário em outras localidades.</p></div><div data-timeline-item="1"><h3>2012 | Mulheres, memória e liderança</h3><p>A criação da ICM Delas fortalece a participação e o protagonismo das mulheres na vida da igreja.</p><p>O período também é marcado pelo lançamento do livro <em>Nossa Tribo</em>, pela visita da bispa moderadora Nancy Wilson e pela instalação de Héctor Gutiérrez como bispo.</p></div><div data-timeline-item="1"><h3>2013 | Uma década de caminhada</h3><p>Dez anos depois da primeira Conferência Nacional, a ICM celebra sua trajetória e continua ampliando sua presença no país.</p><p>Surgem novas experiências comunitárias, como a ICM Baixada Fluminense e a ICM Teresina. As comunidades também participam das mobilizações sociais de junho de 2013, reafirmando a relação entre espiritualidade, cidadania e justiça social.</p></div><div data-timeline-item="1"><h3>2014 | Formação e teologia</h3><p>O período é marcado por novas iniciativas de formação de lideranças e pela presença das bispas Mona West e Pat Bumgardner.</p><p>Temas como teologia queer, formação ministerial, planejamento, protagonismo das mulheres e justiça global ganham espaço nas reflexões e atividades da ICM brasileira.</p></div><div data-timeline-item="1"><h3>2015 | Direitos humanos e novas vozes</h3><p>O Retiro Nacional de Páscoa acontece em Santa Luzia, Minas Gerais, com participação da ICM João Pessoa.</p><p>É criada a Comissão de Direitos Humanos da ICM Brasil, como expressão organizada do compromisso da igreja com a defesa da dignidade humana e o enfrentamento ao racismo, à lesbofobia, à transfobia, à homofobia e à intolerância religiosa.</p><p>O período também é marcado pelo fortalecimento da presença e da participação de lideranças trans nas comunidades.</p></div><div data-timeline-item="1"><h3>2016 | Diversidade e novas expressões ministeriais</h3><p>A caminhada continua com atividades de formação, iniciativas do PAD, realização do Culto Queer e publicação de relatório da Comissão de Direitos Humanos.</p><p>Na ICM São Paulo, ganha destaque o trabalho ministerial com pessoas surdas e a ordenação de diáconos surdos. O pastor Marcos Lord e sua persona drag Luandha Perón recebem reconhecimento por sua atuação.</p><p>Uma delegação brasileira participa da Conferência Geral da ICM no Canadá.</p></div></div><h2>Uma história que continua</h2><p>A trajetória registrada em <em>Borboletas Tropicais</em> chega até 2016, mas a história das Igrejas da Comunidade Metropolitana no Brasil não termina ali.</p><p>Nossa caminhada continua sendo construída pelas comunidades, pelas lideranças, pelas pessoas que chegam, pelas que permanecem e por aquelas que abriram caminhos para que outras pudessem encontrar um lugar de pertencimento.</p><p>Atualmente, a ICM Brasil se organiza por meio de duas redes, reunindo comunidades locais autônomas que seguem construindo sua presença e sua missão em diferentes realidades.</p><p>Nossa história não é apenas uma sequência de datas e acontecimentos. É a memória de pessoas que transformaram suas experiências de fé em acolhimento, resistência, celebração e luta por direitos.</p><p>Somos parte de uma história que continua florescendo.</p><blockquote><p><strong>Muitas histórias. Muitas comunidades. Uma caminhada de amor e liberdade.</strong></p></blockquote>'),
('memoria-em-imagens', 'Memória em imagens', 'Nossa história também tem rostos',
 '<p>Uma história não é feita apenas de datas, documentos e acontecimentos. Ela é feita de pessoas. De encontros que se transformaram em amizade, de celebrações que fortaleceram a fé, de lideranças que abriram caminhos e de comunidades que construíram, juntas, uma experiência de igreja comprometida com a vida e a liberdade.</p><p>Este espaço reúne registros fotográficos de momentos importantes da caminhada das Igrejas da Comunidade Metropolitana no Brasil.</p><p>São imagens de encontros, retiros, celebrações, ordenações, manifestações públicas, atividades comunitárias e acontecimentos que marcaram nossa trajetória.</p><p>Cada fotografia é uma janela para a memória. Cada rosto nos recorda que a história da ICM foi e continua sendo construída por pessoas reais, com suas histórias, seus sonhos, suas lutas e sua fé.</p><p>Preservar essa memória é reconhecer o trabalho de quem veio antes de nós e oferecer às próximas gerações a oportunidade de conhecer as raízes dessa caminhada.</p><blockquote><p><strong>A história continua. E cada pessoa faz parte dela.</strong></p></blockquote><h2>Consulte nosso acervo fotográfico</h2><p>Confira os álbuns históricos das Igrejas da Comunidade Metropolitana do Brasil no Flickr.</p><p><a href="https://www.flickr.com/photos/icmsp/albums/with/72157629792814955">Ver álbuns históricos da ICM Brasil</a></p>'),
('privacidade', 'Política de privacidade', 'Como tratamos seus dados pessoais, conforme a LGPD.',
 '<p><em>Modelo inicial. Recomenda-se revisão jurídica antes da publicação oficial.</em></p><h2>Quais dados coletamos</h2><p>Coletamos apenas os dados que você nos envia voluntariamente: nome e e-mail para a newsletter, e as informações que você escolher compartilhar nos formulários de contato.</p><h2>Para que usamos</h2><p>Para responder seu contato e, se você consentir, enviar a newsletter. Não vendemos nem compartilhamos seus dados com terceiros para fins comerciais.</p><h2>Dados sensíveis</h2><p>Informações sobre orientação sexual, identidade de gênero, religião e saúde são dados sensíveis. Mensagens enviadas pelo canal de acolhimento são vistas apenas pela equipe pastoral responsável e nunca são publicadas.</p><h2>Estatísticas</h2><p>Contamos visitas às páginas de forma agregada, sem cookies de rastreamento e sem identificar visitantes.</p><h2>Seus direitos</h2><p>Você pode pedir acesso, correção ou exclusão dos seus dados e cancelar a newsletter a qualquer momento pela página de contato.</p>'),
('termos', 'Termos de uso', 'Regras de uso do portal.',
 '<p><em>Modelo inicial. Recomenda-se revisão jurídica.</em></p><p>O conteúdo publicado pelas igrejas locais é de responsabilidade de cada comunidade, sob as diretrizes da ICM Brasil. Conteúdos inadequados podem ser denunciados pelo link presente em cada publicação.</p>');

-- Os horários acima foram escritos em horário de Brasília (UTC-3)
update public.events set starts_at = starts_at + interval '3 hours', ends_at = ends_at + interval '3 hours';
