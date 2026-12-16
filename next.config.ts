import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  experimental: {
    serverActions: { bodySizeLimit: "16mb" },
  },
  async redirects() {
    // A antiga biblioteca ficava em /espiritualidade/<texto>; agora fica em /biblioteca/<texto>.
    return [
      { source: "/espiritualidade/:slug", destination: "/biblioteca/:slug", permanent: true },
      // "Você tem lugar aqui" virou "Você tem um lugar aqui"; os textos antigos ficam em /acolhimento.
      { source: "/voce-tem-lugar-aqui", destination: "/voce-tem-um-lugar-aqui", permanent: true },
      { source: "/voce-tem-lugar-aqui/:slug", destination: "/acolhimento/:slug", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
