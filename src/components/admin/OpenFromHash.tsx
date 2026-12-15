"use client";
import { useEffect } from "react";

/** Abre o bloco <details> cujo id está no endereço (ex.: /painel/paginas#nossa-historia). */
export function OpenFromHash() {
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    const el = id ? document.getElementById(id) : null;
    if (el instanceof HTMLDetailsElement) {
      el.open = true;
      el.scrollIntoView({ block: "start" });
    }
  }, []);
  return null;
}
