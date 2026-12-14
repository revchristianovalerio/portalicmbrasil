// Configurações lidas SOMENTE no servidor. Os nomes sem o prefixo NEXT_PUBLIC_
// não são embutidos pelo Next.js no código que vai para o navegador.
// Os nomes antigos (NEXT_PUBLIC_*) continuam aceitos como alternativa.
const clean = (v: string | undefined) => (v && v.trim() ? v.trim() : undefined);

export function supabaseUrl() {
  return clean(process.env.SUPABASE_URL) ?? clean(process.env.NEXT_PUBLIC_SUPABASE_URL);
}

export function supabasePublishableKey() {
  return (
    clean(process.env.SUPABASE_PUBLISHABLE_KEY) ??
    clean(process.env.SUPABASE_ANON_KEY) ??
    clean(process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) ??
    clean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
  );
}

export function supabaseSecretKey() {
  return clean(process.env.SUPABASE_SERVICE_ROLE_KEY) ?? clean(process.env.SUPABASE_SECRET_KEY);
}

export function siteUrl() {
  const v =
    clean(process.env.SITE_URL) ??
    clean(process.env.NEXT_PUBLIC_SITE_URL) ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : undefined) ??
    "http://localhost:3000";
  return v.replace(/\/$/, "");
}
