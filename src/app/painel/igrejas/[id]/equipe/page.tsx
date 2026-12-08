import { notFound, redirect } from "next/navigation";
import { requireSession, isChurchAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { PageTitle, Card } from "@/components/admin/ui";
import { MemberForm } from "@/components/admin/MemberForm";
import { removeMember } from "../../../actions";
import { ROLE_LABELS } from "@/lib/constants";

export const metadata = { title: "Equipe" };

export default async function Equipe({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = await requireSession();
  if (!isChurchAdmin(s, id)) redirect("/painel?erro=permissao");
  const supabase = await createClient();
  const [{ data: church }, { data: members }] = await Promise.all([
    supabase.from("churches").select("name").eq("id", id).maybeSingle(),
    supabase.from("church_members").select("user_id, role, created_at, profile:profiles(full_name)").eq("church_id", id),
  ]);
  if (!church) notFound();
  return (
    <>
      <PageTitle title={`Equipe · ${church.name}`} subtitle="Pessoas que podem publicar em nome desta igreja." />
      <Card title="Convidar colaborador(a)">
        <MemberForm churchId={id} />
        <p className="mt-3 text-xs text-muted">A pessoa recebe um e-mail para criar a própria senha. Ninguém além dela conhece a senha.</p>
      </Card>
      <div className="mt-6">
        <Card title="Pessoas com acesso">
          <ul className="divide-y divide-sand-200">
            {(members ?? []).map((m) => (
              <li key={m.user_id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div>
                  <p className="font-medium">{(m.profile as unknown as { full_name: string } | null)?.full_name || "(sem nome)"}</p>
                  <p className="text-sm text-muted">{ROLE_LABELS[m.role]}</p>
                </div>
                {m.user_id !== s.userId && (
                  <form action={removeMember}>
                    <input type="hidden" name="church_id" value={id} />
                    <input type="hidden" name="user_id" value={m.user_id} />
                    <button className="text-sm font-semibold text-coral-600 hover:underline">Remover acesso</button>
                  </form>
                )}
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
}
