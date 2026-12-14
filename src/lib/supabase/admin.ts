import "server-only";
import { createClient } from "@supabase/supabase-js";
import { supabaseSecretKey, supabaseUrl } from "@/lib/env";

/**
 * Cliente com chave de serviço. Ignora RLS — usar SOMENTE no servidor e
 * SEMPRE depois de verificar a permissão de quem está pedindo.
 * Usado apenas para criar contas de usuários (convites).
 */
export function createAdminClient() {
  return createClient(supabaseUrl()!, supabaseSecretKey()!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
