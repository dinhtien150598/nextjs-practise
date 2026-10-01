/**
 * Parallel routes demo — the overview page is composed of TWO independent
 * slots plus the main children:
 *
 *   dashboard/
 *   ├── (overview)/
 *   │   ├── layout.tsx          ← this file: composes children + slots
 *   │   ├── page.tsx            ← the `children` slot
 *   │   ├── @analytics/…        ← independent stream (own loading.tsx)
 *   │   └── @notifications/…    ← independent stream (own loading.tsx)
 *
 * Each slot streams on its own: a slow @analytics does NOT block children or
 * @notifications (its loading.tsx is the per-slot Suspense fallback). Slots
 * may also receive their own `loading`, `error`, `default` files — Next 16
 * REQUIRES default.tsx in every slot (hard-nav to a sibling page without a
 * matching slot view would 404 otherwise).
 */
export default function OverviewLayout({
  children,
  analytics,
  notifications,
}: {
  children: React.ReactNode;
  analytics: React.ReactNode;
  notifications: React.ReactNode;
}) {
  return (
    <div className="space-y-6">
      {children}
      <div className="grid gap-6 lg:grid-cols-2">
        {analytics}
        {notifications}
      </div>
    </div>
  );
}
