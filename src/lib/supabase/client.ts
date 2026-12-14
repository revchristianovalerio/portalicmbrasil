"use client";
import { createBrowserClient } from "@supabase/ssr";

declare global {
  interface Window {
    __ICM_CFG__?: { url?: string; key?: string };
  }
}

/**
 * Cliente para o navegador (envio de arquivos e confirmação de convites).
 * O endereço e a chave PUBLICÁVEL chegam do servidor pelo layout raiz;
 * nada é embutido no código. A chave secreta nunca sai do servidor.
 */
export function createClient() {
  const cfg = window.__ICM_CFG__ ?? {};
  if (!cfg.url || !cfg.key) throw new Error("Configuração do Supabase ausente.");
  return createBrowserClient(cfg.url, cfg.key);
}
