import { requireSession } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { PageTitle, StatusPill, Card } from "@/components/admin/ui";
import { setMessageStatus, deleteMessage } from "../actions";
import { formatDateTime } from "@/lib/format";

export const metadata = { title: "Mensagens recebidas" };
const ST: Record<string, string> = { nova: "Nova", em_andamento: "Em andamento", respondida: "Respondida", arquivada: "Arquivada" };
const KIND: Record<string, string> = { contato: "Contato geral", acolhimento: "Acolhimento (confidencial)", igreja: "Quero conhecer a igreja" };

export default async function Mensagens({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const sp = await searchParams;
  const s = await requireSession();
  const supabase = await createClient();
  let q = supabase.from("contact_messages").select("*, church:churches(name)").order("created_at", { ascending: false }).limit(200);
  q = sp.status ? q.eq("status", sp.status) : q.neq("status", "arquivada");
  const { data } = await q;
  return (
    <>
      <PageTitle title="Mensagens recebidas" subtitle="Dados pessoais e sensíveis: não compartilhe, não copie para grupos e responda apenas pelo canal indicado." />
      <div className="space-y-4">
        {(data ?? []).map((m) => (
          <Card key={m.id}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs text-muted">{formatDateTime(m.created_at)} · {KIND[m.kind]} · {(m.church as { name: string } | null)?.name ?? "Coordenação nacional"}</p>
                <p className="mt-1 font-semibold">{m.name}</p>
                <p className="text-sm text-muted">{[m.email, m.phone].filter(Boolean).join(" · ")}{m.preferred_contact && ` · prefere ${m.preferred_contact}`}</p>
                <p className="mt-3 whitespace-pre-line">{m.message}</p>
              </div>
              <div className="flex flex-col items-end gap-2">
                <StatusPill status={m.status} label={ST[m.status]} />
                <form action={setMessageStatus} className="flex gap-1">
                  <input type="hidden" name="id" value={m.id} />
                  <select name="status" defaultValue={m.status} aria-label="Situação" className="rounded-lg border border-sand-300 px-2 py-1.5 text-sm">{Object.entries(ST).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
                  <button className="rounded-lg bg-navy-900 px-3 text-sm font-semibold text-white">OK</button>
                </form>
                {s.isNational && <form action={deleteMessage}><input type="hidden" name="id" value={m.id} /><button className="text-xs text-coral-600 hover:underline">Excluir (pedido LGPD)</button></form>}
              </div>
            </div>
          </Card>
        ))}
        {!data?.length && <Card><p className="text-muted">Nenhuma mensagem.</p></Card>}
      </div>
    </>
  );
}
