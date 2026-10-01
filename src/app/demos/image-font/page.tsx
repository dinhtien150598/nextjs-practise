'use client';

import Image, { type StaticImageData } from 'next/image';
import dynamic from 'next/dynamic';
import { Loader2, Zap } from 'lucide-react';
import { useState } from 'react';
import { PageHeader } from '@/components/common/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import demoLandscape from '../../../../public/images/demo-landscape.png';

/**
 * Widget nặng = dynamic import (ssr:false) — JS của nó KHÔNG nằm trong
 * bundle của page; chunk chỉ tải khi render lần đầu (bấm nút ở demo này để
 * thấy rõ trên Network tab).
 */
const HeavyChart = dynamic(() => import('./heavy-chart'), {
  ssr: false,
  loading: () => (
    <div className="border-border flex h-44 items-center justify-center rounded-lg border border-dashed">
      <Loader2
        className="text-muted-foreground size-5 animate-spin"
        aria-hidden
      />
      <span className="text-muted-foreground ml-2 text-sm">
        đang tải chunk…
      </span>
    </div>
  ),
});

/**
 * Static import ảnh → Next tự sinh width/height (không CLS) + blurDataURL.
 * Audit rules (P12):
 *  - priority: CHỈ cho ảnh đầu màn hình đầu tiên (LCP) — mọi ảnh khác để
 *    lazy mặc định.
 *  - sizes: LUÔN khai báo khi dùng fill/ponsive — thiếu = tải ảnh to gấp 3.
 *  - quality: mặc định 75 đủ cho ảnh; next.config cho phép whitelist
 *    `images.qualities` (Next 16 bắt đầu mặc định chặn quality lạ).
 */
export default function ImageFontDemoPage() {
  const [showChart, setShowChart] = useState(false);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="next/image + next/font + dynamic import"
        description="Ảnh static-import (tự có kích thước), priority chỉ cho LCP, widget nặng tách chunk bằng next/dynamic."
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              next/image — static import
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Image
              src={demoLandscape as StaticImageData}
              alt="Ảnh demo: gradient hoàng hôn với núi silhouette (sinh bằng script PNG thuần node)"
              className="w-full rounded-lg"
              sizes="(max-width: 1024px) 100vw, 512px"
              priority // demo là ảnh đầu trang của route này → LCP candidate
              quality={75}
            />
            <p className="text-muted-foreground text-xs">
              srcset sinh tự động theo <code>sizes</code>; chú ý priority chỉ
              đặt cho ảnh này (đầu màn hình).
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">next/font — biến CSS</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="font-sans text-sm">
              font-sans → biến --font-sans (Inter, self-host, zero layout
              shift).
            </p>
            <p className="font-heading text-2xl">
              font-heading → --font-heading (Playfair Display)
            </p>
            <Badge variant="outline">
              root layout: variable + className, KHÔNG load Google Fonts lúc
              runtime
            </Badge>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Zap className="size-4" aria-hidden /> Dynamic import — heavy widget
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Button variant="outline" onClick={() => setShowChart((s) => !s)}>
            {showChart ? 'Gỡ widget' : 'Tải widget nặng'}
          </Button>
          {showChart ? (
            <HeavyChart />
          ) : (
            <p className="text-muted-foreground text-sm">
              Widget chưa mount — chunk JS của nó chưa được tải.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
