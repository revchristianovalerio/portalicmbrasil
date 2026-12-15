import Link from "next/link";
import { Logo } from "./Logo";
import { NewsletterForm } from "./Forms";
import { SITE } from "@/lib/constants";

const COLS = [
  {
    title: "Institucional",
    links: [
      { href: "/sobre", label: "Quem somos" },
      { href: "/missao-visao-valores", label: "Missão, visão e valores" },
      { href: "/nossa-historia", label: "Nossa história" },
      { href: "/memoria-em-imagens", label: "Memória em imagens" },
      { href: "/comunicados", label: "Comunicados oficiais" },
      { href: "/contato", label: "Contato" },
    ],
  },
  {
    title: "Comunidades",
    links: [
      { href: "/igrejas", label: "Nossas igrejas" },
      { href: "/agenda", label: "Agenda nacional" },
      { href: "/noticias", label: "Notícias" },
      { href: "/painel", label: "Área das igrejas" },
    ],
  },
  {
    title: "Espiritualidade",
    links: [
      { href: "/espiritualidade", label: "Fé, Diversidade e Espiritualidade" },
      { href: "/voce-tem-lugar-aqui", label: "Você tem lugar aqui" },
      { href: "/videos", label: "Vídeos e transmissões" },
      { href: "/busca", label: "Pesquisar" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="mt-24 bg-navy-950 text-sand-100">
      <div className="pride-line" />
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="grid gap-12 lg:grid-cols-[1.3fr_2fr]">
          <div className="space-y-6">
            <Logo light className="h-14 w-auto" />
            <p className="font-display max-w-md text-2xl leading-snug text-white">{SITE.motto}</p>
            <div>
              <h2 className="mb-3 text-sm font-semibold uppercase tracking-[0.14em] text-sand-300">Newsletter</h2>
              <NewsletterForm />
            </div>
          </div>
          <div className="grid gap-10 sm:grid-cols-3">
            {COLS.map((c) => (
              <nav key={c.title} aria-label={c.title}>
                <h2 className="mb-4 text-sm font-semibold uppercase tracking-[0.14em] text-sand-300">{c.title}</h2>
                <ul className="space-y-2.5">
                  {c.links.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} className="text-sand-100 hover:text-coral-400 hover:underline">{l.label}</Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>
        <div className="mt-14 flex flex-col gap-4 border-t border-white/10 pt-8 text-sm text-sand-300 md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} {SITE.fullName}. Todos os direitos reservados.</p>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            <li><Link href="/privacidade" className="hover:text-white hover:underline">Política de privacidade</Link></li>
            <li><Link href="/termos" className="hover:text-white hover:underline">Termos de uso</Link></li>
            <li><a href="https://instagram.com/" rel="noopener noreferrer" target="_blank" className="hover:text-white hover:underline">Instagram</a></li>
            <li><a href="https://facebook.com/" rel="noopener noreferrer" target="_blank" className="hover:text-white hover:underline">Facebook</a></li>
            <li><a href="https://youtube.com/" rel="noopener noreferrer" target="_blank" className="hover:text-white hover:underline">YouTube</a></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
