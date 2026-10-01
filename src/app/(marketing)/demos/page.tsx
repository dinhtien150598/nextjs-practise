import type { Metadata } from 'next';
import { PageHeader } from '@/components/common/page-header';
import { DemoCard } from '@/components/common/demo-card';
import { DEMO_CATALOG } from '@/config/demo-catalog';

export const metadata: Metadata = {
  title: 'Demos',
  description:
    'Catalog mọi demo của NextJsPractise — tính năng → route → docs.',
};

export default function DemosPage() {
  const ready = DEMO_CATALOG.filter((demo) => demo.ready).length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Demos"
        description={`Mỗi demo là một route thật. Đọc code theo mapping trong docs/README.md. Hiện có ${ready}/${DEMO_CATALOG.length} demo.`}
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {DEMO_CATALOG.map((demo) => (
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
    </div>
  );
}
