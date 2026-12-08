/* eslint-disable react-hooks/purity -- página renderizada a cada requisição; usar a hora atual é intencional */
import { requireSession } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { PageTitle, Card } from "@/components/admin/ui";

export const metadata = { title: "Estatísticas" };

export default async function Estatisticas() {
  const s = await requireSession();
  const supabase = await createClient();
  const since = new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10);
  const [{ data: views }, { data: churches }, posts, events, churchesCount, subs] = await Promise.all([
    supabase.from("page_views").select("day, path, church_id, views").gte("day", since),
    supabase.from("churches").select("id, name"),
    supabase.from("posts").select("id", { count: "exact", head: true }).eq("status", "published"),
    supabase.from("events").select("id", { count: "exact", head: true }).eq("status", "published"),
    supabase.from("churches").select("id", { count: "exact", head: true }),
    s.isNational ? supabase.from("newsletter_subscribers").select("id", { count: "exact", head: true }) : Promise.resolve({ count: null }),
  ]);
  const rows = views ?? [];
  const total = rows.reduce((a, r) => a + r.views, 0);
  const byDay = new Map<string, number>();
  rows.forEach((r) => byDay.set(r.day, (byDay.get(r.day) ?? 0) + r.views));
  const days = Array.from({ length: 30 }, (_, i) => new Date(Date.now() - (29 - i) * 86400000).toISOString().slice(0, 10));
  const max = Math.max(1, ...days.map((d) => byDay.get(d) ?? 0));
  const byPath = new Map<string, number>();
  rows.forEach((r) => byPath.set(r.path, (byPath.get(r.path) ?? 0) + r.views));
  const top = [...byPath.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10);
  const byChurch = new Map<string, number>();
  rows.forEach((r) => r.church_id && byChurch.set(r.church_id, (byChurch.get(r.church_id) ?? 0) + r.views));
  const stats = [
    ["Visualizações (30 dias)", total],
    ...(s.isNational ? [["Publicações no ar", posts.count ?? 0], ["Eventos publicados", events.count ?? 0], ["Igrejas cadastradas", churchesCount.count ?? 0], ["Inscritos na newsletter", subs.count ?? 0]] : []),
  ] as [string, number][];
  return (
    <>
      <PageTitle title="Estatísticas" subtitle={s.isNational ? "Portal nacional e igrejas — últimos 30 dias." : "Acessos à página da sua igreja — últimos 30 dias."} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {stats.map(([l, v]) => (
          <div key={l} className="rounded-2xl border border-sand-200 bg-white p-5"><p className="text-sm text-muted">{l}</p><p className="font-display mt-1 text-4xl font-semibold text-navy-900">{v.toLocaleString("pt-BR")}</p></div>
        ))}
      </div>
      <div className="mt-6"><Card title="Visualizações por dia">
        <div className="flex h-48 items-end gap-1" role="img" aria-label={`Gráfico de visualizações por dia; total ${total}`}>
          {days.map((d) => {
            const v = byDay.get(d) ?? 0;
            return <div key={d} title={`${d.split("-").reverse().join("/")}: ${v}`} className="flex-1 rounded-t bg-violet-500 hover:bg-coral-500" style={{ height: `${Math.max(2, (v / max) * 100)}%` }} />;
          })}
        </div>
        <div className="mt-2 flex justify-between text-xs text-muted"><span>{days[0].split("-").reverse().join("/")}</span><span>hoje</span></div>
      </Card></div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card title="Páginas mais vistas">
          <ol className="space-y-2 text-sm">{top.map(([p, v]) => <li key={p} className="flex justify-between gap-3"><span className="truncate">{p}</span><span className="font-semibold">{v}</span></li>)}</ol>
          {!top.length && <p className="text-sm text-muted">Sem dados ainda.</p>}
        </Card>
        {s.isNational && (
          <Card title="Visualizações por igreja">
            <ol className="space-y-2 text-sm">{(churches ?? []).map((c) => ({ ...c, v: byChurch.get(c.id) ?? 0 })).sort((a, b) => b.v - a.v).map((c) => <li key={c.id} className="flex justify-between"><span>{c.name}</span><span className="font-semibold">{c.v}</span></li>)}</ol>
          </Card>
        )}
      </div>
      <p className="mt-6 text-xs text-muted">Contagem agregada e anônima: não usamos cookies de rastreamento nem guardamos dados de visitantes.</p>
    </>
  );
}
