import Link from "next/link";
import { Newspaper, CalendarDays, Images, CheckCircle2, Megaphone, Plus } from "lucide-react";
import { requireSession } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { PageTitle, Card, Flash, StatusPill } from "@/components/admin/ui";
import { STATUS_LABELS, COMMUNIQUE_KINDS, ROLE_LABELS } from "@/lib/constants";
import { formatDate, formatDateTime } from "@/lib/format";

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ erro?: string; "boas-vindas"?: string }> }) {
  const sp = await searchParams;
  const s = await requireSession();
  const supabase = await createClient();
  const ids = s.memberships.map((m) => m.church_id);
  let postsQ = supabase.from("posts").select("id, title, status, updated_at, church:churches(name)").order("updated_at", { ascending: false }).limit(6);
  let eventsQ = supabase.from("events").select("id, title, starts_at, status").gte("starts_at", new Date().toISOString()).order("starts_at").limit(5);
  if (!s.isNational) {
    postsQ = postsQ.in("church_id", ids);
    eventsQ = eventsQ.in("church_id", ids);
  }
  const [{ data: recent }, { data: events }, { data: comms }, { data: reads }] = await Promise.all([
    postsQ,
    eventsQ,
    supabase.from("communiques").select("id, slug, title, kind, is_urgent, published_at").eq("status", "published").order("published_at", { ascending: false }).limit(5),
    supabase.from("communique_reads").select("communique_id").eq("user_id", s.userId),
  ]);
  const readSet = new Set((reads ?? []).map((r) => r.communique_id));
  const first = s.fullName.split(" ")[0];
  const actions = [
    { href: "/painel/conteudos/novo", label: "Escrever notícia", icon: Newspaper },
    { href: "/painel/eventos/novo", label: "Cadastrar evento", icon: CalendarDays },
    { href: "/painel/midia", label: "Enviar fotos", icon: Images },
    { href: "/painel/publicar", label: "Outras publicações", icon: Plus },
  ];
  return (
    <>
      <Flash erro={sp.erro} />
      {sp["boas-vindas"] && <p className="mb-6 rounded-xl bg-violet-100 px-4 py-3 text-violet-700">Boas-vindas! Defina sua senha em <Link href="/painel/conta" className="font-semibold underline">Minha conta</Link>.</p>}
      <PageTitle title={`Olá${first ? `, ${first}` : ""}!`} subtitle={s.isNational ? "Você é da administração nacional." : s.memberships.map((m) => `${ROLE_LABELS[m.role]} · ${m.church.name}`).join(" — ")} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {actions.map(({ href, label, icon: Icon }) => (
          <Link key={href} href={href} className="flex items-center gap-4 rounded-2xl bg-navy-900 p-5 font-semibold text-white transition hover:bg-violet-700">
            <span className="grid h-12 w-12 place-items-center rounded-xl bg-white/10"><Icon className="h-6 w-6" aria-hidden /></span>{label}
          </Link>
        ))}
      </div>
      {!s.isNational && s.memberships.length === 0 && (
        <p className="mt-6 rounded-xl bg-coral-100 p-4 text-coral-600">Sua conta ainda não está vinculada a nenhuma igreja. Fale com a liderança da sua comunidade.</p>
      )}
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <Card title="Últimas publicações" actions={<Link href="/painel/conteudos" className="text-sm font-semibold text-violet-600">Ver todas</Link>}>
          <ul className="divide-y divide-sand-200">
            {(recent ?? []).map((p) => (
              <li key={p.id} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <Link href={`/painel/conteudos/${p.id}`} className="block truncate font-medium hover:underline">{p.title}</Link>
                  <p className="text-xs text-muted">{(p.church as unknown as { name: string } | null)?.name ?? "Nacional"} · {formatDate(p.updated_at)}</p>
                </div>
                <StatusPill status={p.status} label={STATUS_LABELS[p.status]} />
              </li>
            ))}
            {!recent?.length && <li className="py-3 text-muted">Nada por aqui ainda.</li>}
          </ul>
        </Card>
        <Card title="Próximos eventos" actions={<Link href="/painel/eventos" className="text-sm font-semibold text-violet-600">Ver todos</Link>}>
          <ul className="divide-y divide-sand-200">
            {(events ?? []).map((e) => (
              <li key={e.id} className="flex items-center justify-between gap-3 py-3">
                <Link href={`/painel/eventos/${e.id}`} className="truncate font-medium hover:underline">{e.title}</Link>
                <span className="shrink-0 text-sm text-muted">{formatDateTime(e.starts_at)}</span>
              </li>
            ))}
          </ul>
        </Card>
        <Card title="Comunicados da liderança nacional">
          <ul className="divide-y divide-sand-200">
            {(comms ?? []).map((c) => (
              <li key={c.id} className="flex items-center gap-3 py-3">
                <Megaphone className={`h-5 w-5 shrink-0 ${readSet.has(c.id) ? "text-sand-300" : "text-coral-600"}`} aria-hidden />
                <div className="min-w-0">
                  <Link href={`/painel/comunicados/${c.id}`} className={`block truncate hover:underline ${readSet.has(c.id) ? "" : "font-semibold"}`}>{c.is_urgent && "⚠ "}{c.title}</Link>
                  <p className="text-xs text-muted">{COMMUNIQUE_KINDS[c.kind]} · {formatDate(c.published_at)}{!readSet.has(c.id) && " · não lido"}</p>
                </div>
              </li>
            ))}
          </ul>
        </Card>
        <Card title="Dicas rápidas">
          <ul className="space-y-3 text-sm text-muted">
            <li className="flex gap-2"><CheckCircle2 className="h-5 w-5 shrink-0 text-violet-600" aria-hidden />Sempre descreva as fotos (texto alternativo): assim pessoas cegas também acompanham.</li>
            <li className="flex gap-2"><CheckCircle2 className="h-5 w-5 shrink-0 text-violet-600" aria-hidden />Peça autorização antes de publicar fotos em que pessoas possam ser identificadas.</li>
            <li className="flex gap-2"><CheckCircle2 className="h-5 w-5 shrink-0 text-violet-600" aria-hidden />Nunca publique dados de pessoas atendidas pastoralmente.</li>
          </ul>
        </Card>
      </div>
    </>
  );
}
