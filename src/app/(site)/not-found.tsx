import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-24 text-center">
      <p className="font-display text-7xl font-semibold text-coral-600">404</p>
      <h1 className="font-display mt-4 text-4xl font-semibold text-navy-900">Esta página não foi encontrada</h1>
      <p className="mt-4 text-lg text-muted">Mas você continua sendo bem-vinda, bem-vindo, bem-vinde.</p>
      <Link href="/" className="mt-8 inline-block rounded-full bg-navy-900 px-6 py-3 font-semibold text-white">Voltar ao início</Link>
    </div>
  );
}
