"use client";
import { useActionState } from "react";
import { updateProfile, changePassword, type ActionState } from "@/app/painel/actions";
import { Field, inputCls } from "./ui";

function Msg({ s }: { s: ActionState }) {
  return s.message ? <p role="status" className={`text-sm ${s.ok ? "text-[#1D5B3A]" : "text-coral-600"}`}>{s.message}</p> : null;
}

export function ProfileForm({ name }: { name: string }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(updateProfile, {});
  return (
    <form action={action} className="space-y-3">
      <Field label="Nome exibido" htmlFor="full_name"><input id="full_name" name="full_name" defaultValue={name} className={inputCls} /></Field>
      <Msg s={state} />
      <button disabled={pending} className="min-h-11 rounded-full bg-navy-900 px-5 font-semibold text-white">Salvar</button>
    </form>
  );
}

export function PasswordForm() {
  const [state, action, pending] = useActionState<ActionState, FormData>(changePassword, {});
  return (
    <form action={action} className="space-y-3">
      <Field label="Nova senha" htmlFor="password" hint="Mínimo de 10 caracteres. Use uma frase que só você saiba."><input id="password" name="password" type="password" autoComplete="new-password" required minLength={10} className={inputCls} /></Field>
      <Field label="Repita a nova senha" htmlFor="confirm"><input id="confirm" name="confirm" type="password" autoComplete="new-password" required className={inputCls} /></Field>
      <Msg s={state} />
      <button disabled={pending} className="min-h-11 rounded-full bg-violet-600 px-5 font-semibold text-white">Definir senha</button>
    </form>
  );
}
