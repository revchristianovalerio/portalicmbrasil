import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/queries";
import { PageHero, VideoEmbed } from "@/components/site/Content";
import { EmptyState } from "@/components/site/Cards";

export const metadata: Metadata = { title: "Vídeos e transmissões" };
export const dynamic = "force-dynamic";

export default async function Videos() {
  const supabase = await db();
  const [{ data: media }, { data: posts }] = await Promise.all([
    supabase.from("media_items").select("id, url, title, church:churches(name, slug)").eq("kind", "video").order("created_at", { ascending: false }).limit(24),
    supabase.from("posts").select("id, slug, section, title, video_url").not("video_url", "is", null).eq("status", "published").order("published_at", { ascending: false }).limit(12),
  ]);
  const items = [
    ...(media ?? []).map((m) => ({ id: m.id, url: m.url, title: m.title ?? "Vídeo", sub: (m.church as unknown as { name: string } | null)?.name ?? "ICM do Brasil", href: null as string | null })),
    ...(posts ?? []).map((p) => ({ id: p.id, url: p.video_url!, title: p.title, sub: "Publicação", href: `/${p.section === "biblioteca" ? "espiritualidade" : p.section === "acolhimento" ? "voce-tem-lugar-aqui" : "noticias"}/${p.slug}` })),
  ];
  return (
    <>
      <PageHero tone="navy" eyebrow="Mídia" title="Vídeos e transmissões" intro="Celebrações, entrevistas, estudos e transmissões das comunidades ICM." />
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        {items.length ? (
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {items.map((v) => (
              <div key={v.id}>
                <VideoEmbed url={v.url} title={v.title} />
                <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-muted">{v.sub}</p>
                <h2 className="font-display text-lg font-semibold text-navy-900">{v.href ? <Link href={v.href} className="hover:underline">{v.title}</Link> : v.title}</h2>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState>Os vídeos publicados pelas igrejas aparecerão aqui.</EmptyState>
        )}
      </div>
    </>
  );
}
