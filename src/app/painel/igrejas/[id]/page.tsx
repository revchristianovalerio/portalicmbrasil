import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink, Users } from "lucide-react";
import { requireSession, isChurchAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { PageTitle, Flash } from "@/components/admin/ui";
import { ChurchForm, type ChurchData } from "@/components/admin/ChurchForm";
import { deleteChurch } from "../../actions";

export const metadata = { title: "Informações da igreja" };

export default async function EditChurch({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string }> }) {
  const { id } = await params;
  const sp = await searchParams;
  const s = await requireSession();
  const supabase = await createClient();
  const { data: church } = await supabase.from("churches").select("*").eq("id", id).maybeSingle();
  if (!church) notFound();
  const admin = isChurchAdmin(s, id);
  return (
    <>
      <Flash ok={sp.ok} />
      <PageTitle title={church.name} subtitle="Informações exibidas na página pública da igreja."
        action={<div className="flex gap-2">
          {admin && <Link href={`/painel/igrejas/${id}/equipe`} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-sand-300 bg-white px-4 text-sm font-semibold"><Users className="h-4 w-4" aria-hidden />Equipe</Link>}
          <Link href={`/igrejas/${church.slug}`} target="_blank" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-sand-300 bg-white px-4 text-sm font-semibold"><ExternalLink className="h-4 w-4" aria-hidden />Ver página</Link>
        </div>} />
      {admin ? (
        <ChurchForm church={church as ChurchData} isNational={s.isNational} />
      ) : (
        <p className="rounded-xl bg-sand-200 p-4">Somente a administração da igreja pode alterar estas informações. Você pode publicar notícias, eventos e fotos.</p>
      )}
      {s.isNational && (
        <form action={deleteChurch} className="mt-10 border-t border-sand-200 pt-6">
          <input type="hidden" name="id" value={id} />
          <p className="mb-2 text-sm text-muted">Excluir a igreja apaga também suas publicações, eventos e mídia. Prefira marcar como “Inativa”.</p>
          <button className="text-sm font-semibold text-coral-600 hover:underline">Excluir igreja definitivamente</button>
        </form>
      )}
    </>
  );
}
