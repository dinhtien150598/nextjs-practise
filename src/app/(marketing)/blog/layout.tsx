import { TagsSidebar } from '@/features/tags/components/tags-sidebar';

export default function BlogLayout({ children }: LayoutProps<'/blog'>) {
  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_260px]">
      <div className="min-w-0">{children}</div>
      <aside className="hidden lg:block">
        {/* Cached server component ("use cache") — see server/cache/cached-queries.ts */}
        <TagsSidebar />
      </aside>
    </div>
  );
}
