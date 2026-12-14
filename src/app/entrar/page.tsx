import { supabaseUrl } from "@/lib/env";
import type { Metadata } from "next";
import { AuthShell } from "@/components/admin/AuthShell";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Entrar", robots: { index: false } };

export default async function Entrar({ searchParams }: { searchParams: Promise<{ next?: string; saiu?: string; erro?: string }> }) {
  const sp = await searchParams;
  const demo = supabaseUrl()?.includes("127.0.0.1");
  return (
    <AuthShell title="Entrar no painel">
      {sp.saiu && <p className="mb-6 rounded-xl bg-[#E3F4EA] px-4 py-3 text-sm text-[#1D5B3A]" role="status">Você saiu do painel com segurança.</p>}
      {sp.erro && <p className="mb-6 rounded-xl bg-coral-100 px-4 py-3 text-sm text-coral-600" role="alert">O link expirou ou é inválido. Peça um novo.</p>}
      <LoginForm next={sp.next} />
      <p className="mt-10 text-sm text-muted">O acesso é criado pela administração nacional ou pela liderança da sua igreja. Não há cadastro aberto.</p>
      {demo && (
        <div className="mt-6 rounded-2xl border border-dashed border-coral-600 bg-coral-100 p-4 text-sm text-coral-600">
          <strong>Ambiente de demonstração.</strong> Contas fictícias (senha <code>icm-demo-2026</code>):
          <ul className="mt-2 list-disc pl-5">
            <li>nacional@demo.icm.br — admin nacional</li>
            <li>sp.admin@demo.icm.br — admin ICM São Paulo</li>
            <li>sp.editor@demo.icm.br — editor(a) ICM São Paulo (precisa de aprovação)</li>
            <li>cabedelo.admin@demo.icm.br — admin ICM Cabedelo</li>
          </ul>
        </div>
      )}
    </AuthShell>
  );
}
