"use server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

export type FormState = { ok?: boolean; message?: string; errors?: Record<string, string> };

const CONSENT_NEWSLETTER =
  "Autorizo a ICM do Brasil a usar meu nome e e-mail exclusivamente para enviar a newsletter. Posso cancelar a qualquer momento.";

export async function subscribeNewsletter(_: FormState, form: FormData): Promise<FormState> {
  if (form.get("website")) return { ok: true, message: "Inscrição recebida." }; // armadilha anti-robô
  const parsed = z
    .object({ email: z.email("Informe um e-mail válido."), name: z.string().max(120).optional(), consent: z.literal("on", "É preciso marcar o consentimento.") })
    .safeParse(Object.fromEntries(form));
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message };
  const supabase = await createClient();
  const { error } = await supabase.from("newsletter_subscribers").insert({
    email: parsed.data.email.toLowerCase().trim(),
    name: parsed.data.name || null,
    consent_text: CONSENT_NEWSLETTER,
  });
  if (error && error.code !== "23505") return { ok: false, message: "Não foi possível concluir agora. Tente novamente." };
  return { ok: true, message: "Pronto! Você receberá nossa newsletter. Obrigade por caminhar conosco." };
}

const contactSchema = z.object({
  kind: z.enum(["contato", "acolhimento", "igreja"]),
  church_id: z.string().uuid().optional().or(z.literal("")),
  name: z.string().trim().min(1, "Diga como podemos chamar você.").max(120),
  email: z.email("Informe um e-mail válido.").optional().or(z.literal("")),
  phone: z.string().max(40).optional(),
  preferred_contact: z.string().max(40).optional(),
  message: z.string().trim().min(5, "Escreva uma mensagem.").max(5000),
  consent: z.literal("on", "É preciso autorizar o uso dos dados para responder."),
});

export async function sendContact(_: FormState, form: FormData): Promise<FormState> {
  if (form.get("website")) return { ok: true, message: "Mensagem enviada." };
  const parsed = contactSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message };
  const d = parsed.data;
  if (!d.email && !d.phone) return { ok: false, message: "Informe um e-mail ou telefone para podermos responder." };
  const supabase = await createClient();
  const { error } = await supabase.from("contact_messages").insert({
    kind: d.kind,
    church_id: d.church_id || null,
    name: d.name,
    email: d.email || null,
    phone: d.phone || null,
    preferred_contact: d.preferred_contact || null,
    message: d.message,
    consent: true,
  });
  if (error) return { ok: false, message: "Não foi possível enviar agora. Tente novamente." };
  return {
    ok: true,
    message:
      d.kind === "acolhimento"
        ? "Recebemos sua mensagem com cuidado. Uma liderança pastoral entrará em contato de forma reservada."
        : "Mensagem enviada. Responderemos assim que possível.",
  };
}

export async function reportContent(_: FormState, form: FormData): Promise<FormState> {
  if (form.get("website")) return { ok: true, message: "Denúncia registrada." };
  const parsed = z
    .object({
      target_url: z.string().max(400),
      reason: z.string().min(1, "Escolha um motivo.").max(200),
      details: z.string().max(3000).optional(),
      contact_email: z.email().optional().or(z.literal("")),
    })
    .safeParse(Object.fromEntries(form));
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message };
  const supabase = await createClient();
  const { error } = await supabase.from("content_reports").insert({
    target_type: "outro",
    target_url: parsed.data.target_url,
    reason: parsed.data.reason,
    details: parsed.data.details || null,
    contact_email: parsed.data.contact_email || null,
  });
  if (error) return { ok: false, message: "Não foi possível registrar agora." };
  return { ok: true, message: "Obrigade. A equipe de moderação nacional vai analisar." };
}

export async function trackView(path: string, churchId?: string | null) {
  const supabase = await createClient();
  await supabase.rpc("track_view", { p_path: path.slice(0, 300), p_church: churchId ?? null });
}
