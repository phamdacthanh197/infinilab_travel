import createNextIntlPlugin from 'next-intl/plugin';
import type { NextConfig } from 'next';

const withNextIntl = createNextIntlPlugin();

const nextConfig: NextConfig = {
  basePath: process.env.BASEPATH,
  // output: 'export',
  // trailingSlash: true,
  // images: {
  //   unoptimized: true
  // },
  redirects: async () => {
    return [
      {
        source: '/',
        destination: '/dashboard',
        permanent: true,
        locale: false
      }
    ]
  }
}

export default withNextIntl(nextConfig);
