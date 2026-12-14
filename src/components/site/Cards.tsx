import Link from "next/link";
import { CalendarDays, MapPin, Video, Clock } from "lucide-react";
import { Cover } from "./Cover";
import { DemoBadge } from "./DemoBadge";
import { formatDate, formatTime, dayParts } from "@/lib/format";
import { EVENT_CATEGORIES, SECTION_CATEGORIES, SECTION_PATHS, FORMATS, CHURCH_STATUS } from "@/lib/constants";
import type { PostCardData, EventCardData } from "@/lib/queries";

export function postHref(p: { section: string; slug: string }) {
  return `${SECTION_PATHS[p.section] ?? "/noticias"}/${p.slug}`;
}

export function categoryLabel(section: string, category: string) {
  return SECTION_CATEGORIES[section]?.[category] ?? category;
}

export function PostCard({ post, size = "md", priority = false }: { post: PostCardData; size?: "lg" | "md" | "sm"; priority?: boolean }) {
  const href = postHref(post);
  const lg = size === "lg";
  return (
    <article className="group relative flex flex-col">
      <div className={`overflow-hidden rounded-2xl bg-sand-200 ${lg ? "aspect-[16/10]" : "aspect-[4/3]"}`}>
        <Cover
          src={post.cover_url}
          alt={post.cover_alt}
          seed={post.slug}
          priority={priority}
          className="transition duration-500 group-hover:scale-[1.03]"
        />
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold uppercase tracking-[0.12em]">
        <span className="text-coral-600">{categoryLabel(post.section, post.category)}</span>
        {post.section === "biblioteca" && post.format !== "texto" && <span className="text-violet-600">{FORMATS[post.format]}</span>}
        <span className="text-muted">{post.church ? post.church.name : "ICM do Brasil · Nacional"}</span>
      </div>
      <h3 className={`font-display mt-2 font-semibold leading-tight text-navy-900 ${lg ? "text-3xl sm:text-4xl" : size === "sm" ? "text-lg" : "text-xl"}`}>
        <Link href={href} className="after:absolute after:inset-0 hover:underline decoration-coral-500 decoration-2 underline-offset-4">
          {post.title}
        </Link>
      </h3>
      {size !== "sm" && post.excerpt && <p className={`mt-2 text-muted ${lg ? "text-lg" : ""} line-clamp-3`}>{post.excerpt}</p>}
      <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-muted">
        <time dateTime={post.published_at}>{formatDate(post.published_at)}</time>
        {post.is_demo && <DemoBadge />}
      </div>
    </article>
  );
}

export function EventCard({ event, compact = false }: { event: EventCardData; compact?: boolean }) {
  const d = dayParts(event.starts_at);
  const cancelled = event.status === "cancelled";
  return (
    <article className="group relative flex gap-4 rounded-2xl border border-sand-200 bg-white p-4 transition hover:border-violet-500 hover:shadow-md">
      <div className={`flex w-16 shrink-0 flex-col items-center justify-center rounded-xl py-2 text-center ${event.church ? "bg-sand-100 text-navy-900" : "bg-navy-900 text-white"}`}>
        <span className="font-display text-3xl font-semibold leading-none">{d.day}</span>
        <span className="text-xs font-semibold uppercase tracking-wider">{d.month}</span>
      </div>
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-violet-600">
          {EVENT_CATEGORIES[event.category] ?? event.category}
          {!event.church && <span className="ml-2 rounded-full bg-coral-100 px-2 py-0.5 text-coral-600">Nacional</span>}
        </p>
        <h3 className={`font-display mt-1 font-semibold leading-snug text-navy-900 ${compact ? "text-lg" : "text-xl"}`}>
          <Link href={`/agenda/${event.slug}`} className="after:absolute after:inset-0 hover:underline">
            {cancelled && <span className="mr-2 text-coral-600">[Cancelado]</span>}
            {event.title}
          </Link>
        </h3>
        <ul className="mt-2 space-y-1 text-sm text-muted">
          <li className="flex items-center gap-1.5"><Clock className="h-4 w-4" aria-hidden /> <span><span className="capitalize">{d.weekday}</span>, {formatTime(event.starts_at)}</span></li>
          <li className="flex items-center gap-1.5">
            {event.is_online ? <Video className="h-4 w-4" aria-hidden /> : <MapPin className="h-4 w-4" aria-hidden />}
            {event.is_online ? "Online" : [event.city, event.state].filter(Boolean).join(" · ") || event.location_name}
            {event.church && <span>· {event.church.name}</span>}
          </li>
        </ul>
        {event.is_demo && <DemoBadge className="mt-2" />}
      </div>
    </article>
  );
}

export type ChurchCardData = {
  id: string; slug: string; name: string; city: string; state: string; country: string; status: string; tagline: string | null;
  description: string | null; cover_url: string | null; logo_url: string | null; is_demo: boolean;
};

export function ChurchCard({ church }: { church: ChurchCardData }) {
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-3xl border border-sand-200 bg-white transition hover:-translate-y-0.5 hover:shadow-lg">
      <div className="aspect-[16/9] overflow-hidden">
        <Cover src={church.cover_url} seed={church.slug} className="transition duration-500 group-hover:scale-[1.03]" />
      </div>
      <div className="flex flex-1 flex-col p-6">
        <p className="flex items-center gap-1.5 text-sm font-medium text-muted">
          <MapPin className="h-4 w-4 text-coral-600" aria-hidden />
          {church.city} · {church.state}{church.country !== "Brasil" && ` · ${church.country}`}
        </p>
        <h3 className="font-display mt-2 text-2xl font-semibold text-navy-900">
          <Link href={`/igrejas/${church.slug}`} className="after:absolute after:inset-0">{church.name}</Link>
        </h3>
        {church.tagline && <p className="mt-2 text-muted">{church.tagline}</p>}
        <div className="mt-auto flex flex-wrap items-center gap-2 pt-5">
          {church.status === "em_implantacao" && (
            <span className="rounded-full bg-violet-100 px-2.5 py-0.5 text-xs font-semibold text-violet-700">{CHURCH_STATUS[church.status]}</span>
          )}
          {church.is_demo && <DemoBadge />}
          <span className="ml-auto text-sm font-semibold text-violet-600 group-hover:underline" aria-hidden>Conhecer →</span>
        </div>
      </div>
    </article>
  );
}

export function SectionHeading({ eyebrow, title, href, linkLabel, light = false }: { eyebrow?: string; title: string; href?: string; linkLabel?: string; light?: boolean }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow && <p className={`mb-2 text-sm font-semibold uppercase tracking-[0.16em] ${light ? "text-coral-400" : "text-coral-600"}`}>{eyebrow}</p>}
        <h2 className={`font-display text-4xl font-semibold tracking-tight sm:text-5xl ${light ? "text-white" : "text-navy-900"}`}>{title}</h2>
      </div>
      {href && (
        <Link href={href} className={`rounded-full border px-5 py-2.5 text-sm font-semibold transition ${light ? "border-white/40 text-white hover:bg-white/10" : "border-navy-900 text-navy-900 hover:bg-navy-900 hover:text-white"}`}>
          {linkLabel ?? "Ver tudo"} <span aria-hidden>→</span>
        </Link>
      )}
    </div>
  );
}

export function EmptyState({ children }: { children: React.ReactNode }) {
  return <p className="rounded-2xl border border-dashed border-sand-300 bg-white p-8 text-center text-muted">{children}</p>;
}

export { CalendarDays };
