"use client";
import { createClient } from "@/lib/supabase/client";

const MAX_IMAGE_SIDE = 2000;

/** Reduz fotos grandes no navegador antes do envio (economiza dados em conexões lentas). */
async function shrink(file: File): Promise<Blob> {
  if (!file.type.startsWith("image/") || file.type === "image/gif") return file;
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, MAX_IMAGE_SIDE / Math.max(bmp.width, bmp.height));
    if (scale === 1 && file.size < 1.5 * 1024 * 1024) return file;
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    return await new Promise((res) => canvas.toBlob((b) => res(b ?? file), "image/webp", 0.85));
  } catch {
    return file;
  }
}

/** Envia arquivo ao Storage na pasta da igreja (ou "national"). As regras do banco validam a permissão. */
export async function uploadFile(file: File, churchId: string | null) {
  const supabase = createClient();
  const blob = await shrink(file);
  const isWebp = blob !== file;
  const base = file.name.replace(/\.[^.]+$/, "").normalize("NFD").replace(/[^\w-]+/g, "-").toLowerCase().slice(0, 50) || "arquivo";
  const ext = isWebp ? "webp" : (file.name.split(".").pop() ?? "bin").toLowerCase();
  const path = `${churchId ?? "national"}/${crypto.randomUUID().slice(0, 8)}-${base}.${ext}`;
  const { error } = await supabase.storage.from("media").upload(path, blob, { contentType: isWebp ? "image/webp" : file.type, cacheControl: "31536000" });
  if (error) throw new Error(error.message.includes("row-level") ? "Sem permissão para enviar arquivos para esta igreja." : error.message);
  const { data } = supabase.storage.from("media").getPublicUrl(path);
  return { url: data.publicUrl, path };
}
