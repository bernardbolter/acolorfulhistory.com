import createNextIntlPlugin from 'next-intl/plugin'

const withNextIntl = createNextIntlPlugin()

const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https' as const,
        hostname: 'bernardbolter.com',
      },
      {
        protocol: 'https' as const,
        hostname: 'images.bernardbolter.com',
      },
      {
        protocol: 'https' as const,
        hostname: 'pub-6a869efbfec4404396a52a3b7056bfc7.r2.dev',
      },
    ],
  },
  /**
   * Phase 4a — permanent rename. next.config redirects (not a locale page +
   * next-intl redirect) so /en, /de and the unprefixed path all get HTTP 308
   * before the catch-all artwork slug route can claim `neighborhood`.
   */
  async redirects() {
    return [
      {
        source: '/:locale(en|de)/neighborhood',
        destination: '/:locale/commissions',
        permanent: true,
      },
      {
        source: '/neighborhood',
        destination: '/commissions',
        permanent: true,
      },
      {
        source: '/:locale(en|de)/series',
        destination: '/:locale',
        permanent: true,
      },
      {
        source: '/series',
        destination: '/',
        permanent: true,
      },
      {
        source: '/:locale(en|de)/store',
        destination: '/:locale/shop',
        permanent: true,
      },
      {
        source: '/store',
        destination: '/shop',
        permanent: true,
      },
      {
        source: '/:locale(en|de)/paintings',
        destination: '/:locale',
        permanent: true,
      },
      {
        source: '/paintings',
        destination: '/',
        permanent: true,
      },
    ]
  },
}

export default withNextIntl(nextConfig)
