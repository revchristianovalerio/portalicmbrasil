"use client";
import { useActionState } from "react";
import { addMember, inviteNational, type ActionState } from "@/app/painel/actions";
import { Field, inputCls } from "./ui";

export function MemberForm({ churchId }: { churchId: string }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(addMember, {});
  return (
    <form action={action} className="grid gap-4 sm:grid-cols-[1fr_1fr_200px_auto] sm:items-end">
      <input type="hidden" name="church_id" value={churchId} />
      <Field label="Nome" htmlFor="m-name"><input id="m-name" name="full_name" className={inputCls} /></Field>
      <Field label="E-mail *" htmlFor="m-email"><input id="m-email" name="email" type="email" required className={inputCls} /></Field>
      <Field label="Papel" htmlFor="m-role">
        <select id="m-role" name="role" className={inputCls}><option value="editor">Editor(a)</option><option value="church_admin">Administração</option></select>
      </Field>
      <button disabled={pending} className="min-h-11 rounded-full bg-violet-600 px-5 font-semibold text-white disabled:opacity-60">{pending ? "Enviando…" : "Convidar"}</button>
      {state.message && <p role="status" className={`text-sm sm:col-span-4 ${state.ok ? "text-[#1D5B3A]" : "text-coral-600"}`}>{state.message}</p>}
    </form>
  );
}

export function NationalInviteForm() {
  const [state, action, pending] = useActionState<ActionState, FormData>(inviteNational, {});
  return (
    <form action={action} className="grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
      <Field label="Nome" htmlFor="n-name"><input id="n-name" name="full_name" className={inputCls} /></Field>
      <Field label="E-mail *" htmlFor="n-email"><input id="n-email" name="email" type="email" required className={inputCls} /></Field>
      <button disabled={pending} className="min-h-11 rounded-full bg-navy-900 px-5 font-semibold text-white disabled:opacity-60">Adicionar à administração nacional</button>
      {state.message && <p role="status" className={`text-sm sm:col-span-3 ${state.ok ? "text-[#1D5B3A]" : "text-coral-600"}`}>{state.message}</p>}
    </form>
  );
}
