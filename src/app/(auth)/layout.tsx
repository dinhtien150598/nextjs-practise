/**
 * Auth pages: bare centered shell, no site chrome.
 *
 * `instant = false` (Cache Components): these pages read the session
 * (dynamic) to bounce signed-in users to /dashboard — allow request-time
 * reads without Suspense holes, same rationale as (dashboard)/layout.
 */
export const instant = false;

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="bg-background flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm">{children}</div>
    </div>
  );
}
