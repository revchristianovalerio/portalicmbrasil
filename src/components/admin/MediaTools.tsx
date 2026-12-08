"use client";
import { useActionState, useState } from "react";
import { useRouter } from "next/navigation";
import { Upload } from "lucide-react";
import { uploadFile } from "./upload";
import { saveMediaItem, createAlbum, type ActionState } from "@/app/painel/actions";
import { inputCls, Field } from "./ui";

export function MediaUploader({ churchId, albums }: { churchId: string | null; albums: { id: string; title: string }[] }) {
  const router = useRouter();
  const [album, setAlbum] = useState("");
  const [progress, setProgress] = useState<string>("");
  const [busy, setBusy] = useState(false);
  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    let done = 0;
    const errors: string[] = [];
    for (const file of Array.from(files)) {
      setProgress(`Enviando ${done + 1} de ${files.length}…`);
      try {
        const { url, path } = await uploadFile(file, churchId);
        const fd = new FormData();
        fd.set("church_id", churchId ?? "");
        fd.set("kind", file.type === "application/pdf" ? "document" : "image");
        fd.set("url", url);
        fd.set("storage_path", path);
        fd.set("title", file.name);
        if (album) fd.set("album_id", album);
        const r = await saveMediaItem({}, fd);
        if (!r.ok) errors.push(r.message ?? file.name);
      } catch (e) {
        errors.push(`${file.name}: ${(e as Error).message}`);
      }
      done++;
    }
    setBusy(false);
    setProgress(errors.length ? `Concluído com erros: ${errors.join("; ")}` : `${done} arquivo(s) enviado(s). Lembre-se de descrever as fotos abaixo.`);
    router.refresh();
  }
  return (
    <div className="space-y-3">
      <Field label="Guardar no álbum" htmlFor="up-album">
        <select id="up-album" value={album} onChange={(e) => setAlbum(e.target.value)} className={inputCls}>
          <option value="">Sem álbum</option>
          {albums.map((a) => <option key={a.id} value={a.id}>{a.title}</option>)}
        </select>
      </Field>
      <label className={`flex min-h-32 cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-sand-300 bg-sand-50 p-6 text-center hover:border-violet-600 ${busy ? "opacity-60" : ""}`}>
        <Upload className="h-8 w-8 text-violet-600" aria-hidden />
        <span className="font-semibold">Escolher fotos ou PDFs</span>
        <span className="text-xs text-muted">JPG, PNG, WebP ou PDF até 15 MB. Fotos grandes são reduzidas automaticamente.</span>
        <input type="file" multiple accept="image/*,application/pdf" className="sr-only" disabled={busy} onChange={(e) => onFiles(e.target.files)} />
      </label>
      {progress && <p role="status" className="text-sm text-muted">{progress}</p>}
    </div>
  );
}

export function VideoLinkForm({ churchId, albums }: { churchId: string | null; albums: { id: string; title: string }[] }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(saveMediaItem, {});
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="church_id" value={churchId ?? ""} />
      <input type="hidden" name="kind" value="video" />
      <Field label="Link do vídeo (YouTube, Vimeo, Instagram, Facebook)" htmlFor="v-url"><input id="v-url" name="url" type="url" required className={inputCls} /></Field>
      <Field label="Título" htmlFor="v-title"><input id="v-title" name="title" className={inputCls} /></Field>
      <select name="album_id" className={inputCls} aria-label="Álbum"><option value="">Sem álbum</option>{albums.map((a) => <option key={a.id} value={a.id}>{a.title}</option>)}</select>
      {state.message && <p role="status" className={`text-sm ${state.ok ? "text-[#1D5B3A]" : "text-coral-600"}`}>{state.message}</p>}
      <button disabled={pending} className="min-h-11 rounded-full bg-navy-900 px-5 font-semibold text-white disabled:opacity-60">Adicionar vídeo</button>
    </form>
  );
}

export function AlbumForm({ churchId }: { churchId: string | null }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(createAlbum, {});
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="church_id" value={churchId ?? ""} />
      <Field label="Nome do álbum" htmlFor="a-title"><input id="a-title" name="title" required className={inputCls} placeholder="Ex.: Celebração de Natal 2026" /></Field>
      <Field label="Descrição" htmlFor="a-desc"><input id="a-desc" name="description" className={inputCls} /></Field>
      {state.message && <p role="status" className={`text-sm ${state.ok ? "text-[#1D5B3A]" : "text-coral-600"}`}>{state.message}</p>}
      <button disabled={pending} className="min-h-11 rounded-full border border-navy-900 px-5 font-semibold disabled:opacity-60">Criar álbum</button>
    </form>
  );
}
