"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Menu, Search, X, LogIn, MapPin, ChevronDown } from "lucide-react";
import { NAV_DIRECT, NAV_GROUPS, type NavGroup } from "@/lib/nav";
import { Logo } from "./Logo";

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(href + "/");
}

/** Menu suspenso acessível (padrão "disclosure"): abre com clique, Enter, Espaço ou passando o mouse; Esc fecha. */
function DropMenu({ group, pathname, open, setOpen }: { group: NavGroup; pathname: string; open: boolean; setOpen: (v: boolean) => void }) {
  const ref = useRef<HTMLLIElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const byHover = useRef(false);
  const id = `menu-${group.href.slice(1) || "inicio"}`;
  const active = group.links.some((l) => isActive(pathname, l.href));
  return (
    <li
      ref={ref}
      className="relative"
      onMouseEnter={() => { if (!open) byHover.current = true; setOpen(true); }}
      onMouseLeave={() => { byHover.current = false; setOpen(false); }}
      onBlur={(e) => { if (!ref.current?.contains(e.relatedTarget as Node)) setOpen(false); }}
      onKeyDown={(e) => { if (e.key === "Escape" && open) { setOpen(false); btnRef.current?.focus(); } }}
    >
      <button
        ref={btnRef}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => {
          // Se o mouse acabou de abrir o menu, o clique não deve fechá-lo.
          if (open && byHover.current) { byHover.current = false; return; }
          setOpen(!open);
        }}
        className={`flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-2 text-[14.5px] font-medium transition hover:bg-sand-200 ${active ? "text-violet-700" : "text-ink"}`}
      >
        {group.label}
        <ChevronDown className={`h-4 w-4 transition ${open ? "rotate-180" : ""}`} aria-hidden />
      </button>
      <div className={`absolute left-0 top-full pt-2 ${open ? "block" : "hidden"}`}>
        <ul id={id} className="w-72 rounded-2xl border border-sand-200 bg-white p-2 shadow-xl">
          <li className="px-3 pb-1 pt-2 text-xs font-semibold uppercase tracking-[0.14em] text-muted" aria-hidden>{group.title}</li>
          {group.links.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                onClick={() => setOpen(false)}
                aria-current={pathname === l.href ? "page" : undefined}
                className={`block rounded-xl px-3 py-2.5 text-[15px] hover:bg-sand-100 ${pathname === l.href ? "font-semibold text-violet-700" : "text-ink"}`}
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </li>
  );
}

export function Header() {
  const [open, setOpen] = useState(false);
  const [drop, setDrop] = useState<string | null>(null);
  const [mobileGroup, setMobileGroup] = useState<string | null>(null);
  const pathname = usePathname();
  // Fecha os menus ao clicar fora
  useEffect(() => {
    if (!drop) return;
    const close = (e: PointerEvent) => { if (!(e.target as HTMLElement).closest("[data-desktop-nav]")) setDrop(null); };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [drop]);

  return (
    <header className="sticky top-0 z-40 border-b border-sand-200 bg-sand-50/95 backdrop-blur">
      <div className="pride-line" />
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3 sm:px-6">
        <Link href="/" aria-label="ICM do Brasil — página inicial" className="shrink-0">
          <Logo className="h-10 w-auto sm:h-11" />
        </Link>

        <nav aria-label="Principal" data-desktop-nav className="ml-auto hidden xl:block">
          <ul className="flex items-center gap-1">
            {NAV_GROUPS.map((g) => (
              <DropMenu key={g.href} group={g} pathname={pathname} open={drop === g.href} setOpen={(v) => setDrop(v ? g.href : null)} />
            ))}
            {NAV_DIRECT.map((n) => (
              <li key={n.href}>
                <Link
                  href={n.href}
                  aria-current={isActive(pathname, n.href) ? "page" : undefined}
                  className={`whitespace-nowrap rounded-full px-2.5 py-2 text-[14.5px] font-medium transition hover:bg-sand-200 ${isActive(pathname, n.href) ? "text-violet-700" : "text-ink"}`}
                >
                  {n.label}
                </Link>
              </li>
            ))}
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
            {NAV_GROUPS.map((g) => {
              const gOpen = mobileGroup === g.href;
              const gid = `movel-${g.href.slice(1)}`;
              return (
                <li key={g.href}>
                  <button
                    type="button"
                    aria-expanded={gOpen}
                    aria-controls={gid}
                    onClick={() => setMobileGroup(gOpen ? null : g.href)}
                    className="flex w-full items-center justify-between rounded-xl px-3 py-3 text-left text-lg font-medium hover:bg-sand-200"
                  >
                    {g.label}
                    <ChevronDown className={`h-5 w-5 transition ${gOpen ? "rotate-180" : ""}`} aria-hidden />
                  </button>
                  <ul id={gid} hidden={!gOpen} className="mb-2 ml-3 border-l-2 border-violet-200 pl-3">
                    {g.links.map((l) => (
                      <li key={l.href}>
                        <Link href={l.href} onClick={() => setOpen(false)} aria-current={pathname === l.href ? "page" : undefined} className="block rounded-xl px-3 py-2.5 text-base hover:bg-sand-200">
                          {l.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </li>
              );
            })}
            {NAV_DIRECT.map((n) => (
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
