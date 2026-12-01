/** @type {import('next').NextConfig} */

const isDev = process.env.NODE_ENV === "development";

const nextConfig = {
  reactStrictMode: true,
  basePath: "/zhcl",
  distDir: "zhcl",
  trailingSlash: true, // ⭐ 关键：导出为 about/index.html 而非 about.html
  output: isDev ? "standalone" : "export", // 13.4+ 推荐：build 时直接产出 out/，
  images: { unoptimized: true }, // 静态导出必须（如果原来 export 能过就说明已配，保留）
  typescript: {
    // !! WARN !!
    // Dangerously allow production builds to successfully complete even if
    // your project has type errors.
    // !! WARN !!
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  transpilePackages: ["ahooks"],
  images: {
    unoptimized: true,
  },
  publicRuntimeConfig: {
    basePath: "/zhcl",
  },

  ...(isDev
    ? {
        async rewrites() {
          return {
            fallback: [
              {
                source: "/:path*",
                destination: `http://115.175.21.89/:path*`,
                // destination: `http://123.60.88.8/:path*`,
                basePath: false,
              },
            ],
          };
        },
      }
    : {}),
};

module.exports = nextConfig;
