import Link from "next/link";
import { Plus } from "lucide-react";
import { requireSession } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { PageTitle, ButtonLink, StatusPill } from "@/components/admin/ui";
import { COMMUNIQUE_KINDS, STATUS_LABELS } from "@/lib/constants";
import { formatDate } from "@/lib/format";

export const metadata = { title: "Comunicados" };

export default async function Comunicados() {
  const s = await requireSession();
  const supabase = await createClient();
  const [{ data }, { data: reads }] = await Promise.all([
    supabase.from("communiques").select("id, title, kind, status, is_urgent, is_public, audience, published_at, communique_reads(count)").order("created_at", { ascending: false }).limit(200),
    supabase.from("communique_reads").select("communique_id").eq("user_id", s.userId),
  ]);
  const read = new Set((reads ?? []).map((r) => r.communique_id));
  return (
    <>
      <PageTitle title={s.isNational ? "Comunicados" : "Comunicados recebidos"} subtitle={s.isNational ? "Envie comunicados a todas as igrejas ou a comunidades específicas." : "Mensagens oficiais da liderança nacional."}
        action={s.isNational ? <ButtonLink href="/painel/comunicados/novo"><Plus className="h-4 w-4" aria-hidden />Novo comunicado</ButtonLink> : undefined} />
      <ul className="divide-y divide-sand-200 rounded-2xl border border-sand-200 bg-white">
        {(data ?? []).map((c) => (
          <li key={c.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
            <div className="min-w-0">
              <Link href={`/painel/comunicados/${c.id}`} className={`hover:underline ${!s.isNational && !read.has(c.id) ? "font-bold" : "font-medium"}`}>{c.is_urgent && "⚠ "}{c.title}</Link>
              <p className="text-xs text-muted">
                {COMMUNIQUE_KINDS[c.kind]} · {formatDate(c.published_at)} · {c.is_public ? "público" : "interno"} · {c.audience === "all" ? "todas as igrejas" : "igrejas selecionadas"}
                {s.isNational && ` · lido por ${(c.communique_reads as unknown as { count: number }[])[0]?.count ?? 0} pessoa(s)`}
              </p>
            </div>
            {s.isNational ? <StatusPill status={c.status} label={STATUS_LABELS[c.status]} /> : !read.has(c.id) && <StatusPill status="nova" label="Não lido" />}
          </li>
        ))}
      </ul>
    </>
  );
}
