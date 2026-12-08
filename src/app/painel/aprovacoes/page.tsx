import Link from "next/link";
import { requireSession } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { PageTitle, Card, Flash } from "@/components/admin/ui";
import { moderate } from "../actions";
import { formatDateTime } from "@/lib/format";
import { SECTION_PATHS } from "@/lib/constants";

export const metadata = { title: "Aprovações" };

export default async function Aprovacoes({ searchParams }: { searchParams: Promise<{ ok?: string; erro?: string }> }) {
  const sp = await searchParams;
  const s = await requireSession();
  const adminIds = s.memberships.filter((m) => m.role === "church_admin").map((m) => m.church_id);
  const supabase = await createClient();
  let pq = supabase.from("posts").select("id, title, slug, section, excerpt, updated_at, church:churches(name), author:profiles(full_name)").eq("status", "pending").order("updated_at");
  let eq = supabase.from("events").select("id, title, slug, starts_at, updated_at, church:churches(name)").eq("status", "pending").order("updated_at");
  if (!s.isNational) {
    pq = pq.in("church_id", adminIds);
    eq = eq.in("church_id", adminIds);
  }
  const [{ data: posts }, { data: events }] = await Promise.all([pq, eq]);
  const items = [
    ...(posts ?? []).map((p) => ({ table: "posts", id: p.id, title: p.title, sub: `${(p.church as unknown as { name: string } | null)?.name ?? "Nacional"} · enviado por ${(p.author as unknown as { full_name: string } | null)?.full_name || "—"}`, edit: `/painel/conteudos/${p.id}`, view: `${SECTION_PATHS[p.section]}/${p.slug}`, when: p.updated_at, excerpt: p.excerpt })),
    ...(events ?? []).map((e) => ({ table: "events", id: e.id, title: e.title, sub: `Evento · ${(e.church as unknown as { name: string } | null)?.name ?? "Nacional"} · ${formatDateTime(e.starts_at)}`, edit: `/painel/eventos/${e.id}`, view: `/agenda/${e.slug}`, when: e.updated_at, excerpt: null })),
  ];
  return (
    <>
      <Flash ok={sp.ok} erro={sp.erro} />
      <PageTitle title="Aprovações" subtitle="Conteúdos enviados por editores aguardando revisão." />
      {items.length === 0 ? (
        <Card><p className="text-muted">Nada pendente. 🎉</p></Card>
      ) : (
        <ul className="space-y-4">
          {items.map((i) => (
            <li key={i.id}>
              <Card>
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-xs text-muted">{i.sub} · {formatDateTime(i.when)}</p>
                    <h2 className="mt-1 text-lg font-semibold">{i.title}</h2>
                    {i.excerpt && <p className="mt-1 text-sm text-muted">{i.excerpt}</p>}
                    <p className="mt-2 flex gap-4 text-sm"><Link href={i.view} target="_blank" className="font-semibold text-violet-600 hover:underline">Pré-visualizar</Link><Link href={i.edit} className="font-semibold text-violet-600 hover:underline">Revisar e editar</Link></p>
                  </div>
                  <div className="flex gap-2">
                    <form action={moderate}><input type="hidden" name="table" value={i.table} /><input type="hidden" name="id" value={i.id} /><input type="hidden" name="decision" value="return" /><button className="min-h-11 rounded-full border border-sand-300 px-4 text-sm font-semibold">Devolver</button></form>
                    <form action={moderate}><input type="hidden" name="table" value={i.table} /><input type="hidden" name="id" value={i.id} /><input type="hidden" name="decision" value="approve" /><button className="min-h-11 rounded-full bg-[#1F7A4D] px-4 text-sm font-semibold text-white">Aprovar e publicar</button></form>
                  </div>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
