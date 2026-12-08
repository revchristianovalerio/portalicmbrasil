"use client";
/* eslint-disable @next/next/no-img-element */
import { useRef, useState } from "react";
import { Upload, X } from "lucide-react";
import { uploadFile } from "./upload";
import { inputCls } from "./ui";

/** Campo de imagem (capa, logotipo): envia o arquivo ou aceita um link. */
export function ImageField({ name, label, initial, churchId, altName, initialAlt, accept = "image/*" }: { name: string; label: string; initial?: string | null; churchId: string | null; altName?: string; initialAlt?: string | null; accept?: string }) {
  const [url, setUrl] = useState(initial ?? "");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const ref = useRef<HTMLInputElement>(null);
  const isPdf = accept.includes("pdf");
  return (
    <div className="space-y-2">
      <p className="text-sm font-semibold">{label}</p>
      {url && !isPdf && (
        <div className="relative w-full max-w-sm overflow-hidden rounded-xl border border-sand-200">
          <img src={url} alt="" className="aspect-video w-full object-cover" />
          <button type="button" onClick={() => setUrl("")} className="absolute right-2 top-2 grid h-9 w-9 place-items-center rounded-full bg-white/90" aria-label="Remover imagem"><X className="h-4 w-4" /></button>
        </div>
      )}
      {url && isPdf && <p className="truncate text-sm"><a href={url} target="_blank" rel="noreferrer" className="text-violet-600 underline">{url.split("/").pop()}</a> <button type="button" className="ml-2 text-coral-600 underline" onClick={() => setUrl("")}>remover</button></p>}
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => ref.current?.click()} disabled={busy} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-sand-300 bg-white px-4 text-sm font-semibold hover:border-violet-600 disabled:opacity-60">
          <Upload className="h-4 w-4" aria-hidden /> {busy ? "Enviando…" : isPdf ? "Enviar PDF" : "Enviar foto"}
        </button>
        <input type="url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="ou cole um link https://" className={`${inputCls} min-w-[220px] flex-1`} aria-label={`${label}: link`} />
      </div>
      <input type="hidden" name={name} value={url} />
      <input ref={ref} type="file" accept={accept} className="hidden" onChange={async (e) => {
        const f = e.target.files?.[0];
        e.target.value = "";
        if (!f) return;
        setBusy(true); setErr("");
        try { setUrl((await uploadFile(f, churchId)).url); } catch (x) { setErr((x as Error).message); } finally { setBusy(false); }
      }} />
      {err && <p role="alert" className="text-sm text-coral-600">{err}</p>}
      {altName && (
        <div>
          <label className="mb-1 block text-sm font-semibold" htmlFor={`${name}-alt`}>Descrição da imagem (acessibilidade)</label>
          <input id={`${name}-alt`} name={altName} defaultValue={initialAlt ?? ""} className={inputCls} placeholder="Ex.: Pessoas abraçadas durante a celebração de domingo" />
        </div>
      )}
    </div>
  );
}
