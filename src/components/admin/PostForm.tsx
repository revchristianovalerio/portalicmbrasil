"use client";
import { useActionState, useRef, useState, useTransition } from "react";
import { Sparkles } from "lucide-react";
import { sugerirCategoria } from "@/app/painel/ia-actions";
import { savePost, type ActionState } from "@/app/painel/actions";
import { RichEditor } from "./RichEditor";
import { ImageField } from "./ImageField";
import { Field, inputCls, Card } from "./ui";
import { SECTION_CATEGORIES, SECTION_LABELS, FORMATS } from "@/lib/constants";
import { isoToBrtLocal } from "@/lib/format";

export type ChurchOption = { id: string; name: string; canPublish: boolean; isAdmin: boolean };
export type PostData = {
  id?: string; church_id: string | null; section: string; category: string; format: string; title: string; subtitle: string | null; excerpt: string | null;
  content_html: string; cover_url: string | null; cover_alt: string | null; video_url: string | null; file_url: string | null; author_name: string | null;
  album_id: string | null; status: string; published_at: string | null; is_featured: boolean;
};

export function PostForm({ post, churches, isNational, albums, defaultSection }: { post?: PostData; churches: ChurchOption[]; isNational: boolean; albums: { id: string; title: string; church_id: string | null }[]; defaultSection?: string }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(savePost, {});
  const [churchId, setChurchId] = useState<string | null>(post ? post.church_id : isNational ? null : churches[0]?.id ?? null);
  const [section, setSection] = useState(post?.section ?? (defaultSection && SECTION_CATEGORIES[defaultSection] ? defaultSection : "noticias"));
  const current = churches.find((c) => c.id === churchId);
  const canPublish = isNational || !!current?.canPublish;
  const canFeature = isNational || !!current?.isAdmin;
  const categories = SECTION_CATEGORIES[section];
  const published = post?.status === "published";
  const formRef = useRef<HTMLFormElement>(null);
  const initialCat = (sec: string) => (post?.section === sec ? post.category : Object.keys(SECTION_CATEGORIES[sec])[0]);
  const [category, setCategory] = useState(() => initialCat(section));
  const [format, setFormat] = useState(post?.format ?? "texto");
  const [aiPending, startAi] = useTransition();
  const [aiMsg, setAiMsg] = useState<{ ok: boolean; text: string } | null>(null);

  function changeSection(v: string) {
    setSection(v);
    setCategory(initialCat(v));
    setAiMsg(null);
  }

  function pedirSugestao() {
    const form = formRef.current;
    if (!form) return;
    const fd = new FormData(form);
    const val = (k: string) => String(fd.get(k) ?? "");
    setAiMsg(null);
    startAi(async () => {
      const r = await sugerirCategoria({
        section,
        title: val("title"),
        subtitle: val("subtitle"),
        contentHtml: val("content_html"),
        fileUrl: val("file_url"),
        videoUrl: val("video_url"),
      });
      if (!r.ok) {
        setAiMsg({ ok: false, text: r.message });
        return;
      }
      const sg = r.sugestao;
      if (categories[sg.category]) setCategory(sg.category);
      if (FORMATS[sg.format]) setFormat(sg.format);
      const ex = form.elements.namedItem("excerpt");
      let resumo = "";
      if (ex instanceof HTMLTextAreaElement && !ex.value.trim() && sg.excerpt) {
        ex.value = sg.excerpt;
        resumo = " Também escrevi um resumo, que você pode ajustar.";
      }
      setAiMsg({
        ok: true,
        text: `Sugestão: ${categories[sg.category] ?? sg.category}${section === "biblioteca" ? ` · ${FORMATS[sg.format] ?? sg.format}` : ""}. ${sg.reason}${resumo} Confira antes de publicar.`,
      });
    });
  }

  return (
    <form ref={formRef} action={action} className="grid gap-6 lg:grid-cols-[1fr_320px]">
      {post?.id && <input type="hidden" name="id" value={post.id} />}
      <div className="space-y-6">
        <Card>
          <div className="space-y-4">
            <Field label="Título *" htmlFor="title">
              <input id="title" name="title" required defaultValue={post?.title} className={`${inputCls} font-display text-2xl`} />
            </Field>
            <Field label="Subtítulo" htmlFor="subtitle">
              <input id="subtitle" name="subtitle" defaultValue={post?.subtitle ?? ""} className={inputCls} />
            </Field>
            <Field label="Texto" hint="Use os botões para formatar, inserir fotos, links e vídeos do YouTube.">
              <RichEditor name="content_html" initial={post?.content_html} churchId={churchId} />
            </Field>
            <Field label="Resumo (aparece nos cards e no Google)" htmlFor="excerpt" hint="Se ficar vazio, usamos o começo do texto.">
              <textarea id="excerpt" name="excerpt" rows={2} maxLength={300} defaultValue={post?.excerpt ?? ""} className={inputCls} />
            </Field>
          </div>
        </Card>
        <Card title="Imagem, vídeo e anexos">
          <div className="space-y-5">
            <ImageField name="cover_url" label="Foto de destaque" initial={post?.cover_url} churchId={churchId} altName="cover_alt" initialAlt={post?.cover_alt} />
            <Field label="Link de vídeo (YouTube, Vimeo ou transmissão)" htmlFor="video_url">
              <input id="video_url" name="video_url" type="url" defaultValue={post?.video_url ?? ""} placeholder="https://www.youtube.com/watch?v=…" className={inputCls} />
            </Field>
            <ImageField name="file_url" label="Material para download (PDF)" initial={post?.file_url} churchId={churchId} accept="application/pdf" />
            <Field label="Galeria de fotos (álbum)" htmlFor="album_id" hint="Crie álbuns na Biblioteca de mídia.">
              <select id="album_id" name="album_id" defaultValue={post?.album_id ?? ""} className={inputCls}>
                <option value="">Sem galeria</option>
                {albums.filter((a) => a.church_id === churchId).map((a) => <option key={a.id} value={a.id}>{a.title}</option>)}
              </select>
            </Field>
          </div>
        </Card>
      </div>

      <div className="space-y-6 lg:sticky lg:top-6 lg:self-start">
        <Card title="Publicação">
          <div className="space-y-4">
            <Field label="Publicar em nome de" htmlFor="church_id">
              <select id="church_id" name="church_id" value={churchId ?? ""} onChange={(e) => setChurchId(e.target.value || null)} className={inputCls}>
                {isNational && <option value="">ICM do Brasil (nacional)</option>}
                {churches.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </Field>
            <Field label="Seção do portal" htmlFor="section">
              <select id="section" name="section" value={section} onChange={(e) => changeSection(e.target.value)} className={inputCls}>
                {Object.entries(SECTION_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </Field>
            <Field label="Categoria" htmlFor="category">
              <select id="category" name="category" value={categories[category] ? category : Object.keys(categories)[0]} onChange={(e) => setCategory(e.target.value)} className={inputCls}>
                {Object.entries(categories).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </Field>
            {section === "biblioteca" && (
              <Field label="Formato" htmlFor="format">
                <select id="format" name="format" value={format} onChange={(e) => setFormat(e.target.value)} className={inputCls}>
                  {Object.entries(FORMATS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </Field>
            )}
            <div className="rounded-2xl border border-violet-100 bg-violet-100/40 p-3">
              <button
                type="button"
                onClick={pedirSugestao}
                disabled={aiPending}
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-violet-700 px-4 text-sm font-semibold text-white hover:bg-violet-600 disabled:opacity-60"
              >
                <Sparkles className="h-4 w-4" aria-hidden />
                {aiPending ? "Lendo a publicação…" : "Sugerir categoria com IA"}
              </button>
              <p className="mt-2 text-xs text-muted">A IA lê o título, o texto e o PDF anexado e escolhe entre as categorias já existentes. Você pode mudar a escolha.</p>
              <p aria-live="polite" className={aiMsg ? `mt-2 rounded-xl px-3 py-2 text-sm ${aiMsg.ok ? "bg-white text-navy-900" : "bg-coral-100 text-coral-600"}` : "sr-only"}>
                {aiMsg?.text ?? ""}
              </p>
            </div>
            <Field label="Assinatura" htmlFor="author_name" hint="Ex.: Rev.ª Fulana, Equipe de Comunicação">
              <input id="author_name" name="author_name" defaultValue={post?.author_name ?? ""} className={inputCls} />
            </Field>
            {canPublish && (
              <Field label="Data de publicação" htmlFor="published_at" hint="Deixe vazio para publicar agora. Uma data futura programa a publicação (horário de Brasília).">
                <input id="published_at" name="published_at" type="datetime-local" defaultValue={isoToBrtLocal(post?.published_at)} className={inputCls} />
              </Field>
            )}
            {canFeature && (
              <label className="flex items-center gap-2 text-sm font-medium">
                <input type="checkbox" name="is_featured" defaultChecked={post?.is_featured} className="h-5 w-5 accent-violet-600" /> Destacar na página inicial
              </label>
            )}
          </div>
          {state.message && <p role="alert" className="mt-4 rounded-xl bg-coral-100 px-3 py-2 text-sm text-coral-600">{state.message}</p>}
          <div className="mt-5 grid gap-2">
            {canPublish ? (
              <button name="intent" value="publish" disabled={pending} className="min-h-11 rounded-full bg-violet-600 px-5 font-semibold text-white hover:bg-violet-700 disabled:opacity-60">
                {published ? "Salvar e manter publicado" : "Publicar"}
              </button>
            ) : (
              <button name="intent" value="submit" disabled={pending} className="min-h-11 rounded-full bg-violet-600 px-5 font-semibold text-white hover:bg-violet-700 disabled:opacity-60">
                Enviar para aprovação
              </button>
            )}
            <button name="intent" value="draft" disabled={pending} className="min-h-11 rounded-full border border-sand-300 px-5 font-semibold hover:border-navy-900 disabled:opacity-60">
              {published ? "Despublicar (voltar a rascunho)" : "Salvar rascunho"}
            </button>
            {post?.id && published && (
              <button name="intent" value="archive" disabled={pending} className="min-h-11 rounded-full px-5 text-sm font-semibold text-muted hover:underline">Arquivar</button>
            )}
          </div>
          {!canPublish && <p className="mt-3 text-xs text-muted">Nesta igreja, publicações de editores passam pela aprovação da liderança.</p>}
        </Card>
      </div>
    </form>
  );
}
