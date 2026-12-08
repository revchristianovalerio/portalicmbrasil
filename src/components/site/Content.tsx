import Link from "next/link";
import { Flag } from "lucide-react";
import { cleanHtml } from "@/lib/sanitize";
import { youtubeId, vimeoId } from "@/lib/format";
import { SITE } from "@/lib/constants";

export function PageHero({ eyebrow, title, intro, children, tone = "sand" }: { eyebrow?: string; title: string; intro?: string | null; children?: React.ReactNode; tone?: "sand" | "navy" | "violet" }) {
  const bg = tone === "navy" ? "bg-navy-900 text-white" : tone === "violet" ? "bg-violet-700 text-white" : "bg-sand-100 text-navy-900";
  const sub = tone === "sand" ? "text-muted" : "text-sand-100";
  return (
    <section className={`${bg} relative overflow-hidden`}>
      {tone !== "sand" && <div aria-hidden className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-coral-500/30 blur-3xl" />}
      <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 md:py-20">
        {eyebrow && <p className={`mb-3 text-sm font-semibold uppercase tracking-[0.16em] ${tone === "sand" ? "text-coral-600" : "text-coral-100"}`}>{eyebrow}</p>}
        <h1 className="font-display max-w-4xl text-4xl font-semibold leading-tight tracking-tight sm:text-6xl">{title}</h1>
        {intro && <p className={`mt-5 max-w-2xl text-lg sm:text-xl ${sub}`}>{intro}</p>}
        {children}
      </div>
    </section>
  );
}

export function RichText({ html }: { html: string }) {
  return <div className="prose-icm" dangerouslySetInnerHTML={{ __html: cleanHtml(html) }} />;
}

export function VideoEmbed({ url, title }: { url: string; title: string }) {
  const yt = youtubeId(url);
  const vm = vimeoId(url);
  const src = yt ? `https://www.youtube-nocookie.com/embed/${yt}` : vm ? `https://player.vimeo.com/video/${vm}` : null;
  if (!src)
    return (
      <a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex rounded-full bg-navy-900 px-5 py-3 font-semibold text-white">
        Assistir ao vídeo / transmissão ↗
      </a>
    );
  return (
    <div className="aspect-video overflow-hidden rounded-2xl bg-navy-950">
      <iframe src={src} title={title} loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowFullScreen className="h-full w-full" />
    </div>
  );
}

export function ShareBar({ path, title }: { path: string; title: string }) {
  const url = encodeURIComponent(`${SITE.url}${path}`);
  const text = encodeURIComponent(title);
  const links = [
    { label: "WhatsApp", href: `https://wa.me/?text=${text}%20${url}` },
    { label: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${url}` },
    { label: "X / Twitter", href: `https://twitter.com/intent/tweet?url=${url}&text=${text}` },
    { label: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${url}` },
    { label: "Telegram", href: `https://t.me/share/url?url=${url}&text=${text}` },
  ];
  return (
    <div className="flex flex-wrap items-center gap-2 border-t border-sand-200 pt-6">
      <span className="mr-2 text-sm font-semibold text-muted">Compartilhar:</span>
      {links.map((l) => (
        <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer" className="rounded-full border border-sand-300 px-3.5 py-2 text-sm font-medium hover:border-violet-600 hover:text-violet-700">
          {l.label}
        </a>
      ))}
      <Link href={`/denunciar?url=${encodeURIComponent(path)}`} className="ml-auto inline-flex items-center gap-1.5 text-sm text-muted hover:text-coral-600 hover:underline">
        <Flag className="h-4 w-4" aria-hidden /> Denunciar conteúdo
      </Link>
    </div>
  );
}

export function FilterBar({ children, action }: { children: React.ReactNode; action: string }) {
  return (
    <form action={action} method="get" className="flex flex-wrap items-end gap-3 rounded-2xl border border-sand-200 bg-white p-4" role="search">
      {children}
      <button className="h-12 rounded-xl bg-navy-900 px-5 font-semibold text-white hover:bg-navy-800">Filtrar</button>
      <Link href={action} className="flex h-12 items-center px-3 text-sm font-medium text-muted hover:underline">Limpar</Link>
    </form>
  );
}

export function FilterSelect({ name, label, value, options }: { name: string; label: string; value?: string; options: [string, string][] }) {
  return (
    <label className="flex min-w-[160px] flex-1 flex-col gap-1 text-sm font-semibold">
      {label}
      <select name={name} defaultValue={value ?? ""} className="h-12 rounded-xl border border-sand-300 bg-white px-3 font-normal">
        <option value="">Todos</option>
        {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
    </label>
  );
}

export function Pagination({ page, hasNext, base, params }: { page: number; hasNext: boolean; base: string; params: Record<string, string | undefined> }) {
  const qs = (p: number) => {
    const sp = new URLSearchParams(Object.entries(params).filter(([, v]) => v) as [string, string][]);
    sp.set("pagina", String(p));
    return `${base}?${sp}`;
  };
  if (page === 1 && !hasNext) return null;
  return (
    <nav aria-label="Paginação" className="mt-12 flex justify-center gap-3">
      {page > 1 && <Link href={qs(page - 1)} className="rounded-full border border-navy-900 px-5 py-2.5 font-semibold">← Anteriores</Link>}
      <span className="px-3 py-2.5 text-muted">Página {page}</span>
      {hasNext && <Link href={qs(page + 1)} className="rounded-full border border-navy-900 px-5 py-2.5 font-semibold">Próximas →</Link>}
    </nav>
  );
}
