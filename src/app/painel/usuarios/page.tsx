import { requireNational } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { PageTitle, Card, Flash } from "@/components/admin/ui";
import { NationalInviteForm } from "@/components/admin/MemberForm";
import { setNationalAdmin } from "../actions";
import { ROLE_LABELS } from "@/lib/constants";
import { formatDate } from "@/lib/format";

export const metadata = { title: "Usuários e lideranças" };

export default async function Usuarios({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  const sp = await searchParams;
  const s = await requireNational();
  const supabase = await createClient();
  const [{ data: profiles }, { data: members }] = await Promise.all([
    supabase.from("profiles").select("id, full_name, is_national_admin, created_at").order("full_name"),
    supabase.from("church_members").select("user_id, role, church:churches(name)"),
  ]);
  // E-mails e último acesso vêm do serviço de autenticação (somente no servidor, para o admin nacional)
  const { data: auth } = await createAdminClient().auth.admin.listUsers({ perPage: 1000 });
  const authById = new Map((auth?.users ?? []).map((u) => [u.id, u]));
  return (
    <>
      <Flash erro={sp.erro} />
      <PageTitle title="Usuários e lideranças" subtitle="Quem tem acesso ao painel. Para vincular alguém a uma igreja, use a página Equipe da igreja." />
      <Card title="Adicionar à administração nacional"><NationalInviteForm /></Card>
      <div className="mt-6 overflow-x-auto rounded-2xl border border-sand-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-sand-50 text-xs uppercase tracking-wide text-muted"><tr><th className="px-4 py-3">Pessoa</th><th className="px-4 py-3">Vínculos</th><th className="px-4 py-3">Último acesso</th><th className="px-4 py-3">Admin nacional</th></tr></thead>
          <tbody className="divide-y divide-sand-200">
            {(profiles ?? []).map((p) => {
              const u = authById.get(p.id);
              const links = (members ?? []).filter((m) => m.user_id === p.id);
              return (
                <tr key={p.id}>
                  <td className="px-4 py-3"><p className="font-medium">{p.full_name || "(sem nome)"}</p><p className="text-xs text-muted">{u?.email}</p></td>
                  <td className="px-4 py-3 text-muted">{links.length ? links.map((l) => `${(l.church as unknown as { name: string }).name} (${ROLE_LABELS[l.role]})`).join(", ") : "—"}</td>
                  <td className="px-4 py-3 text-muted">{u?.last_sign_in_at ? formatDate(u.last_sign_in_at) : u?.invited_at ? "convite pendente" : "—"}</td>
                  <td className="px-4 py-3">
                    {p.id === s.userId ? <span className="text-xs text-muted">você</span> : (
                      <form action={setNationalAdmin}>
                        <input type="hidden" name="user_id" value={p.id} />
                        <input type="hidden" name="value" value={String(!p.is_national_admin)} />
                        <button className={`rounded-full px-3 py-1.5 text-xs font-semibold ${p.is_national_admin ? "bg-navy-900 text-white" : "border border-sand-300"}`}>{p.is_national_admin ? "Sim — remover" : "Não — tornar admin"}</button>
                      </form>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
