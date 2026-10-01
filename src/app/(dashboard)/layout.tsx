import {
  LayoutDashboard,
  ListOrdered,
  LogOut,
  Settings,
  Shield,
  type LucideIcon,
} from 'lucide-react';
import Link from 'next/link';
import { SiteHeader } from '@/components/layout/site-header';
import { requireUser } from '@/server/auth/session';
import { SignOutButton } from './sign-out-button';

type SidebarLink = {
  href: string;
  label: string;
  icon: LucideIcon;
  /** Rendered only for admins when set. */
  adminOnly?: boolean;
  disabled?: boolean;
};

const SIDEBAR_LINKS: SidebarLink[] = [
  { href: '/dashboard', label: 'Tổng quan', icon: LayoutDashboard },
  { href: '/dashboard/posts', label: 'Bài viết', icon: ListOrdered },
  {
    href: '/dashboard/settings',
    label: 'Cài đặt (P6)',
    icon: Settings,
    disabled: true,
  },
  // RBAC demo: this link (and the page behind it) only exists for admins.
  { href: '/dashboard/admin', label: 'Admin', icon: Shield, adminOnly: true },
];

/**
 * Dashboard shell + THE REAL session guard. src/proxy.ts only checks cookie
 * presence (cheap, no DB); this layout verifies the session and redirects to
 * /sign-in otherwise. Guard lives here — not in each page — because every
 * dashboard page needs it.
 *
 * `instant = false` (Cache Components): admin pages read LIVE data and sit
 * behind auth — allow this subtree to block on request-time reads instead of
 * needing "use cache"/Suspense everywhere. Contrast with (marketing)/blog,
 * which is fully cached + Suspense holes. Docs: route segment config `instant`.
 */
export const instant = false;

// Route-group layouts share the "/" URL key in typegen, so a plain inline
// props type is the pragmatic choice here (no params anyway).
export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser('/dashboard');

  return (
    <div className="flex min-h-screen flex-1 flex-col">
      <SiteHeader />
      <div className="mx-auto flex w-full max-w-6xl flex-1 gap-8 px-4 py-8">
        <nav className="hidden w-48 shrink-0 flex-col gap-1 md:flex">
          {SIDEBAR_LINKS.map((link) => {
            if (link.adminOnly && user.role !== 'admin') return null;
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-disabled={link.disabled}
                className={
                  link.disabled
                    ? 'text-muted-foreground/50 pointer-events-none flex items-center gap-2 rounded-md px-3 py-2 text-sm'
                    : 'hover:bg-muted flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium'
                }
              >
                <link.icon className="size-4" aria-hidden />
                {link.label}
              </Link>
            );
          })}
          <div className="mt-auto flex flex-col gap-2 pt-4">
            <p
              className="text-muted-foreground truncate px-3 text-xs"
              title={user.email}
            >
              {user.name}
              <span className="block truncate">{user.email}</span>
            </p>
            <SignOutButton>
              <LogOut className="size-4" aria-hidden />
              Đăng xuất
            </SignOutButton>
          </div>
        </nav>
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}
