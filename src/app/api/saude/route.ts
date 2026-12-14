import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";

// Diagnóstico simples: mostra só se as configurações existem (nunca os valores).
export async function GET() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const out: Record<string, string> = {
    NEXT_PUBLIC_SUPABASE_URL: url ? (/^https:\/\/[a-z0-9]+\.supabase\.co\/?$/.test(url.trim()) ? "ok" : "formato inesperado") : "FALTANDO",
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: key ? (key !== key.trim() ? "tem espaços sobrando" : "ok") : "FALTANDO",
    SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY ? "ok" : "FALTANDO",
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL ? "ok" : "FALTANDO",
  };
  if (url && key) {
    try {
      const sb = createClient(url.trim(), key.trim(), { auth: { persistSession: false } });
      const { error, count } = await sb.from("churches").select("id", { count: "exact", head: true });
      out.banco = error ? `ERRO: ${error.message}` : `ok (${count ?? 0} igrejas)`;
    } catch (e) {
      out.banco = `ERRO: ${(e as Error).message}`;
    }
  }
  return Response.json(out, { headers: { "Cache-Control": "no-store" } });
}
