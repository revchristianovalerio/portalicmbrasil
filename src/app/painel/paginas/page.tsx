import { requireNational } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { PageTitle } from "@/components/admin/ui";
import { PageForm } from "@/components/admin/PageForm";

export const metadata = { title: "Páginas institucionais" };

export default async function Paginas() {
  await requireNational();
  const supabase = await createClient();
  const { data } = await supabase.from("pages").select("*").order("slug");
  return (
    <>
      <PageTitle title="Páginas institucionais" subtitle="Quem somos, história, privacidade, termos e outras páginas fixas." />
      <div className="space-y-4">
        {(data ?? []).map((p) => (
          <details key={p.slug} className="rounded-2xl border border-sand-200 bg-white p-5">
            <summary className="cursor-pointer text-lg font-semibold">{p.title} <span className="text-sm font-normal text-muted">/{p.slug === "quem-somos" ? "sobre" : p.slug}</span></summary>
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
