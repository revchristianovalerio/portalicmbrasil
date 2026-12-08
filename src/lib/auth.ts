import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type Membership = { church_id: string; role: "church_admin" | "editor"; church: { id: string; name: string; slug: string; require_approval: boolean } };

export type SessionInfo = {
  userId: string;
  email: string;
  fullName: string;
  isNational: boolean;
  memberships: Membership[];
};

/** Lê a sessão atual (uma vez por requisição). */
export const getSession = cache(async (): Promise<SessionInfo | null> => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return null;
  const [{ data: profile }, { data: memberships }] = await Promise.all([
    supabase.from("profiles").select("full_name, is_national_admin").eq("id", data.user.id).single(),
    supabase.from("church_members").select("church_id, role, church:churches(id, name, slug, require_approval)").eq("user_id", data.user.id),
  ]);
  return {
    userId: data.user.id,
    email: data.user.email ?? "",
    fullName: profile?.full_name ?? "",
    isNational: !!profile?.is_national_admin,
    memberships: (memberships ?? []) as unknown as Membership[],
  };
});

export async function requireSession() {
  const s = await getSession();
  if (!s) redirect("/entrar");
  return s;
}

export async function requireNational() {
  const s = await requireSession();
  if (!s.isNational) redirect("/painel?erro=permissao");
  return s;
}

/** Igrejas que a pessoa pode editar (o nacional pode todas). */
export async function editableChurches(s: SessionInfo) {
  if (s.isNational) {
    const supabase = await createClient();
    const { data } = await supabase.from("churches").select("id, name, slug, require_approval").order("name");
    return data ?? [];
  }
  return s.memberships.map((m) => m.church);
}

export function isChurchAdmin(s: SessionInfo, churchId: string | null) {
  if (s.isNational) return true;
  if (!churchId) return false;
  return s.memberships.some((m) => m.church_id === churchId && m.role === "church_admin");
}

export function canEditChurch(s: SessionInfo, churchId: string | null) {
  if (s.isNational) return true;
  if (!churchId) return false;
  return s.memberships.some((m) => m.church_id === churchId);
}

/** Opções de igreja para formulários, com o que a pessoa pode fazer em cada uma. */
export async function churchOptions(s: SessionInfo) {
  const list = await editableChurches(s);
  return list.map((c) => {
    const m = s.memberships.find((x) => x.church_id === c.id);
    const isAdmin = s.isNational || m?.role === "church_admin";
    return { id: c.id, name: c.name, isAdmin, canPublish: isAdmin || (m?.role === "editor" && !c.require_approval) };
  });
}
