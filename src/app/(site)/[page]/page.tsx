import type { Metadata } from "next";
import { InstitutionalPage, loadPage } from "@/components/site/InstitutionalPage";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ page: string }> }): Promise<Metadata> {
  const p = await loadPage((await params).page);
  return p ? { title: p.title, description: p.excerpt ?? undefined } : {};
}

export default async function Page({ params }: { params: Promise<{ page: string }> }) {
  return <InstitutionalPage slug={(await params).page} />;
}
