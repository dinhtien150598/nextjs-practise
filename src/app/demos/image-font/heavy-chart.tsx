'use client';

/**
 * "Widget nặng" đóng vai module cần code-split: compute 120 điểm dữ liệu +
 * render SVG. Được nạp bằng next/dynamic từ page — tách JS bundle, chỉ tải
 * khi cần. Không dependency chart (giữ bundle thật sự nhỏ).
 */
export default function HeavyChart({ points = 120 }: { points?: number }) {
  const data = Array.from({ length: points }, (_, i) => {
    const x = i / points;
    return {
      x,
      y:
        Math.sin(x * Math.PI * 4) * 0.35 +
        Math.sin(x * Math.PI * 11) * 0.15 +
        0.5,
    };
  });

  const width = 600;
  const height = 180;
  const path = data
    .map(
      (d, i) =>
        `${i === 0 ? 'M' : 'L'} ${(d.x * width).toFixed(1)} ${(height - d.y * height).toFixed(1)}`,
    )
    .join(' ');

  return (
    <figure className="space-y-2">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="border-border w-full rounded-lg border"
        aria-label="Biểu đồ sóng giả lập — module được dynamic import"
      >
        <title>Biểu đồ sóng giả lập — module được dynamic import</title>
        <path
          d={path}
          fill="none"
          stroke="var(--color-primary, #6366f1)"
          strokeWidth="2"
        />
      </svg>
      <figcaption className="text-muted-foreground text-xs">
        heavy-chart.tsx — {points} điểm, riêng chunk (Network tab: 1 file JS chỉ
        tải khi bấm nút).
      </figcaption>
    </figure>
  );
}
