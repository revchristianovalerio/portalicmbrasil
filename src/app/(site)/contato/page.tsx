import type { Metadata } from "next";
import { db } from "@/lib/queries";
import { PageHero } from "@/components/site/Content";
import { ContactForm } from "@/components/site/Forms";

export const metadata: Metadata = { title: "Contato" };
export const dynamic = "force-dynamic";

export default async function Contato() {
  const supabase = await db();
  const { data: churches } = await supabase.from("churches").select("id, name").neq("status", "inativa").order("name");
  return (
    <>
      <PageHero eyebrow="Fale com a gente" title="Contato" intro="Dúvidas, imprensa, parcerias ou pedidos sobre seus dados pessoais (LGPD). Respondemos com cuidado." />
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-sand-200 sm:p-8"><ContactForm kind="contato" churches={churches ?? []} /></div>
      </div>
    </>
  );
}
