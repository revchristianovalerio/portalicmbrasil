"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { LayoutDashboard, Pencil, Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

/** Barra discreta para quem está conectado: painel, publicar e editar a página aberta. */
export function AdminBar() {
  const pathname = usePathname();
  const [logged, setLogged] = useState(false);
  const [editHref, setEditHref] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    try {
      createClient().auth.getSession().then(({ data }) => alive && setLogged(!!data.session));
    } catch {
      /* sem configuração: não mostra a barra */
    }
    return () => { alive = false; };
  }, []);
  useEffect(() => {
    const id = requestAnimationFrame(() => setEditHref(document.querySelector<HTMLElement>("[data-edit-href]")?.dataset.editHref ?? null));
    return () => cancelAnimationFrame(id);
  }, [pathname]);
  if (!logged) return null;
  const btn = "flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold";
  return (
    <nav aria-label="Atalhos de administração" className="fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 gap-1 rounded-full bg-navy-950/95 p-1.5 text-white shadow-2xl backdrop-blur">
      <Link href="/painel" className={`${btn} hover:bg-white/10`}><LayoutDashboard className="h-4 w-4" aria-hidden />Painel</Link>
      {editHref && <Link href={editHref} className={`${btn} hover:bg-white/10`}><Pencil className="h-4 w-4" aria-hidden />Editar esta página</Link>}
      <Link href="/painel/publicar" className={`${btn} brand-gradient`}><Plus className="h-4 w-4" aria-hidden />Publicar</Link>
    </nav>
  );
}
