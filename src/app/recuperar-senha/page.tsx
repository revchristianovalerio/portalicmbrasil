"use client";
import { useActionState } from "react";
import Link from "next/link";
import { requestReset } from "@/app/actions/auth";
import { AuthShell } from "@/components/admin/AuthShell";

export default function Recuperar() {
  const [state, action, pending] = useActionState(requestReset, {});
  return (
    <AuthShell title="Recuperar senha">
      {state.ok ? (
        <p role="status" className="rounded-xl bg-[#E3F4EA] px-4 py-3 text-[#1D5B3A]">{state.message}</p>
      ) : (
        <form action={action} className="space-y-5">
          <p className="text-muted">Informe o e-mail da sua conta. Enviaremos um link seguro para criar uma nova senha.</p>
          <div>
            <label htmlFor="email" className="mb-1 block font-semibold">E-mail</label>
            <input id="email" name="email" type="email" required autoComplete="email" className="w-full rounded-xl border border-sand-300 bg-white px-4 py-3" />
          </div>
          <button disabled={pending} className="w-full rounded-full bg-navy-900 py-3.5 font-semibold text-white disabled:opacity-60">Enviar link</button>
        </form>
      )}
      <p className="mt-6 text-sm"><Link href="/entrar" className="font-semibold text-violet-600 hover:underline">← Voltar para o login</Link></p>
    </AuthShell>
  );
}
