import { requireSession, churchOptions } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { PageTitle } from "@/components/admin/ui";
import { PostForm } from "@/components/admin/PostForm";

export const metadata = { title: "Nova publicação" };

export default async function Novo({ searchParams }: { searchParams: Promise<{ secao?: string }> }) {
  const { secao } = await searchParams;
  const s = await requireSession();
  const churches = await churchOptions(s);
  const supabase = await createClient();
  const { data: albums } = await supabase.from("media_albums").select("id, title, church_id").order("created_at", { ascending: false });
  return (
    <>
      <PageTitle title={secao === "biblioteca" ? "Novo texto de espiritualidade" : secao === "acolhimento" ? "Novo texto de acolhimento" : "Nova publicação"} />
      <PostForm churches={churches} isNational={s.isNational} albums={albums ?? []} defaultSection={secao} />
    </>
  );
}
