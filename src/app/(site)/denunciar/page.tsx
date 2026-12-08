import type { Metadata } from "next";
import { PageHero } from "@/components/site/Content";
import { ReportForm } from "@/components/site/Forms";

export const metadata: Metadata = { title: "Denunciar conteúdo", robots: { index: false } };

export default async function Denunciar({ searchParams }: { searchParams: Promise<{ url?: string }> }) {
  const url = ((await searchParams).url ?? "").slice(0, 300);
  return (
    <>
      <PageHero eyebrow="Moderação" title="Denunciar conteúdo inadequado" intro="Sua denúncia vai para a equipe de moderação nacional e é tratada com sigilo." />
      <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
        {url && <p className="mb-6 rounded-xl bg-sand-100 p-4 text-sm">Página: <code>{url}</code></p>}
        <ReportForm url={url || "(não informado)"} />
      </div>
    </>
  );
}
