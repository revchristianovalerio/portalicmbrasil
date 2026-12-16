"use server";
import { siteUrl } from "@/lib/env";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireSession, requireNational, isChurchAdmin, canEditChurch } from "@/lib/auth";
import { cleanHtml } from "@/lib/sanitize";
import { slugify, brtLocalToISO, stripHtml } from "@/lib/format";

export type ActionState = { ok?: boolean; message?: string };

const str = (f: FormData, k: string) => {
  const v = f.get(k);
  return typeof v === "string" && v.trim() !== "" ? v.trim() : null;
};

async function uniqueSlug(table: "posts" | "events" | "communiques" | "churches", base: string, id?: string | null) {
  const supabase = await createClient();
  let slug = slugify(base) || "conteudo";
  for (let i = 2; i < 50; i++) {
    let q = supabase.from(table).select("id").eq("slug", slug);
    if (id) q = q.neq("id", id);
    const { data } = await q.maybeSingle();
    if (!data) {
      // a linha pode existir mas estar invisível por RLS: confirma com a chave de serviço
      const admin = createAdminClient();
      let q2 = admin.from(table).select("id").eq("slug", slug);
      if (id) q2 = q2.neq("id", id);
      const { data: hidden } = await q2.maybeSingle();
      if (!hidden) return slug;
    }
    slug = `${slugify(base)}-${i}`;
  }
  return `${slugify(base)}-${Date.now()}`;
}

function statusFromIntent(intent: string | null) {
  if (intent === "publish") return "published";
  if (intent === "submit") return "pending";
  if (intent === "archive") return "archived";
  if (intent === "cancel") return "cancelled";
  return "draft";
}

function friendly(error: { message: string; code?: string } | null) {
  if (!error) return "";
  if (error.code === "42501" || /row-level security/i.test(error.message)) return "Você não tem permissão para esta ação nesta igreja.";
  return `Não foi possível salvar: ${error.message}`;
}

// ---------------------------------------------------------------------
// Publicações
// ---------------------------------------------------------------------
export async function savePost(_: ActionState, f: FormData): Promise<ActionState> {
  const s = await requireSession();
  const id = str(f, "id");
  const churchId = str(f, "church_id");
  if (!canEditChurch(s, churchId)) return { message: "Você não pode publicar em nome desta igreja." };
  const title = str(f, "title");
  if (!title) return { message: "Informe um título." };
  const section = z.enum(["noticias", "biblioteca", "acolhimento"]).catch("noticias").parse(str(f, "section"));
  const content = cleanHtml(String(f.get("content_html") ?? ""));
  const status = statusFromIntent(str(f, "intent"));
  const scheduled = brtLocalToISO(str(f, "published_at"));
  const row = {
    church_id: churchId,
    section,
    category: str(f, "category") ?? "noticia",
    format: z.enum(["texto", "estudo", "video", "entrevista", "podcast", "download"]).catch("texto").parse(str(f, "format")),
    title,
    subtitle: str(f, "subtitle"),
    excerpt: str(f, "excerpt") ?? stripHtml(content).slice(0, 220),
    content_html: content,
    cover_url: str(f, "cover_url"),
    cover_alt: str(f, "cover_alt"),
    video_url: str(f, "video_url"),
    file_url: str(f, "file_url"),
    author_name: str(f, "author_name"),
    album_id: str(f, "album_id"),
    status,
    published_at: status === "published" ? scheduled ?? new Date().toISOString() : scheduled,
    is_featured: f.get("is_featured") === "on" && isChurchAdmin(s, churchId),
  };
  const supabase = await createClient();
  let savedId = id;
  if (id) {
    const { error } = await supabase.from("posts").update(row).eq("id", id);
    if (error) return { message: friendly(error) };
  } else {
    const slug = await uniqueSlug("posts", title);
    const { data, error } = await supabase.from("posts").insert({ ...row, slug, author_id: s.userId }).select("id, status").single();
    if (error) return { message: friendly(error) };
    savedId = data.id;
  }
  const { data: saved } = await supabase.from("posts").select("status").eq("id", savedId!).single();
  revalidatePath("/", "layout");
  const msg =
    saved?.status === "pending" && status === "published"
      ? "enviado-para-aprovacao"
      : saved?.status === "published"
        ? "publicado"
        : saved?.status === "pending"
          ? "enviado-para-aprovacao"
          : "salvo";
  redirect(`/painel/conteudos/${savedId}?ok=${msg}`);
}

export async function deletePost(f: FormData) {
  await requireSession();
  const supabase = await createClient();
  const { error, count } = await supabase.from("posts").delete({ count: "exact" }).eq("id", String(f.get("id")));
  revalidatePath("/", "layout");
  redirect(`/painel/conteudos?${error || !count ? "erro=excluir" : "ok=excluido"}`);
}

export async function moderate(f: FormData) {
  await requireSession();
  const table = f.get("table") === "events" ? "events" : "posts";
  const decision = f.get("decision") === "approve" ? "published" : "draft";
  const supabase = await createClient();
  const { error } = await supabase.from(table).update({ status: decision }).eq("id", String(f.get("id")));
  revalidatePath("/", "layout");
  redirect(`/painel/aprovacoes?${error ? "erro=permissao" : `ok=${decision === "published" ? "aprovado" : "devolvido"}`}`);
}

// ---------------------------------------------------------------------
// Eventos
// ---------------------------------------------------------------------
export async function saveEvent(_: ActionState, f: FormData): Promise<ActionState> {
  const s = await requireSession();
  const id = str(f, "id");
  const churchId = str(f, "church_id");
  if (!canEditChurch(s, churchId)) return { message: "Você não pode criar eventos para esta igreja." };
  const title = str(f, "title");
  const starts = brtLocalToISO(str(f, "starts_at"));
  if (!title || !starts) return { message: "Informe título, data e horário." };
  const intent = str(f, "intent");
  const description = cleanHtml(String(f.get("description_html") ?? ""));
  const row = {
    church_id: churchId,
    title,
    category: str(f, "category") ?? "culto",
    excerpt: str(f, "excerpt") ?? stripHtml(description).slice(0, 200),
    description_html: description,
    starts_at: starts,
    ends_at: brtLocalToISO(str(f, "ends_at")),
    location_name: str(f, "location_name"),
    address: str(f, "address"),
    city: str(f, "city"),
    state: str(f, "state"),
    is_online: f.get("is_online") === "on",
    online_url: str(f, "online_url"),
    registration_url: str(f, "registration_url"),
    cover_url: str(f, "cover_url"),
    cover_alt: str(f, "cover_alt"),
    status: statusFromIntent(intent),
    is_featured: f.get("is_featured") === "on" && isChurchAdmin(s, churchId),
  };
  const supabase = await createClient();
  let savedId = id;
  if (id) {
    const { error } = await supabase.from("events").update(row).eq("id", id);
    if (error) return { message: friendly(error) };
  } else {
    const slug = await uniqueSlug("events", title);
    const { data, error } = await supabase.from("events").insert({ ...row, slug, author_id: s.userId }).select("id").single();
    if (error) return { message: friendly(error) };
    savedId = data.id;
  }
  revalidatePath("/", "layout");
  redirect(`/painel/eventos/${savedId}?ok=salvo`);
}

export async function deleteEvent(f: FormData) {
  await requireSession();
  const supabase = await createClient();
  const { error, count } = await supabase.from("events").delete({ count: "exact" }).eq("id", String(f.get("id")));
  revalidatePath("/", "layout");
  redirect(`/painel/eventos?${error || !count ? "erro=excluir" : "ok=excluido"}`);
}

// ---------------------------------------------------------------------
// Igrejas
// ---------------------------------------------------------------------
export async function saveChurch(_: ActionState, f: FormData): Promise<ActionState> {
  const s = await requireSession();
  const id = str(f, "id");
  if (id ? !isChurchAdmin(s, id) : !s.isNational) return { message: "Sem permissão para editar esta igreja." };
  const name = str(f, "name");
  const city = str(f, "city");
  const state = str(f, "state");
  if (!name || !city || !state) return { message: "Nome, cidade e estado são obrigatórios." };
  let services: unknown = [];
  try {
    services = JSON.parse(String(f.get("service_times") || "[]"));
  } catch {
    return { message: "Horários inválidos." };
  }
  const num = (k: string) => {
    const v = str(f, k);
    return v ? Number(v.replace(",", ".")) : null;
  };
  const row: Record<string, unknown> = {
    name, city, state,
    country: str(f, "country") ?? "Brasil",
    tagline: str(f, "tagline"),
    description: str(f, "description"),
    history: str(f, "history"),
    mission: str(f, "mission"),
    pastoral_leadership: str(f, "pastoral_leadership"),
    address: str(f, "address"),
    latitude: num("latitude"),
    longitude: num("longitude"),
    service_times: services,
    email: str(f, "email"),
    phone: str(f, "phone"),
    whatsapp: str(f, "whatsapp"),
    website: str(f, "website"),
    instagram: str(f, "instagram"),
    facebook: str(f, "facebook"),
    youtube: str(f, "youtube"),
    logo_url: str(f, "logo_url"),
    cover_url: str(f, "cover_url"),
    require_approval: f.get("require_approval") === "on",
  };
  if (s.isNational) {
    row.status = str(f, "status") ?? "ativa";
    row.is_demo = f.get("is_demo") === "on";
  }
  const supabase = await createClient();
  let savedId = id;
  if (id) {
    const { error } = await supabase.from("churches").update(row).eq("id", id);
    if (error) return { message: friendly(error) };
  } else {
    const slug = await uniqueSlug("churches", str(f, "slug") ?? name);
    const { data, error } = await supabase.from("churches").insert({ ...row, slug }).select("id").single();
    if (error) return { message: friendly(error) };
    savedId = data.id;
  }
  revalidatePath("/", "layout");
  redirect(`/painel/igrejas/${savedId}?ok=salvo`);
}

export async function deleteChurch(f: FormData) {
  await requireNational();
  const supabase = await createClient();
  await supabase.from("churches").delete().eq("id", String(f.get("id")));
  revalidatePath("/", "layout");
  redirect("/painel/igrejas?ok=excluido");
}

// ---------------------------------------------------------------------
// Equipe e usuários
// ---------------------------------------------------------------------
export async function addMember(_: ActionState, f: FormData): Promise<ActionState> {
  const s = await requireSession();
  const churchId = String(f.get("church_id"));
  if (!isChurchAdmin(s, churchId)) return { message: "Somente a administração da igreja pode cadastrar colaboradores." };
  const email = String(f.get("email") ?? "").trim().toLowerCase();
  const name = String(f.get("full_name") ?? "").trim();
  const role = f.get("role") === "church_admin" ? "church_admin" : "editor";
  if (!z.email().safeParse(email).success) return { message: "E-mail inválido." };

  // Criar/convidar contas exige a chave de serviço; a permissão já foi checada acima.
  const admin = createAdminClient();
  let userId: string | null = null;
  const { data: existing } = await admin.rpc("find_user_by_email", { p_email: email });
  if (existing) userId = existing as string;
  let invited = false;
  if (!userId) {
    const { data, error } = await admin.auth.admin.inviteUserByEmail(email, {
      data: { full_name: name },
      redirectTo: `${siteUrl()}/auth/confirmar?next=/painel/conta`,
    });
    if (error) return { message: `Não foi possível convidar: ${error.message}` };
    userId = data.user.id;
    invited = true;
  }
  const supabase = await createClient();
  const { error } = await supabase.from("church_members").upsert({ church_id: churchId, user_id: userId, role });
  if (error) return { message: friendly(error) };
  revalidatePath(`/painel/igrejas/${churchId}/equipe`);
  return { ok: true, message: invited ? `Convite enviado para ${email}. A pessoa receberá um e-mail para criar a senha.` : `${email} foi vinculado(a) à igreja.` };
}

export async function removeMember(f: FormData) {
  const s = await requireSession();
  const churchId = String(f.get("church_id"));
  if (!isChurchAdmin(s, churchId)) redirect("/painel?erro=permissao");
  const supabase = await createClient();
  await supabase.from("church_members").delete().eq("church_id", churchId).eq("user_id", String(f.get("user_id")));
  revalidatePath(`/painel/igrejas/${churchId}/equipe`);
}

export async function setNationalAdmin(f: FormData) {
  const s = await requireNational();
  const userId = String(f.get("user_id"));
  if (userId === s.userId) redirect("/painel/usuarios?erro=proprio");
  const supabase = await createClient();
  await supabase.from("profiles").update({ is_national_admin: f.get("value") === "true" }).eq("id", userId);
  revalidatePath("/painel/usuarios");
}

export async function inviteNational(_: ActionState, f: FormData): Promise<ActionState> {
  await requireNational();
  const email = String(f.get("email") ?? "").trim().toLowerCase();
  if (!z.email().safeParse(email).success) return { message: "E-mail inválido." };
  const admin = createAdminClient();
  const { data: existing } = await admin.rpc("find_user_by_email", { p_email: email });
  let userId = existing as string | null;
  if (!userId) {
    const { data, error } = await admin.auth.admin.inviteUserByEmail(email, {
      data: { full_name: String(f.get("full_name") ?? "") },
      redirectTo: `${siteUrl()}/auth/confirmar?next=/painel/conta`,
    });
    if (error) return { message: error.message };
    userId = data.user.id;
  }
  const supabase = await createClient();
  const { error } = await supabase.from("profiles").update({ is_national_admin: true }).eq("id", userId);
  if (error) return { message: friendly(error) };
  revalidatePath("/painel/usuarios");
  return { ok: true, message: `${email} agora faz parte da administração nacional.` };
}

export async function updateProfile(_: ActionState, f: FormData): Promise<ActionState> {
  const s = await requireSession();
  const supabase = await createClient();
  const { error } = await supabase.from("profiles").update({ full_name: String(f.get("full_name") ?? "").slice(0, 120) }).eq("id", s.userId);
  return error ? { message: friendly(error) } : { ok: true, message: "Perfil atualizado." };
}

export async function changePassword(_: ActionState, f: FormData): Promise<ActionState> {
  await requireSession();
  const pw = String(f.get("password") ?? "");
  if (pw.length < 10) return { message: "A senha precisa ter pelo menos 10 caracteres." };
  if (pw !== f.get("confirm")) return { message: "As senhas não coincidem." };
  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password: pw });
  return error ? { message: error.message } : { ok: true, message: "Senha alterada com sucesso." };
}

// ---------------------------------------------------------------------
// Comunicados
// ---------------------------------------------------------------------
export async function saveCommunique(_: ActionState, f: FormData): Promise<ActionState> {
  const s = await requireNational();
  const id = str(f, "id");
  const title = str(f, "title");
  if (!title) return { message: "Informe um título." };
  const intent = str(f, "intent");
  const content = cleanHtml(String(f.get("content_html") ?? ""));
  const audience = f.get("audience") === "selected" ? "selected" : "all";
  const targets = f.getAll("targets").map(String);
  const row = {
    kind: str(f, "kind") ?? "comunicado",
    title,
    excerpt: str(f, "excerpt") ?? stripHtml(content).slice(0, 200),
    content_html: content,
    file_url: str(f, "file_url"),
    is_urgent: f.get("is_urgent") === "on",
    is_public: f.get("is_public") === "on",
    audience,
    status: intent === "publish" ? "published" : intent === "archive" ? "archived" : "draft",
    published_at: intent === "publish" ? brtLocalToISO(str(f, "published_at")) ?? new Date().toISOString() : brtLocalToISO(str(f, "published_at")),
  };
  const supabase = await createClient();
  let savedId = id;
  if (id) {
    const { error } = await supabase.from("communiques").update(row).eq("id", id);
    if (error) return { message: friendly(error) };
  } else {
    const slug = await uniqueSlug("communiques", title);
    const { data, error } = await supabase.from("communiques").insert({ ...row, slug, author_id: s.userId }).select("id").single();
    if (error) return { message: friendly(error) };
    savedId = data.id;
  }
  await supabase.from("communique_targets").delete().eq("communique_id", savedId!);
  if (audience === "selected" && targets.length) {
    await supabase.from("communique_targets").insert(targets.map((church_id) => ({ communique_id: savedId!, church_id })));
  }
  revalidatePath("/", "layout");
  redirect(`/painel/comunicados/${savedId}?ok=salvo`);
}

export async function markCommuniqueRead(f: FormData) {
  const s = await requireSession();
  const supabase = await createClient();
  await supabase.from("communique_reads").upsert({ communique_id: String(f.get("id")), user_id: s.userId });
  revalidatePath("/painel");
}

// ---------------------------------------------------------------------
// Páginas institucionais
// ---------------------------------------------------------------------
export async function savePage(_: ActionState, f: FormData): Promise<ActionState> {
  await requireNational();
  const slug = slugify(String(f.get("slug") ?? ""));
  const title = str(f, "title");
  if (!slug || !title) return { message: "Informe título e endereço." };
  const supabase = await createClient();
  const { error } = await supabase.from("pages").upsert({ slug, title, excerpt: str(f, "excerpt"), content_html: cleanHtml(String(f.get("content_html") ?? "")) });
  if (error) return { message: friendly(error) };
  revalidatePath("/", "layout");
  return { ok: true, message: "Página salva." };
}

// ---------------------------------------------------------------------
// Mídia (o upload do arquivo é feito no navegador direto para o Storage)
// ---------------------------------------------------------------------
export async function saveMediaItem(_: ActionState, f: FormData): Promise<ActionState> {
  const s = await requireSession();
  const churchId = str(f, "church_id");
  if (!canEditChurch(s, churchId)) return { message: "Sem permissão para esta igreja." };
  const kind = f.get("kind") === "video" ? "video" : f.get("kind") === "document" ? "document" : "image";
  const url = str(f, "url");
  if (!url || !/^https?:\/\//.test(url)) return { message: "Informe um link válido." };
  const supabase = await createClient();
  const { error } = await supabase.from("media_items").insert({
    church_id: churchId,
    album_id: str(f, "album_id"),
    kind,
    url,
    storage_path: str(f, "storage_path"),
    title: str(f, "title"),
    caption: str(f, "caption"),
    alt: str(f, "alt"),
    created_by: s.userId,
  });
  if (error) return { message: friendly(error) };
  revalidatePath("/painel/midia");
  return { ok: true, message: kind === "video" ? "Vídeo adicionado." : "Arquivo adicionado à biblioteca." };
}

export async function updateMediaItem(f: FormData) {
  await requireSession();
  const supabase = await createClient();
  await supabase
    .from("media_items")
    .update({ caption: str(f, "caption"), alt: str(f, "alt"), album_id: str(f, "album_id"), title: str(f, "title") })
    .eq("id", String(f.get("id")));
  revalidatePath("/painel/midia");
}

export async function deleteMediaItem(f: FormData) {
  await requireSession();
  const supabase = await createClient();
  const { data } = await supabase.from("media_items").select("storage_path").eq("id", String(f.get("id"))).single();
  const { error } = await supabase.from("media_items").delete().eq("id", String(f.get("id")));
  if (!error && data?.storage_path) await supabase.storage.from("media").remove([data.storage_path]);
  revalidatePath("/painel/midia");
}

export async function createAlbum(_: ActionState, f: FormData): Promise<ActionState> {
  const s = await requireSession();
  const churchId = str(f, "church_id");
  if (!canEditChurch(s, churchId)) return { message: "Sem permissão para esta igreja." };
  const title = str(f, "title");
  if (!title) return { message: "Dê um nome ao álbum." };
  const supabase = await createClient();
  const { error } = await supabase.from("media_albums").insert({ church_id: churchId, title, description: str(f, "description"), created_by: s.userId });
  if (error) return { message: friendly(error) };
  revalidatePath("/painel/midia");
  return { ok: true, message: "Álbum criado." };
}

// ---------------------------------------------------------------------
// Mensagens, denúncias, newsletter
// ---------------------------------------------------------------------
export async function setMessageStatus(f: FormData) {
  await requireSession();
  const supabase = await createClient();
  await supabase.from("contact_messages").update({ status: String(f.get("status")) }).eq("id", String(f.get("id")));
  revalidatePath("/painel/mensagens");
}

export async function deleteMessage(f: FormData) {
  await requireNational();
  const supabase = await createClient();
  await supabase.from("contact_messages").delete().eq("id", String(f.get("id")));
  revalidatePath("/painel/mensagens");
}

export async function setReportStatus(f: FormData) {
  await requireNational();
  const supabase = await createClient();
  await supabase.from("content_reports").update({ status: String(f.get("status")) }).eq("id", String(f.get("id")));
  revalidatePath("/painel/denuncias");
}

export async function unsubscribe(f: FormData) {
  await requireNational();
  const supabase = await createClient();
  await supabase.from("newsletter_subscribers").delete().eq("id", String(f.get("id")));
  revalidatePath("/painel/newsletter");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/entrar?saiu=1");
}

// ---------------------------------------------------------------------
// Página Espiritualidade (frases e imagens)
// ---------------------------------------------------------------------
export async function saveSpirituality(_: ActionState, f: FormData): Promise<ActionState> {
  await requireNational();
  const { IMAGE_SLOTS } = await import("@/lib/espiritualidade");
  const phrases = String(f.get("phrases") ?? "").split("\n").map((l) => l.trim()).filter(Boolean).slice(0, 30);
  if (!phrases.length) return { message: "Escreva pelo menos uma frase." };
  const images: Record<string, { url: string; alt: string }> = {};
  for (const slot of IMAGE_SLOTS) {
    const url = str(f, `img_${slot.id}`);
    if (!url) continue;
    if (!/^https?:\/\//.test(url)) return { message: `O link da imagem "${slot.label}" precisa começar com https://` };
    const alt = str(f, `alt_${slot.id}`);
    if (!alt) return { message: `Descreva a imagem "${slot.label}" para quem usa leitor de tela.` };
    images[slot.id] = { url, alt };
  }
  const supabase = await createClient();
  const { error } = await supabase.from("site_content").upsert({ key: "espiritualidade", value: { phrases, images } });
  if (error) {
    if (/site_content/.test(error.message)) return { message: "Falta instalar a tabela: rode o arquivo 6-pagina-espiritualidade.sql no Supabase." };
    return { message: friendly(error) };
  }
  revalidatePath("/espiritualidade");
  return { ok: true, message: "Página Espiritualidade atualizada." };
}

// ---------------------------------------------------------------------
// Página "Você tem um lugar aqui"
// ---------------------------------------------------------------------
const httpUrl = z.string().trim().max(2000).refine((v) => v === "" || /^https?:\/\//.test(v), "Os links de fotos e vídeos precisam começar com https://");
const lugarSchema = z.object({
  sections: z.record(z.string(), z.object({
    title: z.string().max(300).optional(),
    paragraphs: z.array(z.string().max(4000)).max(40).optional(),
    quote: z.string().max(600).optional(),
    hidden: z.boolean().optional(),
  })),
  images: z.record(z.string(), z.object({ url: httpUrl, alt: z.string().trim().max(400) })),
  faq: z.array(z.object({ q: z.string().trim().min(1).max(400), a: z.string().trim().min(1).max(3000) })).max(60),
  testimonials: z.array(z.object({
    name: z.string().trim().max(120),
    community: z.string().trim().max(160).optional(),
    text: z.string().trim().max(5000).optional(),
    photo: z.object({ url: httpUrl, alt: z.string().trim().max(400) }).optional(),
    video: httpUrl.optional(),
    consent: z.boolean(),
    visible: z.boolean(),
  })).max(50),
  buttons: z.array(z.object({ label: z.string().trim().max(80), href: z.string().trim().max(500) })).max(6),
  highlight: z.object({ text: z.string().trim().max(600), visible: z.boolean() }),
  hidden: z.object({ faq: z.boolean().optional(), find: z.boolean().optional(), closing: z.boolean().optional() }),
});

export async function saveLugar(_: ActionState, f: FormData): Promise<ActionState> {
  await requireNational();
  let raw: unknown;
  try { raw = JSON.parse(String(f.get("payload") ?? "{}")); } catch { return { message: "Não foi possível ler o formulário." }; }
  const parsed = lugarSchema.safeParse(raw);
  if (!parsed.success) return { message: parsed.error.issues[0]?.message ?? "Confira os campos." };
  const v = parsed.data;
  // Limpezas e regras de privacidade
  for (const [k, img] of Object.entries(v.images)) {
    if (!img.url) { delete v.images[k]; continue; }
    if (!img.alt) return { message: "Toda foto precisa de uma descrição para quem usa leitor de tela." };
  }
  for (const t of v.testimonials) {
    if (t.visible && !t.consent) return { message: `O testemunho de "${t.name || "sem nome"}" só pode aparecer com a autorização marcada.` };
    if (t.visible && !t.name) return { message: "Todo testemunho visível precisa de um nome ou pseudônimo autorizado." };
    if (t.photo && !t.photo.url) delete t.photo;
    if (t.photo && !t.photo.alt) return { message: `Descreva a foto do testemunho de "${t.name}".` };
    if (!t.video) delete t.video;
  }
  for (const b of v.buttons) {
    if (b.href && !/^(\/|#|https:\/\/)/.test(b.href)) return { message: `O link do botão "${b.label}" deve começar com /, # ou https://` };
  }
  for (const s of Object.values(v.sections)) if (s.paragraphs) s.paragraphs = s.paragraphs.map((p) => p.trim()).filter(Boolean);
  const supabase = await createClient();
  const { error } = await supabase.from("site_content").upsert({ key: "voce-tem-um-lugar-aqui", value: v });
  if (error) {
    if (/site_content/.test(error.message)) return { message: "Falta instalar a tabela: rode o arquivo 6-pagina-espiritualidade.sql no Supabase." };
    return { message: friendly(error) };
  }
  revalidatePath("/voce-tem-um-lugar-aqui");
  return { ok: true, message: "Página atualizada." };
}
