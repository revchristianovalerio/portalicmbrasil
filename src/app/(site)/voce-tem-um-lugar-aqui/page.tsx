/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowDown, MapPin, Music, Utensils, Lightbulb, BookOpen, HeartHandshake, GraduationCap, Users, Scale, Sparkles, Heart, Lock, ShieldCheck, Plus,
} from "lucide-react";
import { db } from "@/lib/queries";
import {
  LUGAR_HERO, LUGAR_SECTIONS, FIND_TITLE, FIND_ITEMS, FAQ_TITLE, STORIES, INVITATION, FIND_COMMUNITY, CLOSING, LUGAR_IMAGE_SLOTS, loadLugar, merged,
} from "@/lib/lugar";
import { ShareBar, VideoEmbed } from "@/components/site/Content";
import { ContactForm } from "@/components/site/Forms";
import { Media } from "@/components/site/espiritualidade/Media";
import { Split, Panorama, Essay } from "@/components/site/espiritualidade/Blocks";
import { ReadingProgress, SectionNav, RevealOnScroll } from "@/components/site/espiritualidade/Interactive";

export const dynamic = "force-dynamic";

const DESCRIPTION =
  "Conheça as Igrejas da Comunidade Metropolitana do Brasil. Uma experiência cristã progressista, LGBTQIAPN+ afirmativa, de acolhimento, liberdade espiritual e inclusão radical.";

export const metadata: Metadata = {
  title: { absolute: "Você tem um lugar aqui | Igreja Cristã Afirmativa | ICM Brasil" },
  description: DESCRIPTION,
  alternates: { canonical: "/voce-tem-um-lugar-aqui" },
  openGraph: { type: "article", title: "Você tem um lugar aqui · ICM Brasil", description: DESCRIPTION, url: "/voce-tem-um-lugar-aqui" },
  twitter: { card: "summary_large_image", title: "Você tem um lugar aqui · ICM Brasil", description: DESCRIPTION },
};

const KICKER = "Você tem um lugar aqui";
const FIND_ICONS = [Music, Utensils, Lightbulb, BookOpen, HeartHandshake, GraduationCap, Users, Scale, Sparkles, Heart];
const btnLight = "inline-flex min-h-12 items-center gap-3 rounded-full bg-[#F3D9A6] px-7 text-base font-semibold text-[#2B1D14] shadow-lg transition hover:bg-white";
const btnGhost = "inline-flex min-h-12 items-center gap-3 rounded-full border border-white/60 px-7 text-base font-semibold text-white transition hover:bg-white/10";

export default async function VoceTemUmLugarAqui() {
  const supabase = await db();
  const [content, { data: churches }] = await Promise.all([
    loadLugar(supabase),
    supabase.from("churches").select("id, name").neq("status", "inativa").order("name"),
  ]);
  const { images, faq, buttons, highlight, hidden } = content;
  const sections = LUGAR_SECTIONS.map((s) => merged(s, content.sections[s.id])).filter((s) => !s.hidden);
  const invitation = merged(INVITATION, content.sections[INVITATION.id]);
  const find = merged(FIND_COMMUNITY, content.sections[FIND_COMMUNITY.id]);
  const stories = content.testimonials.filter((t) => t.visible && t.consent && t.name?.trim() && (t.text?.trim() || t.video || t.photo?.url));
  const showFaq = !hidden.faq && faq.length > 0;

  let n = 0;
  const num = () => ++n;
  const navItems = [
    ...sections.map((s) => ({ id: s.id, label: s.nav })),
    ...(showFaq ? [{ id: "perguntas", label: "Perguntas" }] : []),
    ...(stories.length ? [{ id: STORIES.id, label: STORIES.nav }] : []),
    ...(!invitation.hidden ? [{ id: invitation.id, label: invitation.nav }] : []),
    ...(!find.hidden ? [{ id: find.id, label: find.nav }] : []),
  ];

  return (
    <div className="bg-[#FBF6EE]">
      <ReadingProgress />
      <RevealOnScroll />

      {/* Banner principal */}
      <section aria-labelledby="lugar-titulo" className="relative isolate flex min-h-[90vh] items-end overflow-hidden">
        <div className="absolute inset-0 -z-10"><Media image={images.hero} art={LUGAR_HERO.art} priority /></div>
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#1B140F]/90 via-[#1B140F]/60 to-[#1B140F]/35" />
        <div className="mx-auto w-full max-w-7xl px-4 pb-16 pt-40 sm:px-6 sm:pb-24">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#F3D9A6]">Igrejas da Comunidade Metropolitana do Brasil</p>
          <h1 id="lugar-titulo" className="font-display mt-5 max-w-5xl text-5xl leading-[0.98] text-white sm:text-7xl lg:text-8xl">{LUGAR_HERO.title}</h1>
          <p className="font-display mt-6 max-w-3xl text-2xl italic leading-snug text-[#FBE7C2] sm:text-3xl">{LUGAR_HERO.subtitle}</p>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/90 sm:text-xl">{LUGAR_HERO.text}</p>
          <div className="mt-10 flex flex-wrap gap-3">
            <a href={`#${sections[0]?.id ?? "perguntas"}`} className={btnLight}>{LUGAR_HERO.button1} <ArrowDown className="h-5 w-5" aria-hidden /></a>
            <Link href="/igrejas" className={btnGhost}><MapPin className="h-5 w-5" aria-hidden /> {LUGAR_HERO.button2}</Link>
          </div>
        </div>
      </section>

      <SectionNav items={navItems} />

      {highlight.visible && highlight.text.trim() && (
        <aside aria-label="Mensagem pastoral" className="bg-[#5E3B26] text-white">
          <p className="font-display mx-auto max-w-4xl px-4 py-10 text-center text-2xl leading-snug sm:px-6 sm:text-3xl">{highlight.text}</p>
        </aside>
      )}

      {sections.map((s) => {
        const k = num();
        if (s.layout === "essay") return <Essay key={s.id} s={s} n={k} img={images} kicker={KICKER} />;
        if (s.layout === "panorama" || s.layout === "panorama-dark") {
          return (
            <Panorama key={s.id} s={s} n={k} img={images} dark={s.layout === "panorama-dark"} kicker={KICKER}>
              {s.id === "participar" && (
                <div className="mt-12 border-t border-[#E6DACA] pt-10">
                  <h3 className="font-display text-2xl text-[#2B1D14] sm:text-3xl">{FIND_TITLE}</h3>
                  <ul className="mt-8 grid gap-x-8 gap-y-5 sm:grid-cols-2">
                    {FIND_ITEMS.map((item, i) => {
                      const Icon = FIND_ICONS[i] ?? Sparkles;
                      return (
                        <li key={item} className="flex items-center gap-4 text-lg text-[#3B3029]">
                          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#F4ECDF] text-[#9C5638]"><Icon className="h-5 w-5" aria-hidden /></span>
                          {item}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
            </Panorama>
          );
        }
        return <Split key={s.id} s={s} n={k} img={images} flip={s.layout === "split-flip"} tone={s.tone} kicker={KICKER} />;
      })}

      {/* Perguntas frequentes */}
      {showFaq && (
        <section id="perguntas" aria-labelledby="perguntas-t" className="scroll-mt-36 bg-[#F4ECDF] py-20 sm:py-28">
          <div className="mx-auto max-w-4xl px-4 sm:px-6">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#9C5638]">{String(num()).padStart(2, "0")} · {KICKER}</p>
            <h2 id="perguntas-t" className="font-display mt-4 text-4xl leading-tight text-[#2B1D14] sm:text-5xl">{FAQ_TITLE}</h2>
            <div className="mt-12 divide-y divide-[#E2D2BD] overflow-hidden rounded-[2rem] bg-white shadow-[0_30px_80px_-50px_rgba(62,42,30,0.5)]">
              {faq.map((f) => (
                <details key={f.q} className="group [&_summary::-webkit-details-marker]:hidden">
                  <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-6 px-6 py-5 text-left text-lg font-semibold text-[#2B1D14] hover:bg-[#FBF6EE] sm:px-8 sm:text-xl">
                    {f.q}
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#F4ECDF] text-[#9C5638] transition group-open:rotate-45 motion-reduce:transition-none" aria-hidden>
                      <Plus className="h-5 w-5" />
                    </span>
                  </summary>
                  <p className="px-6 pb-7 text-lg leading-[1.8] text-[#3B3029] sm:px-8">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Histórias: só aparece com testemunhos reais e autorizados */}
      {stories.length > 0 && (
        <section id={STORIES.id} aria-labelledby="historias-t" className="scroll-mt-36 bg-[#FBF6EE] py-20 sm:py-28">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="max-w-3xl">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#9C5638]">{String(num()).padStart(2, "0")} · {KICKER}</p>
              <h2 id="historias-t" className="font-display mt-4 text-4xl leading-tight text-[#2B1D14] sm:text-5xl">{STORIES.title}</h2>
              <div className="mt-8 space-y-5 text-lg leading-[1.85] text-[#3B3029]">{STORIES.paragraphs.map((p) => <p key={p}>{p}</p>)}</div>
            </div>
            <div className="mt-16 space-y-20">
              {stories.map((t, i) => (
                <figure key={i} data-reveal className={`grid items-center gap-10 lg:grid-cols-12 ${i % 2 ? "lg:[&>*:first-child]:order-2" : ""}`}>
                  {(t.photo?.url || t.video) && (
                    <div className="lg:col-span-5">
                      {t.video ? (
                        <VideoEmbed url={t.video} title={`Depoimento de ${t.name}`} />
                      ) : (
                        <div className="aspect-[4/5] overflow-hidden rounded-[2rem]">
                          <img src={t.photo!.url} alt={t.photo!.alt} loading="lazy" decoding="async" className="h-full w-full object-cover" />
                        </div>
                      )}
                    </div>
                  )}
                  <div className={t.photo?.url || t.video ? "lg:col-span-7" : "lg:col-span-12 lg:mx-auto lg:max-w-3xl"}>
                    {t.text && (
                      <blockquote className="font-display text-2xl leading-snug text-[#3E2A1E] sm:text-3xl">
                        {t.text.split(/\n+/).map((p, k) => <p key={k} className={k ? "mt-4" : ""}>{p}</p>)}
                      </blockquote>
                    )}
                    <figcaption className="mt-6 text-base text-[#6B5443]">
                      <span className="font-semibold text-[#2B1D14]">{t.name}</span>
                      {t.community && <> · {t.community}</>}
                    </figcaption>
                  </div>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {!invitation.hidden && <Split s={invitation} n={num()} img={images} flip tone="sage" kicker={KICKER} />}

      {!find.hidden && (
        <Split s={find} n={num()} img={images} tone="sand" kicker={KICKER}>
          <div className="mt-10 flex flex-wrap gap-3">
            {buttons.filter((b) => b.label?.trim() && b.href?.trim()).map((b, i) => (
              <a
                key={b.href + b.label}
                href={b.href}
                className={`inline-flex min-h-12 items-center rounded-full px-6 text-base font-semibold transition ${i === 0 ? "bg-[#5E3B26] text-white hover:bg-[#3E2A1E]" : "border border-[#5E3B26] text-[#5E3B26] hover:bg-white"}`}
              >
                {b.label}
              </a>
            ))}
          </div>
        </Split>
      )}

      {/* Acolhimento pastoral reservado (formulário que já existia no portal) */}
      <section id="conversar" aria-labelledby="conversar-t" className="scroll-mt-36 bg-[#1E2238] py-20 text-white sm:py-24">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-[1fr_1.3fr]">
          <div>
            <h2 id="conversar-t" className="font-display text-4xl leading-tight sm:text-5xl">Busque acolhimento pastoral</h2>
            <p className="mt-5 text-lg text-[#EFE6D8]">Escreva do jeito que for confortável. Você pode usar só um apelido e não precisa contar nada que não queira.</p>
            <ul className="mt-8 space-y-4 text-[#EFE6D8]">
              <li className="flex gap-3"><Lock className="mt-1 h-5 w-5 shrink-0 text-[#D4A853]" aria-hidden /> Sua mensagem é lida somente pela equipe pastoral e nunca é publicada.</li>
              <li className="flex gap-3"><ShieldCheck className="mt-1 h-5 w-5 shrink-0 text-[#D4A853]" aria-hidden /> Seus dados são usados apenas para responder você, conforme a LGPD.</li>
            </ul>
          </div>
          <div className="rounded-[2rem] bg-white p-6 text-ink sm:p-8">
            <ContactForm kind="acolhimento" churches={churches ?? []} submitLabel="Enviar com segurança" />
          </div>
        </div>
      </section>

      {/* Encerramento */}
      {!hidden.closing && (
        <section aria-label="Encerramento" className="relative isolate overflow-hidden">
          <div className="absolute inset-0 -z-10"><Media image={images[CLOSING.id]} art={CLOSING.art} /></div>
          <div className="absolute inset-0 -z-10 bg-gradient-to-b from-[#1B140F]/40 via-[#1B140F]/70 to-[#1B140F]/90" />
          <div className="mx-auto max-w-4xl px-4 py-28 text-center text-white sm:px-6 sm:py-40">
            <div className="space-y-3">
              {CLOSING.lines.map((l, i) => (
                <p key={l} data-reveal className={`font-display leading-snug ${i >= CLOSING.lines.length - 3 ? "text-3xl text-[#FBE7C2] sm:text-5xl" : "text-2xl sm:text-4xl"}`}>{l}</p>
              ))}
            </div>
            <p className="mt-14 text-sm font-semibold uppercase tracking-[0.22em] text-[#F3D9A6]">{CLOSING.signature}</p>
            <p className="font-display text-2xl italic text-[#FBE7C2]">{CLOSING.motto}</p>
          </div>
        </section>
      )}

      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <ShareBar path="/voce-tem-um-lugar-aqui" title={LUGAR_HERO.title} />
        {LUGAR_IMAGE_SLOTS.some((slot) => !images[slot.id]?.url) && (
          <p className="mt-6 text-sm text-[#6B5443]">
            As ilustrações desta página são artes gráficas criadas para o portal. Não são fotografias nem registros de pessoas ou eventos reais da ICM.
          </p>
        )}
      </div>
    </div>
  );
}

