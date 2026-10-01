'use client';

import { useShallow } from 'zustand/react/shallow';
import { Plus, Volume2 } from 'lucide-react';
import { memo, useRef } from 'react';
import { PageHeader } from '@/components/common/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useCounterStore } from '@/stores/demo-store';

/**
 * Demo instrumentation: render counting only works DURING render (a
 * post-render hook can't observe renders React skipped). Writing/reading a
 * ref here is exactly what the purity rule forbids — deliberate, isolated to
 * this page, never copy into app code.
 */
function useRenderCount() {
  const renders = useRef(0);
  // eslint-disable-next-line react-hooks/refs
  renders.current += 1;
  // eslint-disable-next-line react-hooks/refs
  return renders.current;
}

/**
 * Zustand selector granularity, measured live:
 * - Primitive selector → re-render only when that primitive changes.
 * - Naive inline object selector → re-renders on EVERY store change (new
 *   object identity mỗi lần) — kể cả noise mà nó không dùng.
 * - useShallow object selector → shallow-compare fields, bỏ qua noise.
 * Widgets are memo()'d so parent re-renders don't tick their counters —
 * a tick can only come from the widget's own zustand subscription.
 */
export default function ZustandDemoPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Zustand — selector + useShallow"
        description="Store ngoài React (no provider, no context). Bấm noise++ và xem widget nào re-render oan — đó là lý do dùng useShallow."
      />

      <Controls />

      <div className="grid gap-4 sm:grid-cols-3">
        <PrimitiveSubscriber />
        <NaiveObjectSubscriber />
        <ShallowSubscriber />
      </div>
    </div>
  );
}

function Controls() {
  const count = useCounterStore((s) => s.count);
  const increment = useCounterStore((s) => s.increment);
  const setStep = useCounterStore((s) => s.setStep);
  const bumpNoise = useCounterStore((s) => s.bumpNoise);
  const reset = useCounterStore((s) => s.reset);

  return (
    <Card>
      <CardContent className="flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2">
          <span className="font-heading min-w-12 text-center text-2xl font-bold tabular-nums">
            {count}
          </span>
          <Button size="icon" aria-label="Tăng" onClick={increment}>
            <Plus className="size-4" aria-hidden />
          </Button>
        </div>
        <div className="flex items-center gap-2">
          <Label htmlFor="step" className="text-sm">
            step
          </Label>
          <Input
            id="step"
            type="number"
            defaultValue={1}
            className="w-20"
            onChange={(e) => setStep(Number(e.target.value) || 0)}
          />
        </div>
        <Button variant="outline" onClick={bumpNoise}>
          <Volume2 className="size-4" aria-hidden /> noise++
        </Button>
        <Button variant="ghost" onClick={reset}>
          Reset
        </Button>
      </CardContent>
    </Card>
  );
}

const PrimitiveSubscriber = memo(function PrimitiveSubscriber() {
  const step = useCounterStore((s) => s.step);
  const renders = useRenderCount();
  return (
    <Card>
      <CardContent>
        <p className="text-sm font-medium">
          Primitive selector → step = {step}
        </p>
        <p className="text-muted-foreground text-xs">
          Re-render chỉ khi step đổi (Object.is trên primitive) — noise++ không
          lay chuyển widget này.
        </p>
        <Badge variant="outline" className="mt-2">
          renders: {renders}
        </Badge>
      </CardContent>
    </Card>
  );
});

const NaiveObjectSubscriber = memo(function NaiveObjectSubscriber() {
  // ❌ ANTI-PATTERN for comparison: inline object selector creates a new
  // object on every store update → re-renders on EVERY change, kể cả noise.
  const state = useCounterStore((s) => ({ count: s.count, step: s.step }));
  const renders = useRenderCount();
  return (
    <Card>
      <CardContent>
        <p className="text-sm font-medium">
          Object selector (thô) → count={state.count}, step={state.step}
        </p>
        <p className="text-muted-foreground text-xs">
          Re-render mỗi lần store đổi — object mới mỗi lần.
        </p>
        <Badge variant="outline" className="mt-2">
          renders: {renders}
        </Badge>
      </CardContent>
    </Card>
  );
});

const ShallowSubscriber = memo(function ShallowSubscriber() {
  // ✅ useShallow: shallow-compare the selected object's fields → re-render
  // only when count or step ACTUALLY changed — noise++ bị bỏ qua.
  const { count, step } = useCounterStore(
    useShallow((s) => ({ count: s.count, step: s.step })),
  );
  const renders = useRenderCount();
  return (
    <Card>
      <CardContent>
        <p className="text-sm font-medium">
          useShallow → count={count}, step={step}
        </p>
        <p className="text-muted-foreground text-xs">
          Shallow-compare từng field — không re-render thừa.
        </p>
        <Badge variant="outline" className="mt-2">
          renders: {renders}
        </Badge>
      </CardContent>
    </Card>
  );
});
