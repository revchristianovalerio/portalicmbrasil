// Testes de segurança das permissões (RLS) contra o Supabase local.
// Uso: node scripts/test-rls.mjs
import { createClient } from "@supabase/supabase-js";
const URL = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL ?? "http://127.0.0.1:54321";
const KEY = process.env.SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const SP = "10000000-0000-4000-a000-000000000001";
const CAB = "10000000-0000-4000-a000-000000000002";
let pass = 0, fail = 0;
const ok = (cond, msg) => { if (cond) { pass++; console.log("  ✓", msg); } else { fail++; console.log("  ✗", msg); } };
async function as(email) {
  const c = createClient(URL, KEY, { auth: { persistSession: false } });
  if (email) { const { error } = await c.auth.signInWithPassword({ email, password: "icm-demo-2026" }); if (error) throw error; }
  return c;
}
const uid = async (c) => (await c.auth.getUser()).data.user.id;

console.log("Visitante (anônimo)");
{
  const c = await as(null);
  const { data: posts } = await c.from("posts").select("status");
  ok(posts.length > 0 && posts.every((p) => p.status === "published"), "só vê publicações publicadas");
  const { data: msgs } = await c.from("contact_messages").select("*");
  ok((msgs ?? []).length === 0, "não lê mensagens de contato");
  const { error: insErr } = await c.from("contact_messages").insert({ name: "Teste", email: "t@example.org", message: "olá teste", consent: true });
  ok(!insErr, "consegue enviar mensagem de contato");
  const { data: subs } = await c.from("newsletter_subscribers").select("*");
  ok((subs ?? []).length === 0, "não lê inscritos na newsletter");
  const { error: e2 } = await c.from("posts").insert({ title: "x", slug: "x-anon", content_html: "" });
  ok(!!e2, "não consegue publicar");
  const { data: internal } = await c.from("communiques").select("id").eq("is_public", false);
  ok((internal ?? []).length === 0, "não vê comunicados internos");
  const { data: prof } = await c.from("profiles").select("*");
  ok((prof ?? []).length === 0, "não vê perfis de usuários");
}

console.log("Admin da ICM Cabedelo");
{
  const c = await as("cabedelo.admin@demo.icm.br");
  const me = await uid(c);
  const { data: spPost } = await c.from("posts").select("id").eq("church_id", SP).limit(1).single();
  const { data: upd } = await c.from("posts").update({ title: "INVADIDO" }).eq("id", spPost.id).select();
  ok((upd ?? []).length === 0, "NÃO edita notícia da ICM São Paulo");
  const { count } = await c.from("posts").delete({ count: "exact" }).eq("church_id", SP);
  ok(!count, "NÃO exclui conteúdo da ICM São Paulo");
  const { error: e1 } = await c.from("posts").insert({ church_id: SP, author_id: me, title: "x", slug: "cab-em-sp", content_html: "" });
  ok(!!e1, "NÃO publica em nome da ICM São Paulo");
  const { error: e2 } = await c.from("posts").insert({ church_id: null, author_id: me, title: "x", slug: "cab-nacional", content_html: "" });
  ok(!!e2, "NÃO publica como nacional");
  const { data: ch } = await c.from("churches").update({ name: "HACK" }).eq("id", SP).select();
  ok((ch ?? []).length === 0, "NÃO altera dados da ICM São Paulo");
  const { error: e3 } = await c.from("church_members").insert({ church_id: SP, user_id: me, role: "church_admin" });
  ok(!!e3, "NÃO se adiciona à equipe de outra igreja");
  const { error: e4 } = await c.from("profiles").update({ is_national_admin: true }).eq("id", me);
  ok(!!e4, "NÃO se promove a admin nacional");
  const { data: ins, error: e5 } = await c.from("posts").insert({ church_id: CAB, author_id: me, title: "Teste RLS", slug: "teste-rls-cab", content_html: "<p>x</p>", status: "published" }).select().single();
  ok(!e5 && ins.status === "published", "publica direto na própria igreja");
  const { error: e6 } = await c.from("posts").delete().eq("id", ins.id);
  ok(!e6, "exclui conteúdo da própria igreja");
  const up = await c.storage.from("media").upload(`${SP}/hack.png`, new Blob(["x"], { type: "image/png" }));
  ok(!!up.error, "NÃO envia arquivo para a pasta da ICM São Paulo");
  const up2 = await c.storage.from("media").upload(`${CAB}/teste-${Date.now()}.png`, new Blob(["x"], { type: "image/png" }));
  ok(!up2.error, "envia arquivo para a pasta da própria igreja");
  const { data: log } = await c.from("activity_log").select("church_id");
  ok((log ?? []).every((l) => l.church_id === CAB), "só vê o registro de atividades da própria igreja");
}

console.log("Editor(a) da ICM São Paulo (igreja exige aprovação)");
{
  const c = await as("sp.editor@demo.icm.br");
  const me = await uid(c);
  const { data, error } = await c.from("posts").insert({ church_id: SP, author_id: me, title: "Tentando publicar", slug: "editor-tenta-publicar", content_html: "", status: "published" }).select().single();
  ok(!error && data.status === "pending", "tentativa de publicar vira 'aguardando aprovação'");
  const { data: m } = await c.from("church_members").update({ role: "church_admin" }).eq("user_id", me).select();
  ok((m ?? []).length === 0, "NÃO se promove a admin da igreja");
  const { data: ch } = await c.from("churches").update({ require_approval: false }).eq("id", SP).select();
  ok((ch ?? []).length === 0, "NÃO desliga a regra de aprovação");
  const { data: msgs } = await c.from("contact_messages").select("id");
  ok((msgs ?? []).length === 0, "NÃO lê mensagens de contato (só administração)");

  const a = await as("sp.admin@demo.icm.br");
  const { data: appr } = await a.from("posts").update({ status: "published" }).eq("id", data.id).select().single();
  ok(appr?.status === "published", "admin da igreja aprova e publica");
  await a.from("posts").delete().eq("id", data.id);
}

console.log("Admin nacional");
{
  const c = await as("nacional@demo.icm.br");
  const { data: all } = await c.from("posts").select("id, status");
  ok(all.some((p) => p.status === "pending"), "vê conteúdos pendentes de todas as igrejas");
  const { data: subs, error } = await c.from("newsletter_subscribers").select("id");
  ok(!error, "lê inscritos da newsletter");
  const { data: msgs } = await c.from("contact_messages").select("id");
  ok((msgs ?? []).length > 0, "lê mensagens de contato");
  await c.from("contact_messages").delete().eq("email", "t@example.org");
}

console.log(`\n${pass} ok, ${fail} falha(s)`);
process.exit(fail ? 1 : 0);
