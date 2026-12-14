// Cria (ou promove) a primeira pessoa da administração nacional em produção.
// Uso: SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... SITE_URL=... \
//      node scripts/criar-admin.mjs email@exemplo.org "Nome da Pessoa"
// A pessoa recebe um convite por e-mail para criar a própria senha.
import { createClient } from "@supabase/supabase-js";
const [email, name = ""] = process.argv.slice(2);
if (!email) { console.error("Informe o e-mail."); process.exit(1); }
const admin = createClient(process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
let { data: id } = await admin.rpc("find_user_by_email", { p_email: email });
if (!id) {
  const { data, error } = await admin.auth.admin.inviteUserByEmail(email, {
    data: { full_name: name },
    redirectTo: `${process.env.SITE_URL ?? process.env.NEXT_PUBLIC_SITE_URL}/auth/confirmar?next=/painel/conta`,
  });
  if (error) { console.error(error.message); process.exit(1); }
  id = data.user.id;
  console.log("Convite enviado para", email);
}
const { error } = await admin.from("profiles").update({ is_national_admin: true }).eq("id", id);
if (error) { console.error(error.message); process.exit(1); }
console.log(email, "agora é administração nacional.");
