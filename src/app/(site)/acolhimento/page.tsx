import type { Metadata } from "next";
import Link from "next/link";
import { db, publishedPosts, type PostCardData } from "@/lib/queries";
import { PageHero } from "@/components/site/Content";
import { PostCard, EmptyState } from "@/components/site/Cards";

export const metadata: Metadata = {
  title: "Textos de acolhimento",
  description: "Reflexões e textos de acolhimento publicados pelas Igrejas da Comunidade Metropolitana do Brasil.",
};
export const dynamic = "force-dynamic";

export default async function Acolhimento() {
  const supabase = await db();
  const { data } = await publishedPosts(supabase).eq("section", "acolhimento").limit(60);
  const posts = (data ?? []) as unknown as PostCardData[];
  return (
    <>
      <PageHero tone="navy" eyebrow="Você tem um lugar aqui" title="Textos de acolhimento" intro="Reflexões publicadas pelas nossas comunidades." />
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        {posts.length ? (
          <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">{posts.map((p) => <PostCard key={p.id} post={p} />)}</div>
        ) : (
          <EmptyState>Ainda não há textos publicados.</EmptyState>
        )}
        <p className="mt-12"><Link href="/voce-tem-um-lugar-aqui" className="font-semibold text-violet-600 underline">Conheça a página Você tem um lugar aqui</Link></p>
      </div>
    </>
  );
}
