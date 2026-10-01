import type { Metadata } from 'next';
import { PageHeader } from '@/components/common/page-header';

export const metadata: Metadata = { title: 'Dashboard' };

/**
 * Live reads are OK here without Suspense: the (dashboard) layout declares
 * `instant = false`, opting this subtree out of instant-prerender validation.
 * (dashboard) = live data; (marketing)/blog = cached + Suspense holes.
 */
export default function DashboardPage() {
  return (
    <PageHeader
      title="Dashboard"
      description={`Khu vực protected — layout verify session, proxy.ts chặn cookie thiếu từ ngoài. Hai slot parallel (${'@analytics'}, ${'@notifications'}) stream độc lập bên dưới — thử reload và xem từng ô hiện lần lượt.`}
    />
  );
}
