"use client";
import { useActionState, useEffect } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { subscribeNewsletter, sendContact, reportContent, trackView, type FormState } from "@/app/actions/public";

const input =
  "w-full rounded-xl border border-sand-300 bg-white px-4 py-3 text-base text-ink placeholder:text-[#6b7180] focus:border-violet-600";

function Status({ state }: { state: FormState }) {
  if (!state.message) return null;
  return (
    <p role="status" aria-live="polite" className={`rounded-xl px-4 py-3 text-sm font-medium ${state.ok ? "bg-[#E3F4EA] text-[#1D5B3A]" : "bg-coral-100 text-coral-600"}`}>
      {state.message}
    </p>
  );
}

function Honeypot() {
  return (
    <div aria-hidden className="absolute -left-[9999px]">
      <label>
        Não preencha <input type="text" name="website" tabIndex={-1} autoComplete="off" />
      </label>
    </div>
  );
}

export function NewsletterForm({ dark = true }: { dark?: boolean }) {
  const [state, action, pending] = useActionState(subscribeNewsletter, {});
  return (
    <form action={action} className="relative space-y-3">
      <Honeypot />
      <div className="flex flex-col gap-2 sm:flex-row">
        <label htmlFor="nl-email" className="sr-only">Seu e-mail</label>
        <input id="nl-email" name="email" type="email" required autoComplete="email" placeholder="Seu e-mail" className={input} />
        <button disabled={pending} className="shrink-0 rounded-xl bg-coral-600 px-5 py-3 font-semibold text-white hover:bg-coral-500 disabled:opacity-60">
          {pending ? "Enviando…" : "Quero receber"}
        </button>
      </div>
      <label className={`flex items-start gap-2 text-sm ${dark ? "text-sand-200" : "text-muted"}`}>
        <input type="checkbox" name="consent" required className="mt-1 h-4 w-4 accent-coral-500" />
        <span>Autorizo o uso do meu e-mail somente para envio da newsletter. Posso cancelar quando quiser. Veja a <Link href="/privacidade" className="underline">política de privacidade</Link>.</span>
      </label>
      <Status state={state} />
    </form>
  );
}

export function ContactForm({
  kind = "contato",
  churches,
  churchId,
  submitLabel = "Enviar mensagem",
}: {
  kind?: "contato" | "acolhimento" | "igreja";
  churches?: { id: string; name: string }[];
  churchId?: string;
  submitLabel?: string;
}) {
  const [state, action, pending] = useActionState(sendContact, {});
  if (state.ok) return <Status state={state} />;
  return (
    <form action={action} className="relative space-y-4">
      <Honeypot />
      <input type="hidden" name="kind" value={kind} />
      {churchId && <input type="hidden" name="church_id" value={churchId} />}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`${kind}-name`} className="mb-1 block text-sm font-semibold">Como podemos chamar você? *</label>
          <input id={`${kind}-name`} name="name" required className={input} autoComplete="nickname" />
          {kind === "acolhimento" && <p className="mt-1 text-xs text-muted">Pode ser apenas um primeiro nome ou apelido.</p>}
        </div>
        <div>
          <label htmlFor={`${kind}-email`} className="mb-1 block text-sm font-semibold">E-mail</label>
          <input id={`${kind}-email`} name="email" type="email" className={input} autoComplete="email" />
        </div>
        <div>
          <label htmlFor={`${kind}-phone`} className="mb-1 block text-sm font-semibold">Telefone ou WhatsApp</label>
          <input id={`${kind}-phone`} name="phone" type="tel" className={input} autoComplete="tel" />
        </div>
        <div>
          <label htmlFor={`${kind}-pref`} className="mb-1 block text-sm font-semibold">Forma de contato preferida</label>
          <select id={`${kind}-pref`} name="preferred_contact" className={input}>
            <option value="email">E-mail</option>
            <option value="whatsapp">WhatsApp</option>
            <option value="telefone">Ligação</option>
          </select>
        </div>
      </div>
      {churches && !churchId && (
        <div>
          <label htmlFor={`${kind}-church`} className="mb-1 block text-sm font-semibold">Quer falar com alguma igreja específica?</label>
          <select id={`${kind}-church`} name="church_id" className={input}>
            <option value="">Não sei / coordenação nacional</option>
            {churches.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
      )}
      <div>
        <label htmlFor={`${kind}-msg`} className="mb-1 block text-sm font-semibold">Mensagem *</label>
        <textarea id={`${kind}-msg`} name="message" required rows={5} className={input} />
      </div>
      <label className="flex items-start gap-2 text-sm text-muted">
        <input type="checkbox" name="consent" required className="mt-1 h-4 w-4 accent-violet-600" />
        <span>
          Autorizo o uso destes dados apenas para responder esta mensagem.
          {kind === "acolhimento" && " Ela será lida somente pela equipe pastoral e nunca será publicada."} *
        </span>
      </label>
      <Status state={state} />
      <button disabled={pending} className="rounded-full bg-violet-600 px-6 py-3 font-semibold text-white hover:bg-violet-700 disabled:opacity-60">
        {pending ? "Enviando…" : submitLabel}
      </button>
    </form>
  );
}

export function ReportForm({ url }: { url: string }) {
  const [state, action, pending] = useActionState(reportContent, {});
  if (state.ok) return <Status state={state} />;
  return (
    <form action={action} className="relative space-y-4">
      <Honeypot />
      <input type="hidden" name="target_url" value={url} />
      <div>
        <label htmlFor="rep-reason" className="mb-1 block text-sm font-semibold">Motivo *</label>
        <select id="rep-reason" name="reason" required className={input}>
          <option value="">Escolha…</option>
          <option>Discurso de ódio ou discriminação</option>
          <option>Exposição de dados pessoais</option>
          <option>Informação falsa</option>
          <option>Conteúdo impróprio</option>
          <option>Violação de direitos autorais</option>
          <option>Outro</option>
        </select>
      </div>
      <div>
        <label htmlFor="rep-details" className="mb-1 block text-sm font-semibold">Detalhes (opcional)</label>
        <textarea id="rep-details" name="details" rows={4} className={input} />
      </div>
      <div>
        <label htmlFor="rep-email" className="mb-1 block text-sm font-semibold">E-mail para retorno (opcional)</label>
        <input id="rep-email" name="contact_email" type="email" className={input} />
      </div>
      <Status state={state} />
      <button disabled={pending} className="rounded-full bg-navy-900 px-6 py-3 font-semibold text-white disabled:opacity-60">Enviar denúncia</button>
    </form>
  );
}

/** Contagem agregada de visitas (sem cookies, sem identificar a pessoa). */
export function TrackView({ churchId }: { churchId?: string | null }) {
  const pathname = usePathname();
  useEffect(() => {
    trackView(pathname, churchId).catch(() => {});
  }, [pathname, churchId]);
  return null;
}
