"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, Search, X, LogIn, MapPin } from "lucide-react";
import { Logo } from "./Logo";

const NAV = [
  { href: "/sobre", label: "Quem somos" },
  { href: "/igrejas", label: "Igrejas" },
  { href: "/noticias", label: "Notícias" },
  { href: "/agenda", label: "Agenda" },
  { href: "/espiritualidade", label: "Espiritualidade" },
  { href: "/voce-tem-lugar-aqui", label: "Você tem lugar aqui" },
  { href: "/comunicados", label: "Comunicados" },
];

export function Header() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-sand-200 bg-sand-50/95 backdrop-blur">
      <div className="pride-line" />
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3 sm:px-6">
        <Link href="/" aria-label="ICM do Brasil — página inicial" className="shrink-0">
          <Logo className="h-10 w-auto sm:h-11" />
        </Link>

        <nav aria-label="Principal" className="ml-auto hidden xl:block">
          <ul className="flex items-center gap-1">
            {NAV.map((n) => {
              const active = pathname === n.href || pathname.startsWith(n.href + "/");
              return (
                <li key={n.href}>
                  <Link
                    href={n.href}
                    aria-current={active ? "page" : undefined}
                    className={`whitespace-nowrap rounded-full px-2.5 py-2 text-[14.5px] font-medium transition hover:bg-sand-200 ${active ? "text-violet-700" : "text-ink"}`}
                  >
                    {n.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-1 xl:ml-2">
          <Link href="/busca" className="grid h-11 w-11 place-items-center rounded-full hover:bg-sand-200" aria-label="Pesquisar no portal">
            <Search className="h-5 w-5" aria-hidden />
          </Link>
          <Link
            href="/painel"
            className="hidden h-11 items-center gap-2 whitespace-nowrap rounded-full px-3 text-sm font-medium hover:bg-sand-200 md:flex xl:hidden 2xl:flex"
          >
            <LogIn className="h-4 w-4" aria-hidden /> Área das igrejas
          </Link>
          <Link
            href="/igrejas"
            className="hidden h-11 items-center gap-2 whitespace-nowrap rounded-full bg-coral-600 px-5 text-sm font-bold uppercase tracking-wide text-white shadow-sm transition hover:bg-coral-500 sm:flex"
          >
            <MapPin className="h-4 w-4" aria-hidden /> Encontre uma ICM
          </Link>
          <button
            type="button"
            className="grid h-11 w-11 place-items-center rounded-full hover:bg-sand-200 xl:hidden"
            aria-expanded={open}
            aria-controls="menu-movel"
            aria-label={open ? "Fechar menu" : "Abrir menu"}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="h-6 w-6" aria-hidden /> : <Menu className="h-6 w-6" aria-hidden />}
          </button>
        </div>
      </div>

      {open && (
        <nav id="menu-movel" aria-label="Menu" className="border-t border-sand-200 bg-sand-50 xl:hidden">
          <ul className="mx-auto max-w-7xl px-4 py-4 sm:px-6">
            {NAV.map((n) => (
              <li key={n.href}>
                <Link href={n.href} onClick={() => setOpen(false)} className="block rounded-xl px-3 py-3 text-lg font-medium hover:bg-sand-200">
                  {n.label}
                </Link>
              </li>
            ))}
            <li className="mt-3 grid gap-2 sm:grid-cols-2">
              <Link href="/igrejas" onClick={() => setOpen(false)} className="rounded-full bg-coral-600 px-5 py-3 text-center font-bold uppercase tracking-wide text-white">
                Encontre uma ICM
              </Link>
              <Link href="/painel" className="rounded-full border border-navy-900 px-5 py-3 text-center font-medium">
                Área das igrejas
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
