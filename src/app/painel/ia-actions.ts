"use server";
import { requireSession } from "@/lib/auth";
import { stripHtml } from "@/lib/format";
import { sugerirClassificacao, type ResultadoIA } from "@/lib/ai/classificar";

export async function sugerirCategoria(input: {
  section: string;
  title: string;
  subtitle?: string;
  contentHtml: string;
  fileUrl?: string;
  videoUrl?: string;
}): Promise<ResultadoIA> {
  const s = await requireSession();
  if (!s.isNational && s.memberships.length === 0) return { ok: false, message: "Sua conta não tem permissão para publicar." };
  return sugerirClassificacao({
    section: String(input.section ?? "biblioteca"),
    title: String(input.title ?? "").slice(0, 300),
    subtitle: input.subtitle ? String(input.subtitle).slice(0, 300) : null,
    text: stripHtml(String(input.contentHtml ?? "")),
    fileUrl: input.fileUrl || null,
    videoUrl: input.videoUrl || null,
  });
}
