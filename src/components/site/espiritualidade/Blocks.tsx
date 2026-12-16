import type { ArtKind } from "@/lib/espiritualidade";
import { Media } from "./Media";

/** Seção editorial (Espiritualidade, Você tem um lugar aqui). */
export type Section = { id: string; title: string; paragraphs: string[]; references?: string[]; quote?: string; art: ArtKind };

export type Img = Record<string, { url: string; alt: string }>;

export function References({ refs, dark = false }: { refs?: string[]; dark?: boolean }) {
  if (!refs?.length) return null;
  return (
    <p className={`mt-8 flex flex-wrap items-center gap-2 text-sm ${dark ? "text-[#E9DCC8]" : "text-[#6B5443]"}`}>
      <span className="font-semibold uppercase tracking-[0.16em]">{refs.length > 1 ? "Referências bíblicas" : "Referência bíblica"}</span>
      {refs.map((r) => (
        <span key={r} className={`rounded-full border px-3 py-1 font-display text-base italic ${dark ? "border-white/25" : "border-[#D9C5AE] bg-white/60"}`}>{r}</span>
      ))}
    </p>
  );
}

export function Quote({ text, dark = false, big = false }: { text: string; dark?: boolean; big?: boolean }) {
  return (
    <figure data-reveal className={`relative ${big ? "mx-auto max-w-5xl text-center" : "my-12"}`}>
      <span aria-hidden="true" className={`font-display absolute -top-10 ${big ? "left-1/2 -translate-x-1/2" : "-left-2"} text-8xl leading-none ${dark ? "text-[#D4A853]/60" : "text-[#C9774E]/40"}`}>“</span>
      <blockquote className={`font-display ${big ? "text-3xl sm:text-5xl" : "text-2xl sm:text-[2rem]"} leading-snug ${dark ? "text-white" : "text-[#3E2A1E]"}`}>
        <p>{text}</p>
      </blockquote>
    </figure>
  );
}

export function Eyebrow({ n, dark = false, kicker = "Espiritualidade" }: { n: number; dark?: boolean; kicker?: string }) {
  return <p className={`text-xs font-semibold uppercase tracking-[0.22em] ${dark ? "text-[#D4A853]" : "text-[#9C5638]"}`}>{String(n).padStart(2, "0")} · {kicker}</p>;
}

export function Body({ s, dark = false, cols = false }: { s: Section; dark?: boolean; cols?: boolean }) {
  return (
    <div className={`space-y-5 text-lg leading-[1.85] ${dark ? "text-[#EFE6D8]" : "text-[#3B3029]"} ${cols ? "lg:columns-2 lg:gap-14 lg:space-y-0 [&>p]:lg:mb-5 [&>p]:break-inside-avoid" : ""}`}>
      {s.paragraphs.map((p, i) => (
        <p key={i} className={i === 0 && !cols ? "first-letter:float-left first-letter:mr-3 first-letter:font-display first-letter:text-[4.2rem] first-letter:leading-[0.85] first-letter:text-[#9C5638]" : ""}>{p}</p>
      ))}
    </div>
  );
}

/** Seção com imagem vertical de um lado e texto do outro. */
export function Split({ s, n, img, flip = false, tone = "cream", kicker, children }: { s: Section; n: number; img: Img; flip?: boolean; tone?: "cream" | "sand" | "sage"; kicker?: string; children?: React.ReactNode }) {
  const bg = { cream: "bg-[#FBF6EE]", sand: "bg-[#F4ECDF]", sage: "bg-[#EEF2EA]" }[tone];
  return (
    <section id={s.id} aria-labelledby={`${s.id}-t`} className={`scroll-mt-36 ${bg} py-20 sm:py-28`}>
      <div className={`mx-auto grid max-w-7xl items-start gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-16`}>
        <div data-reveal className={`lg:col-span-5 ${flip ? "lg:order-2" : ""} lg:sticky lg:top-40`}>
          <div className="aspect-[4/3] overflow-hidden rounded-[2.5rem] lg:aspect-[4/5] shadow-[0_30px_60px_-30px_rgba(62,42,30,0.45)]">
            <Media image={img[s.id]} art={s.art} />
          </div>
        </div>
        <div className={`lg:col-span-7 ${flip ? "lg:order-1" : ""}`}>
          <Eyebrow n={n} kicker={kicker} />
          <h2 id={`${s.id}-t`} data-reveal className="font-display mt-4 text-4xl leading-tight text-[#2B1D14] sm:text-5xl">{s.title}</h2>
          <div className="mt-10"><Body s={s} /></div>
          <References refs={s.references} />
          {s.quote && <Quote text={s.quote} />}
          {children}
        </div>
      </div>
    </section>
  );
}

/** Seção com banner panorâmico de largura total e texto abaixo. */
export function Panorama({ s, n, img, dark = false, kicker, children }: { s: Section; n: number; img: Img; dark?: boolean; kicker?: string; children?: React.ReactNode }) {
  return (
    <section id={s.id} aria-labelledby={`${s.id}-t`} className={`scroll-mt-36 ${dark ? "bg-[#1E2238]" : "bg-[#FBF6EE]"} pb-20 sm:pb-28`}>
      <div className="relative h-[56vh] min-h-[340px] overflow-hidden">
        <Media image={img[s.id]} art={s.art} />
        <div className={`absolute inset-0 ${dark ? "bg-gradient-to-b from-transparent via-[#1E2238]/20 to-[#1E2238]" : "bg-gradient-to-b from-transparent via-transparent to-[#FBF6EE]"}`} />
      </div>
      <div className="relative mx-auto -mt-28 max-w-4xl px-4 sm:px-6">
        <div className={`rounded-[2rem] p-8 sm:p-12 ${dark ? "bg-[#262B45]" : "bg-white"} shadow-[0_30px_80px_-40px_rgba(30,34,56,0.5)]`}>
          <Eyebrow n={n} dark={dark} kicker={kicker} />
          <h2 id={`${s.id}-t`} className={`font-display mt-4 text-4xl leading-tight sm:text-5xl ${dark ? "text-white" : "text-[#2B1D14]"}`}>{s.title}</h2>
          <div className="mt-10"><Body s={s} dark={dark} /></div>
          <References refs={s.references} dark={dark} />
          {children}
        </div>
        {s.quote && <div className="mt-20"><Quote text={s.quote} dark={dark} big /></div>}
      </div>
    </section>
  );
}

/** Seção escura de leitura em duas colunas. */
export function Essay({ s, n, img, kicker }: { s: Section; n: number; img: Img; kicker?: string }) {
  return (
    <section id={s.id} aria-labelledby={`${s.id}-t`} className="scroll-mt-36 bg-[#1E2238] py-20 text-white sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid items-end gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <Eyebrow n={n} dark kicker={kicker} />
            <h2 id={`${s.id}-t`} data-reveal className="font-display mt-4 text-4xl leading-tight sm:text-6xl">{s.title}</h2>
          </div>
          <div data-reveal className="aspect-[16/10] overflow-hidden rounded-[2rem] lg:col-span-5">
            <Media image={img[s.id]} art={s.art} />
          </div>
        </div>
        <div className="mt-14"><Body s={s} dark cols /></div>
        <References refs={s.references} dark />
        {s.quote && <div className="mt-20"><Quote text={s.quote} dark big /></div>}
      </div>
    </section>
  );
}

