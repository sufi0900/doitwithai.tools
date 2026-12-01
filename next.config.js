// next.config.js — Optimized by Apex-CWV (Phase 4: AVIF/WebP Image Pipeline & Immutable Cache-Control Headers)
const path = require("path");

const nextConfig = {
  webpack(config, { isServer }) {
    // Extraction needs DOM parsing, not the optional native canvas adapter.
    // Keep normal imports for CommonJS test runners; bundle the DOM-only build.
    config.resolve.alias = {
      ...config.resolve.alias,
      "linkedom$": require.resolve("linkedom/package.json").replace(/package\.json$/, "worker.js"),
      ...(isServer
        ? {
            "@/features/website-builder/tools/transferred-tool-registry$": path.resolve(
              __dirname,
              "features/website-builder/tools/transferred-tool-registry.server-stub.ts",
            ),
            [path.resolve(
              __dirname,
              "features/website-builder/tools/transferred-tool-registry",
            )]: path.resolve(
              __dirname,
              "features/website-builder/tools/transferred-tool-registry.server-stub.ts",
            ),
            [path.resolve(
              __dirname,
              "features/website-builder/tools/transferred-tool-registry.ts",
            )]: path.resolve(
              __dirname,
              "features/website-builder/tools/transferred-tool-registry.server-stub.ts",
            ),
          }
        : {}),
    };
    if (!isServer) {
      config.module.rules.push({
        test: /[\\/]app[\\/]tools[\\/].+[\\/]page\.tsx$/,
        enforce: "pre",
        use: [
          {
            loader: path.resolve(__dirname, "scripts/strip-client-page-metadata-loader.cjs"),
          },
        ],
      });
    }
    return config;
  },

  async redirects() {
    const registry = require('./features/tool-catalog/registry.json');
    const tools = Array.isArray(registry) ? registry : registry.tools || [];
    return [
      ...tools
        .filter((tool) => tool.status === 'live' && tool.legacyPath)
        .map((tool) => ({
          source: tool.legacyPath,
          destination: `/tools/${tool.slug}`,
          permanent: true,
        })),
      {
        source: '/prompts/meta-description-prompts',
        destination: '/prompts/chatgpt-prompts-for-meta-title-and-meta-description',
        permanent: true,
      },
      {
        source: '/prompts/meta-title-prompts',
        destination: '/prompts/chatgpt-prompts-for-meta-title-and-meta-description',
        permanent: true,
      },
      { source: '/ai-seo-tools', destination: '/tools', permanent: true },
      {
        source: '/tools/categories/seo',
        destination: '/tools/categories/ai-seo',
        permanent: true,
      },
      {
        source: '/download-and-embed',
        destination: '/tools/downloadable-ai-tools',
        permanent: true,
      },
      // Two-Brand Clean Split & Duplicate Writer/Builder Route Consolidation (HTTP 301)
      {
        source: '/tools/ai-content-writer',
        destination: '/ai-content-writer',
        statusCode: 301,
      },
      {
        source: '/tools/ai-article-writer',
        destination: '/ai-content-writer',
        statusCode: 301,
      },
      {
        source: '/tools/ai-blog-writer',
        destination: '/ai-content-writer',
        statusCode: 301,
      },
      {
        source: '/tools/ai-blog-article-writer',
        destination: '/ai-content-writer',
        statusCode: 301,
      },
      {
        source: '/ai-content-writer/automation',
        destination: '/ai-content-writer',
        statusCode: 301,
      },
      {
        source: '/tools/ai-website-builder',
        destination: '/ai-website-builder',
        statusCode: 301,
      },
      {
        source: '/tools/ai-website-builder/:path*',
        destination: '/ai-website-builder',
        statusCode: 301,
      },
      {
        source: '/ai-employee-agency',
        destination: '/studio',
        statusCode: 301,
      },
      {
        source: '/ai-employee-agency/:path*',
        destination: '/studio',
        statusCode: 301,
      },
      {
        source: '/agents',
        destination: '/tools',
        statusCode: 301,
      },
      {
        source: '/agents/:path*',
        destination: '/tools',
        statusCode: 301,
      },
      {
        source: '/chrome-extension',
        destination: '/tools',
        statusCode: 301,
      },
    ];
  },

  async headers() {
    const PUBLIC_HTML_CACHE_HEADERS = [
      {
        key: 'Cache-Control',
        value: 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400',
      },
      {
        key: 'CDN-Cache-Control',
        value: 'public, s-maxage=3600, stale-while-revalidate=86400',
      },
    ];
    const PRIVATE_NO_STORE_HEADERS = [
      {
        key: 'Cache-Control',
        value: 'private, no-store, no-cache, must-revalidate',
      },
      {
        key: 'CDN-Cache-Control',
        value: 'private, no-store',
      },
    ];

    const publicRoutes = [
      '/',
      '/tools',
      '/tools/:path*',
      '/ai-website-builder',
      '/ai-content-writer',
      '/pricing',
      '/prompts',
      '/prompts/:path*',
      '/guides',
      '/guides/:path*',
      '/blogs',
      '/blogs/:path*',
      '/ai-seo',
      '/ai-seo/:path*',
      '/ai-tools',
      '/ai-tools/:path*',
      '/ai-code',
      '/ai-code/:path*',
      '/ai-learn-earn',
      '/ai-learn-earn/:path*',
      '/free-ai-resources',
      '/about',
      '/contact',
      '/faq',
      '/categories',
      '/navigation',
      '/brand-assets',
      '/privacy',
      '/terms-and-conditions',
      '/what-our-ai-tool-can-do',
      '/author/:path*',
      '/c/:path*',
      '/sitemap.xml',
      '/image-sitemap.xml',
    ];

    const privateRoutes = [
      '/studio',
      '/studio/:path*',
      '/ai-website-builder/studio',
      '/ai-website-builder/studio/:path*',
      '/ai-website-builder/custom',
      '/ai-website-builder/custom/:path*',
      '/ai-website-builder/start',
      '/ai-website-builder/claim',
      '/do-it-ai/website-studio',
      '/do-it-ai/website-studio/:path*',
      '/founder-hub',
      '/founder-hub/:path*',
      '/auth',
      '/auth/:path*',
      '/s/:path*',
      '/api/studio/:path*',
      '/api/founder-hub/:path*',
      '/api/website-builder/:path*',
      '/api/projects/:path*',
      '/api/billing/:path*',
      '/api/writer-workspace/:path*',
    ];

    return [
      {
        source: '/images/sanity-archive/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        source: '/icons/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      ...publicRoutes.map((source) => ({
        source,
        headers: PUBLIC_HTML_CACHE_HEADERS,
      })),
      ...privateRoutes.map((source) => ({
        source,
        headers: PRIVATE_NO_STORE_HEADERS,
      })),
    ];
  },

  eslint: {
    ignoreDuringBuilds: true,
  },

  compiler: {
    removeConsole: process.env.NODE_ENV === 'production',
  },

  optimizeFonts: true,

  images: {
    unoptimized: true,
    domains: ['your-sanity-domain.com'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 85, 96, 128, 256, 384],
    formats: ['image/avif', 'image/webp'],
    minimumCacheTTL: 31536000,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'cdn.sanity.io',
        port: '',
      },
    ],
  },

  experimental: {
    webpackBuildWorker: true,
    cpus: 1,
    workerThreads: false,
    serverActions: {
      allowedOrigins: [
        'localhost:3000',
        'doitwithai.tools',
        'www.doitwithai.tools',
        '*.workers.dev',
      ],
    },
  },

  trailingSlash: false,
};

module.exports = nextConfig;
