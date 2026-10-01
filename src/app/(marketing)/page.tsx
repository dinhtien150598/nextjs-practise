import Link from 'next/link';
import { BookOpen, FlaskConical, Map } from 'lucide-react';
import { DemoCard } from '@/components/common/demo-card';
import { Button } from '@/components/ui/button';
import { DEMO_CATALOG } from '@/config/demo-catalog';

const FEATURED_COUNT = 6;

export default function HomePage() {
  const featured = DEMO_CATALOG.slice(0, FEATURED_COUNT);

  return (
    <div className="space-y-12">
      {/* Hero */}
      <section className="flex flex-col items-center gap-4 py-12 text-center">
        <p className="text-muted-foreground text-sm font-medium tracking-widest uppercase">
          Next.js 16 · App Router · React 19.2
        </p>
        <h1 className="font-heading max-w-3xl text-4xl font-bold tracking-tight sm:text-5xl">
          Học Next.js bằng demo — giữ lại một{' '}
          <span className="text-primary">boilerplate dùng được</span>
        </h1>
        <p className="text-muted-foreground max-w-2xl">
          Mỗi feature của Next.js và thư viện đi kèm có một demo thật, docs
          tiếng Việt theo template cố định, cấu trúc feature-based sẵn sàng cho
          project thật. Tương đương NestJsPractise ở phía backend.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Button render={<Link href="/demos" />}>
            <FlaskConical data-icon="inline-start" />
            Xem demos
          </Button>
          <Button variant="outline" render={<Link href="/blog" />}>
            <BookOpen data-icon="inline-start" />
            Blog (ISR + caching)
          </Button>
          <Button variant="ghost" render={<Link href="/dashboard" />}>
            <Map data-icon="inline-start" />
            Dashboard
          </Button>
        </div>
      </section>

      {/* Featured demos */}
      <section className="space-y-4">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="font-heading text-2xl font-bold tracking-tight">
              Demo nổi bật
            </h2>
            <p className="text-muted-foreground text-sm">
              Danh mục đầy đủ tại <code className="font-mono">/demos</code> — lộ
              trình trong <code className="font-mono">FEATURES.md</code>.
            </p>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((demo) => (
            <DemoCard
              key={demo.href}
              href={demo.ready ? demo.href : undefined}
              title={demo.title}
              description={demo.description}
              tags={demo.tags}
              phase={demo.phase}
            />
          ))}
        </div>
      </section>

      {/* How to read this repo */}
      <section className="grid gap-4 sm:grid-cols-3">
        {[
          {
            title: '1. Đọc docs',
            body: 'docs/README.md có thứ tự đọc + mapping "tính năng → docs → code". Bắt đầu từ 18-gotchas-nextjs16 nếu đã biết Next.js cũ.',
          },
          {
            title: '2. Chạy demo',
            body: 'pnpm dev rồi vào /demos — mỗi demo là một route thật, đọc code theo link docs tương ứng.',
          },
          {
            title: '3. Clone làm project',
            body: 'Xoá features/ + demos/, giữ cấu trúc lib/ server/ components/ui — chất xương của boilerplate nằm ở đó.',
          },
        ].map((item) => (
          <div key={item.title} className="bg-card rounded-lg border p-5">
            <p className="font-heading font-semibold">{item.title}</p>
            <p className="text-muted-foreground mt-1 text-sm">{item.body}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
