import { requireNational } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { PageTitle, ButtonLink } from "@/components/admin/ui";
import { unsubscribe } from "../actions";
import { formatDateTime } from "@/lib/format";

export const metadata = { title: "Newsletter" };

export default async function Newsletter() {
  await requireNational();
  const supabase = await createClient();
  const { data, count } = await supabase.from("newsletter_subscribers").select("id, email, name, consent_at", { count: "exact" }).order("consent_at", { ascending: false }).limit(500);
  return (
    <>
      <PageTitle title="Newsletter" subtitle={`${count ?? 0} inscrição(ões) com consentimento registrado (LGPD).`} action={<ButtonLink href="/painel/newsletter/exportar" variant="ghost">Exportar CSV</ButtonLink>} />
      <p className="mb-4 text-sm text-muted">Use a lista exportada apenas para envio da newsletter, em uma ferramenta de e-mail com link de descadastro. Pedidos de exclusão devem ser atendidos aqui.</p>
      <div className="overflow-x-auto rounded-2xl border border-sand-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-sand-50 text-xs uppercase text-muted"><tr><th className="px-4 py-3">E-mail</th><th className="px-4 py-3">Nome</th><th className="px-4 py-3">Consentimento</th><th></th></tr></thead>
          <tbody className="divide-y divide-sand-200">
            {(data ?? []).map((n) => (
              <tr key={n.id}><td className="px-4 py-3">{n.email}</td><td className="px-4 py-3">{n.name}</td><td className="px-4 py-3 text-muted">{formatDateTime(n.consent_at)}</td>
                <td className="px-4 py-3 text-right"><form action={unsubscribe}><input type="hidden" name="id" value={n.id} /><button className="text-xs font-semibold text-coral-600 hover:underline">Excluir dados</button></form></td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
