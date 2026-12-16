import Link from "next/link";
import { requireNational } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { PageTitle } from "@/components/admin/ui";
import { LugarForm } from "@/components/admin/LugarForm";
import { EDITABLE_SECTIONS, LUGAR_IMAGE_SLOTS, loadLugar } from "@/lib/lugar";

export const metadata = { title: "Página Você tem um lugar aqui" };

export default async function PainelLugar() {
  await requireNational();
  const supabase = await createClient();
  const content = await loadLugar(supabase);
  const defaults = EDITABLE_SECTIONS.map((s) => ({ id: s.id, title: s.title, paragraphs: s.paragraphs, quote: s.quote ?? "" }));
  return (
    <>
      <PageTitle title="Página Você tem um lugar aqui" subtitle="Textos, fotos, perguntas, testemunhos, botões e mensagem pastoral." />
      <p className="mb-6"><Link href="/voce-tem-um-lugar-aqui" target="_blank" className="font-semibold text-violet-600 underline">Ver a página no site</Link></p>
      <LugarForm initial={content} defaults={defaults} slots={LUGAR_IMAGE_SLOTS} />
    </>
  );
}
