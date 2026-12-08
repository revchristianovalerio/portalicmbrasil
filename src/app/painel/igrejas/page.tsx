import Link from "next/link";
import { Plus } from "lucide-react";
import { requireNational } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { PageTitle, ButtonLink, Flash, StatusPill } from "@/components/admin/ui";
import { CHURCH_STATUS } from "@/lib/constants";

export const metadata = { title: "Igrejas" };

export default async function Igrejas({ searchParams }: { searchParams: Promise<{ ok?: string }> }) {
  const sp = await searchParams;
  await requireNational();
  const supabase = await createClient();
  const { data } = await supabase.from("churches").select("id, name, slug, city, state, status, is_demo, require_approval, church_members(count)").order("name");
  return (
    <>
      <Flash ok={sp.ok} />
      <PageTitle title="Igrejas" subtitle="Cadastro nacional de comunidades." action={<ButtonLink href="/painel/igrejas/nova"><Plus className="h-4 w-4" aria-hidden />Cadastrar igreja</ButtonLink>} />
      <div className="overflow-x-auto rounded-2xl border border-sand-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-sand-50 text-xs uppercase tracking-wide text-muted"><tr><th className="px-4 py-3">Igreja</th><th className="px-4 py-3">Local</th><th className="px-4 py-3">Equipe</th><th className="px-4 py-3">Situação</th><th className="px-4 py-3"></th></tr></thead>
          <tbody className="divide-y divide-sand-200">
            {(data ?? []).map((c) => (
              <tr key={c.id}>
                <td className="px-4 py-3 font-medium"><Link href={`/painel/igrejas/${c.id}`} className="hover:underline">{c.name}</Link>{c.is_demo && <span className="ml-2 text-xs text-coral-600">(fictícia)</span>}</td>
                <td className="px-4 py-3 text-muted">{c.city} · {c.state}</td>
                <td className="px-4 py-3"><Link href={`/painel/igrejas/${c.id}/equipe`} className="text-violet-600 hover:underline">{(c.church_members as unknown as { count: number }[])[0]?.count ?? 0} pessoa(s)</Link></td>
                <td className="px-4 py-3"><StatusPill status={c.status === "ativa" ? "published" : "draft"} label={CHURCH_STATUS[c.status]} /></td>
                <td className="px-4 py-3 text-right"><Link href={`/igrejas/${c.slug}`} target="_blank" className="text-xs text-violet-600 underline">ver página</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
