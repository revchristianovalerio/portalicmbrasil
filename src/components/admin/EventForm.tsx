"use client";
import { useActionState, useState } from "react";
import { saveEvent, type ActionState } from "@/app/painel/actions";
import { RichEditor } from "./RichEditor";
import { ImageField } from "./ImageField";
import { Field, inputCls, Card } from "./ui";
import type { ChurchOption } from "./PostForm";
import { EVENT_CATEGORIES, UFS } from "@/lib/constants";
import { isoToBrtLocal } from "@/lib/format";

export type EventData = {
  id?: string; church_id: string | null; title: string; category: string; excerpt: string | null; description_html: string; starts_at: string; ends_at: string | null;
  location_name: string | null; address: string | null; city: string | null; state: string | null; is_online: boolean; online_url: string | null; registration_url: string | null;
  cover_url: string | null; cover_alt: string | null; status: string; is_featured: boolean;
};

export function EventForm({ event, churches, isNational }: { event?: EventData; churches: ChurchOption[]; isNational: boolean }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(saveEvent, {});
  const [churchId, setChurchId] = useState<string | null>(event ? event.church_id : isNational ? null : churches[0]?.id ?? null);
  const current = churches.find((c) => c.id === churchId);
  const canPublish = isNational || !!current?.canPublish;
  const published = event?.status === "published";
  return (
    <form action={action} className="grid gap-6 lg:grid-cols-[1fr_320px]">
      {event?.id && <input type="hidden" name="id" value={event.id} />}
      <div className="space-y-6">
        <Card>
          <div className="space-y-4">
            <Field label="Nome do evento *" htmlFor="title"><input id="title" name="title" required defaultValue={event?.title} className={`${inputCls} font-display text-xl`} /></Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Início *" htmlFor="starts_at" hint="Horário de Brasília"><input id="starts_at" name="starts_at" type="datetime-local" required defaultValue={isoToBrtLocal(event?.starts_at)} className={inputCls} /></Field>
              <Field label="Término" htmlFor="ends_at"><input id="ends_at" name="ends_at" type="datetime-local" defaultValue={isoToBrtLocal(event?.ends_at)} className={inputCls} /></Field>
            </div>
            <Field label="Resumo" htmlFor="excerpt"><textarea id="excerpt" name="excerpt" rows={2} maxLength={250} defaultValue={event?.excerpt ?? ""} className={inputCls} /></Field>
            <Field label="Descrição"><RichEditor name="description_html" initial={event?.description_html} churchId={churchId} placeholder="Programação, quem pode participar, o que levar…" /></Field>
          </div>
        </Card>
        <Card title="Local e links">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Nome do local" htmlFor="location_name"><input id="location_name" name="location_name" defaultValue={event?.location_name ?? ""} className={inputCls} /></Field>
            <Field label="Endereço" htmlFor="address"><input id="address" name="address" defaultValue={event?.address ?? ""} className={inputCls} /></Field>
            <Field label="Cidade" htmlFor="city"><input id="city" name="city" defaultValue={event?.city ?? ""} className={inputCls} /></Field>
            <Field label="Estado" htmlFor="state">
              <select id="state" name="state" defaultValue={event?.state ?? ""} className={inputCls}><option value="">—</option>{UFS.map((u) => <option key={u}>{u}</option>)}<option>Lisboa</option></select>
            </Field>
            <label className="flex items-center gap-2 text-sm font-medium sm:col-span-2"><input type="checkbox" name="is_online" defaultChecked={event?.is_online} className="h-5 w-5 accent-violet-600" />Evento online ou com transmissão</label>
            <Field label="Link da transmissão" htmlFor="online_url"><input id="online_url" name="online_url" type="url" defaultValue={event?.online_url ?? ""} className={inputCls} /></Field>
            <Field label="Link de inscrição" htmlFor="registration_url"><input id="registration_url" name="registration_url" type="url" defaultValue={event?.registration_url ?? ""} className={inputCls} /></Field>
          </div>
          <div className="mt-5"><ImageField name="cover_url" label="Imagem do evento" initial={event?.cover_url} churchId={churchId} altName="cover_alt" initialAlt={event?.cover_alt} /></div>
        </Card>
      </div>
      <div className="space-y-6 lg:sticky lg:top-6 lg:self-start">
        <Card title="Publicação">
          <div className="space-y-4">
            <Field label="Igreja responsável" htmlFor="church_id">
              <select id="church_id" name="church_id" value={churchId ?? ""} onChange={(e) => setChurchId(e.target.value || null)} className={inputCls}>
                {isNational && <option value="">Evento nacional (ICM do Brasil)</option>}
                {churches.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </Field>
            <Field label="Categoria" htmlFor="category">
              <select id="category" name="category" defaultValue={event?.category ?? "culto"} className={inputCls}>
                {Object.entries(EVENT_CATEGORIES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </Field>
            {(isNational || current?.isAdmin) && (
              <label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" name="is_featured" defaultChecked={event?.is_featured} className="h-5 w-5 accent-violet-600" />Destacar</label>
            )}
          </div>
          {state.message && <p role="alert" className="mt-4 rounded-xl bg-coral-100 px-3 py-2 text-sm text-coral-600">{state.message}</p>}
          <div className="mt-5 grid gap-2">
            <button name="intent" value={canPublish ? "publish" : "submit"} disabled={pending} className="min-h-11 rounded-full bg-violet-600 px-5 font-semibold text-white disabled:opacity-60">
              {canPublish ? (published ? "Salvar alterações" : "Publicar evento") : "Enviar para aprovação"}
            </button>
            <button name="intent" value="draft" disabled={pending} className="min-h-11 rounded-full border border-sand-300 px-5 font-semibold disabled:opacity-60">Salvar rascunho</button>
            {event?.id && event.status !== "cancelled" && canPublish && (
              <button name="intent" value="cancel" disabled={pending} className="min-h-11 rounded-full px-5 text-sm font-semibold text-coral-600 hover:underline">Marcar como cancelado</button>
            )}
          </div>
        </Card>
      </div>
    </form>
  );
}
