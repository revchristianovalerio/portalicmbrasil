import type { MetadataRoute } from "next";
import { createClient } from "@supabase/supabase-js";
import { SITE, SECTION_PATHS } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, (process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)!);
  const [c, p, e, m] = await Promise.all([
    supabase.from("churches").select("slug, updated_at").neq("status", "inativa"),
    supabase.from("posts").select("slug, section, updated_at").eq("status", "published").lte("published_at", new Date().toISOString()),
    supabase.from("events").select("slug, updated_at").eq("status", "published"),
    supabase.from("communiques").select("slug, updated_at").eq("status", "published").eq("is_public", true),
  ]);
  const base = ["", "/igrejas", "/noticias", "/agenda", "/espiritualidade", "/voce-tem-lugar-aqui", "/comunicados", "/sobre", "/nossa-historia", "/contato", "/videos", "/privacidade", "/termos"];
  return [
    ...base.map((u) => ({ url: `${SITE.url}${u}` })),
    ...(c.data ?? []).map((x) => ({ url: `${SITE.url}/igrejas/${x.slug}`, lastModified: x.updated_at })),
    ...(p.data ?? []).map((x) => ({ url: `${SITE.url}${SECTION_PATHS[x.section]}/${x.slug}`, lastModified: x.updated_at })),
    ...(e.data ?? []).map((x) => ({ url: `${SITE.url}/agenda/${x.slug}`, lastModified: x.updated_at })),
    ...(m.data ?? []).map((x) => ({ url: `${SITE.url}/comunicados/${x.slug}`, lastModified: x.updated_at })),
  ];
}
