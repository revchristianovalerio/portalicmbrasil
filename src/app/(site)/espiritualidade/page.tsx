import type { Metadata } from "next";
import Link from "next/link";
import { ArrowDown, MapPin } from "lucide-react";
import { db } from "@/lib/queries";
import { HERO, SECTIONS, INVITE, PHRASES_SECTION, loadSpirituality, IMAGE_SLOTS, type Section } from "@/lib/espiritualidade";
import { ShareBar } from "@/components/site/Content";
import { Media } from "@/components/site/espiritualidade/Media";
import { ReadingProgress, SectionNav, RevealOnScroll, PhraseCarousel } from "@/components/site/espiritualidade/Interactive";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Espiritualidade",
  description: HERO.subtitle + " " + HERO.text,
  alternates: { canonical: "/espiritualidade" },
  openGraph: { type: "article", title: "Espiritualidade · ICM do Brasil", description: HERO.subtitle, url: "/espiritualidade" },
  twitter: { card: "summary_large_image", title: "Espiritualidade · ICM do Brasil", description: HERO.subtitle },
};

type Img = Record<string, { url: string; alt: string }>;

function References({ refs, dark = false }: { refs?: string[]; dark?: boolean }) {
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

function Quote({ text, dark = false, big = false }: { text: string; dark?: boolean; big?: boolean }) {
  return (
    <figure data-reveal className={`relative ${big ? "mx-auto max-w-5xl text-center" : "my-12"}`}>
      <span aria-hidden="true" className={`font-display absolute -top-10 ${big ? "left-1/2 -translate-x-1/2" : "-left-2"} text-8xl leading-none ${dark ? "text-[#D4A853]/60" : "text-[#C9774E]/40"}`}>“</span>
      <blockquote className={`font-display ${big ? "text-3xl sm:text-5xl" : "text-2xl sm:text-[2rem]"} leading-snug ${dark ? "text-white" : "text-[#3E2A1E]"}`}>
        <p>{text}</p>
      </blockquote>
    </figure>
  );
}

function Eyebrow({ n, dark = false }: { n: number; dark?: boolean }) {
  return <p className={`text-xs font-semibold uppercase tracking-[0.22em] ${dark ? "text-[#D4A853]" : "text-[#9C5638]"}`}>{String(n).padStart(2, "0")} · Espiritualidade</p>;
}

function Body({ s, dark = false, cols = false }: { s: Section; dark?: boolean; cols?: boolean }) {
  return (
    <div className={`space-y-5 text-lg leading-[1.85] ${dark ? "text-[#EFE6D8]" : "text-[#3B3029]"} ${cols ? "lg:columns-2 lg:gap-14 lg:space-y-0 [&>p]:lg:mb-5 [&>p]:break-inside-avoid" : ""}`}>
      {s.paragraphs.map((p, i) => (
        <p key={i} className={i === 0 && !cols ? "first-letter:float-left first-letter:mr-3 first-letter:font-display first-letter:text-[4.2rem] first-letter:leading-[0.85] first-letter:text-[#9C5638]" : ""}>{p}</p>
      ))}
    </div>
  );
}

/** Seção com imagem vertical de um lado e texto do outro. */
function Split({ s, n, img, flip = false, tone = "cream" }: { s: Section; n: number; img: Img; flip?: boolean; tone?: "cream" | "sand" | "sage" }) {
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
          <Eyebrow n={n} />
          <h2 id={`${s.id}-t`} data-reveal className="font-display mt-4 text-4xl leading-tight text-[#2B1D14] sm:text-5xl">{s.title}</h2>
          <div className="mt-10"><Body s={s} /></div>
          <References refs={s.references} />
          {s.quote && <Quote text={s.quote} />}
        </div>
      </div>
    </section>
  );
}

/** Seção com banner panorâmico de largura total e texto abaixo. */
function Panorama({ s, n, img, dark = false }: { s: Section; n: number; img: Img; dark?: boolean }) {
  return (
    <section id={s.id} aria-labelledby={`${s.id}-t`} className={`scroll-mt-36 ${dark ? "bg-[#1E2238]" : "bg-[#FBF6EE]"} pb-20 sm:pb-28`}>
      <div className="relative h-[56vh] min-h-[340px] overflow-hidden">
        <Media image={img[s.id]} art={s.art} />
        <div className={`absolute inset-0 ${dark ? "bg-gradient-to-b from-transparent via-[#1E2238]/20 to-[#1E2238]" : "bg-gradient-to-b from-transparent via-transparent to-[#FBF6EE]"}`} />
      </div>
      <div className="relative mx-auto -mt-28 max-w-4xl px-4 sm:px-6">
        <div className={`rounded-[2rem] p-8 sm:p-12 ${dark ? "bg-[#262B45]" : "bg-white"} shadow-[0_30px_80px_-40px_rgba(30,34,56,0.5)]`}>
          <Eyebrow n={n} dark={dark} />
          <h2 id={`${s.id}-t`} className={`font-display mt-4 text-4xl leading-tight sm:text-5xl ${dark ? "text-white" : "text-[#2B1D14]"}`}>{s.title}</h2>
          <div className="mt-10"><Body s={s} dark={dark} /></div>
          <References refs={s.references} dark={dark} />
        </div>
        {s.quote && <div className="mt-20"><Quote text={s.quote} dark={dark} big /></div>}
      </div>
    </section>
  );
}

/** Seção escura de leitura em duas colunas. */
function Essay({ s, n, img }: { s: Section; n: number; img: Img }) {
  return (
    <section id={s.id} aria-labelledby={`${s.id}-t`} className="scroll-mt-36 bg-[#1E2238] py-20 text-white sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid items-end gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <Eyebrow n={n} dark />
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

export default async function Espiritualidade() {
  const supabase = await db();
  const { phrases, images } = await loadSpirituality(supabase);
  const S = Object.fromEntries(SECTIONS.map((s) => [s.id, s])) as Record<string, Section>;
  const n = (id: string) => SECTIONS.findIndex((s) => s.id === id) + 2;
  const navItems = [...SECTIONS.map((s) => ({ id: s.id, label: s.nav })), { id: PHRASES_SECTION.id, label: PHRASES_SECTION.nav }, { id: INVITE.id, label: INVITE.nav }];

  return (
    <div className="espiritualidade bg-[#FBF6EE]">
      <ReadingProgress />
      <RevealOnScroll />

      {/* 1. Banner principal */}
      <section aria-labelledby="esp-titulo" className="relative isolate flex min-h-[88vh] items-end overflow-hidden">
        <div className="absolute inset-0 -z-10"><Media image={images.hero} art={HERO.art} priority /></div>
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#1B140F]/90 via-[#1B140F]/45 to-[#1B140F]/10" />
        <div className="mx-auto w-full max-w-7xl px-4 pb-16 pt-40 sm:px-6 sm:pb-24">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#F3D9A6]">Igrejas da Comunidade Metropolitana do Brasil</p>
          <h1 id="esp-titulo" className="font-display mt-5 text-6xl leading-[0.95] text-white sm:text-8xl lg:text-9xl">{HERO.title}</h1>
          <p className="font-display mt-6 max-w-3xl text-2xl italic leading-snug text-[#FBE7C2] sm:text-3xl">{HERO.subtitle}</p>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/90 sm:text-xl">{HERO.text}</p>
          <a href={`#${SECTIONS[0].id}`} className="mt-10 inline-flex min-h-12 items-center gap-3 rounded-full bg-[#F3D9A6] px-7 text-base font-semibold text-[#2B1D14] shadow-lg transition hover:bg-white">
            {HERO.button} <ArrowDown className="h-5 w-5" aria-hidden />
          </a>
        </div>
      </section>

      <SectionNav items={navItems} />

      {/* 2 a 12 */}
      <Split s={S["acolhe-a-vida"]} n={n("acolhe-a-vida")} img={images} tone="cream" />
      <Split s={S["quem-voce-e"]} n={n("quem-voce-e")} img={images} flip tone="sand" />
      <Split s={S["biblia"]} n={n("biblia")} img={images} tone="cream" />
      <Essay s={S["teologia-queer"]} n={n("teologia-queer")} img={images} />
      <Panorama s={S["corpo"]} n={n("corpo")} img={images} />
      <Split s={S["feridas"]} n={n("feridas")} img={images} flip tone="sage" />
      <Panorama s={S["dialogo"]} n={n("dialogo")} img={images} />
      <Split s={S["fe-e-ciencia"]} n={n("fe-e-ciencia")} img={images} tone="sand" />
      <Panorama s={S["justica"]} n={n("justica")} img={images} dark />
      <Panorama s={S["alegria"]} n={n("alegria")} img={images} />
      <Split s={S["comunidade"]} n={n("comunidade")} img={images} flip tone="sand" />

      {/* 13. Palavras para florescer */}
      <section id={PHRASES_SECTION.id} aria-labelledby="palavras-t" className="relative isolate scroll-mt-36 overflow-hidden py-24 sm:py-32">
        <div className="absolute inset-0 -z-10 opacity-60"><Media image={images[PHRASES_SECTION.id]} art={PHRASES_SECTION.art} /></div>
        <div className="absolute inset-0 -z-10 bg-[#F6EEE1]/75" />
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <p className="text-center text-xs font-semibold uppercase tracking-[0.22em] text-[#9C5638]">13 · Espiritualidade</p>
          <h2 id="palavras-t" className="font-display mt-4 text-center text-4xl text-[#2B1D14] sm:text-5xl">{PHRASES_SECTION.title}</h2>
          <div className="mt-14"><PhraseCarousel phrases={phrases} /></div>
        </div>
      </section>

      {/* 14. Convite */}
      <section id={INVITE.id} aria-labelledby="convite-t" className="relative isolate scroll-mt-36 overflow-hidden">
        <div className="absolute inset-0 -z-10"><Media image={images[INVITE.id]} art={INVITE.art} /></div>
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-[#1B140F]/30 via-[#1B140F]/65 to-[#1B140F]/90" />
        <div className="mx-auto max-w-4xl px-4 py-28 text-white sm:px-6 sm:py-40">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#F3D9A6]">14 · {INVITE.eyebrow}</p>
          <h2 id="convite-t" className="font-display mt-5 text-5xl leading-tight sm:text-7xl">{INVITE.title}</h2>
          <div className="mt-10 space-y-5 text-lg leading-[1.85] text-white/90 sm:text-xl">
            {INVITE.paragraphs.map((p, i) => <p key={i}>{p}</p>)}
          </div>
          <div data-reveal className="mt-14 border-l-4 border-[#D4A853] pl-6">
            {INVITE.closing.map((l) => <p key={l} className="font-display text-2xl leading-snug sm:text-3xl">{l}</p>)}
            <p className="mt-6 text-sm font-semibold uppercase tracking-[0.22em] text-[#F3D9A6]">{INVITE.signature}</p>
            <p className="font-display text-xl italic text-[#FBE7C2]">{INVITE.motto}</p>
          </div>
          <Link href="/igrejas" className="mt-12 inline-flex min-h-12 items-center gap-3 rounded-full bg-[#F3D9A6] px-7 text-base font-semibold text-[#2B1D14] shadow-lg transition hover:bg-white">
            <MapPin className="h-5 w-5" aria-hidden /> {INVITE.button}
          </Link>
        </div>
      </section>

      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <ShareBar path="/espiritualidade" title={`${HERO.title}: ${HERO.subtitle}`} />
        {IMAGE_SLOTS.some((slot) => !images[slot.id]?.url) && <p className="mt-6 text-sm text-[#6B5443]">
          As ilustrações desta página são artes gráficas criadas para o portal. Não são fotografias nem registros de pessoas ou eventos reais da ICM.
        </p>}
      </div>
    </div>
  );
}
