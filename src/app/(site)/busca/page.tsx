import type { Metadata } from "next";
import Link from "next/link";
import { Search } from "lucide-react";
import { db } from "@/lib/queries";
import { PageHero } from "@/components/site/Content";
import { EmptyState } from "@/components/site/Cards";

export const metadata: Metadata = { title: "Pesquisar", robots: { index: false } };
export const dynamic = "force-dynamic";

const KIND: Record<string, string> = { igreja: "Igreja", noticia: "Notícia", biblioteca: "Espiritualidade", acolhimento: "Acolhimento", evento: "Evento", comunicado: "Comunicado" };

export default async function Busca({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = ((await searchParams).q ?? "").trim().slice(0, 100);
  let results: { kind: string; title: string; excerpt: string | null; href: string; meta: string | null }[] = [];
  if (q.length >= 2) {
    const supabase = await db();
    const { data } = await supabase.rpc("search_all", { q });
    results = data ?? [];
  }
  return (
    <>
      <PageHero eyebrow="Pesquisa geral" title="O que você procura?">
        <form action="/busca" role="search" className="mt-8 flex max-w-2xl gap-2">
          <label htmlFor="q" className="sr-only">Termo de pesquisa</label>
          <input id="q" name="q" defaultValue={q} autoFocus placeholder="Igrejas, notícias, eventos, reflexões…" className="h-14 flex-1 rounded-2xl border border-sand-300 bg-white px-5 text-lg" />
          <button className="flex h-14 items-center gap-2 rounded-2xl bg-navy-900 px-6 font-semibold text-white"><Search className="h-5 w-5" aria-hidden />Buscar</button>
        </form>
      </PageHero>
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        {q.length >= 2 && (
          <p className="mb-6 text-muted" role="status">{results.length} resultado(s) para “{q}”</p>
        )}
        {q.length >= 2 && results.length === 0 && <EmptyState>Nada encontrado. Tente outras palavras.</EmptyState>}
        <ul className="space-y-4">
          {results.map((r) => (
            <li key={r.href} className="relative rounded-2xl border border-sand-200 bg-white p-5 hover:border-violet-500">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-coral-600">{KIND[r.kind] ?? r.kind}{r.meta && <span className="text-muted"> · {r.meta}</span>}</p>
              <h2 className="font-display mt-1 text-xl font-semibold text-navy-900"><Link href={r.href} className="after:absolute after:inset-0 hover:underline">{r.title}</Link></h2>
              {r.excerpt && <p className="mt-1 line-clamp-2 text-muted">{r.excerpt}</p>}
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
