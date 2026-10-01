import type { NextConfig } from 'next';
import withBundleAnalyzer from '@next/bundle-analyzer';

/**
 * ANALYZE=true pnpm build → bundle report (report.html + report.client.html).
 * Cảnh báo (đã verify tại build): @next/bundle-analyzer đọc WEBPACK stats —
 * Next 16 build bằng Turbopack nên plugin không có data → report rỗng/404.
 * Giữ script làm placeholder + dùng `du`-based script (analyze:chunks) thực
 * dụng hơn cho Turbopack. Xem docs/12 (P12 notes) khi thay tool.
 */
const nextConfig: NextConfig = {
  /**
   * Cache Components (Next 16): the `"use cache"` directive + strict rule that
   * every uncached data read must live inside <Suspense>. This turns the
   * cache model from implicit (old default caching) into explicit — the main
   * reason this repo exists. See docs/04-caching-cache-components.md.
   */
  cacheComponents: true,
  /**
   * P12 TRIAL — React Compiler (auto-memoization), Rust port cho Turbopack
   * (babel-plugin-react-compiler vẫn là dep theo yêu cầu của flag).
   * Đo trên cùng máy, .next sạch: baseline 9.1s wall / 5.3s compile →
   * compiler (Rust port) 9.3s wall / 4.8s compile — chênh lệch trong nhiễu
   * đo (Rust port KHÔNG chậm như Babel transform thuần). Quyết định: GIỮ —
   * auto-memoization miễn phí; code đã purity-correct nên không PHỤ THUỘC
   * compiler (gỡ 2 dòng dưới cũng không đổi hành vi).
   *
   * Rust port chỉ hợp Turbopack — pnpm analyze (webpack build) tự tắt.
   */
  reactCompiler: true,
  experimental:
    process.env.TURBOPACK === undefined
      ? undefined
      : { turbopackRustReactCompiler: true },
};

export default withBundleAnalyzer({
  enabled: process.env.ANALYZE === 'true',
})(nextConfig);
