import type { MetadataRoute } from 'next';
import { publicEnv } from '@/lib/env/public';

/** robots.txt — chặn khu private (dashboard/auth/api), trỏ tới sitemap. */
export default function robots(): MetadataRoute.Robots {
  const base = publicEnv.NEXT_PUBLIC_APP_URL;
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/dashboard', '/api', '/sign-in', '/sign-up'],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
  };
}
