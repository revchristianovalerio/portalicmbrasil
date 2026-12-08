import { requireSession } from "@/lib/auth";
import { PageTitle, Card } from "@/components/admin/ui";
import { ProfileForm, PasswordForm } from "@/components/admin/AccountForms";
import { signOut } from "../actions";
import { ROLE_LABELS } from "@/lib/constants";

export const metadata = { title: "Minha conta" };

export default async function Conta() {
  const s = await requireSession();
  return (
    <>
      <PageTitle title="Minha conta" subtitle={s.email} />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Perfil"><ProfileForm name={s.fullName} /></Card>
        <Card title="Senha"><PasswordForm /></Card>
        <Card title="Meus acessos">
          <ul className="space-y-1 text-sm">
            {s.isNational && <li>• Administração nacional</li>}
            {s.memberships.map((m) => <li key={m.church_id}>• {m.church.name} — {ROLE_LABELS[m.role]}</li>)}
          </ul>
        </Card>
        <Card title="Sair">
          <form action={signOut}><button className="min-h-11 rounded-full border border-navy-900 px-5 font-semibold">Sair do painel</button></form>
        </Card>
      </div>
    </>
  );
}
