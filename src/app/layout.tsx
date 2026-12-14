import type { Metadata, Viewport } from "next";
import { Fraunces, Inter } from "next/font/google";
import "./globals.css";
import { SITE } from "@/lib/constants";
import { supabasePublishableKey, supabaseUrl } from "@/lib/env";

const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces", display: "swap", axes: ["SOFT", "opsz"] });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.name} — Fé que acolhe. Amor que transforma.`, template: `%s · ${SITE.name}` },
  description:
    "Igrejas da Comunidade Metropolitana do Brasil: uma comunidade cristã radicalmente inclusiva, onde todas as pessoas podem viver sua espiritualidade com liberdade, dignidade e inteireza.",
  openGraph: { type: "website", locale: "pt_BR", siteName: SITE.fullName, images: ["/brand/logo-vertical.png"] },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = { themeColor: "#0E1A3A", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" data-scroll-behavior="smooth" className={`${fraunces.variable} ${inter.variable}`}>
      <body className="min-h-dvh">
        {/* Endereço e chave publicável (protegida pelo RLS) entregues pelo servidor ao navegador. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `window.__ICM_CFG__=${JSON.stringify({ url: supabaseUrl(), key: supabasePublishableKey() }).replace(/</g, "\\u003c")}`,
          }}
        />
        {children}
      </body>
    </html>
  );
}
