import { notFound } from "next/navigation";
import { db } from "@/lib/queries";
import { PageHero, RichText } from "./Content";

export async function loadPage(slug: string) {
  const supabase = await db();
  const { data } = await supabase.from("pages").select("*").eq("slug", slug).maybeSingle();
  return data;
}

export async function InstitutionalPage({ slug }: { slug: string }) {
  const page = await loadPage(slug);
  if (!page) notFound();
  return (
    <>
      <PageHero eyebrow="ICM do Brasil" title={page.title} intro={page.excerpt} />
      <div data-edit-href={`/painel/paginas#${page.slug}`} className="mx-auto max-w-3xl px-4 py-14 sm:px-6"><RichText html={page.content_html} /></div>
    </>
  );
}
