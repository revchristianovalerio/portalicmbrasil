import Link from "next/link";
import { requireNational } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { PageTitle } from "@/components/admin/ui";
import { SpiritualityForm } from "@/components/admin/SpiritualityForm";
import { IMAGE_SLOTS, loadSpirituality } from "@/lib/espiritualidade";

export const metadata = { title: "Página Espiritualidade" };

export default async function PainelEspiritualidade() {
  await requireNational();
  const supabase = await createClient();
  const content = await loadSpirituality(supabase);
  return (
    <>
      <PageTitle
        title="Página Espiritualidade"
        subtitle="Os textos das seções são fixos. Aqui você muda as frases que se alternam e as fotos de cada seção."
      />
      <p className="mb-6">
        <Link href="/espiritualidade" target="_blank" className="font-semibold text-violet-600 underline">Ver a página no site</Link>
      </p>
      <SpiritualityForm phrases={content.phrases} images={content.images} slots={IMAGE_SLOTS} />
    </>
  );
}
