"use client";
import { useActionState, useState } from "react";
import { saveCommunique, type ActionState } from "@/app/painel/actions";
import { RichEditor } from "./RichEditor";
import { ImageField } from "./ImageField";
import { Field, inputCls, Card } from "./ui";
import { COMMUNIQUE_KINDS } from "@/lib/constants";
import { isoToBrtLocal } from "@/lib/format";

export type CommuniqueData = { id?: string; kind: string; title: string; excerpt: string | null; content_html: string; file_url: string | null; is_urgent: boolean; is_public: boolean; audience: string; status: string; published_at: string | null };

export function CommuniqueForm({ c, churches, targets }: { c?: CommuniqueData; churches: { id: string; name: string }[]; targets: string[] }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(saveCommunique, {});
  const [audience, setAudience] = useState(c?.audience ?? "all");
  return (
    <form action={action} className="grid gap-6 lg:grid-cols-[1fr_320px]">
      {c?.id && <input type="hidden" name="id" value={c.id} />}
      <Card>
        <div className="space-y-4">
          <Field label="Título *" htmlFor="title"><input id="title" name="title" required defaultValue={c?.title} className={`${inputCls} font-display text-xl`} /></Field>
          <Field label="Resumo" htmlFor="excerpt"><textarea id="excerpt" name="excerpt" rows={2} defaultValue={c?.excerpt ?? ""} className={inputCls} /></Field>
          <Field label="Texto"><RichEditor name="content_html" initial={c?.content_html} churchId={null} /></Field>
          <ImageField name="file_url" label="Documento oficial (PDF)" initial={c?.file_url} churchId={null} accept="application/pdf" />
        </div>
      </Card>
      <div className="space-y-6 lg:sticky lg:top-6 lg:self-start">
        <Card title="Envio">
          <div className="space-y-4">
            <Field label="Tipo" htmlFor="kind">
              <select id="kind" name="kind" defaultValue={c?.kind ?? "comunicado"} className={inputCls}>{Object.entries(COMMUNIQUE_KINDS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
            </Field>
            <label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" name="is_urgent" defaultChecked={c?.is_urgent} className="h-5 w-5 accent-coral-500" />Comunicado urgente</label>
            <label className="flex items-start gap-2 text-sm font-medium"><input type="checkbox" name="is_public" defaultChecked={c?.is_public ?? true} className="mt-0.5 h-5 w-5 accent-violet-600" />Publicar também no site (se desmarcado, só lideranças veem no painel)</label>
            <fieldset>
              <legend className="mb-1 text-sm font-semibold">Destinatários no painel</legend>
              <label className="flex items-center gap-2 text-sm"><input type="radio" name="audience" value="all" checked={audience === "all"} onChange={() => setAudience("all")} className="accent-violet-600" />Todas as igrejas</label>
              <label className="flex items-center gap-2 text-sm"><input type="radio" name="audience" value="selected" checked={audience === "selected"} onChange={() => setAudience("selected")} className="accent-violet-600" />Igrejas selecionadas</label>
              {audience === "selected" && (
                <div className="mt-2 max-h-56 space-y-1 overflow-y-auto rounded-xl border border-sand-200 p-3">
                  {churches.map((ch) => (
                    <label key={ch.id} className="flex items-center gap-2 text-sm"><input type="checkbox" name="targets" value={ch.id} defaultChecked={targets.includes(ch.id)} className="accent-violet-600" />{ch.name}</label>
                  ))}
                </div>
              )}
            </fieldset>
            <Field label="Data de publicação" htmlFor="published_at" hint="Vazio = agora"><input id="published_at" name="published_at" type="datetime-local" defaultValue={isoToBrtLocal(c?.published_at)} className={inputCls} /></Field>
          </div>
          {state.message && <p role="alert" className="mt-4 rounded-xl bg-coral-100 px-3 py-2 text-sm text-coral-600">{state.message}</p>}
          <div className="mt-5 grid gap-2">
            <button name="intent" value="publish" disabled={pending} className="min-h-11 rounded-full bg-violet-600 px-5 font-semibold text-white disabled:opacity-60">Publicar e enviar</button>
            <button name="intent" value="draft" disabled={pending} className="min-h-11 rounded-full border border-sand-300 px-5 font-semibold disabled:opacity-60">Salvar rascunho</button>
            {c?.status === "published" && <button name="intent" value="archive" disabled={pending} className="min-h-11 text-sm font-semibold text-muted hover:underline">Arquivar</button>}
          </div>
        </Card>
      </div>
    </form>
  );
}
