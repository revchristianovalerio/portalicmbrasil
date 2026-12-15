import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarPlus, Clock, MapPin, Video, Ticket } from "lucide-react";
import { db } from "@/lib/queries";
import { Cover } from "@/components/site/Cover";
import { DemoBadge } from "@/components/site/DemoBadge";
import { RichText, ShareBar } from "@/components/site/Content";
import { EVENT_CATEGORIES } from "@/lib/constants";
import { formatDate, formatTime } from "@/lib/format";

export const dynamic = "force-dynamic";

async function load(slug: string) {
  const supabase = await db();
  const { data } = await supabase.from("events").select("*, church:churches(id, name, slug, city, state)").eq("slug", slug).maybeSingle();
  return data;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const e = await load((await params).slug);
  return e ? { title: e.title, description: e.excerpt ?? undefined } : {};
}

function gcal(e: { title: string; starts_at: string; ends_at: string | null; location_name: string | null; city: string | null; excerpt: string | null }) {
  const f = (d: string) => new Date(d).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const end = e.ends_at ?? new Date(new Date(e.starts_at).getTime() + 2 * 3600 * 1000).toISOString();
  const p = new URLSearchParams({ action: "TEMPLATE", text: e.title, dates: `${f(e.starts_at)}/${f(end)}`, details: e.excerpt ?? "", location: [e.location_name, e.city].filter(Boolean).join(", ") });
  return `https://calendar.google.com/calendar/render?${p}`;
}

export default async function EventPage({ params }: { params: Promise<{ slug: string }> }) {
  const e = await load((await params).slug);
  if (!e) notFound();
  const cancelled = e.status === "cancelled";
  return (
    <article data-edit-href={`/painel/eventos/${e.id}`}>
      <div className="mx-auto max-w-6xl px-4 pt-12 sm:px-6">
        <nav aria-label="Trilha" className="mb-6 text-sm text-muted"><Link href="/agenda" className="hover:underline">Agenda</Link> / {EVENT_CATEGORIES[e.category]}</nav>
        {cancelled && <p className="mb-4 rounded-xl bg-coral-600 px-4 py-3 font-semibold text-white" role="status">Este evento foi cancelado.</p>}
        <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-coral-600">
              {EVENT_CATEGORIES[e.category]} · {e.church ? <Link href={`/igrejas/${e.church.slug}`} className="hover:underline">{e.church.name}</Link> : "Evento nacional"}
            </p>
            <h1 className="font-display mt-3 text-4xl font-semibold leading-tight text-navy-900 sm:text-6xl">{e.title}</h1>
            {e.excerpt && <p className="mt-4 text-xl text-muted">{e.excerpt}</p>}
            {e.is_demo && <DemoBadge className="mt-4" />}
            <div className="mt-8 aspect-[16/9] overflow-hidden rounded-3xl"><Cover src={e.cover_url} alt={e.cover_alt} seed={e.slug} priority /></div>
            <div className="mt-10"><RichText html={e.description_html} /></div>
            <div className="mt-10"><ShareBar path={`/agenda/${e.slug}`} title={e.title} /></div>
          </div>
          <aside className="space-y-5 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-sand-200 lg:sticky lg:top-28 lg:self-start">
            <p className="flex gap-3"><Clock className="mt-0.5 h-5 w-5 shrink-0 text-violet-600" aria-hidden />
              <span><strong className="block capitalize">{formatDate(e.starts_at, { weekday: "long", day: "2-digit", month: "long", year: "numeric" })}</strong>
                {formatTime(e.starts_at)}{e.ends_at && ` até ${formatDate(e.ends_at, { day: "2-digit", month: "short" })} ${formatTime(e.ends_at)}`} (horário de Brasília)</span>
            </p>
            {(e.location_name || e.city) && (
              <p className="flex gap-3"><MapPin className="mt-0.5 h-5 w-5 shrink-0 text-violet-600" aria-hidden />
                <span>{e.location_name}{e.address && <><br />{e.address}</>}{e.city && <><br />{e.city}{e.state && ` · ${e.state}`}</>}</span>
              </p>
            )}
            <div className="grid gap-2">
              {e.online_url && !cancelled && (
                <a href={e.online_url} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 rounded-full bg-navy-900 px-5 py-3 font-semibold text-white"><Video className="h-5 w-5" aria-hidden />Assistir online</a>
              )}
              {e.registration_url && !cancelled && (
                <a href={e.registration_url} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 rounded-full bg-coral-600 px-5 py-3 font-semibold text-white"><Ticket className="h-5 w-5" aria-hidden />Fazer inscrição</a>
              )}
              {!cancelled && (
                <a href={gcal(e)} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 rounded-full border border-navy-900 px-5 py-3 font-semibold"><CalendarPlus className="h-5 w-5" aria-hidden />Adicionar à minha agenda</a>
              )}
            </div>
          </aside>
        </div>
      </div>
    </article>
  );
}
