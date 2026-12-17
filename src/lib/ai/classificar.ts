import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { FORMATS, SECTION_CATEGORIES, SECTION_LABELS } from "@/lib/constants";
import { supabaseUrl } from "@/lib/env";

export type Sugestao = { category: string; format: string; excerpt: string; reason: string };
export type ResultadoIA = { ok: true; sugestao: Sugestao } | { ok: false; message: string };

const MODEL = "claude-opus-5-5";
const MAX_CHARS = 60000;

export function iaConfigurada() {
  return !!process.env.ANTHROPIC_API_KEY;
}

/** Só aceita PDFs guardados no próprio Storage do portal. */
function pdfDoPortal(url: string | null | undefined) {
  if (!url) return null;
  try {
    const u = new URL(url);
    const base = new URL(supabaseUrl() ?? "");
    if (u.protocol !== "https:" || u.host !== base.host) return null;
    if (!u.pathname.startsWith("/storage/v1/object/public/")) return null;
    if (!u.pathname.toLowerCase().endsWith(".pdf")) return null;
    return u.toString();
  } catch {
    return null;
  }
}

export async function sugerirClassificacao(input: {
  section: string;
  title: string;
  subtitle?: string | null;
  text: string;
  fileUrl?: string | null;
  videoUrl?: string | null;
}): Promise<ResultadoIA> {
  if (!iaConfigurada()) {
    return { ok: false, message: "A IA ainda não está ligada. Falta a variável ANTHROPIC_API_KEY na Vercel." };
  }
  const categories = SECTION_CATEGORIES[input.section] ?? SECTION_CATEGORIES.biblioteca;
  const catKeys = Object.keys(categories);
  const fmtKeys = Object.keys(FORMATS);
  const pdf = pdfDoPortal(input.fileUrl);
  const text = input.text.slice(0, MAX_CHARS);
  if (!input.title.trim() && text.trim().length < 40 && !pdf) {
    return { ok: false, message: "Escreva o título e o texto (ou anexe o PDF) antes de pedir a sugestão." };
  }

  const lista = (o: Record<string, string>) => Object.entries(o).map(([k, v]) => `- ${k}: ${v}`).join("\n");
  const system =
    "Você ajuda a equipe editorial das Igrejas da Comunidade Metropolitana (ICM) do Brasil, uma igreja cristã inclusiva e afirmativa de pessoas LGBTQIAPN+. " +
    "Sua tarefa é ler uma publicação e classificá-la usando SOMENTE as categorias e formatos existentes no portal. " +
    "Escolha a categoria que melhor descreve o assunto principal. O formato descreve o tipo de material (texto corrido, estudo aprofundado, vídeo, entrevista, podcast ou material para baixar). " +
    "Escreva em português do Brasil, com linguagem inclusiva, acolhedora e respeitosa.";
  const prompt =
    `Seção do portal: ${SECTION_LABELS[input.section] ?? input.section}\n\n` +
    `Categorias possíveis (código: nome):\n${lista(categories)}\n\n` +
    `Formatos possíveis (código: nome):\n${lista(FORMATS)}\n\n` +
    `Responda com:\n- category: o código da categoria\n- format: o código do formato\n- excerpt: um resumo de 1 a 2 frases (até 280 caracteres) para a listagem, fiel ao texto, sem inventar informações\n- reason: uma frase curta explicando a escolha\n\n` +
    `<publicacao>\nTítulo: ${input.title}\n${input.subtitle ? `Subtítulo: ${input.subtitle}\n` : ""}` +
    `${input.videoUrl ? `Tem vídeo: ${input.videoUrl}\n` : ""}${pdf ? "Tem PDF anexado (documento acima).\n" : ""}` +
    `\nTexto:\n${text || "(sem texto no editor)"}\n</publicacao>`;

  const schema = {
    type: "object",
    properties: {
      category: { type: "string", enum: catKeys },
      format: { type: "string", enum: fmtKeys },
      excerpt: { type: "string" },
      reason: { type: "string" },
    },
    required: ["category", "format", "excerpt", "reason"],
    additionalProperties: false,
  };
  const Saida = z.object({
    category: z.enum(catKeys as [string, ...string[]]),
    format: z.enum(fmtKeys as [string, ...string[]]),
    excerpt: z.string(),
    reason: z.string(),
  });

  const client = new Anthropic();
  const pedir = (comPdf: boolean) =>
    client.beta.messages.create({
      model: MODEL,
      max_tokens: 2048,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "low", format: { type: "json_schema", schema } },
      system,
      messages: [
        {
          role: "user",
          content: [
            ...(comPdf && pdf ? [{ type: "document" as const, source: { type: "url" as const, url: pdf } }] : []),
            { type: "text" as const, text: prompt },
          ],
        },
      ],
    });

  try {
    let res;
    try {
      res = await pedir(true);
    } catch (e) {
      // Se o PDF não puder ser lido (muito grande, privado etc.), tenta só com o texto.
      if (pdf && e instanceof Anthropic.BadRequestError) res = await pedir(false);
      else throw e;
    }
    if (res.stop_reason === "refusal") {
      return { ok: false, message: "A IA não conseguiu analisar este conteúdo. Escolha a categoria manualmente." };
    }
    const bloco = res.content.find((b) => b.type === "text");
    const parsed = Saida.safeParse(bloco && "text" in bloco ? JSON.parse(bloco.text) : null);
    if (!parsed.success) return { ok: false, message: "A resposta da IA veio incompleta. Tente de novo." };
    return { ok: true, sugestao: { ...parsed.data, excerpt: parsed.data.excerpt.trim().slice(0, 300) } };
  } catch (e) {
    if (e instanceof Anthropic.AuthenticationError) return { ok: false, message: "A chave da IA (ANTHROPIC_API_KEY) não é válida. Confira na Vercel." };
    if (e instanceof Anthropic.RateLimitError) return { ok: false, message: "A IA está com muitos pedidos agora. Tente de novo em um minuto." };
    if (e instanceof Anthropic.APIError) {
      console.error("IA classificar:", e.status, e.message);
      return { ok: false, message: "A IA não respondeu. Tente de novo em instantes." };
    }
    console.error("IA classificar:", e);
    return { ok: false, message: "Não foi possível obter a sugestão agora." };
  }
}
