import type { Metadata } from "next";
import { requireSession } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { Sidebar } from "@/components/admin/Sidebar";

export const metadata: Metadata = { title: { default: "Painel", template: "%s · Painel ICM" }, robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function PainelLayout({ children }: { children: React.ReactNode }) {
  const s = await requireSession();
  const supabase = await createClient();
  const isAnyAdmin = s.isNational || s.memberships.some((m) => m.role === "church_admin");
  const adminChurchIds = s.memberships.filter((m) => m.role === "church_admin").map((m) => m.church_id);
  let pending = 0;
  let messages = 0;
  if (isAnyAdmin) {
    let pq = supabase.from("posts").select("id", { count: "exact", head: true }).eq("status", "pending");
    let eq = supabase.from("events").select("id", { count: "exact", head: true }).eq("status", "pending");
    if (!s.isNational) {
      pq = pq.in("church_id", adminChurchIds);
      eq = eq.in("church_id", adminChurchIds);
    }
    const [p, e, m] = await Promise.all([
      pq,
      eq,
      supabase.from("contact_messages").select("id", { count: "exact", head: true }).eq("status", "nova"),
    ]);
    pending = (p.count ?? 0) + (e.count ?? 0);
    messages = m.count ?? 0;
  }
  return (
    <div className="min-h-dvh bg-sand-100 lg:flex">
      <a href="#painel-conteudo" className="skip-link">Pular para o conteúdo</a>
      <Sidebar
        isNational={s.isNational}
        isAnyAdmin={isAnyAdmin}
        pending={pending}
        messages={messages}
        name={s.fullName}
        churches={s.memberships.map((m) => ({ id: m.church_id, name: m.church.name }))}
      />
      <main id="painel-conteudo" tabIndex={-1} className="min-w-0 flex-1 px-4 py-8 focus:outline-none sm:px-8 lg:py-10">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}
