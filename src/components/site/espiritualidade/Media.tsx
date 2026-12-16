/* eslint-disable @next/next/no-img-element */
import type { ArtKind } from "@/lib/espiritualidade";
import { Art } from "./Art";

/** Mostra a foto enviada pelo painel; sem foto, mostra a ilustração da seção. */
export function Media({ image, art, className = "", priority = false }: { image?: { url: string; alt: string }; art: ArtKind; className?: string; priority?: boolean }) {
  if (image?.url) {
    return (
      <img
        src={image.url}
        alt={image.alt}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        fetchPriority={priority ? "high" : "auto"}
        className={`h-full w-full object-cover ${className}`}
      />
    );
  }
  return <Art kind={art} className={`h-full w-full ${className}`} />;
}
