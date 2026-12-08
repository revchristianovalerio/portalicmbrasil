import { notFound } from "next/navigation";
import { Download } from "lucide-react";
import { requireSession } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { PageTitle, Flash, Card } from "@/components/admin/ui";
import { CommuniqueForm, type CommuniqueData } from "@/components/admin/CommuniqueForm";
import { RichText } from "@/components/site/Content";
import { markCommuniqueRead } from "../../actions";
import { COMMUNIQUE_KINDS } from "@/lib/constants";
import { formatDate } from "@/lib/format";

export const metadata = { title: "Comunicado" };

export default async function Ver({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string }> }) {
  const { id } = await params;
  const sp = await searchParams;
  const s = await requireSession();
  const supabase = await createClient();
  const { data: c } = await supabase.from("communiques").select("*").eq("id", id).maybeSingle();
  if (!c) notFound();
  if (s.isNational) {
    const [{ data: churches }, { data: targets }] = await Promise.all([
      supabase.from("churches").select("id, name").order("name"),
      supabase.from("communique_targets").select("church_id").eq("communique_id", id),
    ]);
    return (
      <>
        <Flash ok={sp.ok} />
        <PageTitle title="Editar comunicado" />
        <CommuniqueForm c={c as CommuniqueData} churches={churches ?? []} targets={(targets ?? []).map((t) => t.church_id)} />
      </>
    );
  }
  const { data: read } = await supabase.from("communique_reads").select("read_at").eq("communique_id", id).eq("user_id", s.userId).maybeSingle();
  return (
    <>
      <PageTitle title={c.title} subtitle={`${COMMUNIQUE_KINDS[c.kind]} · ${formatDate(c.published_at)}`} />
      <Card>
        <RichText html={c.content_html} />
        {c.file_url && <a href={c.file_url} target="_blank" rel="noreferrer" className="mt-6 inline-flex items-center gap-2 rounded-full bg-navy-900 px-5 py-3 font-semibold text-white"><Download className="h-4 w-4" aria-hidden />Baixar documento</a>}
      </Card>
      <form action={markCommuniqueRead} className="mt-6">
        <input type="hidden" name="id" value={id} />
        {read ? <p className="text-sm text-muted">Você confirmou a leitura em {formatDate(read.read_at)}.</p> : <button className="min-h-11 rounded-full bg-violet-600 px-5 font-semibold text-white">Confirmar leitura</button>}
      </form>
    </>
  );
}
