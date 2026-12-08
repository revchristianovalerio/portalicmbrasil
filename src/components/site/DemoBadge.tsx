export function DemoBadge({ className = "" }: { className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border border-dashed border-coral-600 bg-coral-100 px-2.5 py-0.5 text-xs font-semibold text-coral-600 ${className}`}
      title="Conteúdo criado apenas para demonstrar o portal. Não é informação institucional real."
    >
      Fictício · demonstração
    </span>
  );
}
