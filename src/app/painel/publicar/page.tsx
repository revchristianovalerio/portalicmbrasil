import Link from "next/link";
import { Newspaper, CalendarDays, Images, Video, Sparkles, HeartHandshake, Megaphone, FileText, Flower2 } from "lucide-react";
import { requireSession } from "@/lib/auth";
import { PageTitle } from "@/components/admin/ui";

export const metadata = { title: "Publicar" };

type Opt = { href: string; title: string; text: string; icon: React.ElementType; where: string };

export default async function Publicar() {
  const s = await requireSession();
  const isAdmin = s.isNational || s.memberships.some((m) => m.role === "church_admin");
  const opts: Opt[] = [
    { href: "/painel/conteudos/novo", title: "Notícia ou artigo", text: "Conte o que aconteceu, escreva uma reflexão ou um testemunho.", icon: Newspaper, where: "Notícias" },
    { href: "/painel/eventos/novo", title: "Evento", text: "Culto, encontro, retiro ou celebração, com data, local e inscrição.", icon: CalendarDays, where: "Agenda" },
    { href: "/painel/midia", title: "Fotos", text: "Crie um álbum e envie as fotos de um encontro ou celebração.", icon: Images, where: "Galeria" },
    { href: "/painel/midia?tipo=video", title: "Vídeo", text: "Cole o link de um vídeo do YouTube ou Vimeo.", icon: Video, where: "Vídeos" },
    { href: "/painel/biblioteca/nova", title: "Biblioteca de estudos", text: "Estudos bíblicos, orações, liturgias e materiais de formação. A IA sugere a categoria.", icon: Sparkles, where: "Biblioteca" },
    { href: "/painel/conteudos/novo?secao=acolhimento", title: "Texto de acolhimento", text: "Reflexões para quem está chegando, publicadas em Textos de acolhimento.", icon: HeartHandshake, where: "Acolhimento" },
  ];
  if (s.isNational) {
    opts.push(
      { href: "/painel/comunicados/novo", title: "Comunicado nacional", text: "Aviso para todas as igrejas ou só para algumas.", icon: Megaphone, where: "Comunicados" },
      { href: "/painel/espiritualidade", title: "Página Espiritualidade", text: "Troque as frases de “Palavras para florescer” e as fotos de cada seção.", icon: Flower2, where: "Espiritualidade" },
      { href: "/painel/lugar", title: "Página Você tem um lugar aqui", text: "Textos, fotos, perguntas, testemunhos autorizados, botões e mensagem pastoral.", icon: HeartHandshake, where: "Você tem um lugar aqui" },
      { href: "/painel/paginas", title: "Página institucional", text: "Quem somos, missão, história, memória e outras páginas fixas.", icon: FileText, where: "Institucional" },
    );
  }
  return (
    <>
      <PageTitle title="O que você quer publicar?" subtitle="Escolha uma opção. Você pode salvar como rascunho e publicar depois." />
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {opts.map(({ href, title, text, icon: Icon, where }) => (
          <li key={href}>
            <Link href={href} className="group flex h-full gap-4 rounded-2xl border border-sand-200 bg-white p-5 transition hover:-translate-y-0.5 hover:border-violet-500 hover:shadow-lg focus-visible:border-violet-600">
              <span className="brand-gradient grid h-12 w-12 shrink-0 place-items-center rounded-xl text-white"><Icon className="h-6 w-6" aria-hidden /></span>
              <span>
                <span className="block text-lg font-semibold text-navy-900 group-hover:text-violet-700">{title}</span>
                <span className="mt-1 block text-sm text-muted">{text}</span>
                <span className="mt-2 inline-block rounded-full bg-sand-100 px-2.5 py-0.5 text-xs font-medium text-muted">Aparece em: {where}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {!isAdmin && (
        <p className="mt-6 rounded-xl bg-violet-100 p-4 text-sm text-violet-700">Se a sua igreja exige aprovação, suas publicações vão para a liderança local antes de aparecer no site.</p>
      )}
    </>
  );
}
