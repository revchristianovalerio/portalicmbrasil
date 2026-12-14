import type { Metadata } from "next";
import Link from "next/link";
import { FileText } from "lucide-react";
import { db } from "@/lib/queries";
import { PageHero } from "@/components/site/Content";
import { EmptyState } from "@/components/site/Cards";
import { DemoBadge } from "@/components/site/DemoBadge";
import { COMMUNIQUE_KINDS } from "@/lib/constants";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = { title: "Central de comunicados", description: "Comunicados oficiais, cartas pastorais, assembleias, posicionamentos e documentos da ICM do Brasil." };
export const dynamic = "force-dynamic";

export default async function Comunicados({ searchParams }: { searchParams: Promise<{ tipo?: string }> }) {
  const sp = await searchParams;
  const supabase = await db();
  let q = supabase.from("communiques").select("slug, title, kind, excerpt, is_urgent, published_at, file_url, is_demo").eq("status", "published").eq("is_public", true).lte("published_at", new Date().toISOString());
  if (sp.tipo) q = q.eq("kind", sp.tipo);
  const { data } = await q.order("published_at", { ascending: false }).limit(100);
  const chip = (a: boolean) => `inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-medium ${a ? "border-navy-900 bg-navy-900 text-white" : "border-sand-300 bg-white hover:border-navy-900"}`;
  return (
    <>
      <PageHero tone="navy" eyebrow="Central de comunicação" title="Comunicados oficiais" intro="Comunicados da liderança nacional, cartas pastorais, assembleias, posicionamentos institucionais e documentos." />
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <nav aria-label="Tipos de comunicado">
          <ul className="flex flex-wrap gap-2">
            <li><Link href="/comunicados" className={chip(!sp.tipo)}>Todos</Link></li>
            {Object.entries(COMMUNIQUE_KINDS).map(([k, v]) => <li key={k}><Link href={`/comunicados?tipo=${k}`} className={chip(sp.tipo === k)}>{v}</Link></li>)}
          </ul>
        </nav>
        <ul className="mt-10 divide-y divide-sand-200 rounded-3xl border border-sand-200 bg-white">
          {(data ?? []).map((c) => (
            <li key={c.slug} className="relative p-6 hover:bg-sand-50">
              <p className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-muted">
                {c.is_urgent && <span className="rounded bg-coral-600 px-2 py-0.5 text-white">Urgente</span>}
                <span className="text-violet-600">{COMMUNIQUE_KINDS[c.kind]}</span> · <time dateTime={c.published_at!}>{formatDate(c.published_at)}</time>
                {c.file_url && <span className="flex items-center gap-1"><FileText className="h-3.5 w-3.5" aria-hidden />PDF</span>}
              </p>
              <h2 className="font-display mt-2 text-2xl font-semibold text-navy-900">
                <Link href={`/comunicados/${c.slug}`} className="after:absolute after:inset-0 hover:underline">{c.title}</Link>
              </h2>
              {c.excerpt && <p className="mt-1 text-muted">{c.excerpt}</p>}
              {c.is_demo && <DemoBadge className="mt-2" />}
            </li>
          ))}
        </ul>
        {!data?.length && <EmptyState>Nenhum comunicado publicado.</EmptyState>}
      </div>
    </>
  );
}
