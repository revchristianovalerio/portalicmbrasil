import { requireNational } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { PageTitle } from "@/components/admin/ui";
import { PageForm } from "@/components/admin/PageForm";
import { OpenFromHash } from "@/components/admin/OpenFromHash";

export const metadata = { title: "Páginas institucionais" };

export default async function Paginas() {
  await requireNational();
  const supabase = await createClient();
  const { data } = await supabase.from("pages").select("*").order("slug");
  return (
    <>
      <PageTitle title="Páginas institucionais" subtitle="Quem somos, história, privacidade, termos e outras páginas fixas." />
      <OpenFromHash />
      <p className="mb-4 rounded-xl bg-violet-100 px-4 py-3 text-sm text-violet-700">Clique numa página para editar. Para a linha do tempo, use o botão de marco (ícone de placa) na barra do editor.</p>
      <div className="space-y-4">
        {(data ?? []).map((p) => (
          <details key={p.slug} id={p.slug} className="scroll-mt-6 rounded-2xl border border-sand-200 bg-white p-5">
            <summary className="cursor-pointer text-lg font-semibold">
              {p.title} <span className="text-sm font-normal text-muted">/{p.slug === "quem-somos" ? "sobre" : p.slug}</span>
              <a href={p.slug === "quem-somos" ? "/sobre" : `/${p.slug}`} target="_blank" className="ml-3 text-sm font-semibold text-violet-600 underline">Ver no site</a>
            </summary>
            <div className="mt-4"><PageForm page={p} /></div>
          </details>
        ))}
        <details className="rounded-2xl border border-dashed border-sand-300 bg-white p-5">
          <summary className="cursor-pointer text-lg font-semibold text-violet-600">+ Criar nova página</summary>
          <div className="mt-4"><PageForm /></div>
        </details>
      </div>
    </>
  );
}
