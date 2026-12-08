/** Marca provisória (substituir pelo logotipo oficial da ICM Brasil). */
export function LogoMark({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <circle cx="24" cy="24" r="23" fill="#0E1A3A" stroke="#F5EFE6" strokeOpacity=".25" strokeWidth="1.5" />
      <path d="M24 9c5 6 9 10.5 9 16.5A9 9 0 0 1 24 35a9 9 0 0 1-9-9.5C15 19.5 19 15 24 9Z" fill="#D8603F" />
      <path d="M24 18c2.8 3.4 5 6 5 9.2A5 5 0 0 1 24 32a5 5 0 0 1-5-4.8c0-3.2 2.2-5.8 5-9.2Z" fill="#7A45AD" />
      <path d="M13 38c3.2-2.2 7-3.4 11-3.4S31.8 35.8 35 38" stroke="#F5EFE6" strokeWidth="2.4" strokeLinecap="round" fill="none" />
    </svg>
  );
}

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="flex items-center gap-3">
      <LogoMark />
      <span className="leading-none">
        <span className={`font-display block text-xl font-semibold tracking-tight ${light ? "text-white" : "text-navy-900"}`}>ICM Brasil</span>
        <span className={`block text-[11px] uppercase tracking-[0.14em] ${light ? "text-sand-200" : "text-muted"}`}>Comunidade Metropolitana</span>
      </span>
    </span>
  );
}
