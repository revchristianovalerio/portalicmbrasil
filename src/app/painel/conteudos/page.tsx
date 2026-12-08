import Link from "next/link";
import { Plus } from "lucide-react";
import { requireSession, editableChurches } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { PageTitle, ButtonLink, Flash, StatusPill, inputCls } from "@/components/admin/ui";
import { STATUS_LABELS, SECTION_LABELS, SECTION_CATEGORIES } from "@/lib/constants";
import { formatDate } from "@/lib/format";

export const metadata = { title: "Notícias e artigos" };

export default async function Conteudos({ searchParams }: { searchParams: Promise<{ status?: string; igreja?: string; secao?: string; q?: string; ok?: string; erro?: string }> }) {
  const sp = await searchParams;
  const s = await requireSession();
  const churches = await editableChurches(s);
  const supabase = await createClient();
  let q = supabase.from("posts").select("id, title, slug, section, category, status, published_at, updated_at, is_demo, church_id, church:churches(name)").order("updated_at", { ascending: false }).limit(200);
  // Só o que a pessoa pode editar (RLS já garante; aqui filtramos o que é público de outras igrejas)
  if (!s.isNational) q = q.in("church_id", churches.map((c) => c.id));
  if (sp.status) q = q.eq("status", sp.status);
  if (sp.secao) q = q.eq("section", sp.secao);
  if (sp.igreja === "nacional") q = q.is("church_id", null);
  else if (sp.igreja) q = q.eq("church_id", sp.igreja);
  if (sp.q) q = q.ilike("title", `%${sp.q}%`);
  const { data } = await q;
  return (
    <>
      <Flash ok={sp.ok} erro={sp.erro} />
      <PageTitle title="Notícias e artigos" subtitle="Notícias, reflexões, testemunhos, biblioteca e conteúdos de acolhimento." action={<ButtonLink href="/painel/conteudos/novo"><Plus className="h-4 w-4" aria-hidden />Nova publicação</ButtonLink>} />
      <form className="mb-6 flex flex-wrap gap-3" role="search">
        <input name="q" defaultValue={sp.q} placeholder="Buscar pelo título" aria-label="Buscar pelo título" className={`${inputCls} max-w-xs`} />
        <select name="status" defaultValue={sp.status ?? ""} aria-label="Situação" className={`${inputCls} w-auto`}>
          <option value="">Todas as situações</option>
          {["draft", "pending", "published", "archived"].map((k) => <option key={k} value={k}>{STATUS_LABELS[k]}</option>)}
        </select>
        <select name="secao" defaultValue={sp.secao ?? ""} aria-label="Seção" className={`${inputCls} w-auto`}>
          <option value="">Todas as seções</option>
          {Object.entries(SECTION_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        {(s.isNational || churches.length > 1) && (
          <select name="igreja" defaultValue={sp.igreja ?? ""} aria-label="Igreja" className={`${inputCls} w-auto`}>
            <option value="">Todas as igrejas</option>
            {s.isNational && <option value="nacional">Nacional</option>}
            {churches.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        )}
        <button className="min-h-11 rounded-full bg-navy-900 px-5 font-semibold text-white">Filtrar</button>
      </form>
      <div className="overflow-x-auto rounded-2xl border border-sand-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-sand-50 text-xs uppercase tracking-wide text-muted">
            <tr><th className="px-4 py-3">Título</th><th className="px-4 py-3">Igreja</th><th className="px-4 py-3">Seção</th><th className="px-4 py-3">Situação</th><th className="px-4 py-3">Data</th></tr>
          </thead>
          <tbody className="divide-y divide-sand-200">
            {(data ?? []).map((p) => (
              <tr key={p.id} className="hover:bg-sand-50">
                <td className="px-4 py-3 font-medium"><Link href={`/painel/conteudos/${p.id}`} className="hover:underline">{p.title}</Link>{p.is_demo && <span className="ml-2 text-xs text-coral-600">(fictício)</span>}</td>
                <td className="px-4 py-3 text-muted">{(p.church as unknown as { name: string } | null)?.name ?? "Nacional"}</td>
                <td className="px-4 py-3 text-muted">{SECTION_CATEGORIES[p.section]?.[p.category] ?? p.category}</td>
                <td className="px-4 py-3"><StatusPill status={p.status} label={p.status === "published" && p.published_at && new Date(p.published_at) > new Date() ? "Programado" : STATUS_LABELS[p.status]} /></td>
                <td className="px-4 py-3 text-muted">{formatDate(p.published_at ?? p.updated_at, { day: "2-digit", month: "short", year: "numeric" })}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!data?.length && <p className="p-8 text-center text-muted">Nenhuma publicação encontrada.</p>}
      </div>
    </>
  );
}
