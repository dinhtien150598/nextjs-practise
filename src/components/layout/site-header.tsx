import Link from 'next/link';
import { GraduationCap, LogIn } from 'lucide-react';
import { ThemeToggle } from '@/components/layout/theme-toggle';
import { Button } from '@/components/ui/button';

const NAV_LINKS = [
  { href: '/blog', label: 'Blog' },
  { href: '/demos', label: 'Demos' },
  { href: '/dashboard', label: 'Dashboard' },
] as const;

export function SiteHeader() {
  return (
    <header className="bg-background/80 sticky top-0 z-40 border-b backdrop-blur">
      <div className="mx-auto flex h-14 w-full max-w-6xl items-center gap-6 px-4">
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <GraduationCap className="text-primary size-5" />
          <span className="font-heading text-lg">NextJsPractise</span>
        </Link>
        <nav className="hidden items-center gap-1 sm:flex">
          {NAV_LINKS.map((link) => (
            <Button
              key={link.href}
              variant="ghost"
              size="sm"
              render={<Link href={link.href} />}
            >
              {link.label}
            </Button>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          {/* Static link — the header stays prerenderable (no session read).
              Signed-in visitors still see it; /sign-in bounces them to
              /dashboard server-side. Session-aware header = P6 (query). */}
          <Button variant="ghost" size="sm" render={<Link href="/sign-in" />}>
            <LogIn data-icon="inline-start" />
            Đăng nhập
          </Button>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
