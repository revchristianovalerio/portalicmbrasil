const TZ = "America/Sao_Paulo";

export function formatDate(d: string | Date | null | undefined, opts: Intl.DateTimeFormatOptions = { day: "2-digit", month: "long", year: "numeric" }) {
  if (!d) return "";
  return new Intl.DateTimeFormat("pt-BR", { timeZone: TZ, ...opts }).format(new Date(d));
}

export function formatDateTime(d: string | Date | null | undefined) {
  return formatDate(d, { day: "2-digit", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

export function formatTime(d: string | Date) {
  return formatDate(d, { hour: "2-digit", minute: "2-digit" });
}

export function dayParts(d: string | Date) {
  const date = new Date(d);
  return {
    day: formatDate(date, { day: "2-digit" }),
    month: formatDate(date, { month: "short" }).replace(".", ""),
    weekday: formatDate(date, { weekday: "long" }),
  };
}

/** Converte "2026-12-20T19:00" (horário de Brasília) em ISO UTC */
export function brtLocalToISO(local: string | null | undefined) {
  if (!local) return null;
  return new Date(`${local}:00-03:00`).toISOString();
}

/** ISO → valor para <input type="datetime-local"> em horário de Brasília */
export function isoToBrtLocal(iso: string | null | undefined) {
  if (!iso) return "";
  const d = new Date(new Date(iso).getTime() - 3 * 3600 * 1000);
  return d.toISOString().slice(0, 16);
}

export function slugify(s: string) {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function stripHtml(html: string) {
  return html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

export function youtubeId(url?: string | null) {
  if (!url) return null;
  const m = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/);
  return m ? m[1] : null;
}

export function vimeoId(url?: string | null) {
  if (!url) return null;
  const m = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  return m ? m[1] : null;
}
