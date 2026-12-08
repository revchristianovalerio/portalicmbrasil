import Link from "next/link";

export const inputCls = "w-full rounded-xl border border-sand-300 bg-white px-3.5 py-2.5 text-base focus:border-violet-600";

export function Field({ label, hint, children, htmlFor }: { label: string; hint?: string; children: React.ReactNode; htmlFor?: string }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1 block text-sm font-semibold text-ink">{label}</label>
      {children}
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  );
}

export function Card({ title, children, actions }: { title?: string; children: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-sand-200 bg-white p-5 sm:p-6">
      {(title || actions) && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          {title && <h2 className="text-lg font-semibold text-navy-900">{title}</h2>}
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}

export function PageTitle({ title, subtitle, action }: { title: string; subtitle?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-3xl font-semibold text-navy-900 sm:text-4xl">{title}</h1>
        {subtitle && <p className="mt-1 text-muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function ButtonLink({ href, children, variant = "primary" }: { href: string; children: React.ReactNode; variant?: "primary" | "ghost" }) {
  return (
    <Link
      href={href}
      className={`inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-sm font-semibold ${variant === "primary" ? "bg-violet-600 text-white hover:bg-violet-700" : "border border-sand-300 bg-white hover:border-navy-900"}`}
    >
      {children}
    </Link>
  );
}

const FLASH: Record<string, string> = {
  salvo: "Alterações salvas.",
  publicado: "Publicado! Já está visível no portal.",
  "enviado-para-aprovacao": "Enviado para aprovação da liderança da igreja.",
  excluido: "Excluído.",
  aprovado: "Conteúdo aprovado e publicado.",
  devolvido: "Conteúdo devolvido como rascunho.",
};
const ERR: Record<string, string> = {
  permissao: "Você não tem permissão para essa ação.",
  excluir: "Não foi possível excluir (talvez você não tenha permissão).",
  proprio: "Você não pode alterar o seu próprio nível de acesso.",
};

export function Flash({ ok, erro }: { ok?: string; erro?: string }) {
  if (!ok && !erro) return null;
  return (
    <p role="status" className={`mb-6 rounded-xl px-4 py-3 text-sm font-medium ${ok ? "bg-[#E3F4EA] text-[#1D5B3A]" : "bg-coral-100 text-coral-600"}`}>
      {ok ? FLASH[ok] ?? "Feito." : ERR[erro!] ?? "Algo deu errado."}
    </p>
  );
}

const STATUS_STYLE: Record<string, string> = {
  draft: "bg-sand-200 text-ink",
  pending: "bg-[#FFF3CD] text-[#7A5600]",
  published: "bg-[#E3F4EA] text-[#1D5B3A]",
  archived: "bg-sand-100 text-muted",
  cancelled: "bg-coral-100 text-coral-600",
  nova: "bg-violet-100 text-violet-700",
  aberta: "bg-violet-100 text-violet-700",
};
export function StatusPill({ status, label }: { status: string; label: string }) {
  return <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLE[status] ?? "bg-sand-200"}`}>{label}</span>;
}
