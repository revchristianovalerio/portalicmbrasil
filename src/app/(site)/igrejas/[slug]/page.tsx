/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MapPin, Mail, Phone, Globe, Clock, User, Camera as Instagram, Users as Facebook, PlayCircle as Youtube, MessageCircle } from "lucide-react";
import { db, publishedPosts, upcomingEvents, type PostCardData, type EventCardData } from "@/lib/queries";
import { Cover } from "@/components/site/Cover";
import { DemoBadge } from "@/components/site/DemoBadge";
import { PostCard, EventCard, EmptyState } from "@/components/site/Cards";
import { ChurchMap } from "@/components/site/ChurchMap";
import { ContactForm, TrackView } from "@/components/site/Forms";
import { VideoEmbed } from "@/components/site/Content";
import { CHURCH_STATUS } from "@/lib/constants";

export const dynamic = "force-dynamic";

async function load(slug: string) {
  const supabase = await db();
  const { data } = await supabase.from("churches").select("*").eq("slug", slug).maybeSingle();
  return data;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const c = await load((await params).slug);
  if (!c) return {};
  return { title: c.name, description: c.tagline ?? c.description ?? undefined, openGraph: { images: c.cover_url ? [c.cover_url] : undefined } };
}

type ServiceTime = { day: string; time: string; label?: string };

export default async function ChurchPage({ params }: { params: Promise<{ slug: string }> }) {
  const church = await load((await params).slug);
  if (!church) notFound();
  const supabase = await db();
  const [{ data: posts }, { data: events }, { data: photos }, { data: videos }] = await Promise.all([
    publishedPosts(supabase).eq("church_id", church.id).limit(6),
    upcomingEvents(supabase).eq("church_id", church.id).limit(6),
    supabase.from("media_items").select("id, url, alt, caption, album:media_albums(title, is_public)").eq("church_id", church.id).eq("kind", "image").order("created_at", { ascending: false }).limit(12),
    supabase.from("media_items").select("id, url, title").eq("church_id", church.id).eq("kind", "video").order("created_at", { ascending: false }).limit(4),
  ]);
  const services = (church.service_times ?? []) as ServiceTime[];
  const social = [
    { href: church.instagram, label: "Instagram", Icon: Instagram },
    { href: church.facebook, label: "Facebook", Icon: Facebook },
    { href: church.youtube, label: "YouTube", Icon: Youtube },
    { href: church.website, label: "Site", Icon: Globe },
  ].filter((s) => s.href);
  const nav = [
    ["sobre", "Sobre"],
    ["cultos", "Cultos"],
    ["noticias", "Notícias"],
    ["agenda", "Agenda"],
    photos?.length ? ["fotos", "Fotos"] : null,
    videos?.length ? ["videos", "Vídeos"] : null,
    ["contato", "Contato"],
  ].filter(Boolean) as [string, string][];

  return (
    <>
      <TrackView churchId={church.id} />
      <section className="relative bg-navy-900 text-white">
        <div className="absolute inset-0 opacity-60"><Cover src={church.cover_url} seed={church.slug} priority /></div>
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/70 to-transparent" />
        <div className="relative mx-auto flex min-h-[420px] max-w-7xl flex-col justify-end px-4 pb-12 pt-32 sm:px-6">
          <nav aria-label="Trilha" className="mb-4 text-sm text-sand-200"><Link href="/igrejas" className="hover:underline">Igrejas</Link> / {church.state}</nav>
          <div className="flex flex-wrap items-end gap-5">
            {church.logo_url && <img src={church.logo_url} alt={`Logotipo ${church.name}`} className="h-20 w-20 rounded-2xl bg-white object-contain p-2" />}
            <div>
              <h1 className="font-display text-5xl font-semibold tracking-tight sm:text-7xl">{church.name}</h1>
              <p className="mt-3 flex flex-wrap items-center gap-2 text-lg text-sand-100">
                <MapPin className="h-5 w-5 text-coral-400" aria-hidden /> {church.city} · {church.state}{church.country !== "Brasil" && ` · ${church.country}`}
                {church.status !== "ativa" && <span className="rounded-full bg-violet-100 px-3 py-0.5 text-sm font-semibold text-violet-700">{CHURCH_STATUS[church.status]}</span>}
                {church.is_demo && <DemoBadge />}
              </p>
            </div>
          </div>
          {church.tagline && <p className="font-display mt-6 max-w-2xl text-2xl text-sand-100">{church.tagline}</p>}
        </div>
      </section>

      <nav aria-label="Seções da igreja" className="sticky top-[73px] z-30 border-b border-sand-200 bg-sand-50/95 backdrop-blur">
        <ul className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 sm:px-6">
          {nav.map(([id, label]) => (
            <li key={id}><a href={`#${id}`} className="block whitespace-nowrap px-3 py-3.5 text-sm font-semibold hover:text-violet-600">{label}</a></li>
          ))}
        </ul>
      </nav>

      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <section id="sobre" className="grid scroll-mt-32 gap-12 py-16 lg:grid-cols-[1.5fr_1fr]">
          <div className="space-y-8">
            {church.is_demo && (
              <p className="rounded-2xl border border-dashed border-coral-600 bg-coral-100 p-4 text-sm text-coral-600">
                Os dados desta página (endereço, liderança, horários e textos) são <strong>fictícios</strong> e servem apenas para demonstrar o portal.
              </p>
            )}
            <div>
              <h2 className="font-display text-3xl font-semibold text-navy-900">Nossa comunidade</h2>
              {church.description && <p className="mt-4 text-lg leading-relaxed">{church.description}</p>}
            </div>
            {church.history && (
              <div>
                <h3 className="font-display text-2xl font-semibold text-navy-900">História</h3>
                <p className="mt-3 text-lg leading-relaxed whitespace-pre-line">{church.history}</p>
              </div>
            )}
            {church.mission && (
              <blockquote className="border-l-4 border-coral-500 pl-6 font-display text-2xl italic leading-snug text-violet-700">{church.mission}</blockquote>
            )}
          </div>
          <aside className="space-y-6 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-sand-200 lg:self-start">
            {church.pastoral_leadership && (
              <p className="flex gap-3"><User className="mt-0.5 h-5 w-5 shrink-0 text-violet-600" aria-hidden /><span><strong className="block">Liderança pastoral</strong>{church.pastoral_leadership}</span></p>
            )}
            {church.address && <p className="flex gap-3"><MapPin className="mt-0.5 h-5 w-5 shrink-0 text-violet-600" aria-hidden /><span><strong className="block">Endereço</strong>{church.address}</span></p>}
            {church.email && <p className="flex gap-3"><Mail className="mt-0.5 h-5 w-5 shrink-0 text-violet-600" aria-hidden /><a href={`mailto:${church.email}`} className="underline">{church.email}</a></p>}
            {church.phone && <p className="flex gap-3"><Phone className="mt-0.5 h-5 w-5 shrink-0 text-violet-600" aria-hidden /><a href={`tel:${church.phone.replace(/\D/g, "")}`}>{church.phone}</a></p>}
            {church.whatsapp && (
              <a href={`https://wa.me/${church.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 rounded-full bg-[#1F7A4D] px-5 py-3 font-semibold text-white">
                <MessageCircle className="h-5 w-5" aria-hidden /> Conversar pelo WhatsApp
              </a>
            )}
            {social.length > 0 && (
              <ul className="flex flex-wrap gap-2">
                {social.map(({ href, label, Icon }) => (
                  <li key={label}>
                    <a href={href!} target="_blank" rel="noopener noreferrer" aria-label={`${label} de ${church.name}`} className="grid h-11 w-11 place-items-center rounded-full border border-sand-300 hover:border-violet-600 hover:text-violet-600">
                      <Icon className="h-5 w-5" aria-hidden />
                    </a>
                  </li>
                ))}
              </ul>
            )}
            {church.latitude && church.longitude && <ChurchMap churches={[church]} height={220} zoom={14} />}
          </aside>
        </section>

        <section id="cultos" className="scroll-mt-32 rounded-3xl bg-navy-900 p-8 text-white sm:p-10">
          <h2 className="font-display text-3xl font-semibold">Dias e horários</h2>
          {services.length ? (
            <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {services.map((s, i) => (
                <li key={i} className="rounded-2xl border border-white/15 bg-white/5 p-5">
                  <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-coral-400"><Clock className="h-4 w-4" aria-hidden />{s.day}</p>
                  <p className="font-display mt-2 text-3xl">{s.time}</p>
                  {s.label && <p className="mt-1 text-sand-200">{s.label}</p>}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sand-200">Entre em contato para saber os horários.</p>
          )}
        </section>

        <section id="noticias" className="scroll-mt-32 py-16">
          <h2 className="font-display mb-8 text-3xl font-semibold text-navy-900">Notícias da comunidade</h2>
          {posts?.length ? (
            <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {(posts as unknown as PostCardData[]).map((p) => <PostCard key={p.id} post={p} />)}
            </div>
          ) : (
            <EmptyState>Ainda não há notícias publicadas por esta comunidade.</EmptyState>
          )}
          {posts && posts.length >= 6 && (
            <p className="mt-8"><Link href={`/noticias?igreja=${church.slug}`} className="font-semibold text-violet-600 hover:underline">Ver todas as notícias →</Link></p>
          )}
        </section>

        <section id="agenda" className="scroll-mt-32 pb-16">
          <h2 className="font-display mb-8 text-3xl font-semibold text-navy-900">Agenda</h2>
          {events?.length ? (
            <div className="grid gap-4 md:grid-cols-2">
              {(events as unknown as EventCardData[]).map((e) => <EventCard key={e.id} event={e} />)}
            </div>
          ) : (
            <EmptyState>Nenhuma atividade agendada no momento.</EmptyState>
          )}
        </section>

        {photos && photos.length > 0 && (
          <section id="fotos" className="scroll-mt-32 pb-16">
            <h2 className="font-display mb-8 text-3xl font-semibold text-navy-900">Galeria de fotos</h2>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {photos.map((p) => (
                <li key={p.id}>
                  <a href={p.url} target="_blank" rel="noopener noreferrer" className="block aspect-square overflow-hidden rounded-2xl">
                    <img src={p.url} alt={p.alt ?? p.caption ?? ""} loading="lazy" className="h-full w-full object-cover transition hover:scale-105" />
                  </a>
                  {p.caption && <p className="mt-1 text-xs text-muted">{p.caption}</p>}
                </li>
              ))}
            </ul>
          </section>
        )}

        {videos && videos.length > 0 && (
          <section id="videos" className="scroll-mt-32 pb-16">
            <h2 className="font-display mb-8 text-3xl font-semibold text-navy-900">Vídeos e transmissões</h2>
            <div className="grid gap-6 md:grid-cols-2">
              {videos.map((v) => (
                <div key={v.id}>
                  <VideoEmbed url={v.url} title={v.title ?? `Vídeo de ${church.name}`} />
                  {v.title && <p className="mt-2 font-semibold">{v.title}</p>}
                </div>
              ))}
            </div>
          </section>
        )}

        <section id="contato" className="grid scroll-mt-32 gap-10 rounded-3xl bg-sand-100 p-8 sm:p-10 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <h2 className="font-display text-3xl font-semibold text-navy-900">Quer conhecer a {church.name}?</h2>
            <p className="mt-4 text-lg text-muted">Mande uma mensagem. A liderança local responde de forma reservada — seus dados não ficam públicos.</p>
          </div>
          <ContactForm kind="igreja" churchId={church.id} />
        </section>
      </div>
    </>
  );
}
