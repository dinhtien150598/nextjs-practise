'use client';

import {
  Activity,
  ViewTransition,
  useEffectEvent,
  useState,
  useTransition,
} from 'react';
import { useEffect } from 'react';
import { Shuffle } from 'lucide-react';
import { PageHeader } from '@/components/common/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

/**
 * React 19.2 extras — cả ba API đều stable trên react 19.2.8:
 * 1. <Activity mode> — ẩn tab giữ nguyên state (DOM unmount nhưng state còn),
 *    khác conditional render (mất sạch). Đếm ở tab A, qua tab B, quay lại.
 * 2. useEffectEvent — effect đọc giá trị MỚI NHẤT mà không vào deps, nên
 *    đổi target giữa chừng KHÔNG re-subscribe interval.
 * 3. <ViewTransition> — animate khi setState chạy trong startTransition
 *    (route navigation tự kích hoạt sẵn — xem /demos/feed).
 */
export default function React19DemoPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="React 19.2 — Activity · useEffectEvent · ViewTransition"
        description="Ba API mới của React 19.2, dùng trực tiếp trong App Router không cần flag nào."
      />
      <ActivityDemo />
      <EffectEventDemo />
      <ViewTransitionDemo />
    </div>
  );
}

const TABS = ['tab-a', 'tab-b'] as const;

function ActivityDemo() {
  const [tab, setTab] = useState<(typeof TABS)[number]>('tab-a');
  const [countA, setCountA] = useState(0);
  const [countB, setCountB] = useState(0);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">
          1. &lt;Activity mode=&quot;visible | hidden&quot;&gt;
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="flex gap-2">
          {TABS.map((t) => (
            <Button
              key={t}
              size="sm"
              variant={tab === t ? 'default' : 'outline'}
              onClick={() => setTab(t)}
            >
              {t}
            </Button>
          ))}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {/* Activity: tab ẩn unmount DOM nhưng GIỮ state */}
          <Activity mode={tab === 'tab-a' ? 'visible' : 'hidden'}>
            <div className="border-border rounded-lg border p-4">
              <p className="text-sm font-medium">Trong &lt;Activity&gt;</p>
              <p className="text-muted-foreground my-2 text-2xl font-bold tabular-nums">
                {countA}
              </p>
              <Button size="sm" onClick={() => setCountA((c) => c + 1)}>
                +1
              </Button>
            </div>
          </Activity>
          {/* Conditional render: ẩn = mất hẳn, quay lại về 0 */}
          {tab === 'tab-b' ? (
            <div className="border-border rounded-lg border p-4">
              <p className="text-sm font-medium">
                Conditional {'{tab === ...}'}
              </p>
              <p className="text-muted-foreground my-2 text-2xl font-bold tabular-nums">
                {countB}
              </p>
              <Button size="sm" onClick={() => setCountB((c) => c + 1)}>
                +1
              </Button>
            </div>
          ) : (
            <div className="border-destructive/30 text-muted-foreground rounded-lg border border-dashed p-4 text-sm">
              Conditional đã unmount — countB sẽ reset khi quay lại.
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function EffectEventDemo() {
  const [target, setTarget] = useState(15);
  const [ticks, setTicks] = useState(0);
  const [subscriptions, setSubscriptions] = useState(0);
  const [running, setRunning] = useState(false);

  // useEffectEvent: đọc target/ticks MỚI NHẤT mà không reactive — không bao
  // giờ xuất hiện trong deps của effect dưới, nên đổi target giữa chừng
  // không re-subscribe interval. Đây chính là use-case trong docs của nó.
  const onTick = useEffectEvent(() => {
    setTicks((current) => {
      const next = current + 1;
      if (next >= target) setRunning(false);
      return next;
    });
  });

  useEffect(() => {
    if (!running) return;
    // Demo instrumentation: đếm lượt subscribe để chứng minh effect không
    // re-run khi target đổi. (state-in-effect bị rule cấm — chủ đích.)
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSubscriptions((s) => s + 1);
    const intervalId = window.setInterval(onTick, 500);
    return () => {
      window.clearInterval(intervalId);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSubscriptions((s) => s - 1);
    };
    // deps cố ý KHÔNG chứa target/onTick — đó là toàn bộ điểm của demo.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">2. useEffectEvent</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="flex flex-wrap items-end gap-4">
          <div className="flex flex-col gap-1">
            <Label htmlFor="target" className="text-sm">
              Dừng ở tick số
            </Label>
            <Input
              id="target"
              type="number"
              min={1}
              max={60}
              value={target}
              className="w-24"
              onChange={(e) => setTarget(Number(e.target.value) || 1)}
            />
          </div>
          <Button size="sm" onClick={() => setRunning((r) => !r)}>
            {running ? 'Dừng' : 'Chạy interval'}
          </Button>
          <Badge variant="outline">ticks: {ticks}</Badge>
          <Badge variant={subscriptions > 1 ? 'destructive' : 'default'}>
            subscriptions: {subscriptions}
          </Badge>
        </div>
        <p className="text-muted-foreground text-sm">
          Đang chạy mà đổi &quot;Dừng ở tick số&quot; → subscriptions giữ nguyên
          1 (không re-subscribe) — useEffectEvent đọc target mới ngay lập tức.
          Không có nó, target phải vào deps → mỗi lần đổi là hủy/tạo lại
          interval.
        </p>
      </CardContent>
    </Card>
  );
}

const SORT_ITEMS = ['Next.js', 'React', 'Drizzle', 'Better Auth', 'Vitest'];

function ViewTransitionDemo() {
  const [order, setOrder] = useState<'asc' | 'desc'>('asc');
  const [, startSorting] = useTransition();

  const sorted = [...SORT_ITEMS].sort((a, b) =>
    order === 'asc' ? a.localeCompare(b) : b.localeCompare(a),
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">3. &lt;ViewTransition&gt;</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() =>
              // setState thường KHÔNG kích hoạt view transition — phải bọc
              // trong transition (route navigation tự kích hoạt sẵn).
              startSorting(() =>
                setOrder((o) => (o === 'asc' ? 'desc' : 'asc')),
              )
            }
          >
            <Shuffle className="size-4" aria-hidden /> Đảo thứ tự
          </Button>
          <Badge variant="outline">order: {order}</Badge>
          <span className="text-muted-foreground text-xs">
            (cần Chromium 125+ / Safari mới để thấy animation)
          </span>
        </div>
        <ViewTransition>
          <ul className="flex flex-col gap-2">
            {sorted.map((item) => (
              <li
                key={item}
                className="bg-muted/50 rounded-md px-3 py-2 text-sm"
              >
                {item}
              </li>
            ))}
          </ul>
        </ViewTransition>
      </CardContent>
    </Card>
  );
}
