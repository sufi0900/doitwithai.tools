// next.config.js — Optimized by Apex-CWV (Phase 4: AVIF/WebP Image Pipeline & Immutable Cache-Control Headers)
const path = require("path");

const nextConfig = {
  webpack(config, { isServer, webpack }) {
    // Extraction needs DOM parsing, not the optional native canvas adapter.
    // Keep normal imports for CommonJS test runners; bundle the DOM-only build.
    config.resolve.alias = {
      ...config.resolve.alias,
      "linkedom$": require.resolve("linkedom/package.json").replace(/package\.json$/, "worker.js"),
      ...(isServer
        ? {
            "happy-dom": false,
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
    if (isServer && webpack?.DefinePlugin) {
      config.plugins.push(
        new webpack.DefinePlugin({
          "process.env.__BUILD_SUPABASE_URL__": JSON.stringify(
            process.env.NEXT_PUBLIC_SUPABASE_URL || "",
          ),
          "process.env.__BUILD_SUPABASE_PUBLISHABLE_KEY__": JSON.stringify(
            process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || "",
          ),
          "process.env.__BUILD_SUPABASE_ANON_KEY__": JSON.stringify(
            process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "",
          ),
        }),
      );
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
        destination: '/studio',
        statusCode: 301,
      },
      {
        source: '/tools/ai-website-builder/:path*',
        destination: '/studio',
        statusCode: 301,
      },
      {
        source: '/ai-website-builder',
        destination: '/studio',
        statusCode: 301,
      },
      {
        source: '/ai-website-builder/:path*',
        destination: '/studio',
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
      // Cloudflare R2 static media redirects (direct browser-to-R2 CDN fetch; bypasses OpenNext external rewrite proxy)
      ...(() => {
        const assetOrigin = (process.env.NEXT_PUBLIC_ASSET_ORIGIN || 'https://assets.doitwithai.tools').replace(/\/+$/, '');
        return [
          { source: '/images/:path*', destination: `${assetOrigin}/images/:path*`, statusCode: 308 },
          { source: '/hero/:path*', destination: `${assetOrigin}/hero/:path*`, statusCode: 308 },
          { source: '/downloads/:path*', destination: `${assetOrigin}/downloads/:path*`, statusCode: 308 },
          { source: '/visual-studio/:path*', destination: `${assetOrigin}/visual-studio/:path*`, statusCode: 308 },
          {
            source: '/prompts/:path(.*\\.(?:png|jpe?g|webp|avif|gif|svg|ico|mp4|webm))',
            destination: `${assetOrigin}/prompts/:path`,
            statusCode: 308,
          },
        ];
      })(),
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
    const publicRoutes = [
      '/',
      '/tools',
      '/tools/:path*',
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
      '/case-studies',
      '/case-studies/:path*',
      '/digital-marketing-ai-glossary',
      '/social-media-marketing',
      '/social-media-marketing/:path*',
      '/social-tracker/:path*',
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
      {
        source: '/pdfs/doitwithai-2027-digital-marketing-ai-glossary.pdf',
        headers: [
          {
            key: 'Content-Type',
            value: 'application/pdf',
          },
          {
            key: 'Link',
            value: '<https://doitwithai.tools/digital-marketing-ai-glossary>; rel="canonical"',
          },
          {
            key: 'X-Robots-Tag',
            value: 'index, follow',
          },
          {
            key: 'Cache-Control',
            value: 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800',
          },
        ],
      },
      {
        source: '/embed/growth/:path*',
        headers: [
          {
            key: 'X-Robots-Tag',
            value: 'noindex, nofollow',
          },
          {
            key: 'Content-Security-Policy',
            value: 'frame-ancestors *',
          },
          {
            key: 'Cache-Control',
            value: 'public, max-age=60, s-maxage=300, stale-while-revalidate=900',
          },
        ],
      },
      {
        source: '/embed/growth.js',
        headers: [
          {
            key: 'Content-Type',
            value: 'application/javascript; charset=utf-8',
          },
          {
            key: 'Access-Control-Allow-Origin',
            value: '*',
          },
          {
            key: 'Cache-Control',
            value: 'public, max-age=300, s-maxage=3600, stale-while-revalidate=86400',
          },
        ],
      },
      ...publicRoutes.map((source) => ({
        source,
        headers: PUBLIC_HTML_CACHE_HEADERS,
      })),
      // Private & API routes receive Cache-Control, CDN-Cache-Control, and X-Robots-Tag
      // from middleware.ts (NOINDEX_HEADERS) as the single authoritative source to avoid
      // duplicate Cache-Control headers.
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
      {
        protocol: 'https',
        hostname: 'assets.doitwithai.tools',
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
