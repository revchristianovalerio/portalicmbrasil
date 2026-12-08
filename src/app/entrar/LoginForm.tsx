"use client";
import { useActionState } from "react";
import Link from "next/link";
import { signIn } from "@/app/actions/auth";

const input = "w-full rounded-xl border border-sand-300 bg-white px-4 py-3 text-base";

export function LoginForm({ next }: { next?: string }) {
  const [state, action, pending] = useActionState(signIn, {});
  return (
    <form action={action} className="space-y-5">
      <input type="hidden" name="next" value={next ?? "/painel"} />
      <div>
        <label htmlFor="email" className="mb-1 block font-semibold">E-mail</label>
        <input id="email" name="email" type="email" required autoComplete="email" className={input} />
      </div>
      <div>
        <label htmlFor="password" className="mb-1 block font-semibold">Senha</label>
        <input id="password" name="password" type="password" required autoComplete="current-password" className={input} />
      </div>
      {state.message && <p role="alert" className="rounded-xl bg-coral-100 px-4 py-3 text-sm font-medium text-coral-600">{state.message}</p>}
      <button disabled={pending} className="w-full rounded-full bg-navy-900 py-3.5 font-semibold text-white hover:bg-navy-800 disabled:opacity-60">
        {pending ? "Entrando…" : "Entrar"}
      </button>
      <p className="text-center text-sm"><Link href="/recuperar-senha" className="font-semibold text-violet-600 hover:underline">Esqueci minha senha</Link></p>
    </form>
  );
}
