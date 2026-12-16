"use client";
import { useActionState, startTransition } from "react";
import { saveSpirituality, type ActionState } from "@/app/painel/actions";
import { ImageField } from "./ImageField";
import { Card, Field, inputCls } from "./ui";

export function SpiritualityForm({ phrases, images, slots }: { phrases: string[]; images: Record<string, { url: string; alt: string }>; slots: { id: string; label: string; hint: string }[] }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(saveSpirituality, {});
  return (
    <form
      className="space-y-6"
      onSubmit={(e) => {
        // Envia sem limpar o formulário, para não perder o que foi digitado se algo precisar de correção.
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        startTransition(() => action(fd));
      }}
    >
      <Card title="Palavras para florescer">
        <Field label="Frases (uma por linha)" htmlFor="phrases" hint="Elas se alternam no site, nesta ordem.">
          <textarea id="phrases" name="phrases" rows={10} defaultValue={phrases.join("\n")} className={`${inputCls} leading-relaxed`} />
        </Field>
      </Card>
      <Card title="Fotos das seções">
        <p className="mb-6 text-sm text-muted">
          Sem foto, a seção mostra uma ilustração. Use só fotos com autorização de quem aparece nelas e com direito de uso.
          Imagens de banco ou feitas por inteligência artificial não devem ser apresentadas como registros reais da ICM.
        </p>
        <div className="grid gap-8 lg:grid-cols-2">
          {slots.map((s) => (
            <div key={s.id} className="rounded-2xl border border-sand-200 p-4">
              <ImageField name={`img_${s.id}`} label={s.label} initial={images[s.id]?.url} churchId={null} altName={`alt_${s.id}`} initialAlt={images[s.id]?.alt} />
              <p className="mt-2 text-xs text-muted">Sugestão: {s.hint}</p>
            </div>
          ))}
        </div>
      </Card>
      {state.message && <p role="status" className={`text-sm ${state.ok ? "text-[#1D5B3A]" : "text-coral-600"}`}>{state.message}</p>}
      <button disabled={pending} className="min-h-11 rounded-full bg-violet-600 px-6 font-semibold text-white disabled:opacity-60">{pending ? "Salvando…" : "Salvar"}</button>
    </form>
  );
}
