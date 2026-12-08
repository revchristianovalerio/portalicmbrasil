/* eslint-disable @next/next/no-img-element */

const PALETTES = [
  ["#0E1A3A", "#5F2F8C", "#D8603F"],
  ["#4E2676", "#D8603F", "#F2C94C"],
  ["#17275A", "#3B82F6", "#E77FB3"],
  ["#5F2F8C", "#E9825F", "#F5EFE6"],
  ["#0E1A3A", "#3DAA74", "#F2994A"],
  ["#243A7A", "#8B5CF6", "#E5484D"],
];

function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

/**
 * Imagem de capa. Sem foto cadastrada, desenha uma composição abstrata
 * nas cores da identidade (leve, sem download extra).
 */
export function Cover({
  src,
  alt,
  seed,
  label,
  className = "",
  priority = false,
}: {
  src?: string | null;
  alt?: string | null;
  seed: string;
  label?: string;
  className?: string;
  priority?: boolean;
}) {
  if (src) {
    return (
      <img
        src={src}
        alt={alt ?? ""}
        className={`h-full w-full object-cover ${className}`}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        fetchPriority={priority ? "high" : "auto"}
      />
    );
  }
  const h = hash(seed);
  const [a, b, c] = PALETTES[h % PALETTES.length];
  const r1 = 30 + (h % 40);
  const x1 = 20 + (h % 60);
  const x2 = 100 - ((h >> 3) % 50);
  return (
    <div className={`relative h-full w-full overflow-hidden ${className}`} role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <svg viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
        <rect width="160" height="100" fill={a} />
        <circle cx={x1} cy="78" r={r1} fill={b} opacity=".85" />
        <circle cx={x2} cy="22" r={r1 * 0.7} fill={c} opacity=".75" />
        <path d={`M0 ${60 + (h % 20)} Q 80 ${20 + (h % 30)} 160 ${55 + (h % 25)} V100 H0Z`} fill={a} opacity=".35" />
        <circle cx={140 - (h % 30)} cy={80 - (h % 20)} r="6" fill="#FBF8F3" opacity=".5" />
      </svg>
    </div>
  );
}
