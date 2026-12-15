"use client";
import { useEditor, EditorContent, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import Youtube from "@tiptap/extension-youtube";
import { Placeholder } from "@tiptap/extensions";
import { useRef, useState } from "react";
import { Bold, Italic, Heading2, Heading3, List, ListOrdered, Quote, Link2, ImagePlus, PlaySquare as YoutubeIcon, Undo2, Redo2, Minus, Milestone } from "lucide-react";
import { Timeline, TimelineItem, insertMilestone } from "./timeline";
import { uploadFile } from "./upload";

function Btn({ on, active, label, children, disabled }: { on: () => void; active?: boolean; label: string; children: React.ReactNode; disabled?: boolean }) {
  return (
    <button type="button" onClick={on} disabled={disabled} aria-label={label} title={label} aria-pressed={active}
      className={`grid h-10 w-10 place-items-center rounded-lg ${active ? "bg-violet-100 text-violet-700" : "hover:bg-sand-100"} disabled:opacity-40`}>
      {children}
    </button>
  );
}

function Toolbar({ editor, churchId }: { editor: Editor; churchId: string | null }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const c = () => editor.chain().focus();
  return (
    <div className="sticky top-0 z-10 flex flex-wrap gap-0.5 border-b border-sand-200 bg-white p-1.5" role="toolbar" aria-label="Formatação do texto">
      <Btn label="Negrito" on={() => c().toggleBold().run()} active={editor.isActive("bold")}><Bold className="h-4 w-4" /></Btn>
      <Btn label="Itálico" on={() => c().toggleItalic().run()} active={editor.isActive("italic")}><Italic className="h-4 w-4" /></Btn>
      <Btn label="Subtítulo" on={() => c().toggleHeading({ level: 2 }).run()} active={editor.isActive("heading", { level: 2 })}><Heading2 className="h-4 w-4" /></Btn>
      <Btn label="Subtítulo menor" on={() => c().toggleHeading({ level: 3 }).run()} active={editor.isActive("heading", { level: 3 })}><Heading3 className="h-4 w-4" /></Btn>
      <Btn label="Lista" on={() => c().toggleBulletList().run()} active={editor.isActive("bulletList")}><List className="h-4 w-4" /></Btn>
      <Btn label="Lista numerada" on={() => c().toggleOrderedList().run()} active={editor.isActive("orderedList")}><ListOrdered className="h-4 w-4" /></Btn>
      <Btn label="Citação" on={() => c().toggleBlockquote().run()} active={editor.isActive("blockquote")}><Quote className="h-4 w-4" /></Btn>
      <Btn label="Linha divisória" on={() => c().setHorizontalRule().run()}><Minus className="h-4 w-4" /></Btn>
      <Btn label="Inserir link" active={editor.isActive("link")} on={() => {
        const prev = editor.getAttributes("link").href as string | undefined;
        const url = window.prompt("Endereço do link (deixe vazio para remover):", prev ?? "https://");
        if (url === null) return;
        if (!url || url === "https://") c().unsetLink().run();
        else c().extendMarkRange("link").setLink({ href: url }).run();
      }}><Link2 className="h-4 w-4" /></Btn>
      <Btn label={busy ? "Enviando imagem…" : "Inserir imagem"} disabled={busy} on={() => fileRef.current?.click()}><ImagePlus className="h-4 w-4" /></Btn>
      <Btn label="Inserir vídeo do YouTube" on={() => {
        const url = window.prompt("Cole o link do vídeo do YouTube:");
        if (url) c().setYoutubeVideo({ src: url }).run();
      }}><YoutubeIcon className="h-4 w-4" /></Btn>
      <Btn label="Adicionar marco à linha do tempo" active={editor.isActive("timelineItem")} on={() => {
        const year = window.prompt("Ano do marco (ex.: 2024):");
        if (!year) return;
        const title = window.prompt("Título do marco:") ?? "";
        insertMilestone(editor, year.trim(), title.trim() || "Novo marco");
      }}><Milestone className="h-4 w-4" /></Btn>
      <span className="mx-1 w-px bg-sand-200" aria-hidden />
      <Btn label="Desfazer" on={() => c().undo().run()}><Undo2 className="h-4 w-4" /></Btn>
      <Btn label="Refazer" on={() => c().redo().run()}><Redo2 className="h-4 w-4" /></Btn>
      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={async (e) => {
        const file = e.target.files?.[0];
        e.target.value = "";
        if (!file) return;
        const alt = window.prompt("Descreva a imagem para pessoas que usam leitores de tela (texto alternativo):") ?? "";
        setBusy(true);
        try {
          const { url } = await uploadFile(file, churchId);
          c().setImage({ src: url, alt }).run();
        } catch (err) {
          alert((err as Error).message);
        } finally {
          setBusy(false);
        }
      }} />
    </div>
  );
}

export function RichEditor({ name, initial, churchId, placeholder = "Escreva aqui…" }: { name: string; initial?: string; churchId: string | null; placeholder?: string }) {
  const [html, setHtml] = useState(initial ?? "");
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({ heading: { levels: [2, 3] }, link: { openOnClick: false, autolink: true } }),
      Image,
      Timeline,
      TimelineItem,
      Youtube.configure({ nocookie: true, modestBranding: true }),
      Placeholder.configure({ placeholder }),
    ],
    content: initial ?? "",
    editorProps: { attributes: { class: "prose-icm", "aria-label": "Texto da publicação", "aria-multiline": "true", role: "textbox" } },
    onUpdate: ({ editor }) => setHtml(editor.getHTML()),
  });
  return (
    <div className="editor-content overflow-hidden rounded-xl border border-sand-300 bg-white focus-within:border-violet-600">
      {editor && <Toolbar editor={editor} churchId={churchId} />}
      <EditorContent editor={editor} />
      <input type="hidden" name={name} value={html} />
    </div>
  );
}
