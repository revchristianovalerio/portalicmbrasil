import Link from "next/link";
import { ArrowRight, Megaphone, Heart } from "lucide-react";
import { db, publishedPosts, upcomingEvents, type PostCardData, type EventCardData } from "@/lib/queries";
import { PostCard, EventCard, ChurchCard, SectionHeading, EmptyState, type ChurchCardData } from "@/components/site/Cards";
import { Cover } from "@/components/site/Cover";
import { ChurchMap } from "@/components/site/ChurchMap";
import { DemoBadge } from "@/components/site/DemoBadge";
import { COMMUNIQUE_KINDS, SITE } from "@/lib/constants";
import { formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function Home() {
  const supabase = await db();
  const [news, library, events, churches, communiques] = await Promise.all([
    publishedPosts(supabase).eq("section", "noticias").limit(7),
    publishedPosts(supabase).eq("section", "biblioteca").limit(4),
    upcomingEvents(supabase).eq("status", "published").limit(8),
    supabase.from("churches").select("id, slug, name, city, state, country, status, tagline, description, cover_url, logo_url, is_demo, latitude, longitude").neq("status", "inativa").order("name"),
    supabase.from("communiques").select("slug, title, kind, is_urgent, published_at, is_demo").eq("status", "published").eq("is_public", true).order("is_urgent", { ascending: false }).order("published_at", { ascending: false }).limit(3),
  ]);
  const posts = (news.data ?? []) as unknown as PostCardData[];
  const featured = posts.find((p) => p.is_featured) ?? posts[0];
  const others = posts.filter((p) => p !== featured).slice(0, 4);
  const evs = (events.data ?? []) as unknown as EventCardData[];
  const nationalEvents = evs.filter((e) => !e.church).slice(0, 2);
  const otherEvents = evs.filter((e) => !nationalEvents.includes(e)).slice(0, 4);
  const churchList = (churches.data ?? []) as (ChurchCardData & { latitude: number | null; longitude: number | null })[];
  const lib = (library.data ?? []) as unknown as PostCardData[];
  const collage = [...posts, ...lib].slice(0, 4);

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden bg-navy-900 text-white">
        <div aria-hidden className="absolute -left-40 -top-40 h-[32rem] w-[32rem] rounded-full bg-cyan-500/30 blur-3xl" />
        <div aria-hidden className="absolute -bottom-48 right-0 h-[28rem] w-[28rem] rounded-full bg-magenta-500/30 blur-3xl" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 md:py-24 lg:grid-cols-[1.15fr_1fr]">
          <div>
            <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 py-1.5 text-sm text-sand-100">
              <span className="h-2 w-2 rounded-full bg-coral-400" aria-hidden /> Igrejas da Comunidade Metropolitana do Brasil
            </p>
            <h1 className="font-display text-5xl font-semibold leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl">
              Fé que acolhe.
              <br />
              <span className="pride-text">Amor que transforma.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-sand-100 sm:text-xl">
              Uma comunidade cristã radicalmente inclusiva, onde todas as pessoas podem viver sua espiritualidade com liberdade, dignidade e inteireza.
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <Link href="/sobre" className="rounded-full bg-white px-6 py-3.5 font-semibold text-navy-900 transition hover:bg-sand-100">
                Conheça a ICM
              </Link>
              <Link href="/igrejas" className="rounded-full bg-coral-600 px-6 py-3.5 font-semibold text-white transition hover:bg-coral-500">
                Encontre uma igreja
              </Link>
              <Link href="/voce-tem-um-lugar-aqui" className="rounded-full border border-white/40 px-6 py-3.5 font-semibold text-white transition hover:bg-white/10">
                Faça parte desta comunidade
              </Link>
            </div>
          </div>
          <div className="grid grid-cols-6 grid-rows-6 gap-3 sm:gap-4 aspect-square max-h-[540px]" aria-hidden>
            {[
              "col-span-4 row-span-4",
              "col-span-2 row-span-3",
              "col-span-2 row-span-3",
              "col-span-4 row-span-2",
            ].map((cls, i) => (
              <div key={i} className={`${cls} overflow-hidden rounded-3xl ring-1 ring-white/10`}>
                <Cover src={collage[i]?.cover_url} seed={collage[i]?.slug ?? `hero-${i}`} priority={i === 0} />
              </div>
            ))}
          </div>
        </div>
        <div className="pride-line" />
      </section>

      {/* COMUNICADOS */}
      {communiques.data && communiques.data.length > 0 && (
        <section aria-labelledby="comunicados-titulo" className="border-b border-sand-200 bg-white">
          <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-5 sm:px-6 md:flex-row md:items-center">
            <h2 id="comunicados-titulo" className="flex shrink-0 items-center gap-2 text-sm font-bold uppercase tracking-[0.14em] text-violet-700">
              <Megaphone className="h-5 w-5" aria-hidden /> Comunicados
            </h2>
            <ul className="flex flex-1 flex-col gap-2 md:flex-row md:gap-6">
              {communiques.data.map((c) => (
                <li key={c.slug} className="min-w-0 flex-1">
                  <Link href={`/comunicados/${c.slug}`} className="group block">
                    <span className="text-xs font-semibold uppercase tracking-wide text-muted">
                      {c.is_urgent && <span className="mr-2 rounded bg-coral-600 px-1.5 py-0.5 text-white">Urgente</span>}
                      {COMMUNIQUE_KINDS[c.kind]} · {formatDate(c.published_at, { day: "2-digit", month: "short" })}
                      {c.is_demo && " · fictício"}
                    </span>
                    <span className="mt-0.5 block truncate font-semibold text-navy-900 group-hover:underline">{c.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <Link href="/comunicados" className="shrink-0 text-sm font-semibold text-violet-600 hover:underline">Central de comunicados →</Link>
          </div>
        </section>
      )}

      {/* NOTÍCIAS */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6" aria-labelledby="noticias">
        <SectionHeading eyebrow="Notícias e acontecimentos" title="O que está acontecendo" href="/noticias" linkLabel="Todas as notícias" />
        <span id="noticias" className="sr-only">Notícias</span>
        {featured ? (
          <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr]">
            <PostCard post={featured} size="lg" priority />
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-1 lg:gap-6">
              {others.map((p) => (
                <div key={p.id} className="lg:[&_article]:grid lg:[&_article]:grid-cols-[140px_1fr] lg:[&_article]:gap-x-4 lg:[&_article>div:first-child]:row-span-4 lg:[&_article>div:first-child]:aspect-square">
                  <PostCard post={p} size="sm" />
                </div>
              ))}
            </div>
          </div>
        ) : (
          <EmptyState>As primeiras notícias aparecerão aqui.</EmptyState>
        )}
      </section>

      {/* AGENDA */}
      <section className="bg-sand-100 py-20" aria-labelledby="agenda-titulo">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div id="agenda-titulo">
            <SectionHeading eyebrow="Agenda nacional" title="Próximos encontros" href="/agenda" linkLabel="Ver calendário" />
          </div>
          <div className="grid gap-8 lg:grid-cols-[1fr_1.2fr]">
            <div className="space-y-6">
              {nationalEvents.map((e) => (
                <article key={e.id} className="group relative overflow-hidden rounded-3xl bg-navy-900 text-white">
                  <div className="aspect-[16/7] opacity-90"><Cover src={e.cover_url} seed={e.slug} /></div>
                  <div className="p-6">
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-coral-400">Destaque nacional · {formatDate(e.starts_at)}</p>
                    <h3 className="font-display mt-2 text-2xl font-semibold">
                      <Link href={`/agenda/${e.slug}`} className="after:absolute after:inset-0 hover:underline">{e.title}</Link>
                    </h3>
                    {e.excerpt && <p className="mt-2 text-sand-200">{e.excerpt}</p>}
                    {e.is_demo && <DemoBadge className="mt-3" />}
                  </div>
                </article>
              ))}
            </div>
            <div className="space-y-4">
              {otherEvents.length ? otherEvents.map((e) => <EventCard key={e.id} event={e} />) : <EmptyState>Nenhum evento agendado.</EmptyState>}
            </div>
          </div>
        </div>
      </section>

      {/* IGREJAS */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6" aria-labelledby="igrejas-titulo">
        <div id="igrejas-titulo">
          <SectionHeading eyebrow="Conheça nossas igrejas" title="Uma rede, muitas comunidades" href="/igrejas" linkLabel="Diretório completo" />
        </div>
        <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr]">
          <ChurchMap churches={churchList} height={520} />
          <div className="grid gap-6 sm:grid-cols-2">
            {churchList.slice(0, 4).map((c) => <ChurchCard key={c.id} church={c} />)}
          </div>
        </div>
      </section>

      {/* VOCÊ TEM LUGAR AQUI */}
      <section className="relative overflow-hidden bg-violet-700 text-white" aria-labelledby="acolhimento-titulo">
        <div aria-hidden className="absolute -right-24 top-0 h-96 w-96 rounded-full bg-coral-500/40 blur-3xl" />
        <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.16em] text-coral-100">Espaço de acolhimento LGBTQIAPN+</p>
            <h2 id="acolhimento-titulo" className="font-display text-5xl font-semibold leading-tight sm:text-6xl">Você tem um lugar aqui.</h2>
            <p className="mt-6 max-w-xl text-lg text-violet-100">
              Se você é LGBTQIAPN+ e procura uma comunidade cristã onde possa viver sua fé sem esconder quem é, saiba: Deus não exclui ninguém, e nós também não.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/voce-tem-um-lugar-aqui" className="rounded-full bg-white px-6 py-3.5 font-semibold text-violet-700 hover:bg-sand-100">
                Conheça o espaço
              </Link>
              <Link href="/voce-tem-um-lugar-aqui#conversar" className="inline-flex items-center gap-2 rounded-full border border-white/50 px-6 py-3.5 font-semibold hover:bg-white/10">
                <Heart className="h-4 w-4" aria-hidden /> Conversar com uma liderança
              </Link>
            </div>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2">
            {["Cristianismo e diversidade sexual", "Fé depois da exclusão religiosa", "Pessoas trans e não binárias", "Famílias LGBTQIAPN+", "Espiritualidade e saúde emocional", "Perguntas frequentes"].map((t) => (
              <li key={t} className="rounded-2xl border border-white/15 bg-white/5 p-5 font-display text-xl">{t}</li>
            ))}
          </ul>
        </div>
      </section>

      {/* INSPIRAÇÃO */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6" aria-labelledby="inspiracao-titulo">
        <div id="inspiracao-titulo">
          <SectionHeading eyebrow="Conteúdo para inspiração" title="Fé, Diversidade e Espiritualidade" href="/biblioteca" linkLabel="Abrir a biblioteca" />
        </div>
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {lib.map((p) => <PostCard key={p.id} post={p} />)}
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 text-center sm:px-6">
        <p className="font-display text-3xl leading-snug text-navy-900 sm:text-4xl">“{SITE.motto}”</p>
        <Link href="/igrejas" className="mt-8 inline-flex items-center gap-2 font-semibold text-violet-600 hover:underline">
          Encontre a comunidade mais perto de você <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      </section>
    </>
  );
}
