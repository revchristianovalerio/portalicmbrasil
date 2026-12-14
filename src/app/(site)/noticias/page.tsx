import type { Metadata } from "next";
import { db, POST_CARD_FIELDS, type PostCardData } from "@/lib/queries";
import { PageHero, FilterBar, FilterSelect, Pagination } from "@/components/site/Content";
import { PostCard, EmptyState } from "@/components/site/Cards";
import { NEWS_CATEGORIES } from "@/lib/constants";

export const metadata: Metadata = { title: "Notícias", description: "Notícias nacionais, das igrejas locais, artigos, reflexões, testemunhos e projetos comunitários da ICM do Brasil." };
export const dynamic = "force-dynamic";
const PER_PAGE = 12;

type SP = { igreja?: string; estado?: string; categoria?: string; mes?: string; pagina?: string };

export default async function NoticiasPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.pagina) || 1);
  const supabase = await db();
  const { data: churches } = await supabase.from("churches").select("id, slug, name, state").order("name");

  const fields = sp.estado ? POST_CARD_FIELDS.replace("church:churches(", "church:churches!inner(") : POST_CARD_FIELDS;
  let q = supabase.from("posts").select(fields).eq("section", "noticias").eq("status", "published").lte("published_at", new Date().toISOString());
  if (sp.igreja === "nacional") q = q.is("church_id", null);
  else if (sp.igreja) {
    const c = churches?.find((c) => c.slug === sp.igreja);
    if (c) q = q.eq("church_id", c.id);
  }
  if (sp.estado) q = q.eq("church.state", sp.estado);
  if (sp.categoria) q = q.eq("category", sp.categoria);
  if (sp.mes && /^\d{4}-\d{2}$/.test(sp.mes)) {
    const [y, m] = sp.mes.split("-").map(Number);
    q = q.gte("published_at", new Date(Date.UTC(y, m - 1, 1, 3)).toISOString()).lt("published_at", new Date(Date.UTC(y, m, 1, 3)).toISOString());
  }
  const { data } = await q.order("published_at", { ascending: false }).range((page - 1) * PER_PAGE, page * PER_PAGE);
  const posts = (data ?? []) as unknown as PostCardData[];
  const hasNext = posts.length > PER_PAGE;
  const states = [...new Set((churches ?? []).map((c) => c.state))].sort();
  const months = Array.from({ length: 12 }, (_, i) => {
    const d = new Date();
    d.setUTCDate(1);
    d.setUTCMonth(d.getUTCMonth() - i);
    const v = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
    return [v, new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric", timeZone: "UTC" }).format(d)] as [string, string];
  });

  return (
    <>
      <PageHero eyebrow="Notícias e acontecimentos" title="Notícias da ICM no Brasil" intro="Notícias nacionais e das comunidades locais, comunicados, artigos, reflexões, histórias e projetos." />
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <FilterBar action="/noticias">
          <FilterSelect name="igreja" label="Igreja" value={sp.igreja} options={[["nacional", "ICM do Brasil (nacional)"], ...(churches ?? []).map((c) => [c.slug, c.name] as [string, string])]} />
          <FilterSelect name="estado" label="Estado" value={sp.estado} options={states.map((s) => [s, s])} />
          <FilterSelect name="categoria" label="Categoria" value={sp.categoria} options={Object.entries(NEWS_CATEGORIES)} />
          <FilterSelect name="mes" label="Data" value={sp.mes} options={months} />
        </FilterBar>
        <div className="mt-10">
          {posts.length ? (
            <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {posts.slice(0, PER_PAGE).map((p, i) => <PostCard key={p.id} post={p} priority={i < 3} />)}
            </div>
          ) : (
            <EmptyState>Nenhuma notícia encontrada com esses filtros.</EmptyState>
          )}
        </div>
        <Pagination page={page} hasNext={hasNext} base="/noticias" params={{ ...sp, pagina: undefined }} />
      </div>
    </>
  );
}
