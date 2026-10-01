/**
 * Single source of truth cho mọi demo của app.
 * Landing page hiển thị subset nổi bật; /demos render toàn bộ.
 * `ready: false` = route chưa build đến (check FEATURES.md phase tương ứng).
 */
export type DemoEntry = {
  href: string;
  title: string;
  description: string;
  tags: string[];
  phase: string;
  ready: boolean;
};

export const DEMO_CATALOG: DemoEntry[] = [
  {
    href: '/demos/rsc-vs-client',
    title: 'RSC vs Client Components',
    description:
      'Server Component fetch data trực tiếp trên server, Client Component có tương tác — ranh giới serialization.',
    tags: ['RSC', 'use client'],
    phase: 'P3',
    ready: true,
  },
  {
    href: '/demos/errors',
    title: 'Error & Not-found Boundaries',
    description:
      'error.tsx với reset, not-found.tsx, global-error.tsx — xử lý lỗi theo tầng route.',
    tags: ['error.tsx', 'notFound()'],
    phase: 'P3',
    ready: true,
  },
  {
    href: '/blog',
    title: 'Caching & ISR (blog)',
    description:
      'Static + ISR + use cache + revalidateTag/updateTag — 4 tầng cache của Next.js trên một trang thật.',
    tags: ['ISR', 'use cache', 'revalidateTag'],
    phase: 'P3',
    ready: true,
  },
  {
    href: '/dashboard/posts',
    title: 'Server Actions + Forms',
    description:
      'CRUD bằng server actions: useActionState, useFormStatus, useOptimistic, RHF + zod chung schema 2 phía.',
    tags: ['actions', 'RHF', 'zod'],
    phase: 'P4',
    ready: true,
  },
  {
    href: '/sign-in',
    title: 'Better Auth',
    description:
      'Credentials + GitHub OAuth, session, protected routes, RBAC roles với proxy.ts.',
    tags: ['auth', 'RBAC', 'proxy.ts'],
    phase: 'P5',
    ready: true,
  },
  {
    href: '/demos/query',
    title: 'TanStack Query',
    description:
      'useInfiniteQuery cursor pagination, optimistic mutation + rollback, RSC prefetch + hydration.',
    tags: ['react-query', 'optimistic'],
    phase: 'P6',
    ready: true,
  },
  {
    href: '/demos/zustand',
    title: 'Zustand',
    description:
      'Client store không provider — useShallow selector granularity + persist draft autosave (dashboard/settings).',
    tags: ['zustand', 'persist'],
    phase: 'P6',
    ready: true,
  },
  {
    href: '/demos/image-font',
    title: 'Image / Font / Dynamic import',
    description:
      'next/image static import (sizes, priority), next/font biến CSS, widget nặng next/dynamic tách chunk.',
    tags: ['image', 'font', 'code-split'],
    phase: 'P12',
    ready: true,
  },
  {
    href: '/demos/prisma',
    title: 'Prisma 7 (schema shop)',
    description:
      'PrismaPg driver adapter + $transaction đặt hàng, song song Drizzle trên cùng Postgres.',
    tags: ['prisma', 'adapter', 'transaction'],
    phase: 'P11',
    ready: true,
  },
  {
    href: '/demos/feed',
    title: 'Parallel & Intercepting Routes',
    description:
      'Dashboard slots (@analytics/@notifications) + modal qua (.)photo/[id].',
    tags: ['parallel', 'intercepting'],
    phase: 'P7',
    ready: true,
  },
  {
    href: '/demos/react-19',
    title: 'React 19.2 Extras',
    description:
      '<Activity>, useEffectEvent, <ViewTransition> — API mới của React 19.2.',
    tags: ['react-19'],
    phase: 'P7',
    ready: false,
  },
  {
    href: '/api/v1/posts',
    title: 'Typed API Layer',
    description:
      'Route handlers + zod + error envelope { ok, data | error } + cursor pagination.',
    tags: ['route handlers', 'zod'],
    phase: 'P8',
    ready: false,
  },
  {
    href: '/demos/image-font',
    title: 'Image & Font',
    description:
      'next/image (sizes, priority, remotePatterns) + next/font không layout shift.',
    tags: ['next/image', 'next/font'],
    phase: 'P12',
    ready: false,
  },
  {
    href: '/demos/image-font',
    title: 'Image / Font / Dynamic import',
    description:
      'next/image static import (sizes, priority), next/font biến CSS, widget nặng next/dynamic tách chunk.',
    tags: ['image', 'font', 'code-split'],
    phase: 'P12',
    ready: true,
  },
  {
    href: '/demos/prisma',
    title: 'Prisma 7 (so sánh Drizzle)',
    description:
      'Cùng 1 Postgres, 2 ORM: schema shop của Prisma bên cạnh blog của Drizzle.',
    tags: ['prisma', 'drizzle'],
    phase: 'P11',
    ready: false,
  },
];
