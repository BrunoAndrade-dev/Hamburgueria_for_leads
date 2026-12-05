import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  poweredByHeader: false,
  reactStrictMode: true,
  devIndicators: false,
  // A API evita a captura vazia do subprocesso do TypeScript neste ambiente.
  experimental: { useTypeScriptCli: false },
};

export default nextConfig;
