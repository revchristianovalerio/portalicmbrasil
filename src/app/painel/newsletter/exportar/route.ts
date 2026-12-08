import { createClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = await createClient();
  // RLS: somente admin nacional consegue ler esta tabela
  const { data, error } = await supabase.from("newsletter_subscribers").select("email, name, consent_at").order("consent_at");
  if (error || !data) return new Response("Sem permissão", { status: 403 });
  const esc = (v: string | null) => `"${(v ?? "").replace(/"/g, '""')}"`;
  const csv = ["email,nome,consentimento_em", ...data.map((r) => [esc(r.email), esc(r.name), esc(r.consent_at)].join(","))].join("\n");
  return new Response(csv, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="newsletter-icm.csv"', "Cache-Control": "no-store" } });
}
