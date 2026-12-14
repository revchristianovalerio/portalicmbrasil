/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { FileText, PlayCircle, Trash2 } from "lucide-react";
import { requireSession, editableChurches } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { PageTitle, Card, inputCls } from "@/components/admin/ui";
import { MediaUploader, VideoLinkForm, AlbumForm } from "@/components/admin/MediaTools";
import { updateMediaItem, deleteMediaItem } from "../actions";
import { youtubeId } from "@/lib/format";

export const metadata = { title: "Biblioteca de mídia" };

export default async function Midia({ searchParams }: { searchParams: Promise<{ igreja?: string; album?: string; tipo?: string }> }) {
  const sp = await searchParams;
  const s = await requireSession();
  const churches = await editableChurches(s);
  const churchId = sp.igreja === "nacional" ? null : sp.igreja ?? (s.isNational ? null : churches[0]?.id ?? null);
  const supabase = await createClient();
  const albumsQ = supabase.from("media_albums").select("id, title").order("created_at", { ascending: false });
  let itemsQ = supabase.from("media_items").select("id, kind, url, title, caption, alt, album_id, created_at").order("created_at", { ascending: false }).limit(120);
  const [{ data: albums }, { data: items }] = await Promise.all([
    churchId ? albumsQ.eq("church_id", churchId) : albumsQ.is("church_id", null),
    (() => {
      itemsQ = churchId ? itemsQ.eq("church_id", churchId) : itemsQ.is("church_id", null);
      if (sp.album) itemsQ = itemsQ.eq("album_id", sp.album);
      if (sp.tipo) itemsQ = itemsQ.eq("kind", sp.tipo);
      return itemsQ;
    })(),
  ]);
  const base = `/painel/midia?igreja=${churchId ?? "nacional"}`;
  return (
    <>
      <PageTitle title="Biblioteca de mídia" subtitle="Fotos, álbuns, vídeos e documentos da sua comunidade." />
      {(s.isNational || churches.length > 1) && (
        <form className="mb-6 flex gap-2">
          <select name="igreja" defaultValue={churchId ?? "nacional"} aria-label="Igreja" className={`${inputCls} w-auto`}>
            {s.isNational && <option value="nacional">ICM do Brasil (nacional)</option>}
            {churches.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <button className="min-h-11 rounded-full bg-navy-900 px-5 font-semibold text-white">Trocar</button>
        </form>
      )}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card title="Enviar arquivos"><MediaUploader churchId={churchId} albums={albums ?? []} /></Card>
        <Card title="Adicionar vídeo"><VideoLinkForm churchId={churchId} albums={albums ?? []} /></Card>
        <Card title="Novo álbum"><AlbumForm churchId={churchId} /></Card>
      </div>
      <div className="mt-8 flex flex-wrap gap-2 text-sm">
        <Link href={base} className={`rounded-full px-4 py-2 font-semibold ${!sp.album && !sp.tipo ? "bg-navy-900 text-white" : "bg-white"}`}>Tudo</Link>
        <Link href={`${base}&tipo=image`} className={`rounded-full px-4 py-2 font-semibold ${sp.tipo === "image" ? "bg-navy-900 text-white" : "bg-white"}`}>Fotos</Link>
        <Link href={`${base}&tipo=video`} className={`rounded-full px-4 py-2 font-semibold ${sp.tipo === "video" ? "bg-navy-900 text-white" : "bg-white"}`}>Vídeos</Link>
        <Link href={`${base}&tipo=document`} className={`rounded-full px-4 py-2 font-semibold ${sp.tipo === "document" ? "bg-navy-900 text-white" : "bg-white"}`}>Documentos</Link>
        {(albums ?? []).map((a) => <Link key={a.id} href={`${base}&album=${a.id}`} className={`rounded-full px-4 py-2 font-semibold ${sp.album === a.id ? "bg-violet-600 text-white" : "bg-violet-100 text-violet-700"}`}>📁 {a.title}</Link>)}
      </div>
      <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {(items ?? []).map((m) => {
          const yt = m.kind === "video" ? youtubeId(m.url) : null;
          return (
            <li key={m.id} className="overflow-hidden rounded-2xl border border-sand-200 bg-white">
              <div className="grid aspect-video place-items-center bg-sand-100">
                {m.kind === "image" && <img src={m.url} alt={m.alt ?? ""} className="h-full w-full object-cover" loading="lazy" />}
                {m.kind === "video" && (yt ? <img src={`https://i.ytimg.com/vi/${yt}/hqdefault.jpg`} alt="" className="h-full w-full object-cover" loading="lazy" /> : <PlayCircle className="h-10 w-10 text-violet-600" aria-hidden />)}
                {m.kind === "document" && <FileText className="h-10 w-10 text-violet-600" aria-hidden />}
              </div>
              <form action={updateMediaItem} className="space-y-2 p-3">
                <input type="hidden" name="id" value={m.id} />
                <input name="title" defaultValue={m.title ?? ""} aria-label="Título" placeholder="Título" className={`${inputCls} text-sm`} />
                {m.kind === "image" && <input name="alt" defaultValue={m.alt ?? ""} aria-label="Descrição para acessibilidade" placeholder="Descrição da imagem (acessibilidade)" className={`${inputCls} text-sm ${!m.alt ? "border-coral-500" : ""}`} />}
                <input name="caption" defaultValue={m.caption ?? ""} aria-label="Legenda" placeholder="Legenda" className={`${inputCls} text-sm`} />
                <select name="album_id" defaultValue={m.album_id ?? ""} aria-label="Álbum" className={`${inputCls} text-sm`}>
                  <option value="">Sem álbum</option>{(albums ?? []).map((a) => <option key={a.id} value={a.id}>{a.title}</option>)}
                </select>
                <div className="flex items-center justify-between">
                  <button className="rounded-full bg-violet-600 px-4 py-2 text-sm font-semibold text-white">Salvar</button>
                  <a href={m.url} target="_blank" rel="noreferrer" className="text-xs text-violet-600 underline">abrir</a>
                </div>
              </form>
              <form action={deleteMediaItem} className="border-t border-sand-200 px-3 py-2">
                <input type="hidden" name="id" value={m.id} />
                <button className="inline-flex items-center gap-1 text-xs font-semibold text-coral-600 hover:underline"><Trash2 className="h-3.5 w-3.5" aria-hidden />Excluir</button>
              </form>
            </li>
          );
        })}
      </ul>
      {!items?.length && <p className="mt-6 rounded-2xl border border-dashed border-sand-300 p-8 text-center text-muted">Nenhum arquivo ainda.</p>}
    </>
  );
}
