# Portal ICM Brasil

Portal nacional colaborativo das Igrejas da Comunidade Metropolitana do Brasil.
*Uma só comunidade, muitas histórias, um amor que não exclui ninguém.*

## O que existe

**Site público**: página inicial editorial, diretório de igrejas com mapa interativo, página de cada igreja
(apresentação, história, liderança, horários, contatos, notícias, agenda, fotos, vídeos e formulário de contato),
notícias com filtros (igreja, estado, categoria, data), agenda nacional (mês e lista, com filtros), biblioteca
**Fé, Diversidade e Espiritualidade**, espaço **Você tem lugar aqui** com canal de contato confidencial,
central de comunicados, vídeos, busca geral, páginas institucionais, newsletter com consentimento,
denúncia de conteúdo, compartilhamento em redes sociais, SEO (metadados, sitemap, robots).

**Painel (`/painel`)**: editor visual de textos (fotos, links, vídeos do YouTube), rascunhos, publicação programada,
fluxo de aprovação, eventos, biblioteca de mídia com álbuns, dados da igreja, equipe e convites, comunicados para todas
ou algumas igrejas com confirmação de leitura, mensagens recebidas, denúncias, newsletter (exportação CSV),
usuários e administração nacional, páginas institucionais, estatísticas por igreja e nacionais, registro de atividades.

## Perfis de acesso

| Perfil | Pode |
|---|---|
| Administração nacional | Tudo: igrejas, usuários, conteúdo nacional, moderação, comunicados, páginas, estatísticas |
| Administração da igreja | Dados da própria igreja, equipe, publicar, aprovar, mensagens recebidas pela igreja |
| Editor(a) da igreja | Criar e editar conteúdo da própria igreja; se a igreja exigir, envia para aprovação |
| Visitante | Ler e pesquisar o conteúdo público, enviar mensagens e se inscrever na newsletter |

As regras ficam **no banco de dados** (Row Level Security do Postgres), não só na tela: uma igreja não consegue
editar, excluir ou enviar arquivos para outra, mesmo acessando a API diretamente. `scripts/test-rls.mjs` comprova isso.

## Tecnologia

- Next.js 16 (App Router, Server Actions) + Tailwind CSS 4
- Supabase: Postgres + RLS, Auth (senhas com bcrypt, convites e recuperação por e-mail), Storage
- Tiptap (editor visual), Leaflet + OpenStreetMap/CARTO (mapa)

Estrutura: `supabase/migrations` (esquema e permissões), `supabase/seed.sql` (demonstração fictícia),
`src/app/(site)` (site público), `src/app/painel` (painel), `src/components`, `src/lib`.

## Rodar localmente

Requisitos: Node 20+, Docker.

```bash
npm install
npx supabase start            # sobe banco, auth e storage locais
cp .env.example .env.local    # preencha com os valores que o comando acima mostra
npx supabase db reset         # cria o esquema e carrega a demonstração fictícia
npm run dev                   # http://localhost:3000
```

Contas fictícias (senha `icm-demo-2026`): `nacional@demo.icm.br`, `sp.admin@demo.icm.br`,
`sp.editor@demo.icm.br`, `cabedelo.admin@demo.icm.br`. E-mails locais aparecem em http://127.0.0.1:54324.

Testes de permissão: `set -a; . ./.env.local; set +a; node scripts/test-rls.mjs`

## Colocar no ar

1. **Supabase**: crie um projeto (região São Paulo). Rode `npx supabase link --project-ref <ref>` e
   `npx supabase db push` para aplicar as migrações. **Não** rode o `seed.sql` em produção.
2. **Auth** (painel do Supabase → Authentication):
   - URL Configuration: Site URL = domínio do portal; Redirect URLs = `https://SEU-DOMINIO/**`.
   - Desative “Allow new users to sign up” (contas só por convite).
   - Templates de e-mail: traduza para português (convite, recuperação de senha).
   - SMTP próprio (ex.: Resend, Brevo) para envio confiável de e-mails.
3. **Vercel**: importe o repositório e configure as variáveis de `.env.example`
   (`SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `SITE_URL`), sem o prefixo
   `NEXT_PUBLIC_`. Todas são lidas no servidor. Só o endereço e a chave **publicável** são entregues ao
   navegador, pelo layout, porque o envio de arquivos e a confirmação de convites precisam deles; essa chave
   é feita para ser pública e os dados são protegidos pelo RLS. `SUPABASE_SERVICE_ROLE_KEY` nunca sai do
   servidor. Os nomes antigos com `NEXT_PUBLIC_` continuam aceitos. Confira em `/api/saude`.
4. **Primeira pessoa administradora**: `node scripts/criar-admin.mjs email@icm.org "Nome"`.
5. **Backups**: o plano Pro do Supabase faz backups diários automáticos (recomendado). No plano gratuito,
   agende `supabase db dump` semanalmente.

## LGPD e privacidade

- Mensagens de contato e acolhimento nunca são públicas: só a liderança destinatária e o nacional leem.
- Newsletter guarda o texto e a data do consentimento; exclusão a pedido pelo painel.
- Estatísticas agregadas por página e dia, sem cookies de rastreamento e sem dados de visitantes.
- Registro de atividades administrativas (quem criou, alterou ou excluiu o quê).
- Revisar a política de privacidade e os termos com assessoria jurídica antes do lançamento.

## Próximas fases sugeridas

Integração automática com feeds do Instagram/YouTube, envio da newsletter pelo próprio painel, comentários com
moderação, versões em outros idiomas (estrutura pronta para i18n), doações com plataforma de pagamentos certificada.
