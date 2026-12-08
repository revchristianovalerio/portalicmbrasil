"use client";
import { useActionState, useState } from "react";
import { Plus, X } from "lucide-react";
import { saveChurch, type ActionState } from "@/app/painel/actions";
import { ImageField } from "./ImageField";
import { Field, inputCls, Card } from "./ui";
import { UFS, CHURCH_STATUS } from "@/lib/constants";

type Service = { day: string; time: string; label?: string };
export type ChurchData = Record<string, string | number | boolean | null | Service[]> & { id?: string; service_times?: Service[] };

export function ChurchForm({ church, isNational }: { church?: ChurchData; isNational: boolean }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(saveChurch, {});
  const [services, setServices] = useState<Service[]>((church?.service_times as Service[]) ?? []);
  const v = (k: string) => (church?.[k] as string | null | undefined) ?? "";
  const id = church?.id ?? null;
  const text = (k: string, label: string, opts: { type?: string; required?: boolean; hint?: string; placeholder?: string } = {}) => (
    <Field label={label + (opts.required ? " *" : "")} htmlFor={k} hint={opts.hint}>
      <input id={k} name={k} type={opts.type ?? "text"} required={opts.required} defaultValue={String(v(k))} placeholder={opts.placeholder} className={inputCls} />
    </Field>
  );
  const area = (k: string, label: string, rows = 4) => (
    <Field label={label} htmlFor={k}><textarea id={k} name={k} rows={rows} defaultValue={String(v(k))} className={inputCls} /></Field>
  );
  return (
    <form action={action} className="space-y-6">
      {id && <input type="hidden" name="id" value={id} />}
      <input type="hidden" name="service_times" value={JSON.stringify(services.filter((s) => s.day && s.time))} />
      <Card title="Identificação">
        <div className="grid gap-4 sm:grid-cols-2">
          {text("name", "Nome da igreja", { required: true, placeholder: "ICM Cidade" })}
          {!id && text("slug", "Endereço da página", { hint: "Ex.: icm-recife → portal/igrejas/icm-recife. Se vazio, usamos o nome." })}
          {text("tagline", "Frase de apresentação")}
          {text("city", "Cidade", { required: true })}
          <Field label="Estado *" htmlFor="state">
            <input id="state" name="state" list="ufs" required defaultValue={String(v("state"))} className={inputCls} />
            <datalist id="ufs">{UFS.map((u) => <option key={u} value={u} />)}</datalist>
          </Field>
          {text("country", "País")}
          {isNational && (
            <Field label="Situação" htmlFor="status">
              <select id="status" name="status" defaultValue={String(v("status") || "ativa")} className={inputCls}>
                {Object.entries(CHURCH_STATUS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
              </select>
            </Field>
          )}
        </div>
        <div className="mt-5 grid gap-6 sm:grid-cols-2">
          <ImageField name="logo_url" label="Logotipo" initial={v("logo_url")} churchId={id} />
          <ImageField name="cover_url" label="Foto de capa" initial={v("cover_url")} churchId={id} />
        </div>
      </Card>
      <Card title="Sobre a comunidade">
        <div className="space-y-4">
          {area("description", "Apresentação")}
          {area("history", "História", 5)}
          {area("mission", "Missão local", 2)}
          {text("pastoral_leadership", "Liderança pastoral", { placeholder: "Rev.ª Nome Sobrenome" })}
        </div>
      </Card>
      <Card title="Cultos e encontros">
        <ul className="space-y-3">
          {services.map((s, i) => (
            <li key={i} className="grid gap-2 sm:grid-cols-[1fr_120px_1.4fr_auto]">
              <input aria-label="Dia" placeholder="Domingo" value={s.day} onChange={(e) => setServices(services.map((x, j) => (j === i ? { ...x, day: e.target.value } : x)))} className={inputCls} />
              <input aria-label="Horário" placeholder="18h" value={s.time} onChange={(e) => setServices(services.map((x, j) => (j === i ? { ...x, time: e.target.value } : x)))} className={inputCls} />
              <input aria-label="Descrição" placeholder="Celebração comunitária" value={s.label ?? ""} onChange={(e) => setServices(services.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))} className={inputCls} />
              <button type="button" onClick={() => setServices(services.filter((_, j) => j !== i))} aria-label="Remover horário" className="grid h-11 w-11 place-items-center rounded-full hover:bg-sand-100"><X className="h-4 w-4" /></button>
            </li>
          ))}
        </ul>
        <button type="button" onClick={() => setServices([...services, { day: "", time: "", label: "" }])} className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-full border border-sand-300 px-4 text-sm font-semibold"><Plus className="h-4 w-4" aria-hidden />Adicionar horário</button>
      </Card>
      <Card title="Endereço e contatos">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">{text("address", "Endereço completo")}</div>
          {text("latitude", "Latitude (mapa)", { hint: "No Google Maps, clique com o botão direito no local e copie os números." })}
          {text("longitude", "Longitude (mapa)")}
          {text("email", "E-mail", { type: "email" })}
          {text("phone", "Telefone")}
          {text("whatsapp", "WhatsApp", { placeholder: "+55 11 90000-0000" })}
          {text("website", "Site", { type: "url" })}
          {text("instagram", "Instagram (link)", { type: "url" })}
          {text("facebook", "Facebook (link)", { type: "url" })}
          {text("youtube", "YouTube (link)", { type: "url" })}
        </div>
      </Card>
      <Card title="Regras de publicação">
        <label className="flex items-start gap-3">
          <input type="checkbox" name="require_approval" defaultChecked={!!church?.require_approval} className="mt-1 h-5 w-5 accent-violet-600" />
          <span><strong>Exigir aprovação</strong> — publicações de editores(as) ficam pendentes até a administração da igreja aprovar.</span>
        </label>
        {isNational && (
          <label className="mt-3 flex items-start gap-3">
            <input type="checkbox" name="is_demo" defaultChecked={!!church?.is_demo} className="mt-1 h-5 w-5 accent-coral-500" />
            <span>Marcar como <strong>dados fictícios de demonstração</strong></span>
          </label>
        )}
      </Card>
      {state.message && <p role="alert" className="rounded-xl bg-coral-100 px-4 py-3 text-coral-600">{state.message}</p>}
      <button disabled={pending} className="min-h-12 rounded-full bg-violet-600 px-8 font-semibold text-white disabled:opacity-60">{pending ? "Salvando…" : "Salvar informações"}</button>
    </form>
  );
}
