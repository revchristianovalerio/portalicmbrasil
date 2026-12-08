/* eslint-disable react-hooks/purity -- página renderizada a cada requisição; usar a hora atual é intencional */
import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft, ChevronRight, List, CalendarDays } from "lucide-react";
import { db, EVENT_CARD_FIELDS, type EventCardData } from "@/lib/queries";
import { PageHero, FilterBar, FilterSelect } from "@/components/site/Content";
import { EventCard, EmptyState } from "@/components/site/Cards";
import { EVENT_CATEGORIES } from "@/lib/constants";
import { formatDate, formatTime } from "@/lib/format";

export const metadata: Metadata = { title: "Agenda", description: "Calendário nacional de cultos, encontros, formações, rodas de conversa e transmissões das igrejas ICM." };
export const dynamic = "force-dynamic";

type SP = { ver?: string; mes?: string; igreja?: string; cidade?: string; estado?: string; categoria?: string };
const WEEK = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

function brtParts(iso: string) {
  const d = new Date(new Date(iso).getTime() - 3 * 3600 * 1000);
  return { y: d.getUTCFullYear(), m: d.getUTCMonth(), d: d.getUTCDate() };
}

export default async function Agenda({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const view = sp.ver === "lista" ? "lista" : "mes";
  const now = brtParts(new Date().toISOString());
  const [year, month] = sp.mes && /^\d{4}-\d{2}$/.test(sp.mes) ? [Number(sp.mes.slice(0, 4)), Number(sp.mes.slice(5)) - 1] : [now.y, now.m];
  const start = new Date(Date.UTC(year, month, 1, 3));
  const end = new Date(Date.UTC(year, month + 1, 1, 3));

  const supabase = await db();
  const { data: churches } = await supabase.from("churches").select("id, slug, name, city, state").order("name");
  let q = supabase.from("events").select(EVENT_CARD_FIELDS).in("status", ["published", "cancelled"]);
  if (view === "mes") q = q.gte("starts_at", start.toISOString()).lt("starts_at", end.toISOString());
  else q = q.gte("starts_at", sp.mes ? start.toISOString() : new Date(Date.now() - 6 * 3600 * 1000).toISOString()).limit(60);
  if (sp.igreja === "nacional") q = q.is("church_id", null);
  else if (sp.igreja) {
    const c = churches?.find((c) => c.slug === sp.igreja);
    if (c) q = q.eq("church_id", c.id);
  }
  if (sp.estado) q = q.eq("state", sp.estado);
  if (sp.cidade) q = q.ilike("city", sp.cidade);
  if (sp.categoria) q = q.eq("category", sp.categoria);
  const { data } = await q.order("starts_at");
  const events = (data ?? []) as unknown as EventCardData[];

  const cities = [...new Set((churches ?? []).map((c) => c.city))].sort();
  const states = [...new Set((churches ?? []).map((c) => c.state))].sort();
  const keep = { igreja: sp.igreja, cidade: sp.cidade, estado: sp.estado, categoria: sp.categoria };
  const href = (p: Record<string, string | undefined>) => {
    const s = new URLSearchParams(Object.entries({ ...keep, ver: view, mes: sp.mes, ...p }).filter(([, v]) => v) as [string, string][]);
    return `/agenda?${s}`;
  };
  const ym = (y: number, m: number) => {
    const d = new Date(Date.UTC(y, m, 1));
    return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
  };
  const monthLabel = new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(year, month, 1))).replace(/^./, (c) => c.toUpperCase());

  // Grade mensal
  const firstWeekday = new Date(Date.UTC(year, month, 1)).getUTCDay();
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const cells = Array.from({ length: Math.ceil((firstWeekday + daysInMonth) / 7) * 7 }, (_, i) => {
    const day = i - firstWeekday + 1;
    return day >= 1 && day <= daysInMonth ? day : null;
  });
  const byDay = events.reduce<Record<number, EventCardData[]>>((acc, e) => {
    const p = brtParts(e.starts_at);
    (acc[p.d] ??= []).push(e);
    return acc;
  }, {});
  const isToday = (d: number) => now.y === year && now.m === month && now.d === d;

  return (
    <>
      <PageHero eyebrow="Agenda nacional" title="Calendário de encontros" intro="Cultos, celebrações, encontros nacionais, formações, rodas de conversa e transmissões online." />
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <FilterBar action="/agenda">
          <input type="hidden" name="ver" value={view} />
          <FilterSelect name="igreja" label="Igreja" value={sp.igreja} options={[["nacional", "Eventos nacionais"], ...(churches ?? []).map((c) => [c.slug, c.name] as [string, string])]} />
          <FilterSelect name="cidade" label="Cidade" value={sp.cidade} options={cities.map((c) => [c, c])} />
          <FilterSelect name="estado" label="Estado" value={sp.estado} options={states.map((s) => [s, s])} />
          <FilterSelect name="categoria" label="Categoria" value={sp.categoria} options={Object.entries(EVENT_CATEGORIES)} />
        </FilterBar>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Link href={href({ mes: ym(year, month - 1) })} className="grid h-11 w-11 place-items-center rounded-full border border-sand-300 hover:bg-sand-200" aria-label="Mês anterior"><ChevronLeft className="h-5 w-5" aria-hidden /></Link>
            <h2 className="font-display min-w-[220px] text-center text-3xl font-semibold text-navy-900" aria-live="polite">{monthLabel}</h2>
            <Link href={href({ mes: ym(year, month + 1) })} className="grid h-11 w-11 place-items-center rounded-full border border-sand-300 hover:bg-sand-200" aria-label="Próximo mês"><ChevronRight className="h-5 w-5" aria-hidden /></Link>
          </div>
          <div className="flex rounded-full border border-sand-300 bg-white p-1" role="group" aria-label="Modo de visualização">
            <Link href={href({ ver: "mes" })} aria-current={view === "mes" ? "page" : undefined} className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold ${view === "mes" ? "bg-navy-900 text-white" : ""}`}><CalendarDays className="h-4 w-4" aria-hidden />Mês</Link>
            <Link href={href({ ver: "lista" })} aria-current={view === "lista" ? "page" : undefined} className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold ${view === "lista" ? "bg-navy-900 text-white" : ""}`}><List className="h-4 w-4" aria-hidden />Lista</Link>
          </div>
        </div>

        {view === "mes" ? (
          <>
            <div className="mt-6 hidden overflow-hidden rounded-3xl border border-sand-200 bg-white md:block">
              <div className="grid grid-cols-7 border-b border-sand-200 bg-sand-100 text-center text-xs font-semibold uppercase tracking-wider text-muted">
                {WEEK.map((w) => <div key={w} className="py-3">{w}</div>)}
              </div>
              <div className="grid grid-cols-7">
                {cells.map((d, i) => (
                  <div key={i} className={`min-h-[120px] border-b border-r border-sand-200 p-2 ${d ? "" : "bg-sand-50"}`}>
                    {d && (
                      <>
                        <span className={`inline-grid h-7 w-7 place-items-center rounded-full text-sm font-semibold ${isToday(d) ? "bg-coral-600 text-white" : "text-muted"}`}>{d}</span>
                        <ul className="mt-1 space-y-1">
                          {(byDay[d] ?? []).map((e) => (
                            <li key={e.id}>
                              <Link href={`/agenda/${e.slug}`} className={`block truncate rounded-md px-2 py-1 text-xs font-medium ${!e.church ? "bg-navy-900 text-white" : "bg-violet-100 text-violet-700"} ${e.status === "cancelled" ? "line-through opacity-70" : ""}`} title={e.title}>
                                {formatTime(e.starts_at)} {e.title}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </>
                    )}
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-6 space-y-4 md:hidden">
              {events.length ? events.map((e) => <EventCard key={e.id} event={e} compact />) : <EmptyState>Nenhum evento neste mês.</EmptyState>}
            </div>
            <p className="mt-4 flex flex-wrap gap-4 text-sm text-muted">
              <span className="flex items-center gap-2"><span className="h-3 w-3 rounded bg-navy-900" aria-hidden /> Evento nacional</span>
              <span className="flex items-center gap-2"><span className="h-3 w-3 rounded bg-violet-100 ring-1 ring-violet-500" aria-hidden /> Evento de igreja local</span>
            </p>
          </>
        ) : (
          <div className="mt-6 space-y-10">
            {events.length === 0 && <EmptyState>Nenhum evento encontrado.</EmptyState>}
            {Object.entries(
              events.reduce<Record<string, EventCardData[]>>((acc, e) => {
                const k = formatDate(e.starts_at, { month: "long", year: "numeric" });
                (acc[k] ??= []).push(e);
                return acc;
              }, {}),
            ).map(([m, list]) => (
              <section key={m}>
                <h3 className="font-display mb-4 text-2xl font-semibold capitalize text-navy-900">{m}</h3>
                <div className="grid gap-4 md:grid-cols-2">{list.map((e) => <EventCard key={e.id} event={e} />)}</div>
              </section>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
