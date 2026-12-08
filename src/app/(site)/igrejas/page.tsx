import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/queries";
import { PageHero, FilterBar, FilterSelect } from "@/components/site/Content";
import { ChurchCard, EmptyState, type ChurchCardData } from "@/components/site/Cards";
import { ChurchMap } from "@/components/site/ChurchMap";
import { CHURCH_STATUS } from "@/lib/constants";

export const metadata: Metadata = { title: "Encontre uma ICM", description: "Diretório nacional das Igrejas da Comunidade Metropolitana: encontre uma comunidade inclusiva perto de você." };
export const dynamic = "force-dynamic";

export default async function Igrejas({ searchParams }: { searchParams: Promise<{ q?: string; estado?: string; situacao?: string }> }) {
  const sp = await searchParams;
  const supabase = await db();
  const { data: all } = await supabase
    .from("churches")
    .select("id, slug, name, city, state, country, status, tagline, description, cover_url, logo_url, is_demo, latitude, longitude")
    .neq("status", "inativa")
    .order("state")
    .order("name");
  const churches = (all ?? []) as (ChurchCardData & { latitude: number | null; longitude: number | null })[];
  const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const filtered = churches.filter(
    (c) =>
      (!sp.estado || c.state === sp.estado) &&
      (!sp.situacao || c.status === sp.situacao) &&
      (!sp.q || norm(`${c.name} ${c.city} ${c.state}`).includes(norm(sp.q))),
  );
  const states = [...new Set(churches.map((c) => c.state))].sort();
  const byState = filtered.reduce<Record<string, typeof filtered>>((acc, c) => ((acc[c.state] ??= []).push(c), acc), {});

  return (
    <>
      <PageHero eyebrow="Diretório nacional" title="Encontre uma ICM perto de você" intro="Comunidades reconhecidas e em implantação. Todas de portas abertas para você." />
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <FilterBar action="/igrejas">
          <label className="flex min-w-[220px] flex-[2] flex-col gap-1 text-sm font-semibold">
            Cidade ou nome
            <input name="q" defaultValue={sp.q} placeholder="Ex.: São Paulo" className="h-12 rounded-xl border border-sand-300 bg-white px-3 font-normal" />
          </label>
          <FilterSelect name="estado" label="Estado / região" value={sp.estado} options={states.map((s) => [s, s])} />
          <FilterSelect name="situacao" label="Situação" value={sp.situacao} options={[["ativa", CHURCH_STATUS.ativa], ["em_implantacao", CHURCH_STATUS.em_implantacao]]} />
        </FilterBar>

        <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_1.1fr]">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <ChurchMap churches={filtered} height={560} />
            <p className="mt-3 text-sm text-muted">{filtered.length} comunidade(s) encontrada(s). A lista ao lado traz as mesmas informações do mapa.</p>
          </div>
          <div className="space-y-12">
            {filtered.length === 0 && (
              <EmptyState>
                Nenhuma comunidade encontrada. <Link href="/contato" className="font-semibold text-violet-600 underline">Fale com a gente</Link> e ajudamos você a encontrar acolhimento.
              </EmptyState>
            )}
            {Object.entries(byState).map(([state, list]) => (
              <section key={state} aria-labelledby={`uf-${state}`}>
                <h2 id={`uf-${state}`} className="font-display mb-5 text-2xl font-semibold text-navy-900">{state}</h2>
                <div className="grid gap-6 sm:grid-cols-2">
                  {list.map((c) => <ChurchCard key={c.id} church={c} />)}
                </div>
              </section>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
