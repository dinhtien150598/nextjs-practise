/**
 * REQUIRED in Next 16 for every slot: when a hard navigation lands on a page
 * of this segment that doesn't define the slot's view, default.tsx renders
 * instead of erroring/404ing. Empty = the slot just isn't shown.
 */
export default function AnalyticsDefault() {
  return null;
}
