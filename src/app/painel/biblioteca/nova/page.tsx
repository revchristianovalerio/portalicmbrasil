import { requireSession, churchOptions } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { PageTitle } from "@/components/admin/ui";
import { PostForm } from "@/components/admin/PostForm";

export const metadata = { title: "Publicar na Biblioteca" };

export default async function NovaBiblioteca() {
  const s = await requireSession();
  const churches = await churchOptions(s);
  const supabase = await createClient();
  const { data: albums } = await supabase.from("media_albums").select("id, title, church_id").order("created_at", { ascending: false });
  return (
    <>
      <PageTitle title="Publicar na Biblioteca" subtitle="Estudos, reflexões, liturgias, vídeos e materiais de formação. Tudo é feito aqui, sem comandos no banco de dados." />
      <ol className="mb-6 grid gap-3 rounded-2xl border border-sand-200 bg-white p-4 text-sm sm:grid-cols-3">
        <li><strong className="block text-navy-900">1. Escreva ou cole</strong>Título, texto e, se houver, o PDF ou o vídeo.</li>
        <li><strong className="block text-navy-900">2. Escolha a categoria</strong>Selecione a categoria e o formato na coluna ao lado.</li>
        <li><strong className="block text-navy-900">3. Publique</strong>Ou salve como rascunho para terminar depois.</li>
      </ol>
      <PostForm churches={churches} isNational={s.isNational} albums={albums ?? []} defaultSection="biblioteca" />
    </>
  );
}
