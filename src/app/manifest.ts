import type { MetadataRoute } from 'next';

/** PWA manifest tối thiểu — manifest.webmanifest served at /manifest.webmanifest. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'NextJsPractise — Next.js 16 learning reference',
    short_name: 'NextJsPractise',
    description:
      'Next.js 16 learning reference + production boilerplate — mọi feature có demo, docs tiếng Việt.',
    start_url: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#6366f1',
    icons: [
      {
        src: '/favicon.ico',
        sizes: 'any',
        type: 'image/x-icon',
      },
    ],
  };
}
