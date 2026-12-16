"use client";
import { startTransition, useActionState, useState } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { saveLugar, type ActionState } from "@/app/painel/actions";
import type { LugarContent, Testimonial, Faq, ActionButton } from "@/lib/lugar";
import { ImageField } from "./ImageField";
import { Card, Field, inputCls } from "./ui";

type Def = { id: string; title: string; paragraphs: string[]; quote: string };
type T = Testimonial & { key: string };

const small = "inline-flex min-h-10 items-center gap-1.5 rounded-full border border-sand-300 bg-white px-3 text-sm font-semibold hover:border-violet-600";
let seq = 0;
const newKey = () => `k${Date.now()}${seq++}`;

function move<X>(list: X[], i: number, d: number) {
  const j = i + d;
  if (j < 0 || j >= list.length) return list;
  const c = [...list];
  [c[i], c[j]] = [c[j], c[i]];
  return c;
}

export function LugarForm({ initial, defaults, slots }: { initial: LugarContent; defaults: Def[]; slots: { id: string; label: string; hint: string }[] }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(saveLugar, {});
  const [sections, setSections] = useState(() =>
    Object.fromEntries(defaults.map((d) => {
      const o = initial.sections[d.id] ?? {};
      return [d.id, {
        title: o.title || d.title,
        text: (o.paragraphs?.length ? o.paragraphs : d.paragraphs).join("\n\n"),
        quote: o.quote ?? d.quote,
        hidden: !!o.hidden,
      }];
    })),
  );
  const [faq, setFaq] = useState<(Faq & { key: string })[]>(() => initial.faq.map((f) => ({ ...f, key: newKey() })));
  const [stories, setStories] = useState<T[]>(() => initial.testimonials.map((t) => ({ ...t, key: newKey() })));
  const [buttons, setButtons] = useState<ActionButton[]>(() => [...initial.buttons, { label: "", href: "" }, { label: "", href: "" }, { label: "", href: "" }].slice(0, 3));
  const [highlight, setHighlight] = useState(initial.highlight);
  const [hidden, setHidden] = useState(initial.hidden);

  const setSec = (id: string, patch: Partial<(typeof sections)[string]>) => setSections((s) => ({ ...s, [id]: { ...s[id], ...patch } }));
  const setStory = (key: string, patch: Partial<T>) => setStories((l) => l.map((t) => (t.key === key ? { ...t, ...patch } : t)));

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const get = (k: string) => String(fd.get(k) ?? "").trim();
    const payload = {
      // Só guarda o que for diferente do texto original, para que o padrão continue valendo no resto.
      sections: Object.fromEntries(defaults.map((d) => {
        const s = sections[d.id];
        const paragraphs = s.text.split(/\n\s*\n/).map((p) => p.replace(/\s*\n\s*/g, " ").trim()).filter(Boolean);
        const o: { title?: string; paragraphs?: string[]; quote?: string; hidden?: boolean } = {};
        if (s.title.trim() !== d.title) o.title = s.title.trim();
        if (paragraphs.join("\n") !== d.paragraphs.join("\n")) o.paragraphs = paragraphs;
        if (s.quote.trim() !== d.quote) o.quote = s.quote.trim();
        if (s.hidden) o.hidden = true;
        return [d.id, o];
      }).filter(([, o]) => Object.keys(o as object).length)),
      images: Object.fromEntries(slots.map((s) => [s.id, { url: get(`img_${s.id}`), alt: get(`alt_${s.id}`) }])),
      faq: faq.map(({ q, a }) => ({ q: q.trim(), a: a.trim() })).filter((f) => f.q || f.a),
      testimonials: stories.map(({ key, ...t }) => ({
        ...t,
        photo: { url: get(`img_${key}`), alt: get(`alt_${key}`) },
      })),
      buttons: buttons.filter((b) => b.label.trim() && b.href.trim()),
      highlight,
      hidden,
    };
    fd.set("payload", JSON.stringify(payload));
    startTransition(() => action(fd));
  }

  return (
    <form onSubmit={submit} className="space-y-6">
      <Card title="Mensagem pastoral em destaque">
        <p className="mb-4 text-sm text-muted">Aparece logo abaixo do banner, quando marcada como visível.</p>
        <textarea aria-label="Mensagem pastoral" rows={3} value={highlight.text} onChange={(e) => setHighlight({ ...highlight, text: e.target.value })} className={inputCls} />
        <label className="mt-3 flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={highlight.visible} onChange={(e) => setHighlight({ ...highlight, visible: e.target.checked })} className="h-5 w-5" /> Mostrar no site</label>
      </Card>

      <Card title="Textos das seções">
        <p className="mb-4 text-sm text-muted">Separe os parágrafos com uma linha em branco. Para voltar ao texto original, apague o conteúdo do campo de parágrafos e salve.</p>
        <div className="space-y-3">
          {defaults.map((d) => {
            const s = sections[d.id];
            return (
              <details key={d.id} className="rounded-2xl border border-sand-200 p-4">
                <summary className="cursor-pointer font-semibold">{s.title}{s.hidden && <span className="ml-2 rounded-full bg-sand-100 px-2 py-0.5 text-xs text-muted">oculta</span>}</summary>
                <div className="mt-4 space-y-4">
                  <Field label="Título" htmlFor={`t-${d.id}`}><input id={`t-${d.id}`} value={s.title} onChange={(e) => setSec(d.id, { title: e.target.value })} className={inputCls} /></Field>
                  <Field label="Parágrafos" htmlFor={`p-${d.id}`}><textarea id={`p-${d.id}`} rows={12} value={s.text} onChange={(e) => setSec(d.id, { text: e.target.value })} className={`${inputCls} leading-relaxed`} /></Field>
                  <Field label="Frase em destaque" htmlFor={`q-${d.id}`}><input id={`q-${d.id}`} value={s.quote} onChange={(e) => setSec(d.id, { quote: e.target.value })} className={inputCls} /></Field>
                  <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={s.hidden} onChange={(e) => setSec(d.id, { hidden: e.target.checked })} className="h-5 w-5" /> Ocultar esta seção</label>
                </div>
              </details>
            );
          })}
        </div>
        <div className="mt-4 flex flex-wrap gap-6 text-sm font-semibold">
          <label className="flex items-center gap-2"><input type="checkbox" checked={!!hidden.faq} onChange={(e) => setHidden({ ...hidden, faq: e.target.checked })} className="h-5 w-5" /> Ocultar perguntas frequentes</label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={!!hidden.closing} onChange={(e) => setHidden({ ...hidden, closing: e.target.checked })} className="h-5 w-5" /> Ocultar o encerramento</label>
        </div>
      </Card>

      <Card title="Perguntas frequentes">
        <ol className="space-y-4">
          {faq.map((f, i) => (
            <li key={f.key} className="rounded-2xl border border-sand-200 p-4">
              <Field label={`Pergunta ${i + 1}`} htmlFor={`fq-${f.key}`}><input id={`fq-${f.key}`} value={f.q} onChange={(e) => setFaq((l) => l.map((x) => (x.key === f.key ? { ...x, q: e.target.value } : x)))} className={inputCls} /></Field>
              <div className="mt-3"><Field label="Resposta" htmlFor={`fa-${f.key}`}><textarea id={`fa-${f.key}`} rows={3} value={f.a} onChange={(e) => setFaq((l) => l.map((x) => (x.key === f.key ? { ...x, a: e.target.value } : x)))} className={inputCls} /></Field></div>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" className={small} onClick={() => setFaq((l) => move(l, i, -1))} aria-label={`Subir a pergunta ${i + 1}`}><ArrowUp className="h-4 w-4" aria-hidden /> Subir</button>
                <button type="button" className={small} onClick={() => setFaq((l) => move(l, i, 1))} aria-label={`Descer a pergunta ${i + 1}`}><ArrowDown className="h-4 w-4" aria-hidden /> Descer</button>
                <button type="button" className={`${small} text-coral-600`} onClick={() => setFaq((l) => l.filter((x) => x.key !== f.key))}><Trash2 className="h-4 w-4" aria-hidden /> Remover</button>
              </div>
            </li>
          ))}
        </ol>
        <button type="button" className={`${small} mt-4`} onClick={() => setFaq((l) => [...l, { q: "", a: "", key: newKey() }])}><Plus className="h-4 w-4" aria-hidden /> Adicionar pergunta</button>
      </Card>

      <Card title="Testemunhos (Histórias que florescem)">
        <p className="mb-4 text-sm text-muted">
          Cadastre apenas histórias reais, com autorização registrada da pessoa. Use o nome ou pseudônimo que ela autorizou e só informe a comunidade se ela consentir.
          A seção fica oculta no site enquanto não houver nenhum testemunho visível.
        </p>
        <ol className="space-y-4">
          {stories.map((t, i) => (
            <li key={t.key} className="space-y-3 rounded-2xl border border-sand-200 p-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Nome ou pseudônimo autorizado" htmlFor={`tn-${t.key}`}><input id={`tn-${t.key}`} value={t.name} onChange={(e) => setStory(t.key, { name: e.target.value })} className={inputCls} /></Field>
                <Field label="Comunidade (só se consentido)" htmlFor={`tc-${t.key}`}><input id={`tc-${t.key}`} value={t.community ?? ""} onChange={(e) => setStory(t.key, { community: e.target.value })} className={inputCls} /></Field>
              </div>
              <Field label="Testemunho escrito" htmlFor={`tt-${t.key}`}><textarea id={`tt-${t.key}`} rows={5} value={t.text ?? ""} onChange={(e) => setStory(t.key, { text: e.target.value })} className={inputCls} /></Field>
              <Field label="Vídeo (link do YouTube ou Vimeo)" htmlFor={`tv-${t.key}`}><input id={`tv-${t.key}`} type="url" value={t.video ?? ""} onChange={(e) => setStory(t.key, { video: e.target.value })} className={inputCls} /></Field>
              <ImageField name={`img_${t.key}`} label="Foto autorizada" initial={t.photo?.url} churchId={null} altName={`alt_${t.key}`} initialAlt={t.photo?.alt} />
              <div className="flex flex-wrap gap-6 text-sm font-semibold">
                <label className="flex items-center gap-2"><input type="checkbox" checked={t.consent} onChange={(e) => setStory(t.key, { consent: e.target.checked })} className="h-5 w-5" /> A pessoa autorizou a publicação</label>
                <label className="flex items-center gap-2"><input type="checkbox" checked={t.visible} onChange={(e) => setStory(t.key, { visible: e.target.checked })} className="h-5 w-5" /> Mostrar no site</label>
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="button" className={small} onClick={() => setStories((l) => move(l, i, -1))}><ArrowUp className="h-4 w-4" aria-hidden /> Subir</button>
                <button type="button" className={small} onClick={() => setStories((l) => move(l, i, 1))}><ArrowDown className="h-4 w-4" aria-hidden /> Descer</button>
                <button type="button" className={`${small} text-coral-600`} onClick={() => setStories((l) => l.filter((x) => x.key !== t.key))}><Trash2 className="h-4 w-4" aria-hidden /> Remover</button>
              </div>
            </li>
          ))}
        </ol>
        <button type="button" className={`${small} mt-4`} onClick={() => setStories((l) => [...l, { key: newKey(), name: "", consent: false, visible: false }])}><Plus className="h-4 w-4" aria-hidden /> Adicionar testemunho</button>
      </Card>

      <Card title="Botões de “Encontre sua comunidade”">
        <p className="mb-4 text-sm text-muted">Use endereços do portal (ex.: /igrejas, /agenda), uma âncora desta página (ex.: #conversar) ou um link https://.</p>
        <div className="space-y-3">
          {buttons.map((b, i) => (
            <div key={i} className="grid gap-3 sm:grid-cols-2">
              <input aria-label={`Texto do botão ${i + 1}`} value={b.label} onChange={(e) => setButtons((l) => l.map((x, k) => (k === i ? { ...x, label: e.target.value } : x)))} className={inputCls} placeholder="Texto do botão" />
              <input aria-label={`Link do botão ${i + 1}`} value={b.href} onChange={(e) => setButtons((l) => l.map((x, k) => (k === i ? { ...x, href: e.target.value } : x)))} className={inputCls} placeholder="/igrejas" />
            </div>
          ))}
        </div>
        <label className="mt-4 flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={!!hidden.find} onChange={(e) => setHidden({ ...hidden, find: e.target.checked })} className="h-5 w-5" /> Ocultar a seção “Encontre sua comunidade”</label>
      </Card>

      <Card title="Fotos das seções">
        <p className="mb-6 text-sm text-muted">
          Sem foto, a seção mostra uma ilustração. Use só fotos com autorização de quem aparece e com direito de uso. Não atribua identidade de gênero,
          orientação sexual ou história pessoal a quem aparece sem confirmação. Imagens de banco ou de IA não devem ser apresentadas como registros reais da ICM.
        </p>
        <div className="grid gap-8 lg:grid-cols-2">
          {slots.map((s) => (
            <div key={s.id} className="rounded-2xl border border-sand-200 p-4">
              <ImageField name={`img_${s.id}`} label={s.label} initial={initial.images[s.id]?.url} churchId={null} altName={`alt_${s.id}`} initialAlt={initial.images[s.id]?.alt} />
              <p className="mt-2 text-xs text-muted">Sugestão: {s.hint}</p>
            </div>
          ))}
        </div>
      </Card>

      <div className="sticky bottom-0 -mx-4 flex flex-wrap items-center gap-4 border-t border-sand-200 bg-sand-50/95 px-4 py-4 backdrop-blur">
        <button disabled={pending} className="min-h-11 rounded-full bg-violet-600 px-6 font-semibold text-white disabled:opacity-60">{pending ? "Salvando…" : "Salvar"}</button>
        {state.message && <p role="status" className={`text-sm ${state.ok ? "text-[#1D5B3A]" : "text-coral-600"}`}>{state.message}</p>}
      </div>
    </form>
  );
}
