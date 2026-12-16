"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";

const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Barra fina de progresso de leitura no topo da tela. */
export function ReadingProgress() {
  const [p, setP] = useState(0);
  useEffect(() => {
    const on = () => {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      setP(max > 0 ? Math.min(1, h.scrollTop / max) : 0);
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => { window.removeEventListener("scroll", on); window.removeEventListener("resize", on); };
  }, []);
  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-1" aria-hidden="true">
      <div className="h-full origin-left bg-[linear-gradient(90deg,#D4A853,#C9774E,#7D71E3)]" style={{ transform: `scaleX(${p})` }} />
    </div>
  );
}

/** Sumário fixo com âncoras; marca a seção que está sendo lida. */
export function SectionNav({ items }: { items: { id: string; label: string }[] }) {
  const [current, setCurrent] = useState<string | null>(null);
  const listRef = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => {
        const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (vis[0]) setCurrent(vis[0].target.id);
      },
      { rootMargin: "-35% 0px -55% 0px" },
    );
    items.forEach((i) => { const el = document.getElementById(i.id); if (el) obs.observe(el); });
    return () => obs.disconnect();
  }, [items]);
  useEffect(() => {
    if (!current) return;
    const a = listRef.current?.querySelector<HTMLAnchorElement>(`a[href="#${current}"]`);
    a?.scrollIntoView({ block: "nearest", inline: "center", behavior: reduced() ? "auto" : "smooth" });
  }, [current]);
  return (
    <nav aria-label="Seções desta página" className="sticky top-[73px] z-30 border-y border-[#E6DACA] bg-[#FBF6EE]/95 backdrop-blur">
      <ul ref={listRef} className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 py-2 [scrollbar-width:none] sm:px-6">
        {items.map((i) => (
          <li key={i.id} className="shrink-0">
            <a
              href={`#${i.id}`}
              aria-current={current === i.id ? "location" : undefined}
              className={`inline-flex min-h-10 items-center rounded-full px-3.5 text-sm transition ${current === i.id ? "bg-[#5E3B26] font-semibold text-white" : "text-[#5E3B26] hover:bg-[#F1E4D2]"}`}
            >
              {i.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** Animação discreta de entrada; desligada com "movimento reduzido" e sem JavaScript. */
export function RevealOnScroll() {
  useEffect(() => {
    if (reduced()) return;
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    document.documentElement.classList.add("reveal-ready");
    const obs = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-visible"); obs.unobserve(e.target); } }),
      { rootMargin: "0px 0px -10% 0px" },
    );
    els.forEach((el) => obs.observe(el));
    return () => { obs.disconnect(); document.documentElement.classList.remove("reveal-ready"); };
  }, []);
  return null;
}

/** Frases que se alternam, com botões de pausar, anterior e próxima (WCAG 2.2.2). */
export function PhraseCarousel({ phrases }: { phrases: string[] }) {
  const [i, setI] = useState(0);
  const [choice, setChoice] = useState<boolean | null>(null); // escolha da pessoa (tocar/pausar)
  const [hold, setHold] = useState(false);
  const reduce = useSyncExternalStore(
    (cb) => { const m = window.matchMedia("(prefers-reduced-motion: reduce)"); m.addEventListener("change", cb); return () => m.removeEventListener("change", cb); },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
  const playing = choice ?? !reduce;
  const setPlaying = (fn: (v: boolean) => boolean) => setChoice(fn(playing));
  useEffect(() => {
    if (!playing || hold || phrases.length < 2) return;
    const t = setInterval(() => setI((v) => (v + 1) % phrases.length), 7000);
    return () => clearInterval(t);
  }, [playing, hold, phrases.length]);
  if (!phrases.length) return null;
  const go = (d: number) => setI((v) => (v + d + phrases.length) % phrases.length);
  return (
    <div
      role="group"
      aria-roledescription="carrossel"
      aria-label="Palavras para florescer"
      onMouseEnter={() => setHold(true)}
      onMouseLeave={() => setHold(false)}
      onFocus={() => setHold(true)}
      onBlur={() => setHold(false)}
      className="relative mx-auto max-w-4xl text-center"
    >
      <div aria-live={playing && !hold ? "off" : "polite"} className="grid min-h-[13rem] place-items-center sm:min-h-[11rem]">
        {phrases.map((p, k) => (
          <p
            key={k}
            aria-hidden={k !== i}
            className={`font-display col-start-1 row-start-1 text-3xl leading-snug text-[#3E2A1E] transition-opacity duration-700 motion-reduce:transition-none sm:text-5xl ${k === i ? "opacity-100" : "pointer-events-none opacity-0"}`}
          >
            <span aria-hidden="true" className="text-[#C9774E]">“</span>{p}<span aria-hidden="true" className="text-[#C9774E]">”</span>
          </p>
        ))}
      </div>
      <div className="mt-8 flex items-center justify-center gap-3">
        <button type="button" onClick={() => go(-1)} aria-label="Frase anterior" className="grid h-11 w-11 place-items-center rounded-full border border-[#C9A98A] bg-white/70 text-[#5E3B26] hover:bg-white"><ChevronLeft className="h-5 w-5" aria-hidden /></button>
        <button type="button" onClick={() => setPlaying((v) => !v)} aria-label={playing ? "Pausar a troca automática" : "Retomar a troca automática"} className="grid h-11 w-11 place-items-center rounded-full bg-[#5E3B26] text-white hover:bg-[#3E2A1E]">
          {playing ? <Pause className="h-5 w-5" aria-hidden /> : <Play className="h-5 w-5" aria-hidden />}
        </button>
        <button type="button" onClick={() => go(1)} aria-label="Próxima frase" className="grid h-11 w-11 place-items-center rounded-full border border-[#C9A98A] bg-white/70 text-[#5E3B26] hover:bg-white"><ChevronRight className="h-5 w-5" aria-hidden /></button>
      </div>
      <p className="mt-4 text-sm text-[#6B5443]">Frase {i + 1} de {phrases.length}</p>
    </div>
  );
}
