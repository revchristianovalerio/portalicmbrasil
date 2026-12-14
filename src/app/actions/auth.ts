"use server";
import { siteUrl } from "@/lib/env";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type AuthState = { message?: string; ok?: boolean };

export async function signIn(_: AuthState, f: FormData): Promise<AuthState> {
  const email = String(f.get("email") ?? "").trim();
  const password = String(f.get("password") ?? "");
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { message: "E-mail ou senha incorretos." };
  const next = String(f.get("next") ?? "/painel");
  redirect(next.startsWith("/painel") ? next : "/painel");
}

export async function requestReset(_: AuthState, f: FormData): Promise<AuthState> {
  const email = String(f.get("email") ?? "").trim();
  const supabase = await createClient();
  await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${siteUrl()}/auth/callback?next=/painel/conta`,
  });
  // Mesma resposta exista ou não a conta (não revela quem tem cadastro)
  return { ok: true, message: "Se houver uma conta com este e-mail, você receberá um link para criar uma nova senha." };
}
