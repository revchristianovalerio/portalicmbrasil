import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Download } from "lucide-react";
import { db } from "@/lib/queries";
import { RichText, ShareBar } from "@/components/site/Content";
import { DemoBadge } from "@/components/site/DemoBadge";
import { COMMUNIQUE_KINDS } from "@/lib/constants";
import { formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

async function load(slug: string) {
  const supabase = await db();
  const { data } = await supabase.from("communiques").select("*").eq("slug", slug).maybeSingle();
  return data;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const c = await load((await params).slug);
  return c ? { title: c.title, description: c.excerpt ?? undefined, robots: c.is_public ? undefined : { index: false } } : {};
}

export default async function Communique({ params }: { params: Promise<{ slug: string }> }) {
  const c = await load((await params).slug);
  if (!c) notFound();
  return (
    <article className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <nav aria-label="Trilha" className="mb-6 text-sm text-muted"><Link href="/comunicados" className="hover:underline">Comunicados</Link> / {COMMUNIQUE_KINDS[c.kind]}</nav>
      {!c.is_public && <p className="mb-4 rounded-xl bg-violet-100 px-4 py-2 text-sm font-semibold text-violet-700">Comunicado interno — visível apenas para lideranças.</p>}
      <p className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-coral-600">
        {c.is_urgent && <span className="rounded bg-coral-600 px-2 py-0.5 text-white">Urgente</span>}
        {COMMUNIQUE_KINDS[c.kind]} · ICM do Brasil
      </p>
      <h1 className="font-display mt-3 text-4xl font-semibold leading-tight text-navy-900 sm:text-5xl">{c.title}</h1>
      <p className="mt-4 flex items-center gap-3 text-muted">{formatDate(c.published_at)} {c.is_demo && <DemoBadge />}</p>
      <div className="mt-10"><RichText html={c.content_html} /></div>
      {c.file_url && (
        <a href={c.file_url} target="_blank" rel="noopener noreferrer" className="mt-10 inline-flex items-center gap-2 rounded-full bg-navy-900 px-6 py-3.5 font-semibold text-white"><Download className="h-5 w-5" aria-hidden />Baixar documento</a>
      )}
      <div className="mt-12"><ShareBar path={`/comunicados/${c.slug}`} title={c.title} /></div>
    </article>
  );
}
