import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  /**
   * Cache Components (Next 16): the `"use cache"` directive + strict rule that
   * every uncached data read must live inside <Suspense>. This turns the
   * cache model from implicit (old default caching) into explicit — the main
   * reason this repo exists. See docs/04-caching-cache-components.md.
   */
  cacheComponents: true,
};

export default nextConfig;
