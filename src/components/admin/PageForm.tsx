"use client";
import { useActionState } from "react";
import { savePage, type ActionState } from "@/app/painel/actions";
import { RichEditor } from "./RichEditor";
import { Field, inputCls } from "./ui";

export function PageForm({ page }: { page?: { slug: string; title: string; excerpt: string | null; content_html: string } }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(savePage, {});
  return (
    <form action={action} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Título *" htmlFor={`t-${page?.slug}`}><input id={`t-${page?.slug}`} name="title" required defaultValue={page?.title} className={inputCls} /></Field>
        <Field label="Endereço *" htmlFor={`s-${page?.slug}`} hint="Ex.: nossa-historia → portal/nossa-historia">
          <input id={`s-${page?.slug}`} name="slug" required defaultValue={page?.slug} readOnly={!!page} className={`${inputCls} ${page ? "bg-sand-100" : ""}`} />
        </Field>
      </div>
      <Field label="Resumo" htmlFor={`e-${page?.slug}`}><input id={`e-${page?.slug}`} name="excerpt" defaultValue={page?.excerpt ?? ""} className={inputCls} /></Field>
      <RichEditor name="content_html" initial={page?.content_html} churchId={null} />
      {state.message && <p role="status" className={`text-sm ${state.ok ? "text-[#1D5B3A]" : "text-coral-600"}`}>{state.message}</p>}
      <button disabled={pending} className="min-h-11 rounded-full bg-violet-600 px-5 font-semibold text-white disabled:opacity-60">Salvar página</button>
    </form>
  );
}
