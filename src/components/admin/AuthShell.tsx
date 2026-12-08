import Link from "next/link";
import { Logo } from "@/components/site/Logo";

export function AuthShell({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-navy-900 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div aria-hidden className="absolute -left-32 top-1/3 h-96 w-96 rounded-full bg-violet-600/50 blur-3xl" />
        <div aria-hidden className="absolute -bottom-20 right-0 h-80 w-80 rounded-full bg-coral-500/40 blur-3xl" />
        <Link href="/" className="relative"><Logo light /></Link>
        <div className="relative">
          <p className="font-display text-5xl font-semibold leading-tight">Área das igrejas</p>
          <p className="mt-4 max-w-md text-lg text-sand-100">Cada comunidade publica suas notícias, fotos, vídeos e agenda. Uma só comunidade, muitas histórias.</p>
        </div>
        <div className="pride-line relative rounded" />
      </div>
      <main className="flex items-center justify-center bg-sand-50 p-6">
        <div className="w-full max-w-md">
          <Link href="/" className="mb-10 block lg:hidden"><Logo /></Link>
          <h1 className="font-display text-4xl font-semibold text-navy-900">{title}</h1>
          <div className="mt-8">{children}</div>
        </div>
      </main>
    </div>
  );
}
