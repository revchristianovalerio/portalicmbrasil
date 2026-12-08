import { createClient } from "@/lib/supabase/server";

export const POST_CARD_FIELDS =
  "id, slug, title, subtitle, excerpt, cover_url, cover_alt, category, section, format, published_at, is_featured, is_demo, author_name, church:churches(id, name, slug, city, state)";
export const EVENT_CARD_FIELDS =
  "id, slug, title, excerpt, category, starts_at, ends_at, location_name, city, state, is_online, online_url, cover_url, cover_alt, status, is_featured, is_demo, church:churches(id, name, slug, city, state)";

export type ChurchRef = { id: string; name: string; slug: string; city: string; state: string } | null;
export type PostCardData = {
  id: string; slug: string; title: string; subtitle: string | null; excerpt: string | null; cover_url: string | null; cover_alt: string | null;
  category: string; section: string; format: string; published_at: string; is_featured: boolean; is_demo: boolean; author_name: string | null; church: ChurchRef;
};
export type EventCardData = {
  id: string; slug: string; title: string; excerpt: string | null; category: string; starts_at: string; ends_at: string | null;
  location_name: string | null; city: string | null; state: string | null; is_online: boolean; online_url: string | null;
  cover_url: string | null; cover_alt: string | null; status: string; is_featured: boolean; is_demo: boolean; church: ChurchRef;
};

export async function db() {
  return createClient();
}

export function publishedPosts(supabase: Awaited<ReturnType<typeof createClient>>) {
  return supabase
    .from("posts")
    .select(POST_CARD_FIELDS)
    .eq("status", "published")
    .lte("published_at", new Date().toISOString())
    .order("published_at", { ascending: false });
}

export function upcomingEvents(supabase: Awaited<ReturnType<typeof createClient>>) {
  return supabase
    .from("events")
    .select(EVENT_CARD_FIELDS)
    .in("status", ["published", "cancelled"])
    .gte("starts_at", new Date(Date.now() - 6 * 3600 * 1000).toISOString())
    .order("starts_at", { ascending: true });
}
