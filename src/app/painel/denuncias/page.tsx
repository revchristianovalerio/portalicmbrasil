import Link from "next/link";
import { requireNational } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { PageTitle, StatusPill, Card } from "@/components/admin/ui";
import { setReportStatus } from "../actions";
import { formatDateTime } from "@/lib/format";

export const metadata = { title: "Denúncias" };
const ST: Record<string, string> = { aberta: "Aberta", em_analise: "Em análise", resolvida: "Resolvida", descartada: "Descartada" };

export default async function Denuncias() {
  await requireNational();
  const supabase = await createClient();
  const { data } = await supabase.from("content_reports").select("*").order("created_at", { ascending: false }).limit(200);
  return (
    <>
      <PageTitle title="Denúncias de conteúdo" subtitle="Moderação nacional. Edite ou despublique o conteúdo e registre a decisão." />
      <div className="space-y-4">
        {(data ?? []).map((r) => (
          <Card key={r.id}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs text-muted">{formatDateTime(r.created_at)}</p>
                <p className="mt-1 font-semibold">{r.reason}</p>
                <p className="text-sm">Página: <Link href={r.target_url ?? "/"} target="_blank" className="text-violet-600 underline">{r.target_url}</Link></p>
                {r.details && <p className="mt-2 whitespace-pre-line text-sm text-muted">{r.details}</p>}
                {r.contact_email && <p className="mt-1 text-xs text-muted">Contato: {r.contact_email}</p>}
              </div>
              <div className="flex items-center gap-2">
                <StatusPill status={r.status} label={ST[r.status]} />
                <form action={setReportStatus} className="flex gap-1">
                  <input type="hidden" name="id" value={r.id} />
                  <select name="status" defaultValue={r.status} aria-label="Situação" className="rounded-lg border border-sand-300 px-2 py-1.5 text-sm">{Object.entries(ST).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
                  <button className="rounded-lg bg-navy-900 px-3 text-sm font-semibold text-white">OK</button>
                </form>
              </div>
            </div>
          </Card>
        ))}
        {!data?.length && <Card><p className="text-muted">Nenhuma denúncia recebida.</p></Card>}
      </div>
    </>
  );
}
