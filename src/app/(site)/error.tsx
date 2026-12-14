"use client";
import Link from "next/link";

export default function Erro({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="mx-auto max-w-2xl px-4 py-24 text-center">
      <h1 className="font-display text-4xl font-semibold text-navy-900">Algo não saiu como esperado</h1>
      <p className="mt-4 text-lg text-muted">Não conseguimos carregar esta página agora. Tente novamente em instantes.</p>
      <div className="mt-8 flex justify-center gap-3">
        <button onClick={reset} className="rounded-full bg-navy-900 px-6 py-3 font-semibold text-white">Tentar de novo</button>
        <Link href="/" className="rounded-full border border-navy-900 px-6 py-3 font-semibold">Página inicial</Link>
      </div>
    </div>
  );
}
