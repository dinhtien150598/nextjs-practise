import Link from 'next/link';

export function SiteFooter() {
  return (
    <footer className="text-muted-foreground border-t py-6">
      <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-2 px-4 text-sm sm:flex-row">
        <p>NextJsPractise — học bằng demo, dùng được bằng boilerplate.</p>
        <nav className="flex items-center gap-4">
          <Link href="/demos" className="hover:text-foreground">
            Demos
          </Link>
          <Link href="/blog" className="hover:text-foreground">
            Blog
          </Link>
          <a
            href="https://nextjs.org/docs"
            target="_blank"
            rel="noreferrer"
            className="hover:text-foreground"
          >
            Next.js Docs
          </a>
        </nav>
      </div>
    </footer>
  );
}
