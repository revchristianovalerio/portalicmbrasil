import Link from "next/link";
import { Plus } from "lucide-react";
import { requireSession, editableChurches } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { PageTitle, ButtonLink, Flash, StatusPill } from "@/components/admin/ui";
import { STATUS_LABELS, EVENT_CATEGORIES } from "@/lib/constants";
import { formatDateTime } from "@/lib/format";

export const metadata = { title: "Eventos" };

export default async function Eventos({ searchParams }: { searchParams: Promise<{ passados?: string; ok?: string; erro?: string }> }) {
  const sp = await searchParams;
  const s = await requireSession();
  const churches = await editableChurches(s);
  const supabase = await createClient();
  const now = new Date().toISOString();
  let q = supabase.from("events").select("id, title, category, starts_at, status, is_demo, church:churches(name)").limit(200);
  q = sp.passados ? q.lt("starts_at", now).order("starts_at", { ascending: false }) : q.gte("starts_at", now).order("starts_at");
  if (!s.isNational) q = q.in("church_id", churches.map((c) => c.id));
  const { data } = await q;
  return (
    <>
      <Flash ok={sp.ok} erro={sp.erro} />
      <PageTitle title="Eventos" subtitle="Cultos, encontros, formações e transmissões." action={<ButtonLink href="/painel/eventos/novo"><Plus className="h-4 w-4" aria-hidden />Novo evento</ButtonLink>} />
      <div className="mb-4 flex gap-2 text-sm font-semibold">
        <Link href="/painel/eventos" aria-current={!sp.passados ? "page" : undefined} className={`rounded-full px-4 py-2 ${!sp.passados ? "bg-navy-900 text-white" : "bg-white"}`}>Próximos</Link>
        <Link href="/painel/eventos?passados=1" aria-current={sp.passados ? "page" : undefined} className={`rounded-full px-4 py-2 ${sp.passados ? "bg-navy-900 text-white" : "bg-white"}`}>Já realizados</Link>
      </div>
      <div className="overflow-x-auto rounded-2xl border border-sand-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-sand-50 text-xs uppercase tracking-wide text-muted"><tr><th className="px-4 py-3">Evento</th><th className="px-4 py-3">Quando</th><th className="px-4 py-3">Igreja</th><th className="px-4 py-3">Situação</th></tr></thead>
          <tbody className="divide-y divide-sand-200">
            {(data ?? []).map((e) => (
              <tr key={e.id} className="hover:bg-sand-50">
                <td className="px-4 py-3"><Link href={`/painel/eventos/${e.id}`} className="font-medium hover:underline">{e.title}</Link><span className="block text-xs text-muted">{EVENT_CATEGORIES[e.category]}</span></td>
                <td className="px-4 py-3 text-muted">{formatDateTime(e.starts_at)}</td>
                <td className="px-4 py-3 text-muted">{(e.church as unknown as { name: string } | null)?.name ?? "Nacional"}</td>
                <td className="px-4 py-3"><StatusPill status={e.status} label={STATUS_LABELS[e.status]} /></td>
              </tr>
            ))}
          </tbody>
        </table>
        {!data?.length && <p className="p-8 text-center text-muted">Nenhum evento.</p>}
      </div>
    </>
  );
}
