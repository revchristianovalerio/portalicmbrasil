import type { Metadata } from "next";
import Link from "next/link";
import { db, publishedPosts, type PostCardData } from "@/lib/queries";
import { PageHero, Pagination } from "@/components/site/Content";
import { PostCard, EmptyState } from "@/components/site/Cards";
import { LIBRARY_CATEGORIES, FORMATS } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Fé, Diversidade e Espiritualidade",
  description: "Biblioteca digital de conteúdo cristão progressista e inclusivo: artigos, estudos, vídeos, entrevistas, podcasts e materiais para download.",
};
export const dynamic = "force-dynamic";
const PER_PAGE = 12;

function chip(active: boolean) {
  return `inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-medium transition ${active ? "border-violet-600 bg-violet-600 text-white" : "border-sand-300 bg-white hover:border-violet-600"}`;
}

export default async function Biblioteca({ searchParams }: { searchParams: Promise<{ categoria?: string; formato?: string; pagina?: string }> }) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.pagina) || 1);
  const supabase = await db();
  let q = publishedPosts(supabase).eq("section", "biblioteca");
  if (sp.categoria) q = q.eq("category", sp.categoria);
  if (sp.formato) q = q.eq("format", sp.formato);
  const { data } = await q.range((page - 1) * PER_PAGE, page * PER_PAGE);
  const posts = (data ?? []) as unknown as PostCardData[];
  const link = (p: Record<string, string | undefined>) => {
    const s = new URLSearchParams(Object.entries({ categoria: sp.categoria, formato: sp.formato, ...p }).filter(([, v]) => v) as [string, string][]);
    return `/espiritualidade${s.size ? `?${s}` : ""}`;
  };

  return (
    <>
      <PageHero tone="navy" eyebrow="Biblioteca digital" title="Fé, Diversidade e Espiritualidade" intro="Textos, estudos, vídeos, entrevistas, podcasts e materiais para download sobre cristianismo progressista, inclusão e justiça." />
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <nav aria-label="Categorias">
          <ul className="flex flex-wrap gap-2">
            <li><Link href={link({ categoria: undefined })} className={chip(!sp.categoria)} aria-current={!sp.categoria ? "page" : undefined}>Todas as categorias</Link></li>
            {Object.entries(LIBRARY_CATEGORIES).map(([k, v]) => (
              <li key={k}><Link href={link({ categoria: k })} className={chip(sp.categoria === k)} aria-current={sp.categoria === k ? "page" : undefined}>{v}</Link></li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Formatos" className="mt-4">
          <ul className="flex flex-wrap gap-2 text-sm">
            <li className="py-2 pr-2 font-semibold text-muted">Formato:</li>
            <li><Link href={link({ formato: undefined })} className={chip(!sp.formato)}>Todos</Link></li>
            {Object.entries(FORMATS).map(([k, v]) => (
              <li key={k}><Link href={link({ formato: k })} className={chip(sp.formato === k)}>{v}</Link></li>
            ))}
          </ul>
        </nav>
        <div className="mt-10">
          {posts.length ? (
            <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {posts.slice(0, PER_PAGE).map((p) => <PostCard key={p.id} post={p} />)}
            </div>
          ) : (
            <EmptyState>Ainda não há conteúdos nesta categoria.</EmptyState>
          )}
        </div>
        <Pagination page={page} hasNext={posts.length > PER_PAGE} base="/espiritualidade" params={{ categoria: sp.categoria, formato: sp.formato }} />
      </div>
    </>
  );
}
