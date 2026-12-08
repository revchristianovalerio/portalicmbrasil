import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck, Lock } from "lucide-react";
import { db, publishedPosts, type PostCardData } from "@/lib/queries";
import { PostCard } from "@/components/site/Cards";
import { ContactForm } from "@/components/site/Forms";
import { WELCOME_CATEGORIES } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Você tem lugar aqui",
  description: "Espaço de acolhimento para pessoas LGBTQIAPN+ que procuram uma comunidade cristã onde possam viver sua fé sem esconder quem são.",
};
export const dynamic = "force-dynamic";

const FAQ = [
  {
    q: "Posso ser LGBTQIAPN+ e cristã, cristão ou cristãe?",
    a: "Sim. Na ICM, acreditamos que a diversidade sexual e de gênero faz parte da criação de Deus. Milhares de pessoas vivem sua fé com integridade, sem precisar esconder quem são.",
  },
  {
    q: "Preciso me identificar para participar de uma celebração?",
    a: "Não. Você pode chegar, sentar, ouvir e ir embora no seu tempo. Ninguém vai pedir explicações sobre sua vida, seu nome de registro ou sua história.",
  },
  {
    q: "Pessoas trans e não binárias são respeitadas pelo nome e pronomes?",
    a: "Sempre. Seu nome e seus pronomes são respeitados em todos os espaços da comunidade, inclusive na liturgia, nos registros e na comunicação.",
  },
  {
    q: "Fui ferido(a) por uma igreja. Como recomeçar?",
    a: "Recomeçar não exige pressa. Você pode começar lendo, assistindo a uma celebração online ou conversando de forma reservada com uma liderança pastoral pelo formulário desta página.",
  },
  {
    q: "Minha família pode participar?",
    a: "Sim. Famílias de todos os formatos são bem-vindas, e também mães, pais e familiares que querem aprender a acolher melhor.",
  },
  {
    q: "O que acontece com a mensagem que eu enviar?",
    a: "Ela é lida apenas pela equipe pastoral responsável, nunca é publicada e é usada somente para responder a você. Você pode usar apenas um apelido.",
  },
];

export default async function Acolhimento() {
  const supabase = await db();
  const [{ data: posts }, { data: churches }] = await Promise.all([
    publishedPosts(supabase).eq("section", "acolhimento").limit(6),
    supabase.from("churches").select("id, name").neq("status", "inativa").order("name"),
  ]);
  const list = (posts ?? []) as unknown as PostCardData[];

  return (
    <>
      <section className="relative overflow-hidden bg-violet-700 text-white">
        <div aria-hidden className="absolute -left-24 -top-24 h-[28rem] w-[28rem] rounded-full bg-coral-500/40 blur-3xl" />
        <div aria-hidden className="absolute -bottom-40 right-0 h-[30rem] w-[30rem] rounded-full bg-[#3B82F6]/30 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 md:py-28">
          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.16em] text-coral-100">Espaço de acolhimento LGBTQIAPN+</p>
          <h1 className="font-display text-6xl font-semibold leading-none tracking-tight sm:text-8xl">
            Você tem<br />lugar aqui.
          </h1>
          <p className="mt-8 max-w-2xl text-xl leading-relaxed text-violet-100">
            Se você procura uma comunidade cristã onde possa viver sua fé sem esconder quem é, chegou em casa. Aqui, sua história é bem-vinda, seu nome é respeitado e seu amor não precisa de licença.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <a href="#conversar" className="rounded-full bg-white px-6 py-3.5 font-semibold text-violet-700 hover:bg-sand-100">Conversar de forma reservada</a>
            <Link href="/igrejas" className="rounded-full border border-white/50 px-6 py-3.5 font-semibold hover:bg-white/10">Encontrar uma comunidade</Link>
          </div>
        </div>
        <div className="pride-line" />
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6" aria-labelledby="temas">
        <h2 id="temas" className="font-display mb-8 text-4xl font-semibold text-navy-900">Para começar a conversa</h2>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Object.entries(WELCOME_CATEGORIES).map(([k, v], i) => (
            <li key={k}>
              <Link href={`/busca?q=${encodeURIComponent(v.split(" ")[0])}`} className="group flex h-full flex-col justify-between rounded-3xl border border-sand-200 bg-white p-6 transition hover:border-violet-500 hover:shadow-md">
                <span className="font-display text-5xl font-semibold text-sand-300 group-hover:text-coral-500" aria-hidden>0{i + 1}</span>
                <span className="font-display mt-6 text-2xl font-semibold text-navy-900">{v}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {list.length > 0 && (
        <section className="bg-sand-100 py-20" aria-labelledby="historias">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <h2 id="historias" className="font-display mb-8 text-4xl font-semibold text-navy-900">Histórias de vida e reflexões</h2>
            <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {list.map((p) => <PostCard key={p.id} post={p} />)}
            </div>
          </div>
        </section>
      )}

      <section className="mx-auto max-w-4xl px-4 py-20 sm:px-6" aria-labelledby="faq">
        <h2 id="faq" className="font-display mb-8 text-4xl font-semibold text-navy-900">Perguntas frequentes sobre fé e diversidade</h2>
        <div className="divide-y divide-sand-200 rounded-3xl border border-sand-200 bg-white">
          {FAQ.map((f) => (
            <details key={f.q} className="group p-6 [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex cursor-pointer items-center justify-between gap-4 font-display text-xl font-semibold text-navy-900">
                {f.q}
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-sand-100 transition group-open:rotate-45" aria-hidden>+</span>
              </summary>
              <p className="mt-4 text-lg leading-relaxed text-muted">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section id="conversar" className="scroll-mt-24 bg-navy-900 py-20 text-white" aria-labelledby="conversar-titulo">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-[1fr_1.3fr]">
          <div>
            <h2 id="conversar-titulo" className="font-display text-4xl font-semibold sm:text-5xl">Quer conversar com uma liderança pastoral?</h2>
            <p className="mt-5 text-lg text-sand-100">Escreva do jeito que for confortável. Você pode usar só um apelido e escolher como prefere ser contatado(a).</p>
            <ul className="mt-8 space-y-4 text-sand-100">
              <li className="flex gap-3"><Lock className="mt-1 h-5 w-5 shrink-0 text-coral-400" aria-hidden /> Sua mensagem é lida somente pela equipe pastoral e nunca é publicada.</li>
              <li className="flex gap-3"><ShieldCheck className="mt-1 h-5 w-5 shrink-0 text-coral-400" aria-hidden /> Seus dados são usados apenas para responder você, conforme a LGPD.</li>
            </ul>
          </div>
          <div className="rounded-3xl bg-white p-6 text-ink sm:p-8">
            <ContactForm kind="acolhimento" churches={churches ?? []} submitLabel="Enviar com segurança" />
          </div>
        </div>
      </section>
    </>
  );
}
