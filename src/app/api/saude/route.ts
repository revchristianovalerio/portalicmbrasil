import { createClient } from "@supabase/supabase-js";
import { siteUrl, supabasePublishableKey, supabaseSecretKey, supabaseUrl } from "@/lib/env";

export const dynamic = "force-dynamic";

// Diagnóstico simples: mostra só se as configurações existem (nunca os valores).
export async function GET() {
  const url = supabaseUrl();
  const key = supabasePublishableKey();
  const out: Record<string, string> = {
    SUPABASE_URL: url ? (/^https:\/\/[a-z0-9]+\.supabase\.co\/?$/.test(url) || url.includes("127.0.0.1") ? "ok" : "formato inesperado") : "FALTANDO",
    SUPABASE_PUBLISHABLE_KEY: key ? (/^sb_publishable_|^eyJ/.test(key) ? "ok" : "formato inesperado") : "FALTANDO",
    SUPABASE_SERVICE_ROLE_KEY: supabaseSecretKey() ? "ok" : "FALTANDO",
    SITE_URL: process.env.SITE_URL || process.env.NEXT_PUBLIC_SITE_URL ? "ok" : `não definida (usando ${siteUrl()})`,
  };
  if (url && key) {
    try {
      const sb = createClient(url, key, { auth: { persistSession: false } });
      const { error, count } = await sb.from("churches").select("id", { count: "exact", head: true });
      out.banco = error ? `ERRO: ${error.message}` : `ok (${count ?? 0} igrejas)`;
    } catch (e) {
      out.banco = `ERRO: ${(e as Error).message}`;
    }
  }
  return Response.json(out, { headers: { "Cache-Control": "no-store" } });
}
