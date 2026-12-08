import "server-only";
import { createClient } from "@supabase/supabase-js";

/**
 * Cliente com chave de serviço. Ignora RLS — usar SOMENTE no servidor e
 * SEMPRE depois de verificar a permissão de quem está pedindo.
 * Usado apenas para criar contas de usuários (convites).
 */
export function createAdminClient() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
