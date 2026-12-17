import { requireSession, churchOptions } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { PageTitle } from "@/components/admin/ui";
import { PostForm } from "@/components/admin/PostForm";
import { iaConfigurada } from "@/lib/ai/classificar";

export const metadata = { title: "Publicar na Biblioteca" };

export default async function NovaBiblioteca() {
  const s = await requireSession();
  const churches = await churchOptions(s);
  const supabase = await createClient();
  const { data: albums } = await supabase.from("media_albums").select("id, title, church_id").order("created_at", { ascending: false });
  const ia = iaConfigurada();
  return (
    <>
      <PageTitle title="Publicar na Biblioteca" subtitle="Estudos, reflexões, liturgias, vídeos e materiais de formação. Tudo é feito aqui, sem comandos no banco de dados." />
      <ol className="mb-6 grid gap-3 rounded-2xl border border-sand-200 bg-white p-4 text-sm sm:grid-cols-3">
        <li><strong className="block text-navy-900">1. Escreva ou cole</strong>Título, texto e, se houver, o PDF ou o vídeo.</li>
        <li><strong className="block text-navy-900">2. Peça a sugestão da IA</strong>Ela lê tudo e escolhe a categoria, o formato e um resumo.</li>
        <li><strong className="block text-navy-900">3. Confira e publique</strong>Você pode mudar qualquer escolha antes de publicar.</li>
      </ol>
      {!ia && (
        <p role="status" className="mb-6 rounded-xl bg-coral-100 px-4 py-3 text-sm text-coral-600">
          A sugestão por IA ainda não está ligada: falta a variável <code>ANTHROPIC_API_KEY</code> na Vercel. Você já pode publicar escolhendo a categoria manualmente.
        </p>
      )}
      <PostForm churches={churches} isNational={s.isNational} albums={albums ?? []} defaultSection="biblioteca" />
    </>
  );
}
