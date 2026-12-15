/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Download } from "lucide-react";
import { db, publishedPosts, type PostCardData } from "@/lib/queries";
import { Cover } from "./Cover";
import { DemoBadge } from "./DemoBadge";
import { RichText, ShareBar, VideoEmbed } from "./Content";
import { PostCard, categoryLabel, postHref } from "./Cards";
import { SECTION_LABELS, SECTION_PATHS, FORMATS } from "@/lib/constants";
import { formatDate } from "@/lib/format";

async function load(section: string, slug: string) {
  const supabase = await db();
  const { data } = await supabase
    .from("posts")
    .select("*, church:churches(id, name, slug, city, state)")
    .eq("slug", slug)
    .eq("section", section)
    .maybeSingle();
  return data;
}

export async function postMetadata(section: string, slug: string): Promise<Metadata> {
  const p = await load(section, slug);
  if (!p) return {};
  return {
    title: p.title,
    description: p.excerpt ?? undefined,
    alternates: { canonical: postHref(p) },
    openGraph: { type: "article", title: p.title, description: p.excerpt ?? undefined, images: p.cover_url ? [p.cover_url] : undefined, publishedTime: p.published_at },
  };
}

export async function PostArticle({ section, slug }: { section: string; slug: string }) {
  const post = await load(section, slug);
  if (!post) notFound();
  const supabase = await db();
  const isPublished = post.status === "published" && new Date(post.published_at) <= new Date();
  const [{ data: related }, { data: gallery }] = await Promise.all([
    publishedPosts(supabase).eq("section", section).neq("id", post.id).limit(3),
    post.album_id
      ? supabase.from("media_items").select("id, url, alt, caption").eq("album_id", post.album_id).eq("kind", "image").order("created_at")
      : Promise.resolve({ data: [] as { id: string; url: string; alt: string | null; caption: string | null }[] }),
  ]);
  const path = postHref(post);

  return (
    <article data-edit-href={`/painel/conteudos/${post.id}`}>
      {!isPublished && (
        <div className="bg-coral-100 px-4 py-3 text-center text-sm font-semibold text-coral-600" role="status">
          Pré-visualização — este conteúdo ainda não está publicado ({post.status}).
        </div>
      )}
      <header className="mx-auto max-w-4xl px-4 pt-12 sm:px-6 md:pt-16">
        <nav aria-label="Trilha" className="mb-6 text-sm text-muted">
          <Link href={SECTION_PATHS[section]} className="hover:underline">{SECTION_LABELS[section]}</Link>
          <span aria-hidden> / </span>
          <span>{categoryLabel(section, post.category)}</span>
        </nav>
        <div className="flex flex-wrap items-center gap-3 text-xs font-semibold uppercase tracking-[0.14em]">
          <span className="text-coral-600">{categoryLabel(section, post.category)}</span>
          {section === "biblioteca" && <span className="text-violet-600">{FORMATS[post.format]}</span>}
          {post.church ? (
            <Link href={`/igrejas/${post.church.slug}`} className="text-navy-900 hover:underline">{post.church.name}</Link>
          ) : (
            <span className="text-navy-900">ICM do Brasil · Nacional</span>
          )}
        </div>
        <h1 className="font-display mt-4 text-4xl font-semibold leading-[1.1] tracking-tight text-navy-900 sm:text-5xl md:text-6xl">{post.title}</h1>
        {post.subtitle && <p className="mt-5 text-xl leading-relaxed text-muted sm:text-2xl">{post.subtitle}</p>}
        <div className="mt-6 flex flex-wrap items-center gap-3 text-sm text-muted">
          {post.author_name && <span className="font-semibold text-ink">{post.author_name}</span>}
          {post.published_at && <time dateTime={post.published_at}>{formatDate(post.published_at)}</time>}
          {post.is_demo && <DemoBadge />}
        </div>
      </header>

      <div className="mx-auto mt-10 max-w-6xl px-4 sm:px-6">
        {post.video_url && (post.format === "video" || post.format === "entrevista" || post.format === "podcast" || !post.cover_url) ? (
          <VideoEmbed url={post.video_url} title={post.title} />
        ) : (
          <figure>
            <div className="aspect-[16/8] overflow-hidden rounded-3xl bg-sand-200">
              <Cover src={post.cover_url} alt={post.cover_alt} seed={post.slug} priority />
            </div>
            {post.cover_alt && post.cover_url && <figcaption className="mt-2 text-sm text-muted">{post.cover_alt}</figcaption>}
          </figure>
        )}
      </div>

      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        {post.is_demo && (
          <p className="mb-8 rounded-2xl border border-dashed border-coral-600 bg-coral-100 p-4 text-sm text-coral-600">
            Este é um <strong>conteúdo fictício</strong>, criado apenas para demonstrar o funcionamento do portal. Não representa notícia, fala ou posição institucional real.
          </p>
        )}
        <RichText html={post.content_html} />
        {post.video_url && post.cover_url && post.format === "texto" && (
          <div className="mt-10"><VideoEmbed url={post.video_url} title={post.title} /></div>
        )}
        {post.file_url && (
          <a href={post.file_url} target="_blank" rel="noopener noreferrer" className="mt-10 inline-flex items-center gap-2 rounded-full bg-violet-600 px-6 py-3.5 font-semibold text-white hover:bg-violet-700">
            <Download className="h-5 w-5" aria-hidden /> Baixar material
          </a>
        )}
        {gallery && gallery.length > 0 && (
          <section className="mt-12" aria-label="Galeria de fotos">
            <h2 className="font-display mb-4 text-2xl font-semibold text-navy-900">Galeria</h2>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {gallery.map((g) => (
                <li key={g.id}>
                  <a href={g.url} target="_blank" rel="noopener noreferrer" className="block aspect-square overflow-hidden rounded-xl">
                    <img src={g.url} alt={g.alt ?? ""} loading="lazy" className="h-full w-full object-cover" />
                  </a>
                  {g.caption && <p className="mt-1 text-xs text-muted">{g.caption}</p>}
                </li>
              ))}
            </ul>
          </section>
        )}
        <div className="mt-12"><ShareBar path={path} title={post.title} /></div>
      </div>

      {related && related.length > 0 && (
        <aside className="bg-sand-100 py-16" aria-labelledby="leia-tambem">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <h2 id="leia-tambem" className="font-display mb-8 text-3xl font-semibold text-navy-900">Leia também</h2>
            <div className="grid gap-8 md:grid-cols-3">
              {(related as unknown as PostCardData[]).map((p) => <PostCard key={p.id} post={p} />)}
            </div>
          </div>
        </aside>
      )}
    </article>
  );
}
