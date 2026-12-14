/* eslint-disable @next/next/no-img-element */
/** Logotipo oficial das Igrejas da Comunidade Metropolitana do Brasil. */
export function LogoMark({ className = "h-10 w-10" }: { className?: string }) {
  return <img src="/brand/simbolo-512.png" alt="" aria-hidden="true" className={`${className} object-contain`} width={40} height={40} />;
}

export function Logo({ light = false, className = "h-11 w-auto" }: { light?: boolean; className?: string }) {
  return (
    <picture>
      <source srcSet={light ? "/brand/logo-horizontal-branco.webp" : "/brand/logo-horizontal.webp"} type="image/webp" />
      <img
        src={light ? "/brand/logo-horizontal-branco.png" : "/brand/logo-horizontal.png"}
        alt="Igrejas da Comunidade Metropolitana do Brasil"
        width={656}
        height={160}
        className={className}
      />
    </picture>
  );
}
