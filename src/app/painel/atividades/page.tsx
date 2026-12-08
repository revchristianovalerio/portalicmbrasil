import { requireSession } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { PageTitle } from "@/components/admin/ui";
import { formatDateTime } from "@/lib/format";

export const metadata = { title: "Registro de atividades" };
const ACTION: Record<string, string> = { insert: "criou", update: "alterou", delete: "excluiu" };
const ENTITY: Record<string, string> = { posts: "publicação", events: "evento", churches: "igreja", church_members: "vínculo de equipe", communiques: "comunicado", pages: "página", media_items: "arquivo de mídia" };

export default async function Atividades() {
  await requireSession();
  const supabase = await createClient();
  const { data } = await supabase.from("activity_log").select("id, action, entity, summary, created_at, actor:profiles(full_name), church:churches(name)").order("created_at", { ascending: false }).limit(300);
  return (
    <>
      <PageTitle title="Registro de atividades" subtitle="Quem fez o quê no painel. Os registros não podem ser editados." />
      <ol className="divide-y divide-sand-200 rounded-2xl border border-sand-200 bg-white text-sm">
        {(data ?? []).map((a) => (
          <li key={a.id} className="flex flex-wrap justify-between gap-2 px-4 py-3">
            <span><strong>{(a.actor as unknown as { full_name: string } | null)?.full_name || "Sistema"}</strong> {ACTION[a.action]} {ENTITY[a.entity] ?? a.entity} <em className="text-muted">“{a.summary}”</em>{a.church && <span className="text-muted"> · {(a.church as unknown as { name: string }).name}</span>}</span>
            <time className="text-muted">{formatDateTime(a.created_at)}</time>
          </li>
        ))}
        {!data?.length && <li className="p-6 text-muted">Nenhuma atividade registrada.</li>}
      </ol>
    </>
  );
}
