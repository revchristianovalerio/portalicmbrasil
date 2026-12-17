"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { BookOpen,
  LayoutDashboard, Newspaper, CalendarDays, Images, Church, Users, CheckCircle2, Megaphone, FileText, Mail, Flag, BarChart3, History, Inbox, UserCircle, Menu, X, ExternalLink, Plus, Flower2, HeartHandshake,
} from "lucide-react";
import { Logo } from "@/components/site/Logo";

type Item = { href: string; label: string; icon: React.ElementType; badge?: number };

export function Sidebar({ isNational, isAnyAdmin, pending, messages, name, churches }: { isNational: boolean; isAnyAdmin: boolean; pending: number; messages: number; name: string; churches: { id: string; name: string }[] }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const groups: { title: string; items: Item[] }[] = [
    {
      title: "Conteúdo",
      items: [
        { href: "/painel", label: "Início", icon: LayoutDashboard },
        { href: "/painel/conteudos", label: "Notícias e artigos", icon: Newspaper },
        { href: "/painel/biblioteca/nova", label: "Publicar na Biblioteca", icon: BookOpen },
        { href: "/painel/eventos", label: "Eventos", icon: CalendarDays },
        { href: "/painel/midia", label: "Biblioteca de mídia", icon: Images },
        ...(isAnyAdmin ? [{ href: "/painel/aprovacoes", label: "Aprovações", icon: CheckCircle2, badge: pending }] : []),
      ],
    },
    {
      title: isNational ? "Igrejas" : "Minha igreja",
      items: isNational
        ? [{ href: "/painel/igrejas", label: "Igrejas", icon: Church }]
        : churches.map((c) => ({ href: `/painel/igrejas/${c.id}`, label: c.name, icon: Church })),
    },
    ...(isAnyAdmin
      ? [{
          title: "Comunicação",
          items: [
            { href: "/painel/mensagens", label: "Mensagens recebidas", icon: Inbox, badge: messages },
            { href: "/painel/comunicados", label: isNational ? "Comunicados" : "Comunicados recebidos", icon: Megaphone },
            { href: "/painel/estatisticas", label: "Estatísticas", icon: BarChart3 },
            { href: "/painel/atividades", label: "Registro de atividades", icon: History },
          ],
        }]
      : [{ title: "Comunicação", items: [{ href: "/painel/comunicados", label: "Comunicados recebidos", icon: Megaphone }] }]),
    ...(isNational
      ? [{
          title: "Administração nacional",
          items: [
            { href: "/painel/usuarios", label: "Usuários e lideranças", icon: Users },
            { href: "/painel/paginas", label: "Páginas institucionais", icon: FileText },
            { href: "/painel/espiritualidade", label: "Página Espiritualidade", icon: Flower2 },
            { href: "/painel/lugar", label: "Página Você tem um lugar aqui", icon: HeartHandshake },
            { href: "/painel/newsletter", label: "Newsletter", icon: Mail },
            { href: "/painel/denuncias", label: "Denúncias", icon: Flag },
          ],
        }]
      : []),
  ];

  const nav = (
    <nav aria-label="Painel" className="space-y-6">
      {groups.map((g) => (
        <div key={g.title}>
          <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-[0.14em] text-sand-300">{g.title}</p>
          <ul className="space-y-0.5">
            {g.items.map(({ href, label, icon: Icon, badge }) => {
              const active = href === "/painel" ? pathname === href : pathname.startsWith(href);
              return (
                <li key={href}>
                  <Link
                    href={href}
                    onClick={() => setOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={`flex min-h-11 items-center gap-3 rounded-xl px-3 text-[15px] ${active ? "bg-white/10 font-semibold text-white" : "text-sand-100 hover:bg-white/5"}`}
                  >
                    <Icon className="h-5 w-5 shrink-0" aria-hidden />
                    <span className="truncate">{label}</span>
                    {!!badge && <span className="ml-auto rounded-full bg-coral-500 px-2 text-xs font-bold text-white">{badge}<span className="sr-only"> pendentes</span></span>}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );

  return (
    <>
      <div className="sticky top-0 z-40 flex items-center justify-between bg-navy-950 px-4 py-3 lg:hidden">
        <Link href="/painel"><Logo light className="h-9 w-auto" /></Link>
        <button onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-controls="painel-menu" aria-label={open ? "Fechar menu" : "Abrir menu"} className="grid h-11 w-11 place-items-center rounded-full text-white">
          {open ? <X aria-hidden /> : <Menu aria-hidden />}
        </button>
      </div>
      <aside
        id="painel-menu"
        className={`${open ? "block" : "hidden"} fixed inset-x-0 bottom-0 top-[68px] z-30 overflow-y-auto bg-navy-950 p-4 lg:sticky lg:top-0 lg:block lg:h-dvh lg:w-72 lg:shrink-0`}
      >
        <Link href="/painel" className="mb-8 hidden px-2 pt-2 lg:block"><Logo light /></Link>
        <Link href="/painel/publicar" onClick={() => setOpen(false)} aria-current={pathname === "/painel/publicar" ? "page" : undefined}
          className="brand-gradient mb-6 flex min-h-12 items-center justify-center gap-2 rounded-full px-4 text-base font-bold text-white shadow-lg transition hover:brightness-110">
          <Plus className="h-5 w-5" aria-hidden />Publicar
        </Link>
        {nav}
        <div className="mt-8 space-y-1 border-t border-white/10 pt-4">
          <Link href="/painel/conta" className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-sand-100 hover:bg-white/5"><UserCircle className="h-5 w-5" aria-hidden /><span className="truncate">{name || "Minha conta"}</span></Link>
          <Link href="/" className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-sand-100 hover:bg-white/5"><ExternalLink className="h-5 w-5" aria-hidden />Ver o portal</Link>
        </div>
      </aside>
    </>
  );
}
